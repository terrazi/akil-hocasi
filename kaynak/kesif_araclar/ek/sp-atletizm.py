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
 'sky': [(0,0),(1500,0),(1500,292),(1380,302),(1200,322),(1000,362),(900,368),(700,372),(500,378),(350,350),(250,320),(150,292),(60,242),(0,250)],
 'birds': [kus(380,182,404,201),kus(590,235,610,258),kus(434,297,456,309),kus(630,339,650,353),kus(518,324,532,333)],
 'trees on the left': [
   [(0,225),(60,230),(130,260),(160,330),(160,430),(0,430)],
   [(160,295),(200,290),(215,360),(210,430),(165,430)],
   [(215,355),(270,345),(320,365),(335,420),(300,445),(220,440)],
   [(320,322),(345,318),(375,380),(385,440),(325,440)],
   [(405,345),(445,345),(480,380),(500,440),(410,440)]],
 'trees in the distance': [(500,385),(650,380),(800,390),(900,385),(1000,395),(1000,445),(500,445)],
 'poplar tree': [(835,335),(858,330),(880,380),(878,408),(838,408)],
 'forested hill': [(1050,330),(1200,300),(1350,285),(1500,280),(1500,420),(1050,420)],
 'distant hills': [(730,378),(880,366),(985,376),(985,396),(730,396)],
 'stadium stands': [
   [(0,422),(260,430),(260,492),(0,492)],
   [(260,432),(700,445),(1180,455),(1180,480),(700,490),(260,490)],
   [(1250,422),(1500,420),(1500,497),(1250,497)]],
 'stand roofs': [(0,290),(80,330),(80,370),(0,350)],
 'right stand roof': [(1230,395),(1500,380),(1500,420),(1230,422)],
 'shelter': [(20,495),(60,458),(100,452),(112,500),(112,548),(20,548)],
 'football goal': [(718,458),(805,460),(805,492),(718,492)],
 'high jump mat': [(580,480),(662,480),(664,492),(580,492)],
 'throwing cage': [(915,400),(1005,400),(1005,487),(915,487)],
 'scoreboard clock': elips(1222,440,33,33),
 'clock post': [(1213,470),(1228,470),(1228,590),(1213,590)],
 'clock base': [(1178,575),(1210,575),(1210,596),(1178,596)],
 'corner flag': [(1355,498),(1382,498),(1382,545),(1368,570),(1356,560)],
 'flag pole': [(1378,495),(1390,495),(1390,656),(1378,656)],
 'timekeeper': kisi(1085,470,1158,640),
 'stopwatch': [(1085,508),(1102,508),(1102,548),(1085,548)],
 'timekeeper\'s shoes': [(1100,624),(1152,624),(1152,642),(1100,642)],
 'girl in white': kisi(793,513,842,662),
 'girl in blue': kisi(866,503,937,628),
 'pink running shoes': [R(866,578,890,595),R(908,610,932,628)],
 'boy in white': kisi(670,493,714,602),
 'boy in blue': kisi(575,498,619,609),
 'runners in the distance': [
   R(403,484,423,530),R(431,482,451,532),R(471,482,489,530),R(316,476,326,498),R(326,474,336,496),R(358,470,368,492),
   R(843,474,856,492),R(866,474,879,492)],
 'referee in black': kisi(727,472,750,557),
 'woman with a pink backpack': kisi(76,485,122,612),
 'pink backpack': [(76,505),(100,505),(100,545),(76,545)],
 'man in a white shirt': kisi(110,460,160,627),
 'woman in grey': kisi(158,472,188,532),
 'man in a red shirt': kisi(196,470,228,562),
 'man in grey': kisi(246,474,274,556),
 'child in red': kisi(158,524,198,570),
 'boy in grey': kisi(260,505,292,588),
 'girl sitting on the grass': kisi(208,538,248,592),
 'woman with long hair': kisi(203,563,268,642),
 'woman in pink': kisi(220,573,270,652),
 'man in a grey t-shirt': kisi(228,588,300,702),
 'man with a white cap': kisi(266,618,380,778),
 'white cap': [(318,620),(380,622),(380,650),(318,650)],
 'spectator in black': kisi(262,628,322,748),
 'girl with a ponytail': kisi(298,660,408,872),
 'boy in a blue t-shirt': kisi(342,703,502,932),
 'dog': [(108,590),(140,590),(185,592),(205,620),(195,660),(155,685),(110,683),(115,640)],
 'backpacks': [
   [(188,630),(230,632),(232,688),(190,688)],
   [(208,700),(270,702),(272,748),(210,748)],
   [(203,735),(265,738),(266,778),(205,778)]],
 'water bottles': [
   R(283,780,300,832),R(477,820,500,862),R(358,945,432,980),R(440,758,460,778),R(696,490,712,505)],
 'wooden bench': [(255,785),(330,790),(470,935),(520,1000),(335,1000),(285,900)],
 'running track': [(292,500),(480,495),(1000,617),(1300,682),(1500,714),(1500,1000),(870,1000),(700,862),(520,732),(400,630)],
 'lane lines': [
   tel((480,510),(1500,810),4),tel((460,512),(1500,880),4),tel((430,512),(1180,1000),4),tel((400,512),(1000,1000),4),tel((370,512),(870,1000),4)],
 'track curb': [tel((480,498),(1000,622),7),tel((1000,622),(1500,716),7),tel((300,520),(520,735),8),tel((520,735),(880,1000),8)],
 'lane numbers': [R(540,670,592,692),R(764,648,812,664),R(844,640,892,654)],
 'arrow on the track': [(1175,832),(1260,832),(1260,872),(1175,872)],
 'grass on the left': [(0,500),(290,500),(400,630),(520,735),(700,865),(870,1000),(0,1000)],
 'grass in the middle': [(480,495),(1500,478),(1500,712),(1300,680),(1000,615)],
 'pitch lines': [tel((1000,572),(1500,655),4),tel((1250,620),(1500,700),4)],
}
KEL = {
 'sky':('gökyüzü','skay'),'birds':('kuşlar','börds'),'trees on the left':('soldaki ağaçlar','triiz on dı left'),'trees in the distance':('uzaktaki ağaçlar','triiz in dı distıns'),'poplar tree':('kavak ağacı','poplır tri'),'forested hill':('ormanlık tepe','foristid hil'),
 'distant hills':('uzaktaki tepeler','distınt hilz'),'stadium stands':('stadyum tribünleri','steydiyım stendz'),'stand roofs':('tribün çatısı','stend ruufs'),'right stand roof':('sağdaki tribün çatısı','rayt stend ruuf'),'shelter':('oyuncu kulübesi','şeltır'),
 'football goal':('futbol kalesi','futbol goul'),'high jump mat':('yüksek atlama minderi','hay camp met'),'throwing cage':('atma kafesi','trouing keyc'),'scoreboard clock':('skor saati','skorbord klok'),'clock post':('saat direği','klok poust'),
 'clock base':('saat kaidesi','klok beys'),'corner flag':('köşe bayrağı','kornır fleg'),'flag pole':('bayrak direği','fleg poul'),'timekeeper':('süre tutan antrenör','taymkipır'),'stopwatch':('kronometre','stopvoç'),'timekeeper\'s shoes':('antrenörün ayakkabıları','şuuz'),
 'girl in white':('beyazlı kız','görl in vayt'),'girl in blue':('mavili kız','görl in blu'),'pink running shoes':('pembe koşu ayakkabıları','pink raning şuuz'),'boy in white':('beyazlı çocuk','boy in vayt'),'boy in blue':('mavili çocuk','boy in blu'),
 'runners in the distance':('uzaktaki koşucular','ranırz in dı distıns'),'referee in black':('siyahlı hakem','refıri in blek'),'woman with a pink backpack':('pembe sırt çantalı kadın','vumın vit ı pink bekpek'),'pink backpack':('pembe sırt çantası','pink bekpek'),
 'man in a white shirt':('beyaz gömlekli adam','men in ı vayt şört'),'woman in grey':('gri giyimli kadın','vumın in grey'),'man in a red shirt':('kırmızı gömlekli adam','men in ı red şört'),'man in grey':('gri giyimli adam','men in grey'),
 'child in red':('kırmızılı çocuk','çayld in red'),'boy in grey':('gri giyimli çocuk','boy in grey'),'girl sitting on the grass':('çimde oturan kız','görl siting on dı gras'),'woman with long hair':('uzun saçlı kadın','vumın vit long her'),
 'woman in pink':('pembeli kadın','vumın in pink'),'man in a grey t-shirt':('gri tişörtlü adam','men in ı grey tişört'),'man with a white cap':('beyaz şapkalı adam','men vit ı vayt kep'),'white cap':('beyaz şapka','vayt kep'),
 'spectator in black':('siyahlı seyirci','spektitır in blek'),'girl with a ponytail':('at kuyruklu kız','görl vit ı poniteyl'),'boy in a blue t-shirt':('mavi tişörtlü çocuk','boy in ı blu tişört'),'dog':('köpek','dog'),'backpacks':('sırt çantaları','bekpeks'),
 'water bottles':('su şişeleri','votır botılz'),'wooden bench':('ahşap bank','vudın benç'),'running track':('koşu pisti','raning trek'),'lane lines':('kulvar çizgileri','leyn laynz'),'track curb':('pist kenar taşı','trek körb'),
 'lane numbers':('kulvar numaraları','leyn nambırz'),'arrow on the track':('pistteki ok','erou on dı trek'),'grass on the left':('soldaki çimen','gras on dı left'),'grass in the middle':('ortadaki çim saha','gras in dı midıl'),'pitch lines':('saha çizgileri','piç laynz'),
}
