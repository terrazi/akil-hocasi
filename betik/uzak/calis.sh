#!/bin/bash
# GitHub makinesinde çalışır: bash calis.sh <parça no> <süre dk>. Depo kopyası /home/claude/dil olarak bağlanır; üretilen sesler + raporlar açık anahtarla şifrelenip cikti/ içine konur.
set -eo pipefail; NO=$1; DK=${2:-300}; D=/home/claude/dil; BAS=$SECONDS; CPU=$(nproc)
cd $D; mkdir -p indir /tmp/kar ders_ses/ses ders_ses/ses_{emma,michael,bella,tr} diyalog/ses cikti; [ -f ders_ses/ses_tr/ses_no.txt ] || printf 1 > ders_ses/ses_tr/ses_no.txt
python3 - "$NO" <<'P'   # hazır sesler boş dosyayla işaretlenir; raporlar boştan başlar
import gzip,json,os,sys,glob
Y='/home/claude/dil/ders_ses/'; k=None
for l in gzip.open(Y+'uzak/var.txt.gz','rt'):
    l=l.strip()
    if l[:1]=='#': k='/home/claude/dil/diyalog/ses/' if l=='#diyalog' else Y+l[1:]+'/'
    elif l: open(k+l+'.mp3','a').close()
[os.remove(f) for f in glob.glob(Y+'rapor_*.json')]
open('/tmp/is.txt','w').write('\n'.join(json.load(open(Y+'uzak/plan.json'))[int(sys.argv[1])])+'\n')
P
G=https://github.com/k2-fsa/sherpa-onnx/releases/download
al() { [ -d indir/$2 ] || { curl -fsSL --retry 5 $G/$1/$2.tar.bz2 | tar xj -C indir; }; }
IS=$(cut -d' ' -f1 /tmp/is.txt | sort -u | tr '\n' ' '); echo "işler: $IS"
if [ -z "$MODEL_VAR" ]; then
  case "$IS" in *ka*) al tts-models vits-piper-ka_GE-natia-medium;; esac
  case "$IS" in *ka*|*tr*) al asr-models sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12;; esac
  case "$IS" in *kaonar*|*tronar*) al asr-models sherpa-onnx-omnilingual-asr-1600-languages-1B-ctc-int8-2025-11-12;; esac
  case "$IS" in *tr*) al tts-models sherpa-onnx-supertonic-3-tts-int8-2026-05-11;; esac
  case "$IS" in *enkis*) al tts-models kokoro-en-v0_19;; esac
  case "$IS" in *enonar2*) al tts-models kokoro-multi-lang-v1_0; al asr-models sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8; al asr-models sherpa-onnx-whisper-small.en;; esac
  case " $IS" in *" ensoz"*|*encum*|*"enonar "*) al tts-models kokoro-multi-lang-v1_0; al asr-models sherpa-onnx-nemo-ctc-en-conformer-small; al asr-models sherpa-onnx-whisper-base.en;; esac
fi
find . -name '*.mp3' -newer /tmp/is.txt -size +0 | head -1; touch /tmp/basla; export PAY=$CPU OLC_T=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
while read -r tur ses ad; do
  [ -z "$tur" ] && continue; KAL=$((DK-(SECONDS-BAS)/60)); [ $KAL -lt 3 ] && { echo "süre bitti"; break; }; q=()
  for i in $(seq 0 $((CPU-1))); do
    case $tur in
      ka) python3 ders_ses/sesle_ders.py ka $ad $KAL $i;;
      enkis) python3 ders_ses/sesle_ders.py en $ad $KAL $i;;
      tr) python3 ders_ses/tr_uret.py $ses $KAL $i $D/ders_ses/$ad;;
      encum) TUR=cumle SES=$ses python3 ders_ses/en_sozcuk.py $D/ders_ses/$ad $KAL $i;;
      enonar) SES=$ses python3 ders_ses/en_onar.py $D/ders_ses/$ad $KAL $i;;   # kuşkulu sözcük onarımı; eski ses burada yok, seçim yerelde (ders_ses/onar_sec.py)
      kaonar) python3 ders_ses/ka_onar2.py ka $D/ders_ses/$ad $i $KAL;;
      tronar) python3 ders_ses/ka_onar2.py tr $D/ders_ses/$ad $i $KAL;;
      enonar2k) TUR=karma python3 ders_ses/en_onar2.py $ses $D/ders_ses/$ad $i $KAL;;
      enonar2c) TUR=cumle python3 ders_ses/en_onar2.py $ses $D/ders_ses/$ad $i $KAL;;
      enonar2) python3 ders_ses/en_onar2.py $ses $D/ders_ses/$ad $i $KAL;;   # kalıp ortasından kesme + güçlü tanıma (27.12)
      ensoz) SES=$ses python3 ders_ses/en_sozcuk.py $D/ders_ses/$ad $KAL $i;;
    esac > /tmp/kar/u$i.txt 2>&1 </dev/null & q+=($!)
  done
  h=0; for p in "${q[@]}"; do wait $p || h=$((h+1)); done
  echo "$((SECONDS-BAS)) sn $tur $ses $ad hata=$h $(grep -oh 'kalan [0-9]*' /tmp/kar/u?.txt | tr '\n' ' ')"; [ $h -gt 0 ] && tail -n 3 /tmp/kar/u?.txt | cut -c1-300
done < /tmp/is.txt
find ders_ses diyalog -name '*.mp3' -size +0 -newer /tmp/basla > /tmp/yeni.txt; ls ders_ses/rapor_*.json >> /tmp/yeni.txt 2>/dev/null || true; ls ders_ses/kusku*/onar_*.json >> /tmp/yeni.txt 2>/dev/null || true; wc -l < /tmp/yeni.txt
openssl rand -hex 32 > /tmp/anahtar; tar cf - -T /tmp/yeni.txt | openssl enc -aes-256-cbc -pbkdf2 -pass file:/tmp/anahtar -out cikti/ses_$NO.bin; openssl pkeyutl -encrypt -pubin -inkey betik/uzak/acik.pem -pkeyopt rsa_padding_mode:oaep -in /tmp/anahtar -out cikti/ses_$NO.key; ls -l cikti
