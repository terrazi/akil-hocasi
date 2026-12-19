W, H = 1500, 1000
import math
def elips(cx, cy, rx, ry, n=16, ang=0):
    a=math.radians(ang); out=[]
    for i in range(n):
        t=2*math.pi*i/n; x=rx*math.cos(t); y=ry*math.sin(t)
        out.append((round(cx+x*math.cos(a)-y*math.sin(a)), round(cy+x*math.sin(a)+y*math.cos(a))))
    return out
def R(x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def tel(a,b,w=5): return [(a[0],a[1]-w),(b[0],b[1]-w),(b[0],b[1]+w),(a[0],a[1]+w)]
def kus(x0,y0,x1,y1): return [(x0,(y0+y1)//2),((x0+x1)//2,y0),(x1,(y0+y1)//2),((x0+x1)//2,y1)]
def kisi(x0,y0,x1,y1):
    w=x1-x0; h=y1-y0
    return [(x0+w*0.3,y0),(x0+w*0.7,y0),(x1,y0+h*0.2),(x1-w*0.05,y0+h*0.6),(x1-w*0.2,y1),(x0+w*0.2,y1),(x0+w*0.05,y0+h*0.6),(x0,y0+h*0.2)]
HAT = {
 'sky': [(0,0),(1500,0),(1500,350),(1230,365),(1100,350),(900,335),(700,288),(520,238),(420,238),(300,205),(150,182),(0,168)],
 'sun': elips(1110,145,78,78,20),
 'birds': [kus(936,200,962,219),kus(1306,176,1332,187)],
 'snowy mountains': [
   [(0,172),(150,182),(300,205),(420,238),(520,238),(700,290),(850,312),(1000,345),(900,385),(700,335),(500,345),(300,335),(0,355)],
   [(1230,378),(1300,352),(1400,360),(1500,350),(1500,402),(1230,402)]],
 'pine forest': [
   [(0,215),(60,225),(150,265),(250,300),(340,330),(330,470),(0,470)],
   [(520,320),(600,310),(700,340),(780,400),(780,480),(520,480)],
   [(900,350),(1100,360),(1300,380),(1500,380),(1500,510),(1230,520),(900,480)]],
 'big pine tree': [(115,350),(200,290),(280,370),(300,470),(260,520),(150,520),(115,440)],
 'pine trunk': [(200,500),(222,500),(222,552),(200,552)],
 'ski lift towers': [
   [(395,290),(415,290),(415,345),(395,345)],
   [(470,308),(505,308),(500,378),(482,378)],
   [(955,412),(1000,412),(1000,500),(972,560),(950,560)],
   [(1258,525),(1292,525),(1292,592),(1258,592)],
   [(264,190),(306,190),(306,212),(264,212)]],
 'tower base': [(950,530),(972,530),(972,560),(950,560)],
 'lift cable': [tel((790,395),(960,420),3),tel((1000,460),(1200,520),3),tel((1200,525),(1290,545),3)],
 'chairlift chairs': [
   [(830,425),(860,425),(860,458),(830,458)],
   [(864,420),(890,420),(890,452),(864,452)],
   [(975,466),(1002,466),(1002,492),(975,492)],
   [(1060,505),(1092,505),(1092,547),(1060,547)],
   [(1170,555),(1198,555),(1198,580),(1170,580)]],
 'top lift station': [(1290,515),(1372,515),(1372,565),(1290,565)],
 'distant skiers': [
   R(342,378,352,392),R(364,390,374,402),R(360,420,370,438),R(386,406,396,420),R(428,444,440,468),R(466,426,476,444),
   R(482,468,494,492),R(528,504,544,538),R(575,486,585,500),R(655,520,670,554),R(798,545,812,585),R(836,504,850,518),
   R(910,478,920,492),R(840,505,850,518)],
 'ski slope': [(0,500),(300,335),(500,345),(700,335),(900,385),(1000,480),(1260,520),(1500,520),(1500,1000),(0,1000)],
 'ski tracks': [(280,502),(420,505),(435,572),(280,570)],
 'safety netting': [(925,535),(1000,545),(1262,580),(1262,602),(1000,572),(925,556)],
 'wooden lodge': [(1430,420),(1500,415),(1500,560),(1430,560)],
 'lodge roof with snow': [(1430,425),(1500,418),(1500,472),(1432,478)],
 'cafe building': [(1320,520),(1500,500),(1500,605),(1320,612)],
 'crowd on the terrace': [(1000,572),(1500,600),(1500,690),(1000,690)],
 'wooden tables': [
   [(1000,672),(1090,675),(1090,745),(1000,742)],
   [(1090,700),(1230,705),(1235,790),(1100,792)],
   [(1243,742),(1500,740),(1500,800),(1250,800),(1330,880),(1310,885),(1243,800)]],
 'wooden benches': [
   [(1100,730),(1220,735),(1235,800),(1110,800)],
   [(1340,810),(1500,815),(1500,905),(1380,915)],
   [(1060,740),(1100,745),(1120,795),(1070,795)]],
 'man in black at the table': [(1223,660),(1255,655),(1290,672),(1300,740),(1300,830),(1235,830),(1222,730)],
 'drink': [(1302,728),(1318,728),(1318,752),(1302,752)],
 'woman with sunglasses': [(1308,668),(1335,660),(1360,680),(1362,770),(1310,770)],
 'woman in a red jacket': [(1340,700),(1360,660),(1395,660),(1430,690),(1445,780),(1420,845),(1345,840)],
 'white beanie': [(1358,655),(1398,655),(1400,695),(1360,695)],
 'people at the table behind': [
   [(1065,645),(1100,640),(1110,740),(1065,740)],
   [(1128,648),(1190,645),(1200,740),(1130,740)]],
 'dog': [(1090,820),(1105,795),(1140,800),(1170,830),(1250,840),(1300,865),(1305,905),(1240,915),(1170,880),(1095,880)],
 'snowman': [(828,725),(850,715),(885,722),(905,760),(900,820),(910,885),(830,890),(828,800)],
 'carrot nose': [(840,737),(856,740),(852,745),(838,744)],
 'girl in a colorful jacket': [(768,745),(790,698),(830,695),(850,725),(855,790),(838,860),(775,870),(770,800)],
 'pink helmet': elips(822,715,25,22),
 'colorful jacket': [(768,725),(850,722),(858,790),(772,795)],
 'pink ski pants': [(772,790),(822,790),(818,850),(776,852)],
 'man in a red jacket': [(884,675),(905,660),(940,670),(995,690),(995,775),(990,840),(900,842),(920,775),(890,720)],
 'red jacket': [(885,678),(995,690),(995,775),(915,775)],
 'goggles': [R(880,688,902,703),R(580,670,614,690),R(1360,690,1396,700)],
 'helmets': [
   elips(204,595,14,13),elips(248,630,13,12),elips(400,688,26,20),elips(598,675,22,22),elips(902,688,20,17)],
 'man in a blue jacket': [(160,630),(180,590),(220,585),(240,625),(240,665),(215,715),(160,715)],
 'blue jacket': [(165,600),(240,628),(238,668),(168,668)],
 'child in a navy jacket': [(222,640),(240,620),(262,625),(280,665),(275,725),(226,722)],
 'lime green ski pants': [(228,678),(272,678),(274,720),(230,720)],
 'woman in a pink jacket': [(350,620),(365,585),(395,585),(418,640),(420,700),(375,810),(350,810)],
 'pink jacket': [(350,615),(418,640),(415,700),(352,700)],
 'white beanie of the woman': [(362,583),(392,583),(392,615),(362,615)],
 'child in a blue and yellow jacket': [(355,740),(378,675),(425,672),(447,740),(430,800),(425,905),(358,905),(355,820)],
 'blue and yellow jacket': [(355,712),(447,722),(445,800),(358,802)],
 'man in an olive jacket': [(448,640),(480,578),(515,576),(550,640),(555,730),(540,845),(470,845),(465,730)],
 'black beanie': [(480,575),(516,575),(516,607),(480,607)],
 'olive jacket': [(448,607),(555,607),(555,730),(450,730)],
 'girl in a colorful ski jacket': [(552,720),(580,660),(618,658),(638,700),(635,775),(627,845),(572,845),(570,775)],
 'colorful ski jacket': [(550,697),(635,697),(635,776),(552,776)],
 'pink ski pants of the girl': [(572,775),(627,775),(627,845),(572,845)],
 'skier in a red jacket': [(700,600),(715,582),(735,590),(738,655),(715,660),(702,650)],
 'skier in the middle': [(585,565),(598,560),(610,575),(612,610),(588,610)],
 'standing people': [
   [(836,582),(865,582),(865,670),(836,670)],
   [(856,590),(885,590),(885,680),(856,680)],
   [(888,582),(915,582),(915,668),(888,668)],
   [(910,590),(948,590),(948,672),(910,672)],
   [(963,585),(1000,585),(1000,692),(963,692)],
   [(1020,585),(1055,585),(1055,662),(1020,662)],
   [(1050,575),(1075,575),(1075,622),(1050,622)],
   [(1100,590),(1130,590),(1130,652),(1100,652)]],
 'backpacks': [R(964,595,991,642),R(1018,592,1050,640),R(470,618,540,642)],
 'ski poles': [
   R(126,660,134,710),R(316,690,326,812),R(438,776,448,915),R(692,628,700,682),R(742,632,750,662),R(268,690,274,718)],
 'skis': [
   tel((140,718),(285,730),6),tel((270,830),(465,805),6),tel((305,938),(450,880),6),tel((345,945),(480,885),6),
   tel((562,885),(595,860),5),tel((600,865),(625,848),5),tel((895,890),(1030,860),6)],
 'ski boots': [
   R(343,795,366,816),R(345,898,378,922),R(470,838,500,870),R(505,838,537,870),R(570,845,592,872),R(598,842,622,868),
   R(905,840,960,868),R(950,842,992,872),R(772,850,812,870)],
}
KEL = {
 'sky':('gökyüzü','skay'),'sun':('güneş','san'),'birds':('kuşlar','börds'),'snowy mountains':('karlı dağlar','snoui mauntınz'),'pine forest':('çam ormanı','payn forıst'),'big pine tree':('büyük çam ağacı','big payn tri'),'pine trunk':('çam gövdesi','payn trank'),
 'ski lift towers':('teleferik direkleri','ski lift tauırz'),'tower base':('direk tabanı','tauır beys'),'lift cable':('teleferik kablosu','lift keybıl'),'chairlift chairs':('telesiyej koltukları','çerlift çerz'),'top lift station':('üst istasyon','top lift steyşın'),
 'distant skiers':('uzaktaki kayakçılar','distınt skiırz'),'ski slope':('kayak pisti','ski sloup'),'ski tracks':('kayak izleri','ski treks'),'safety netting':('güvenlik filesi','seyfti neting'),'wooden lodge':('ahşap dağ evi','vudın loc'),
 'lodge roof with snow':('karlı çatı','loc ruuf vit snou'),'cafe building':('kafe binası','kefey bilding'),'crowd on the terrace':('terastaki kalabalık','kraud on dı teras'),'wooden tables':('ahşap masalar','vudın teybılz'),'wooden benches':('ahşap banklar','vudın benciz'),
 'man in black at the table':('masadaki siyahlı adam','men in blek et dı teybıl'),'drink':('içecek','drink'),'woman with sunglasses':('güneş gözlüklü kadın','vumın vit sanglasız'),'woman in a red jacket':('kırmızı montlu kadın','vumın in ı red cekıt'),
 'white beanie':('beyaz bere','vayt biini'),'people at the table behind':('arkadaki masadaki insanlar','piipıl'),'dog':('köpek','dog'),'snowman':('kardan adam','snouvmen'),'carrot nose':('havuç burun','kerıt nouz'),'girl in a colorful jacket':('renkli montlu kız','görl in ı kalırfıl cekıt'),
 'pink helmet':('pembe kask','pink helmıt'),'colorful jacket':('renkli mont','kalırfıl cekıt'),'pink ski pants':('pembe kayak pantolonu','pink ski pents'),'man in a red jacket':('kırmızı montlu adam','men in ı red cekıt'),'red jacket':('kırmızı mont','red cekıt'),
 'goggles':('kayak gözlükleri','goglz'),'helmets':('kasklar','helmıts'),'man in a blue jacket':('mavi montlu adam','men in ı blu cekıt'),'blue jacket':('mavi mont','blu cekıt'),'child in a navy jacket':('lacivert montlu çocuk','çayld in ı neyvi cekıt'),
 'lime green ski pants':('limon yeşili kayak pantolonu','laym griin ski pents'),'woman in a pink jacket':('pembe montlu kadın','vumın in ı pink cekıt'),'pink jacket':('pembe mont','pink cekıt'),'white beanie of the woman':('kadının beyaz beresi','vayt biini'),
 'child in a blue and yellow jacket':('mavi sarı montlu çocuk','çayld in ı blu end yelo cekıt'),'blue and yellow jacket':('mavi sarı mont','blu end yelo cekıt'),'man in an olive jacket':('zeytin yeşili montlu adam','men in ın olıv cekıt'),
 'black beanie':('siyah bere','blek biini'),'olive jacket':('zeytin yeşili mont','olıv cekıt'),'girl in a colorful ski jacket':('renkli kayak montlu kız','görl in ı kalırfıl ski cekıt'),'colorful ski jacket':('renkli kayak montu','kalırfıl ski cekıt'),
 'pink ski pants of the girl':('kızın pembe kayak pantolonu','pink ski pents'),'skier in a red jacket':('kırmızı montlu kayakçı','skiır in ı red cekıt'),'skier in the middle':('ortadaki kayakçı','skiır in dı midıl'),'standing people':('ayakta duran insanlar','standing piipıl'),
 'backpacks':('sırt çantaları','bekpeks'),'ski poles':('kayak batonları','ski poulz'),'skis':('kayaklar','skiiz'),'ski boots':('kayak botları','ski buuts'),
}
