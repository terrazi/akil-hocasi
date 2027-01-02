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
    // İki kayıt: [0] sistem metninin sonu (aynı kişiyle yeni sohbet buradan başlar), [1] son istemin sonu (sohbetin sonraki sözü buradan sürer).
    struct Nokta {
        std::vector<uint8_t>     veri;
        std::vector<llama_token> parcalar;
    } nokta[2];
    int                      son_islenen = 0;  // son istekte gerçekten işletilen istem parçası sayısı
};

struct Istem {
    std::string metin;
    size_t      sistem_sonu = 0;  // metnin içinde sistem bölümünün bittiği yer (yoksa 0)
    size_t      govde_sonu  = 0;  // boş düşünme bloğundan önceki uzunluk (blok yoksa metnin tamamı)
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

// O anki durumu (ilk "adet" parça işletilmiş hâlde) verilen yuvaya kaydeder. Yalnız kısmi durum alınır; llama.cpp sunucusunun yaptığı gibi.
void nokta_kaydet(Durum * d, int yuva, const std::vector<llama_token> & t, size_t adet) {
    Durum::Nokta & n = d->nokta[yuva];
    const size_t boyut = llama_state_seq_get_size_ext(d->ctx, 0, LLAMA_STATE_SEQ_FLAGS_PARTIAL_ONLY);
    n.veri.resize(boyut);
    if (boyut == 0 || llama_state_seq_get_data_ext(d->ctx, n.veri.data(), boyut, 0, LLAMA_STATE_SEQ_FLAGS_PARTIAL_ONLY) != boyut) {
        n.veri.clear();
        n.parcalar.clear();
        return;
    }
    n.parcalar.assign(t.begin(), t.begin() + (std::ptrdiff_t) adet);
}

bool nokta_uyar(const Durum::Nokta & n, const std::vector<llama_token> & t) {
    return !n.veri.empty() && !n.parcalar.empty() && n.parcalar.size() <= t.size() && std::equal(n.parcalar.begin(), n.parcalar.end(), t.begin());
}

// Yeni istemin başına uyan en ileri kayda döner ve ondan sonrasını siler. Dönen: kayıttaki parça sayısı; dönülemediyse 0.
size_t noktaya_don(Durum * d, const std::vector<llama_token> & t) {
    for (int yuva = 1; yuva >= 0; yuva--) {
        const Durum::Nokta & n = d->nokta[yuva];
        if (!nokta_uyar(n, t) || n.parcalar.size() >= t.size()) continue;  // ardından işletilecek en az bir parça kalmalı
        if (llama_state_seq_set_data_ext(d->ctx, n.veri.data(), n.veri.size(), 0, LLAMA_STATE_SEQ_FLAGS_PARTIAL_ONLY) != n.veri.size()) return 0;
        return llama_memory_seq_rm(llama_get_memory(d->ctx), 0, (llama_pos) n.parcalar.size(), -1) ? n.parcalar.size() : 0;
    }
    return 0;
}

// Şablonu uygular; şablon yoksa ya da tanınmıyorsa ChatML biçimini kurar.
std::string sablon_uygula(Durum * d, const std::vector<llama_chat_message> & m, bool cevap_basi) {
    std::string s;
    if (!d->sablon.empty()) {
        size_t boy = 1024;
        for (const auto & x : m) boy += strlen(x.content) + 64;
        std::vector<char> b(boy);
        int32_t u = llama_chat_apply_template(d->sablon.c_str(), m.data(), m.size(), cevap_basi, b.data(), (int32_t) b.size());
        if (u > (int32_t) b.size()) {
            b.resize((size_t) u + 1);
            u = llama_chat_apply_template(d->sablon.c_str(), m.data(), m.size(), cevap_basi, b.data(), (int32_t) b.size());
        }
        if (u > 0 && u <= (int32_t) b.size()) s.assign(b.data(), (size_t) u);
    }
    if (s.empty()) {
        for (const auto & x : m) s += std::string("<|im_start|>") + x.role + "\n" + x.content + "<|im_end|>\n";
        if (cevap_basi) s += "<|im_start|>assistant\n";
    }
    return s;
}

// Sistem metni ve konuşmadan (sırayla kişi, robot, kişi, …; sonuncusu kişinin yeni sözü; 0x1E ile ayrılmış) modelin
// beklediği sohbet biçimini kurar: her söz kendi sırasında, modelin eğitildiği gibi.
Istem istem_kur(Durum * d, const std::string & sistem, const std::string & konusma) {
    std::vector<std::string> soz;
    size_t bas = 0;
    for (size_t i = 0; i <= konusma.size(); i++) {
        if (i == konusma.size() || konusma[i] == '\x1e') {
            soz.push_back(konusma.substr(bas, i - bas));
            bas = i + 1;
        }
    }
    std::vector<llama_chat_message> m;
    if (!sistem.empty()) m.push_back({"system", sistem.c_str()});
    for (size_t i = 0; i < soz.size(); i++) m.push_back({(soz.size() - 1 - i) % 2 == 0 ? "user" : "assistant", soz[i].c_str()});
    Istem r;
    r.metin = sablon_uygula(d, m, true);
    if (!sistem.empty()) {
        const std::string yalniz = sablon_uygula(d, {m[0]}, false);
        if (!yalniz.empty() && r.metin.compare(0, yalniz.size(), yalniz) == 0) r.sistem_sonu = yalniz.size();
    }
    r.govde_sonu = r.metin.size();
    // Düşünme adımı olan modellerde (Qwen3 / Qwen3.5 şablonu) boş düşünme bloğu: cevap hemen başlar.
    if (d->dusunmeyi_kapat) r.metin += "<think>\n\n</think>\n\n";
    return r;
}

// Metnin ilk "uzunluk" harfi kaç parça ediyor; o parçalar istemin parçalarının başı değilse 0 (kayıt yeri olarak kullanılamaz).
size_t bas_parca_sayisi(Durum * d, const std::string & metin, size_t uzunluk, const std::vector<llama_token> & t) {
    if (uzunluk == 0 || uzunluk > metin.size()) return 0;
    if (uzunluk == metin.size()) return t.size();
    const int n = -llama_tokenize(d->sozluk, metin.c_str(), (int32_t) uzunluk, nullptr, 0, true, true);
    if (n <= 0 || (size_t) n > t.size()) return 0;
    std::vector<llama_token> b((size_t) n);
    if (llama_tokenize(d->sozluk, metin.c_str(), (int32_t) uzunluk, b.data(), n, true, true) < 0) return 0;
    return std::equal(b.begin(), b.end(), t.begin()) ? (size_t) n : 0;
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
    {   // Bu model belleğinin sonunu kısmen silebiliyor mu? İki parça işletip sonuncusunu silmeyi dene (ilk istekten önce bilinsin).
        llama_token bos = llama_vocab_bos(d->sozluk);
        if (bos < 0) bos = 0;
        const llama_token iki[2] = {bos, bos};
        if (islet(d, iki, 2, 0, true) == 0) d->kismi_silinemez = !llama_memory_seq_rm(llama_get_memory(d->ctx), 0, 1, -1);
        bellegi_sil(d);
    }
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
    return metin_ver(env, istem_kur(d, metin_al(env, jsistem), metin_al(env, jkullanici)).metin);
}

// Dönen: üretilen metin (UTF-8). Hata ya da durdurma olursa null; nedeni nSonHata'dadır ("durduruldu" dahil).
JNIEXPORT jbyteArray JNICALL Java_kopek_sohbet_YerelModel_nUret(JNIEnv * env, jclass, jlong h, jbyteArray jsistem, jbyteArray jkullanici,
        jint en_cok, jfloat sicaklik, jfloat top_p, jint top_k, jfloat tekrar_cezasi, jint tohum, jobject dinleyici) {
    Durum * d = reinterpret_cast<Durum *>((intptr_t) h);
    if (d == nullptr) return nullptr;
    hata_yaz("");
    d->dur.store(false);

    // Akış dinleyicisi (isteğe bağlı): üretilen her parça "void parca(byte[])" yöntemine verilir; robot cevabın bitmesini beklemeden konuşur.
    jmethodID parca_yontemi = nullptr;
    if (dinleyici != nullptr) {
        jclass sinif = env->GetObjectClass(dinleyici);
        parca_yontemi = sinif == nullptr ? nullptr : env->GetMethodID(sinif, "parca", "([B)V");
        if (env->ExceptionCheck()) env->ExceptionClear();  // yöntem yoksa akışsız sürer
        if (sinif != nullptr) env->DeleteLocalRef(sinif);
    }

    const Istem kurulan = istem_kur(d, metin_al(env, jsistem), metin_al(env, jkullanici));
    const std::string & istem = kurulan.metin;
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
    if (ortak == t.size()) ortak--;    // olasılık alabilmek için en az bir parça işletilmeli
    if (ortak < d->bellekte.size()) {
        bool tamam = ortak > 0 && llama_memory_seq_rm(llama_get_memory(d->ctx), 0, (llama_pos) ortak, -1);
        if (!tamam) {
            if (ortak > 0) d->kismi_silinemez = true;  // bu model belleğinin sonunu kısmen silemiyor
            ortak = d->kismi_silinemez ? noktaya_don(d, t) : 0;  // kayıtlı duruma dön; olmuyorsa baştan işlet
            if (ortak == 0) bellegi_sil(d);
        }
    }
    d->bellekte.resize(ortak);

    // Kısmi silemeyen modelde iki yerde durum kaydı alınır: sistem metninin sonunda ve istemin sonunda (düşünme bloğundan önce).
    // Sohbetin sonraki sözü ikincisinden, aynı kişiyle yeni bir sohbet birincisinden sürer.
    size_t kayit[2] = {0, 0};
    if (d->kismi_silinemez) {
        const size_t n_sis = bas_parca_sayisi(d, istem, kurulan.sistem_sonu, t);
        const size_t n_gov = bas_parca_sayisi(d, istem, kurulan.govde_sonu, t);
        // Sistem metni kısa olan tek seferlik istemler (sohbet özeti gibi) kayıtları ezmesin: yalnız uzun sistem metinlerinde kaydedilir.
        if (n_sis >= 64) {
            if (n_sis >= ortak && !(nokta_uyar(d->nokta[0], t) && d->nokta[0].parcalar.size() == n_sis)) kayit[0] = n_sis;
            if (n_gov >= ortak && n_gov != n_sis && !(nokta_uyar(d->nokta[1], t) && d->nokta[1].parcalar.size() == n_gov)) kayit[1] = n_gov;
        }
    }

    const int yigin_boyu = (int) llama_n_batch(d->ctx);
    d->son_islenen = (int) (t.size() - ortak);
    for (size_t i = ortak; i <= t.size();) {
        for (int y = 0; y < 2; y++) {
            if (kayit[y] != 0 && kayit[y] == i) {
                nokta_kaydet(d, y, t, i);
                kayit[y] = 0;
            }
        }
        if (i == t.size()) break;
        size_t son = t.size();
        for (int y = 0; y < 2; y++) if (kayit[y] > i && kayit[y] < son) son = kayit[y];  // kayıt yerinde dur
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
        if (u > 0 && parca_yontemi != nullptr) {
            jbyteArray b = env->NewByteArray((jsize) u);
            if (b != nullptr) {
                env->SetByteArrayRegion(b, 0, (jsize) u, reinterpret_cast<const jbyte *>(parca));
                env->CallVoidMethod(dinleyici, parca_yontemi, b);
                env->DeleteLocalRef(b);
            }
            if (env->ExceptionCheck()) {  // dinleyici ya da bellek hatası: akış bırakılır, üretim sürer
                env->ExceptionClear();
                parca_yontemi = nullptr;
            }
        }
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
