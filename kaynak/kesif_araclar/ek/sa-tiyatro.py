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
def kisi(x0,y0,x1,y1):
    w=x1-x0; h=y1-y0
    return [(x0+w*0.3,y0),(x0+w*0.7,y0),(x1,y0+h*0.2),(x1-w*0.05,y0+h*0.6),(x1-w*0.2,y1),(x0+w*0.2,y1),(x0+w*0.05,y0+h*0.6),(x0,y0+h*0.2)]
HAT = {
 'upper balcony': [(0,0),(800,0),(790,110),(500,85),(300,60),(0,60)],
 'second balcony': [(0,125),(790,215),(790,292),(500,286),(250,256),(0,222)],
 'balcony audience': [(10,365),(720,400),(720,436),(10,430)],
 'lower balcony wall': [(0,420),(510,430),(510,496),(0,496)],
 'stage lighting rig': [(628,138),(800,170),(800,232),(630,216)],
 'speakers': [R(758,325,796,372),R(738,372,786,446)],
 'exit sign': R(528,326,545,338),
 'red door curtains': [(502,340),(580,340),(580,490),(502,490)],
 'gold stage frame': [[(805,90),(855,100),(850,442),(810,442)],[(810,20),(1380,10),(1360,80),(1300,95),(900,100),(850,100)]],
 'curtain valance': [(850,82),(1000,72),(1200,56),(1330,46),(1370,90),(1300,116),(1100,106),(950,126),(850,126)],
 'left stage curtain': [(845,200),(905,200),(905,445),(845,445)],
 'right stage curtain': [(1340,100),(1420,100),(1500,180),(1500,480),(1340,470)],
 'black backdrop': [(905,118),(1340,102),(1345,450),(905,450)],
 'stage lights': [R(1244,138,1262,149),R(1314,125,1336,136),R(1054,172,1072,181)],
 'stage floor': [(700,440),(1340,450),(1390,490),(1050,502),(740,476)],
 'red drape': [(1125,325),(1200,320),(1200,382),(1170,374),(1135,376)],
 'grey cloth panel': [(1200,318),(1300,320),(1300,400),(1250,400),(1200,386)],
 'wooden table on the stage': [(1095,408),(1226,405),(1228,446),(1095,449)],
 'theatre masks': [R(1165,392,1185,412),R(1186,390,1203,410),R(1202,392,1220,410)],
 'red velvet chair': [(1248,425),(1288,425),(1290,476),(1250,476)],
 'chair behind the actors': [(985,398),(1018,398),(1020,456),(985,456)],
 'double bass': [(1012,340),(1046,340),(1046,412),(1012,412)],
 'actor in a dark vest': kisi(884,340,930,460),
 'actor in a grey coat': kisi(924,330,1014,466),
 'actress in a brown dress': kisi(1004,338,1078,472),
 'actor with a top hat': kisi(1096,320,1150,478),
 'top hat': [(1106,321),(1138,321),(1140,345),(1104,345)],
 'book': R(1085,360,1126,381),
 'actress in a grey dress': kisi(1196,332,1266,484),
 'actress in the back': kisi(1266,342,1310,434),
 'actress behind the group': kisi(1036,334,1068,428),
 'musicians in the orchestra pit': [(1120,495),(1400,495),(1400,670),(1280,665),(1150,600)],
 'music stands': [R(1148,520,1212,550),R(1210,528,1270,568)],
 'violinist': kisi(1168,486,1218,552),
 'second violinist': kisi(1254,498,1308,578),
 'musician in black': kisi(1300,520,1402,662),
 'red and gold chair': [(1305,640),(1350,572),(1405,556),(1405,692)],
 'stage steps': [(1400,545),(1500,540),(1500,680),(1400,640)],
 'red carpet': [(1400,690),(1500,700),(1500,1000),(1080,1000),(1200,930),(1290,830),(1350,740)],
 'guide dog': [(1085,822),(1140,810),(1190,830),(1235,900),(1235,935),(1195,945),(1130,920),(1090,880)],
 'dog\'s harness': [(1088,812),(1120,812),(1130,850),(1095,866)],
 'red collar': [(1145,848),(1160,848),(1160,896),(1145,896)],
 'mother with a bun': kisi(236,600,520,900),
 'child clapping': kisi(350,638,440,792),
 'child\'s hands': [(428,728),(478,728),(478,768),(428,768)],
 'boy in yellow': kisi(198,608,262,728),
 'girl with a ponytail': kisi(168,638,204,704),
 'woman with a baby': kisi(702,632,862,884),
 'baby': kisi(784,672,872,792),
 'grey-haired man': kisi(1068,562,1224,722),
 'woman in a patterned top': kisi(934,596,1088,802),
 'woman with a headscarf': kisi(464,558,530,642),
 'seats in the front': [
   [(245,775),(330,760),(560,920),(590,1000),(400,1000),(300,900)],
   [(420,870),(480,860),(590,930),(590,1000),(420,1000)],
   [(655,725),(760,715),(900,830),(915,1000),(790,1000),(700,900)],
   [(895,665),(1010,660),(1090,750),(1095,950),(1030,950),(950,880)],
   [(1040,628),(1130,625),(1210,700),(1210,782),(1110,782)]],
 'seats in the middle rows': [(100,520),(560,560),(900,610),(900,660),(500,660),(150,640)],
 'audience in the back rows': [(60,450),(800,450),(1000,500),(900,560),(300,560)],
 'people on the left': [(0,640),(190,640),(240,1000),(0,1000)],
 'handbag': [(0,745),(130,735),(140,802),(0,808)],
 'sneakers': [R(520,834,586,882),R(940,856,1002,902),R(900,926,938,948)],
 'wooden floor': [(590,962),(690,900),(800,1000),(600,1000)],
}
KEL = {
 'upper balcony':('üst balkon','apır balkıni'),'second balcony':('ikinci balkon','sekınd balkıni'),'balcony audience':('balkondaki seyirciler','balkıni odiyıns'),'lower balcony wall':('alt balkon duvarı','louır balkıni vol'),
 'stage lighting rig':('sahne ışıklandırma askısı','steyc layting rig'),'speakers':('hoparlörler','spikırz'),'exit sign':('çıkış tabelası','egzit sayn'),'red door curtains':('kırmızı kapı perdeleri','red dor körtınz'),'gold stage frame':('altın sahne çerçevesi','gould steyc freym'),
 'curtain valance':('perde alınlığı','körtın velıns'),'left stage curtain':('soldaki sahne perdesi','left steyc körtın'),'right stage curtain':('sağdaki sahne perdesi','rayt steyc körtın'),'black backdrop':('siyah fon perdesi','blek bekdrop'),
 'stage lights':('sahne ışıkları','steyc layts'),'stage floor':('sahne zemini','steyc flor'),'red drape':('kırmızı drape','red dreyp'),'grey cloth panel':('gri kumaş panel','grey klot penıl'),'wooden table on the stage':('sahnedeki ahşap masa','vudın teybıl on dı steyc'),
 'theatre masks':('tiyatro maskeleri','thiyetır meskz'),'red velvet chair':('kırmızı kadife sandalye','red velvıt çer'),'chair behind the actors':('oyuncuların arkasındaki sandalye','çer'),'double bass':('kontrbas','dabıl beys'),'actor in a dark vest':('koyu yelekli oyuncu','ektır in ı dark vest'),
 'actor in a grey coat':('gri paltolu oyuncu','ektır in ı grey kout'),'actress in a brown dress':('kahverengi elbiseli oyuncu','ektrıs in ı braun dres'),'actor with a top hat':('silindir şapkalı oyuncu','ektır vit ı top het'),'top hat':('silindir şapka','top het'),
 'book':('kitap','buk'),'actress in a grey dress':('gri elbiseli oyuncu','ektrıs in ı grey dres'),'actress in the back':('arkadaki oyuncu','ektrıs in dı bek'),'actress behind the group':('grubun arkasındaki oyuncu','ektrıs'),
 'musicians in the orchestra pit':('orkestra çukuru müzisyenleri','myuzişınz'),'music stands':('nota sehpaları','myuzik stendz'),'violinist':('kemancı','vayılinist'),'second violinist':('ikinci kemancı','sekınd vayılinist'),'musician in black':('siyahlı müzisyen','myuzişın in blek'),
 'red and gold chair':('kırmızı altın sandalye','red end gould çer'),'stage steps':('sahne basamakları','steyc steps'),'red carpet':('kırmızı halı','red karpıt'),'guide dog':('rehber köpek','gayd dog'),'dog\'s harness':('köpeğin tasması','dogz harnıs'),
 'red collar':('kırmızı tasma','red kolır'),'mother with a bun':('topuzlu anne','madır vit ı ban'),'child clapping':('alkışlayan çocuk','çayld klepıng'),'child\'s hands':('çocuğun elleri','çayldz hendz'),'boy in yellow':('sarılı çocuk','boy in yelou'),
 'girl with a ponytail':('at kuyruklu kız','görl vit ı poniteyl'),'woman with a baby':('bebekli kadın','vumın vit ı beybi'),'baby':('bebek','beybi'),'grey-haired man':('gri saçlı adam','greyherd men'),'woman in a patterned top':('desenli kazaklı kadın','vumın in ı petırnd top'),
 'woman with a headscarf':('başörtülü kadın','vumın vit ı hedskarf'),'seats in the front':('öndeki koltuklar','siits in dı frant'),'seats in the middle rows':('orta sıralardaki koltuklar','siits'),'audience in the back rows':('arka sıralardaki seyirciler','odiyıns'),
 'people on the left':('soldaki insanlar','piipıl on dı left'),'handbag':('el çantası','hendbeg'),'sneakers':('spor ayakkabılar','sniikırz'),'wooden floor':('ahşap zemin','vudın flor'),
}
