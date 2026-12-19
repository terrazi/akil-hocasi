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
 'sky': [(0,0),(1500,0),(1500,398),(0,398)],
 'sea': [(0,396),(1500,396),(1500,545),(1400,540),(1200,525),(1000,515),(800,505),(500,498),(0,490)],
 'waves on the shore': [(930,506),(1100,515),(1300,530),(1500,545),(1500,562),(1300,550),(1100,535),(930,520)],
 'coast with trees': [(0,350),(120,368),(300,385),(340,400),(0,402)],
 'seagulls': [kus(1104,374,1156,414),kus(1354,346,1406,382),kus(1044,444,1080,470)],
 'volleyball net': [(78,208),(895,320),(895,440),(78,483)],
 'top net tape': [(65,190),(895,306),(895,328),(70,216)],
 'bottom net tape': [(70,472),(895,436),(895,452),(70,490)],
 'left net post': [(64,198),(86,198),(88,482),(66,482)],
 'antenna on the left': [(118,0),(130,0),(133,200),(120,200)],
 'center pole pad': [(125,208),(147,212),(148,488),(126,488)],
 'right net post': [(915,294),(936,294),(936,555),(918,555)],
 'antenna on the right': [(878,206),(887,206),(888,320),(879,320)],
 'net rope': [tel((0,172),(68,195),4),[(936,325),(952,325),(948,480),(936,480)]],
 'straw umbrellas': [
   [(18,386),(82,388),(88,432),(14,432)],
   [(160,396),(266,400),(268,432),(158,432)],
   [(116,402),(168,404),(168,418),(116,418)]],
 'cream umbrellas': [
   [(374,408),(498,410),(498,446),(374,446)],
   [(745,420),(880,422),(882,465),(745,465)],
   [(1380,402),(1500,402),(1500,460),(1380,460)]],
 'umbrella pole on the right': [(1476,455),(1490,455),(1492,592),(1478,592)],
 'sunbeds': [(0,448),(215,458),(222,525),(0,538)],
 'people on the beach on the left': [R(28,456,58,498),R(86,448,120,472),R(168,452,192,472)],
 'woman sitting on the towel': kisi(440,474,498,528),
 'person in the chair under the umbrella': kisi(366,478,418,525),
 'green beach chair': [(358,478),(395,478),(398,522),(358,522)],
 'bag on the sand': [(338,498),(366,498),(366,524),(338,524)],
 'fluffy beach bag': [(645,520),(682,520),(682,552),(645,552)],
 'man sitting on the sand': kisi(683,476,742,534),
 'woman sitting on the sand': kisi(738,482,797,534),
 'cooler box': [(800,523),(848,523),(848,560),(800,560)],
 'water bottles on the cooler': [R(812,540,822,558)],
 'beach towels': [
   [(608,545),(800,548),(800,562),(608,560)],
   [(1035,575),(1200,583),(1200,600),(1035,592)],
   [(438,520),(492,520),(492,528),(438,528)]],
 'referee': kisi(948,402,1014,502),
 'referee\'s whistle': [R(968,420,980,432)],
 'golden dog': [(1085,553),(1120,543),(1150,545),(1168,565),(1165,598),(1100,598),(1085,580)],
 'woman in a beach chair': kisi(1298,482,1374,612),
 'man in a beach chair': kisi(1384,488,1476,620),
 'beach chairs': [[(1288,510),(1372,510),(1372,610),(1288,610)],[(1378,545),(1476,545),(1476,620),(1378,620)]],
 'blue water bottle': [(1376,578),(1390,578),(1390,615),(1376,615)],
 'yellow bag': [(1478,583),(1500,583),(1500,612),(1478,612)],
 'player in a black tank top': kisi(213,413,320,710),
 'black tank top': [(218,462),(296,462),(296,568),(220,568)],
 'black shorts': [(222,566),(296,566),(294,610),(224,610)],
 'sunglasses': [R(264,430,293,443),R(536,422,563,433),R(1199,449,1232,463),R(942,520,968,540)],
 'player in a white tank top': kisi(499,410,584,642),
 'white tank top': [(505,448),(570,448),(572,530),(508,530)],
 'black shorts of the second player': [(510,526),(575,526),(572,566),(512,566)],
 'player digging the ball': kisi(836,500,1202,822),
 'white tank top of the digger': [(947,558),(1062,558),(1062,700),(950,690)],
 'black shorts of the digger': [(940,678),(1078,678),(1076,752),(942,748)],
 'outstretched arms': [(838,540),(965,545),(965,602),(840,572)],
 'volleyball': elips(880,479,26,26),
 'player in a grey t-shirt': kisi(1185,432,1322,738),
 'ponytail': [(1236,436),(1264,448),(1262,492),(1238,486)],
 'grey t-shirt': [(1208,482),(1290,482),(1290,584),(1212,584)],
 'black shorts of the woman': [(1216,576),(1290,576),(1288,614),(1218,614)],
 'bare feet': [R(1190,700,1222,722),R(1298,710,1322,737),R(216,694,302,714),R(930,796,968,818)],
 'blue court line': [
   [(0,778),(80,798),(300,872),(520,962),(604,1000),(572,1000),(300,918),(0,810)],
   tel((1050,618),(1500,668),6),tel((0,588),(480,550),4)],
 'shadows of the players': [elips(560,828,52,16),[(640,812),(980,838),(1100,862),(900,872),(700,850)]],
 'sand': [(0,540),(500,505),(1000,570),(1300,620),(1500,620),(1500,1000),(0,1000)],
}
KEL = {
 'sky':('gökyüzü','skay'),'sea':('deniz','sii'),'waves on the shore':('kıyıdaki dalgalar','veyvz on dı şor'),'coast with trees':('ağaçlı kıyı','koust vit triiz'),'seagulls':('martılar','siigalz'),'volleyball net':('voleybol filesi','volibol net'),
 'top net tape':('file üst bandı','top net teyp'),'bottom net tape':('file alt bandı','batım net teyp'),'left net post':('soldaki file direği','left net poust'),'antenna on the left':('soldaki anten','entenı'),'center pole pad':('direk koruması','sentır poul ped'),
 'right net post':('sağdaki file direği','rayt net poust'),'antenna on the right':('sağdaki anten','entenı'),'net rope':('file ipi','net roup'),'straw umbrellas':('hasır şemsiyeler','stro ambrelaz'),'cream umbrellas':('krem rengi şemsiyeler','kriim ambrelaz'),
 'umbrella pole on the right':('sağdaki şemsiye direği','ambrela poul'),'sunbeds':('şezlonglar','sanbedz'),'people on the beach on the left':('soldaki plaj insanları','piipıl on dı biiç'),'woman sitting on the towel':('havluda oturan kadın','vumın siting on dı tauıl'),
 'person in the chair under the umbrella':('şemsiye altındaki sandalyede oturan kişi','pörsın in dı çer'),'green beach chair':('yeşil plaj sandalyesi','griin biiç çer'),'bag on the sand':('kumdaki çanta','beg on dı send'),'fluffy beach bag':('tüylü plaj çantası','falfi biiç beg'),
 'man sitting on the sand':('kumda oturan adam','men siting on dı send'),'woman sitting on the sand':('kumda oturan kadın','vumın siting on dı send'),'cooler box':('buzluk','kulır boks'),'water bottles on the cooler':('buzluktaki su şişeleri','votır botılz'),
 'beach towels':('plaj havluları','biiç tauılz'),'referee':('hakem','refıri'),'referee\'s whistle':('hakemin düdüğü','refırız visıl'),'golden dog':('sarı köpek','gouldın dog'),'woman in a beach chair':('plaj sandalyesindeki kadın','vumın in ı biiç çer'),
 'man in a beach chair':('plaj sandalyesindeki adam','men in ı biiç çer'),'beach chairs':('plaj sandalyeleri','biiç çerz'),'blue water bottle':('mavi su şişesi','blu votır botıl'),'yellow bag':('sarı çanta','yelou beg'),
 'player in a black tank top':('siyah atletli oyuncu','pleyır in ı blek tenk top'),'black tank top':('siyah atlet','blek tenk top'),'black shorts':('siyah şort','blek şorts'),'sunglasses':('güneş gözlükleri','sanglasız'),
 'player in a white tank top':('beyaz atletli oyuncu','pleyır in ı vayt tenk top'),'white tank top':('beyaz atlet','vayt tenk top'),'black shorts of the second player':('ikinci oyuncunun siyah şortu','blek şorts'),'player digging the ball':('topu karşılayan oyuncu','pleyır diging dı bol'),
 'white tank top of the digger':('oyuncunun beyaz atleti','vayt tenk top'),'black shorts of the digger':('oyuncunun siyah şortu','blek şorts'),'outstretched arms':('uzatılmış kollar','autstreçt armz'),'volleyball':('voleybol topu','volibol'),
 'player in a grey t-shirt':('gri tişörtlü oyuncu','pleyır in ı grey tişört'),'ponytail':('at kuyruğu','poniteyl'),'grey t-shirt':('gri tişört','grey tişört'),'black shorts of the woman':('kadının siyah şortu','blek şorts'),
 'bare feet':('çıplak ayaklar','ber fiit'),'blue court line':('mavi saha çizgisi','blu kort layn'),'shadows of the players':('oyuncuların gölgeleri','pleyırz şedouz'),'sand':('kum','send'),
}
