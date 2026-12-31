// Köpek robot — telefondaki yerel yapay zekâ modeli için ince bağlantı katmanı (llama.cpp üstünde, JNI).
// Aynı dosya telefon için (Android, arm64) ve bilgisayar için (sınama) derlenir; Java yüzü: kopek.sohbet.YerelModel.
// llama.cpp'nin kendi en yalın sohbet örneğinden (examples/simple-chat) uyarlanmıştır; sürüm: bkz. CMakeLists.txt.
#include <jni.h>

#include <algorithm>
#include <atomic>
#include <cstdint>
#include <cstring>
#include <mutex>
#include <string>
#include <vector>

#include "llama.h"

namespace {

std::mutex g_hata_kilidi;
std::string g_son_hata;
bool g_onceki_satir_hata = false;

void hata_yaz(const std::string & s) {
    std::lock_guard<std::mutex> k(g_hata_kilidi);
    g_son_hata = s;
}

// llama.cpp'nin günlüğünden yalnız hata satırları saklanır (model açılamazsa nedenini gösterebilmek için).
void gunluk(enum ggml_log_level duzey, const char * metin, void *) {
    if (metin == nullptr) return;
    if (duzey != GGML_LOG_LEVEL_CONT) g_onceki_satir_hata = duzey == GGML_LOG_LEVEL_ERROR;
    if (!g_onceki_satir_hata) return;
    std::lock_guard<std::mutex> k(g_hata_kilidi);
    if (g_son_hata.size() < 1500) g_son_hata += metin;
}

struct Durum {
    llama_model *       model = nullptr;
    llama_context *     ctx   = nullptr;
    const llama_vocab * sozluk = nullptr;
    llama_batch_ext *   yigin = nullptr;
    std::vector<llama_token> bellekte;  // modelin belleğinde (KV) duran parçalar: son istem + üretilenler
    std::atomic<bool>   dur{false};
    bool                dusunmeyi_kapat = false;
    std::string         sablon;
    // Belleğinin sonu kısmen silinemeyen modeller için (Qwen3.5 gibi karma, Mamba gibi yinelemeli yapılar):
    // istemin değişmeyen baş bölümünün sonunda alınan durum kaydı. Yeni istem aynı başla başlıyorsa oraya dönülür.
    bool                     kismi_silinemez = false;
    std::vector<uint8_t>     nokta;
    std::vector<llama_token> nokta_parcalar;
    int                      son_islenen = 0;  // son istekte gerçekten işletilen istem parçası sayısı
};

std::string metin_al(JNIEnv * env, jbyteArray b) {
    if (b == nullptr) return std::string();
    jsize n = env->GetArrayLength(b);
    std::string s((size_t) n, '\0');
    if (n > 0) env->GetByteArrayRegion(b, 0, n, reinterpret_cast<jbyte *>(&s[0]));
    return s;
}

jbyteArray metin_ver(JNIEnv * env, const std::string & s) {
    jbyteArray b = env->NewByteArray((jsize) s.size());
    if (b != nullptr && !s.empty()) env->SetByteArrayRegion(b, 0, (jsize) s.size(), reinterpret_cast<const jbyte *>(s.data()));
    return b;
}

void bellegi_sil(Durum * d) {
    llama_memory_clear(llama_get_memory(d->ctx), true);
    d->bellekte.clear();
}

// O anki durumu (ilk "adet" parça işletilmiş hâlde) kaydeder. Yalnız kısmi durum alınır; llama.cpp sunucusunun yaptığı gibi.
void nokta_kaydet(Durum * d, const std::vector<llama_token> & t, size_t adet) {
    const size_t boyut = llama_state_seq_get_size_ext(d->ctx, 0, LLAMA_STATE_SEQ_FLAGS_PARTIAL_ONLY);
    d->nokta.resize(boyut);
    if (boyut == 0 || llama_state_seq_get_data_ext(d->ctx, d->nokta.data(), boyut, 0, LLAMA_STATE_SEQ_FLAGS_PARTIAL_ONLY) != boyut) {
        d->nokta.clear();
        d->nokta_parcalar.clear();
        return;
    }
    d->nokta_parcalar.assign(t.begin(), t.begin() + (std::ptrdiff_t) adet);
}

// Kayıtlı duruma döner ve ondan sonrasını siler; yeni istem kayıttaki parçalarla başlamıyorsa ya da dönülemezse false.
bool noktaya_don(Durum * d, const std::vector<llama_token> & t, size_t ortak) {
    const size_t n = d->nokta_parcalar.size();
    if (d->nokta.empty() || n == 0 || n > ortak || !std::equal(d->nokta_parcalar.begin(), d->nokta_parcalar.end(), t.begin())) return false;
    if (llama_state_seq_set_data_ext(d->ctx, d->nokta.data(), d->nokta.size(), 0, LLAMA_STATE_SEQ_FLAGS_PARTIAL_ONLY) != d->nokta.size()) return false;
    return llama_memory_seq_rm(llama_get_memory(d->ctx), 0, (llama_pos) n, -1);
}

// Sistem ve kullanıcı metninden modelin beklediği sohbet biçimini kurar (modelin kendi şablonu; yoksa ChatML).
std::string istem_kur(Durum * d, const std::string & sistem, const std::string & kullanici) {
    std::string s;
    llama_chat_message m[2];
    size_t n = 0;
    if (!sistem.empty()) m[n++] = {"system", sistem.c_str()};
    m[n++] = {"user", kullanici.c_str()};
    if (!d->sablon.empty()) {
        std::vector<char> b(sistem.size() + kullanici.size() + 1024);
        int32_t u = llama_chat_apply_template(d->sablon.c_str(), m, n, true, b.data(), (int32_t) b.size());
        if (u > (int32_t) b.size()) {
            b.resize((size_t) u + 1);
            u = llama_chat_apply_template(d->sablon.c_str(), m, n, true, b.data(), (int32_t) b.size());
        }
        if (u > 0 && u <= (int32_t) b.size()) s.assign(b.data(), (size_t) u);
    }
    if (s.empty()) {
        if (!sistem.empty()) s += "<|im_start|>system\n" + sistem + "<|im_end|>\n";
        s += "<|im_start|>user\n" + kullanici + "<|im_end|>\n<|im_start|>assistant\n";
    }
    // Düşünme adımı olan modellerde (Qwen3 / Qwen3.5 şablonu) boş düşünme bloğu: cevap hemen başlar.
    if (d->dusunmeyi_kapat) s += "<think>\n\n</think>\n\n";
    return s;
}

// Parçaları, verilen konumdan başlayarak modele işletir; yalnız sonuncusu için olasılık istenir.
int islet(Durum * d, const llama_token * p, int adet, llama_pos ilk, bool cikti) {
    llama_batch_ext_clear(d->yigin);
    for (int i = 0; i < adet; i++) {
        const int32_t sira = llama_batch_ext_add_token(d->yigin, 0, p[i]);
        if (sira < 0) return -100;
        const llama_pos konum = ilk + i;
        llama_batch_ext_set_pos(d->yigin, sira, &konum);
    }
    if (cikti) llama_batch_ext_set_output_logits(d->yigin, adet - 1, true);
    return llama_process(d->ctx, LLAMA_PROCESS_TYPE_DECODE, d->yigin);
}

}  // namespace

extern "C" {

JNIEXPORT jlong JNICALL Java_kopek_sohbet_YerelModel_nYukle(JNIEnv * env, jclass, jbyteArray jyol, jint baglam, jint is_parcacigi) {
    static std::once_flag bir_kez;
    std::call_once(bir_kez, [] {
        llama_log_set(gunluk, nullptr);
        llama_backend_init();
    });
    hata_yaz("");
    const std::string yol = metin_al(env, jyol);

    llama_model_params mp = llama_model_default_params();
    mp.n_gpu_layers = 0;  // yalnız işlemci: her telefonda aynı davranır
    Durum * d = new Durum();
    d->model = llama_model_load_from_file(yol.c_str(), mp);
    if (d->model == nullptr) {
        delete d;
        return 0;
    }
    d->sozluk = llama_model_get_vocab(d->model);

    int n = std::max(256, std::min(32768, (int) baglam));
    const int egitim = llama_model_n_ctx_train(d->model);
    if (egitim > 0 && n > egitim) n = egitim;
    llama_context_params cp = llama_context_default_params();
    cp.n_ctx = (uint32_t) n;
    cp.n_batch = (uint32_t) std::min(n, 512);
    cp.n_threads = cp.n_threads_batch = std::max(1, std::min(16, (int) is_parcacigi));
    cp.no_perf = true;
    cp.abort_callback = [](void * v) { return static_cast<Durum *>(v)->dur.load(); };
    cp.abort_callback_data = d;
    d->ctx = llama_init_from_model(d->model, cp);
    if (d->ctx == nullptr) {
        llama_model_free(d->model);
        delete d;
        return 0;
    }
    d->yigin = llama_batch_ext_init(d->ctx);
    const char * t = llama_model_chat_template(d->model, nullptr);
    if (t != nullptr) d->sablon = t;
    d->dusunmeyi_kapat = d->sablon.find("enable_thinking") != std::string::npos && d->sablon.find("<think>") != std::string::npos;
    return (jlong) (intptr_t) d;
}

JNIEXPORT jbyteArray JNICALL Java_kopek_sohbet_YerelModel_nSonHata(JNIEnv * env, jclass) {
    std::string s;
    {
        std::lock_guard<std::mutex> k(g_hata_kilidi);
        s = g_son_hata;
    }
    return metin_ver(env, s);
}

JNIEXPORT jbyteArray JNICALL Java_kopek_sohbet_YerelModel_nBilgi(JNIEnv * env, jclass, jlong h) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    if (d == nullptr) return metin_ver(env, "");
    char ad[256] = {0};
    llama_model_desc(d->model, ad, sizeof(ad));
    std::string s = std::string(ad) + " · " + std::to_string(llama_model_size(d->model) / (1024 * 1024)) + " MB · bağlam " + std::to_string(llama_n_ctx(d->ctx))
        + (d->sablon.empty() ? " · şablon yok (ChatML)" : "") + (d->dusunmeyi_kapat ? " · düşünme kapalı" : "");
    return metin_ver(env, s);
}

JNIEXPORT jbyteArray JNICALL Java_kopek_sohbet_YerelModel_nIstem(JNIEnv * env, jclass, jlong h, jbyteArray jsistem, jbyteArray jkullanici) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    if (d == nullptr) return metin_ver(env, "");
    return metin_ver(env, istem_kur(d, metin_al(env, jsistem), metin_al(env, jkullanici)));
}

// Dönen: üretilen metin (UTF-8). Hata ya da durdurma olursa null; nedeni nSonHata'dadır ("durduruldu" dahil).
JNIEXPORT jbyteArray JNICALL Java_kopek_sohbet_YerelModel_nUret(JNIEnv * env, jclass, jlong h, jbyteArray jsistem, jbyteArray jkullanici,
        jint en_cok, jfloat sicaklik, jfloat top_p, jint top_k, jfloat tekrar_cezasi, jint tohum) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    if (d == nullptr) return nullptr;
    hata_yaz("");
    d->dur.store(false);

    const std::string istem = istem_kur(d, metin_al(env, jsistem), metin_al(env, jkullanici));
    const int n = -llama_tokenize(d->sozluk, istem.c_str(), (int32_t) istem.size(), nullptr, 0, true, true);
    if (n <= 0) {
        hata_yaz("istem parçalanamadı");
        return nullptr;
    }
    std::vector<llama_token> t((size_t) n);
    if (llama_tokenize(d->sozluk, istem.c_str(), (int32_t) istem.size(), t.data(), n, true, true) < 0) {
        hata_yaz("istem parçalanamadı");
        return nullptr;
    }
    const int baglam = (int) llama_n_ctx(d->ctx);
    if (n + 16 > baglam) {
        hata_yaz("istem modelin bağlamına sığmıyor (" + std::to_string(n) + " parça, bağlam " + std::to_string(baglam) + ")");
        return nullptr;
    }
    const int uretilecek = std::max(1, std::min((int) en_cok, baglam - n - 1));

    // Önceki istemle ortak baş bölüm bellekte duruyorsa yeniden işletilmez (kişilik ve bellek metni çoğu kez aynıdır).
    size_t ortak = 0;
    while (ortak < d->bellekte.size() && ortak < t.size() && d->bellekte[ortak] == t[ortak]) ortak++;
    const size_t degismeyen = ortak;   // bu istemle bir öncekinin ortak başı: bir sonrakinin de büyük olasılıkla başı
    if (ortak == t.size()) ortak--;    // olasılık alabilmek için en az bir parça işletilmeli
    if (ortak < d->bellekte.size()) {
        bool tamam = ortak > 0 && llama_memory_seq_rm(llama_get_memory(d->ctx), 0, (llama_pos) ortak, -1);
        if (!tamam && ortak > 0) {
            d->kismi_silinemez = true;  // bu model belleğinin sonunu kısmen silemiyor: kayıtlı duruma dönmeyi dene
            const size_t n_nokta = d->nokta_parcalar.size();
            if (noktaya_don(d, t, ortak)) {
                ortak = n_nokta;
                tamam = true;
            }
        }
        if (!tamam) {
            bellegi_sil(d);  // baştan işlet
            ortak = 0;
        }
    }
    d->bellekte.resize(ortak);

    // Kısmi silemeyen modelde, değişmeyen başın sonuna gelince durumu kaydet (bir sonraki istem oradan sürsün).
    size_t kayit_yeri = 0;
    if (d->kismi_silinemez && degismeyen >= 16 && degismeyen < t.size() && ortak <= degismeyen && d->nokta_parcalar.size() != degismeyen) kayit_yeri = degismeyen;

    const int yigin_boyu = (int) llama_n_batch(d->ctx);
    d->son_islenen = (int) (t.size() - ortak);
    for (size_t i = ortak; i < t.size();) {
        if (kayit_yeri != 0 && i == kayit_yeri) {
            nokta_kaydet(d, t, kayit_yeri);
            kayit_yeri = 0;
        }
        size_t son = t.size();
        if (kayit_yeri != 0 && kayit_yeri > i) son = kayit_yeri;  // kayıt yerinde dur
        const int adet = (int) std::min((size_t) yigin_boyu, son - i);
        const int r = islet(d, t.data() + i, adet, (llama_pos) i, i + (size_t) adet == t.size());
        if (r != 0) {
            bellegi_sil(d);
            hata_yaz(d->dur.load() ? "durduruldu" : "istem işletilemedi (kod " + std::to_string(r) + ")");
            return nullptr;
        }
        i += (size_t) adet;
    }
    d->bellekte = t;

    llama_sampler * secici = llama_sampler_chain_init(llama_sampler_chain_default_params());
    // Sıra llama.cpp'nin önerdiği gibi: önce en olası adaylara indir, tekrar cezasını yalnız onlara uygula.
    llama_sampler_chain_add(secici, llama_sampler_init_top_k(top_k > 0 ? top_k : 40));
    if (tekrar_cezasi > 1.0f) llama_sampler_chain_add(secici, llama_sampler_init_penalties(llama_vocab_n_tokens(d->sozluk), 64, tekrar_cezasi, 0.0f, 0.0f));
    if (sicaklik <= 0.0f) {
        llama_sampler_chain_add(secici, llama_sampler_init_greedy());
    } else {
        llama_sampler_chain_add(secici, llama_sampler_init_top_p(top_p > 0.0f && top_p <= 1.0f ? top_p : 1.0f, 1));
        llama_sampler_chain_add(secici, llama_sampler_init_temp(sicaklik));
        llama_sampler_chain_add(secici, llama_sampler_init_dist(tohum < 0 ? LLAMA_DEFAULT_SEED : (uint32_t) tohum));
    }

    std::string cevap;
    bool durduruldu = false;
    for (int uretilen = 0; uretilen < uretilecek; uretilen++) {
        if (d->dur.load()) {
            durduruldu = true;
            break;
        }
        const llama_token yeni = llama_sampler_sample(secici, d->ctx, -1);
        if (llama_vocab_is_eog(d->sozluk, yeni)) break;
        char parca[256];
        const int u = llama_token_to_piece(d->sozluk, yeni, parca, sizeof(parca), 0, false);
        if (u > 0) cevap.append(parca, (size_t) u);
        const int r = islet(d, &yeni, 1, (llama_pos) d->bellekte.size(), true);
        if (r != 0) {
            durduruldu = d->dur.load();
            bellegi_sil(d);
            if (!durduruldu) {
                llama_sampler_free(secici);
                hata_yaz("üretim yarıda kaldı (kod " + std::to_string(r) + ")");
                return nullptr;
            }
            break;
        }
        d->bellekte.push_back(yeni);
    }
    llama_sampler_free(secici);
    if (durduruldu) {
        hata_yaz("durduruldu");
        return nullptr;
    }
    return metin_ver(env, cevap);
}

// Son istekte gerçekten işletilen istem parçası sayısı (bellek yeniden kullanımının işe yaradığını görmek için).
JNIEXPORT jint JNICALL Java_kopek_sohbet_YerelModel_nSonIslenen(JNIEnv *, jclass, jlong h) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    return d == nullptr ? 0 : (jint) d->son_islenen;
}

JNIEXPORT void JNICALL Java_kopek_sohbet_YerelModel_nDurdur(JNIEnv *, jclass, jlong h) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    if (d != nullptr) d->dur.store(true);
}

JNIEXPORT void JNICALL Java_kopek_sohbet_YerelModel_nBosalt(JNIEnv *, jclass, jlong h) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    if (d == nullptr) return;
    llama_batch_ext_free(d->yigin);
    llama_free(d->ctx);
    llama_model_free(d->model);
    delete d;
}

}  // extern "C"
