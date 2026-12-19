# Tüm nesneleri ekleme turu (kullanıcı: "resimlerdeki tüm objeler tıklanabilir olmalı")
Araçlar: araclar/izg.py <oda> (ızgara), araclar/ekle.py <oda> <ek.py> (var olan _hat.json'a ekler; KEL -> ek_kelime.json), ek tanımlar araclar/ek/<oda>.py
ek.py biçimi: W,H=1500,1000 ; HAT={nesne: çokgen|[çokgenler]} ; KEL={nesne:(tr,okunus)}
Bitenler (ek turu):
ev-salon, ev-yatak
ev-mutfak
ev-banyo
ev-cocuk
ev-yemek
ev-calisma
ev-bahce
ev-balkon
ev-garaj
ev-giris
ev-camasir
ev-kiler
ev-catikat
ev-bodrum
ev-teras
ev-oyunodasi
ok-kutuphane
is-marangoz
ok-spor
ok-muzik
ok-resim
ev-sera
x-kisbahcesi
x-temizlik
x-bebek
x-misafir
x-utu
x-giris2
x-patio
x-veranda
ok-sinif
ok-kantin
ok-bahce
ok-lab
ok-bilgisayar
ok-revir
demo-yeniden-uretildi 835 nesne, test temiz
akordiyon mekan listesi + temizle eklendi (sablon)
hover ile sesli okuma (EN sonra TR) eklendi (sablon)
gruplu ic ice akordiyon (Ev/Okul/Meslek...) eklendi (sablon+demo3 'g' alani)
yeni tur (2. grup): se-manav se-market se-park se-sokak ok-satranc ok-sahne ok-mudur ok-anaokulu ok-servis ok-koridor -> webp+izgara hazir; hat'lari yazilacak (tumu nesne)
se-manav
se-market
se-park
se-sokak
ok-satranc
ok-sahne
ok-mudur
ok-anaokulu
ok-servis
ok-koridor
demo47 gonderildi
3. tur (2 kafe resmi birebir ayni): se-lokanta se-kafe se-firin se-kasap se-eczane se-hastane se-postane se-banka se-berber (resim berber) -> webp+izgara hazir; hat'lari yazilacak (tumu nesne)
se-lokanta
se-kafe
se-firin
se-kasap
se-eczane
se-hastane
se-postane
se-banka
se-berber
kafe kopyasi cikarildi; yerine se-kitapci resmi geldi -> webp+izgara hazir
se-kitapci
4. tur 10 resim (pazar veteriner kuafor cicekci kirtasiye benzin polis itfaiye avm oyuncakci) -> webp+izgara hazir
se-pazar
se-veteriner
se-kuafor
se-cicekci
se-kirtasiye
se-benzin
se-polis
se-itfaiye
se-avm
se-oyuncakci
demo-67-oda gonderildi
tur5 resim hazirlandi: ul-tren ul-metro ul-otobus se-kutuphanesehir se-stadyum se-cami se-meydan se-koprubasi se-garaj2 se-camasirhane (webp+izgara tamam, nesneler cizilecek)
ul-tren
ul-metro
ul-otobus
se-kutuphanesehir
se-stadyum
se-cami
se-meydan
se-koprubasi
se-garaj2
se-camasirhane
tur6 resim hazirlandi: ul-helikopter ul-vapur se-tren ul-gemi ul-taksi ul-bisiklet ul-araba ul-liman ul-ucak ul-havalimani (16:9, 1536x864, koordinat 1500x844)
ul-helikopter
ul-vapur
se-tren
se-tren-duzeltildi
ul-gemi
ul-taksi
ul-bisiklet
ul-araba
ul-liman
ul-ucak
ul-havalimani
tur7 resim hazirlandi: ul-ambulans do-nehir do-kutup do-col do-selale do-gol do-dag do-orman ul-kamyon ul-balon (3:2, 1536x1024, koordinat 1500x1000)
ul-ambulans
do-nehir
do-kutup
do-col
do-selale
do-gol
do-dag
tur8 resim hazirlandi: do-tarla do-bostan do-zeytinlik do-yayla do-cayir do-piknik do-kamp do-bag do-ciftlik do-magara (3:2, 1536x1024, koordinat 1500x1000)
do-orman
ul-kamyon
ul-balon
do-tarla
do-bostan
do-zeytinlik
do-yayla
do-cayir
tur9 resim hazirlandi: dz-deniz-feneri dz-kayalik dz-mercan dz-balikci dz-ada dz-denizalti dz-plaj do-bataklik do-volkan do-magara2 (3:2, 1536x1024, koordinat 1500x1000)
do-piknik
do-kamp
do-bag
do-ciftlik
do-magara
dz-deniz-feneri
dz-kayalik
dz-mercan
tur10 resim hazirlandi: hv-akvaryum hv-hayvanat hv-at hv-kedi hv-kopekparki hv-ari hv-kus hv-safari hv-ahir hv-kumes
dz-balikci
dz-ada
dz-denizalti
dz-plaj
do-bataklik
do-volkan
do-magara2
hv-akvaryum
hv-hayvanat
hv-at
hv-kedi
hv-kopekparki
hv-ari
hv-kus
hv-safari
hv-ahir
hv-kumes
tur11 resim hazirlandi: hv-kelebek hv-kuslar sp-futbol sp-basketbol sp-havuz sp-tenis sp-buzpateni sp-kayak sp-atletizm sp-bisikletyaris
hv-kelebek
hv-kuslar
sp-futbol
sp-basketbol
sp-havuz
sp-tenis
sp-buzpateni
sp-kayak
sp-atletizm
sp-bisikletyaris
tur12 resim hazirlandi: sp-masa-tenisi sp-voleybol sp-jimnastik sp-okculuk sp-kayikhane sa-muze sa-tiyatro sa-sinema sa-konser sa-galeri
sp-masa-tenisi
sp-voleybol
sp-jimnastik
sp-okculuk
sp-kayikhane
sa-muze
sa-tiyatro
sa-sinema
sa-konser
sa-galeri
tur13 resim hazirlandi: sa-sirk sa-lunapark sa-kukla sa-planetaryum sa-heykel is-insaat is-fabrika is-marangoz(yenilendi) is-tamirci is-terzi
sa-sirk
sa-lunapark
tur14 resim hazirlandi: is-ofis is-firinci is-cilingir is-bahcivan is-ciftci is-balikci is-postaci is-pilot is-asci ku-dogumgunu
sa-kukla
sa-planetaryum
sa-heykel
is-insaat
is-fabrika
is-marangoz(yeni)
tur15 resim hazirlandi: ku-yilbasi ku-bayram ku-mezuniyet ku-piknikgunu ku-karne mv-ilkbahar mv-yaz mv-sonbahar mv-kis mv-yagmur
is-tamirci
is-terzi
ku-yilbasi
ku-bayram
tur16 resim hazirlandi: mv-ruzgar mv-sisli uz-uzay uz-ay uz-rasathane yi-pasta yi-dondurma yi-pizza yi-cay
tur16 eksik resim hazirlandi: yi-kahvalti
ku-mezuniyet
ku-piknikgunu
ku-karne
mv-ilkbahar
mv-yaz
mv-sonbahar
mv-kis
mv-yagmur
ku-dogumgunu
is-ofis
is-firinci
is-cilingir
is-bahcivan
is-ciftci
is-balikci
is-postaci
is-pilot
is-asci
mv-ruzgar
mv-sisli
uz-uzay
uz-ay
uz-rasathane
yi-kahvalti
yi-pasta
yi-dondurma
yi-pizza
yi-cay
ma-sihirli
vu-ilkyardim
ma-uzayussu
ma-define
ma-peri
se-ailelokanta
se-yemekhane
se-manavtezgah
se-kasapdukkan
yi-baliktezgahi
yi-kuruyemis
yi-baharatci
yi-sekerci
do-meyvebahcesi
se-supermarket
do-mangal
do-ailepiknik
vu-hastanekoridor
vu-eczanetezgah
vu-dis
vu-optik
vu-kanbagisi
vu-muayenehane
ul-otobusdurak
ul-peron
se-bayrakmeydan
