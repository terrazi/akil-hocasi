"""
Sınama için çok küçük, rastgele ağırlıklı bir GGUF modeli üretir (anlamlı metin yazmaz; yükleme, istem kurma,
parçalama, üretim ve bellek yönetimi yolunun tamamını çalıştırmaya yarar). İçine verilen sohbet şablonu gömülür.
Kullanım: python3 kucuk_model.py <llama.cpp klasörü> <çıktı.gguf> [şablon dosyası]
"""
import sys
import numpy as np

sys.path.insert(0, sys.argv[1] + "/gguf-py")
import gguf  # noqa: E402

cikti = sys.argv[2]
sablon = open(sys.argv[3], encoding="utf-8").read() if len(sys.argv) > 3 else None
rng = np.random.default_rng(3)
GOMME, KATMAN, BAS, ILERI, BAGLAM = 64, 2, 4, 128, 4096

parcalar = [("<unk>", 0.0, gguf.TokenType.UNKNOWN), ("<s>", 0.0, gguf.TokenType.CONTROL), ("</s>", 0.0, gguf.TokenType.CONTROL)]
parcalar += [(f"<0x{i:02X}>", 0.0, gguf.TokenType.BYTE) for i in range(256)]
harfler = list("abcçdefgğhıijklmnoöprsştuüvyzABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789.,!?:;'\"()<>|_/\n-")
parcalar += [(h, -5.0, gguf.TokenType.NORMAL) for h in harfler]
parcalar += [("▁", -4.0, gguf.TokenType.NORMAL)]
parcalar += [("▁" + s, -3.0, gguf.TokenType.NORMAL) for s in ["merhaba", "köpek", "gel", "git", "ben", "sen", "hav", "evet", "hayır", "bugün", "nasılsın", "iyi", "çok", "bir", "ve"]]
SOZLUK = len(parcalar)

w = gguf.GGUFWriter(cikti, "llama")
w.add_name("kopek-sinama-rastgele")
w.add_context_length(BAGLAM)
w.add_embedding_length(GOMME)
w.add_block_count(KATMAN)
w.add_feed_forward_length(ILERI)
w.add_head_count(BAS)
w.add_layer_norm_rms_eps(1e-5)
w.add_rope_dimension_count(GOMME // BAS)
w.add_file_type(gguf.LlamaFileType.ALL_F32)
w.add_tokenizer_model("llama")
w.add_token_list([p[0] for p in parcalar])
w.add_token_scores([p[1] for p in parcalar])
w.add_token_types([int(p[2]) for p in parcalar])
w.add_bos_token_id(1)
w.add_eos_token_id(2)
w.add_unk_token_id(0)
if sablon:
    w.add_chat_template(sablon)


def agirlik(*boyut, olcek=0.08):
    return (rng.standard_normal(boyut) * olcek).astype(np.float32)


w.add_tensor("token_embd.weight", agirlik(SOZLUK, GOMME, olcek=0.5))
for i in range(KATMAN):
    w.add_tensor(f"blk.{i}.attn_norm.weight", np.ones(GOMME, dtype=np.float32))
    for ad in ["attn_q", "attn_k", "attn_v", "attn_output"]:
        w.add_tensor(f"blk.{i}.{ad}.weight", agirlik(GOMME, GOMME))
    w.add_tensor(f"blk.{i}.ffn_norm.weight", np.ones(GOMME, dtype=np.float32))
    w.add_tensor(f"blk.{i}.ffn_gate.weight", agirlik(ILERI, GOMME))
    w.add_tensor(f"blk.{i}.ffn_down.weight", agirlik(GOMME, ILERI))
    w.add_tensor(f"blk.{i}.ffn_up.weight", agirlik(ILERI, GOMME))
w.add_tensor("output_norm.weight", np.ones(GOMME, dtype=np.float32))
w.add_tensor("output.weight", agirlik(SOZLUK, GOMME, olcek=0.5))
w.write_header_to_file()
w.write_kv_data_to_file()
w.write_tensors_to_file()
w.close()
print(cikti, SOZLUK, "parça")
