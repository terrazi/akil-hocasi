# sözcük: yüzey|bağlamdaki anlam|sözlük biçimi/not ; cümle: (metin parçaları, Türkçesi)
KA=dict(dil='ka',ad='Gürcüce',baslik='ნინო და კატა',btr='Nino ve kedi',resim='1f408',c=[
("ნინო|Nino| პატარა|küçük| გოგოა.|kızdır|გოგო (kız) + ა (-dır)","Nino küçük bir kızdır."),
("მას|onun|ის (o), yönelme hâli| ჰყავს|var (canlılar için)|ყოლა: canlı bir şeye sahip olmak| თეთრი|beyaz| კატა.|kedi","Onun beyaz bir kedisi var."),
("კატას|kediye, kedinin|კატა (kedi), yönelme hâli| ჰქვია|adı ... -dır|denir, adlandırılır| ფისო.|Piso|kedinin adı","Kedinin adı Piso."),
("დილით|sabahleyin|დილა (sabah) + ით| ნინო|Nino| ბაღში|bahçeye|ბაღი (bahçe) + ში (içine, içinde)| მიდის.|gidiyor|წასვლა (gitmek)","Sabahleyin Nino bahçeye gidiyor."),
("ფისოც|Piso da|ფისო + ც (de, da)| მასთან|onunla, onun yanında|ის (o) + თან (yanında)| ერთად|birlikte| მიდის.|gidiyor|წასვლა (gitmek)","Piso da onunla birlikte gidiyor."),
("ბაღში|bahçede|ბაღი (bahçe) + ში (içinde)| დიდი|büyük| ხეა.|ağaç var|ხე (ağaç) + ა (-dır)","Bahçede büyük bir ağaç var."),
("ხეზე|ağacın üzerinde|ხე (ağaç) + ზე (üzerinde)| ჩიტი|kuş| ზის.|oturuyor|ჯდომა (oturmak)","Ağacın üzerinde bir kuş oturuyor."),
("კატა|kedi| ჩიტს|kuşa|ჩიტი (kuş), yönelme hâli| უყურებს.|bakıyor|ყურება (bakmak, izlemek)","Kedi kuşa bakıyor."),
("ჩიტი|kuş| მღერის|şarkı söylüyor, ötüyor|სიმღერა (şarkı söylemek)| და|ve| მიფრინავს.|uçup gidiyor|ფრენა (uçmak)","Kuş ötüyor ve uçup gidiyor."),
("ნინო|Nino| იცინის.|gülüyor|სიცილი (gülmek)","Nino gülüyor.")],
o={'მასთან ერთად':'onunla birlikte','დიდი ხეა':'büyük bir ağaç var','თეთრი კატა':'beyaz kedi','პატარა გოგოა':'küçük bir kızdır'})
EN=dict(dil='en',ad='İngilizce',baslik='The Lost Glasses',btr='Kayıp gözlük',resim='1f453',c=[
("Tom|Tom| is|(şimdiki zaman yardımcı fiili)|be| looking|bakıyor|look| for|için| his|onun, kendi| glasses.|gözlük|her zaman çoğul","Tom gözlüğünü arıyor."),
("He|o (erkek)| looks|bakıyor|look| under|altına, altında| the|(belirli tanımlık)|Türkçesi yok| bed.|yatak","Yatağın altına bakıyor."),
("He|o (erkek)| looks|bakıyor|look| behind|arkasına, arkasında| the|(belirli tanımlık)|Türkçesi yok| sofa.|kanepe","Kanepenin arkasına bakıyor."),
("He|o (erkek)| can't|-emez, -amaz|cannot| find|bulmak| them|onları| anywhere.|hiçbir yerde|olumsuz cümlede","Onu hiçbir yerde bulamıyor."),
("He|o (erkek)| asks|soruyor, istiyor|ask| his|onun, kendi| little|küçük| sister|kız kardeş| for|için| help.|yardım","Küçük kız kardeşinden yardım istiyor."),
("She|o (kadın)| looks|bakıyor|look| at|-e, -a| him|ona (erkek)| and|ve| starts|başlıyor|start| to|-mek, -mak| laugh.|gülmek","Kız ona bakıyor ve gülmeye başlıyor."),
("“Tom,|Tom| they|onlar|burada: gözlük| are|-dır (çoğul)|be| on|üzerinde| your|senin| head!”|baş, kafa","“Tom, gözlüğün başının üstünde!”")],
o={'is looking for':'arıyor (look for: aramak)','looking for':'aramak (look for)','looks at':'-e bakıyor (look at)','little sister':'küçük kız kardeş','starts to laugh':'gülmeye başlıyor',"can't find":'bulamıyor'})
def coz(m):   # "yüzey|anlam[|not]" dizisi: sözcükler ayraçtan sonra boşlukla başlar
    t=[]
    for p in m.split('|'):
        if p.startswith(' ') or not t: t.append([p.strip()])
        else: t[-1].append(p)
    return t
