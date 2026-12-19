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
HAT = {
 'sky': [(0,0),(1500,0),(1500,225),(1320,225),(1210,260),(1060,330),(950,320),(850,290),(760,200),(650,190),(560,250),(450,330),(250,240),(120,190),(0,200)],
 'flying birds': [kus(262,113,294,131),kus(1033,170,1077,200),kus(866,320,892,342),kus(398,256,416,268)],
 'trees on the left': [(0,200),(120,185),(250,240),(380,330),(560,330),(560,420),(500,500),(0,500)],
 'large tree in the middle': [(580,230),(700,185),(800,240),(860,330),(860,420),(850,520),(700,545),(600,520),(560,400)],
 'trees on the right': [
   [(850,380),(950,330),(1060,350),(1060,520),(850,520)],
   [(1060,350),(1130,330),(1200,380),(1200,500),(1060,500)],
   [(1310,240),(1380,225),(1450,260),(1500,300),(1500,560),(1310,560),(1300,380)]],
 'pine trees': [
   [(1170,330),(1215,245),(1255,300),(1290,360),(1280,500),(1170,500)],
   [(370,430),(420,410),(490,440),(490,500),(370,500)],
   [(450,350),(520,335),(560,400),(540,490),(450,490)]],
 'chain-link fence': [(0,378),(250,402),(500,412),(650,440),(650,498),(0,498)],
 'fence posts': [
   [(112,395),(126,395),(126,600),(112,600)],
   [(262,400),(276,400),(276,595),(262,595)],
   [(488,408),(502,408),(502,600),(488,600)]],
 'backboard': [(535,325),(640,325),(640,415),(535,415)],
 'backboard square': [(568,365),(602,365),(602,397),(568,397)],
 'hoop': [(540,396),(592,396),(595,410),(540,410)],
 'net': [(545,408),(590,408),(582,438),(555,438)],
 'basketball pole': [(625,405),(655,405),(655,635),(625,635)],
 'pole arm': [(605,402),(655,402),(655,425),(605,425)],
 'floodlight': [(565,268),(628,268),(628,295),(565,295)],
 'light pole': [(594,290),(608,290),(608,325),(594,325)],
 'basketball': elips(600,442,13,13),
 'jumping player': [(545,490),(555,480),(575,480),(582,455),(610,452),(612,470),(600,500),(598,560),(600,640),(580,665),(552,662),(550,600)],
 'jumping player\'s white shirt': [(548,500),(598,500),(600,555),(548,556)],
 'jumping player\'s shorts': [(550,552),(600,552),(598,592),(552,592)],
 'player in black': [(418,560),(440,510),(478,508),(500,545),(515,620),(500,700),(492,765),(435,770),(440,690),(425,610)],
 'black t-shirt': [(418,545),(498,545),(515,625),(425,640)],
 'black shorts': [
   [(440,640),(488,640),(488,690),(440,690)],
   [(755,578),(792,578),(792,606),(755,606)],
   [(605,602),(648,602),(648,636),(605,636)]],
 'player in white at the left': [(165,610),(200,532),(235,532),(250,600),(248,650),(262,700),(272,712),(240,712),(215,690),(195,718),(162,718),(178,660)],
 'white t-shirt': [
   [(188,562),(248,562),(250,622),(188,622)],
   [(305,545),(336,545),(340,580),(305,580)]],
 'striped shorts': [(190,620),(246,620),(246,652),(190,652)],
 'second player in white': [(285,630),(305,525),(335,522),(345,580),(340,610),(330,650),(300,650)],
 'player in black and purple': [(322,655),(355,508),(385,505),(400,560),(393,625),(390,670),(335,670)],
 'purple shorts': [(355,598),(393,598),(393,625),(355,625)],
 'grey t-shirt player': [(417,545),(435,508),(455,508),(458,560),(450,650),(425,650)],
 'referee': [(750,540),(762,522),(785,522),(796,550),(795,600),(790,650),(760,652),(752,600)],
 'player in grey': [(601,560),(612,522),(636,522),(650,550),(652,610),(660,680),(605,685),(605,620)],
 'grey t-shirt': [(603,547),(650,547),(652,610),(605,610)],
 'sneakers': [
   [(162,700),(196,700),(196,720),(162,720)],
   [(240,695),(276,695),(276,714),(240,714)],
   [(432,752),(470,752),(470,772),(432,772)],
   [(467,732),(493,732),(493,752),(467,752)],
   [(550,632),(578,632),(578,662),(550,662)],
   [(603,668),(630,668),(630,685),(603,685)],
   [(640,664),(665,664),(665,680),(640,680)]],
 'woman on the bench': [(825,550),(850,545),(872,560),(872,625),(840,625),(828,600)],
 'park bench': [(822,568),(900,572),(940,580),(940,625),(830,625)],
 'girl in plaid': [(955,535),(975,535),(980,580),(958,580)],
 'boy in white': [(968,545),(990,538),(1010,552),(1010,630),(975,630)],
 'boy in red': [(1012,555),(1030,550),(1045,568),(1045,625),(1015,625)],
 'boy in blue': [(1047,550),(1070,548),(1085,570),(1085,640),(1050,640)],
 'woman in green': [(1148,545),(1170,540),(1188,560),(1185,650),(1148,650)],
 'boy in a white t-shirt': [(1190,552),(1210,548),(1225,570),(1225,625),(1195,625)],
 'man in black': [(1232,540),(1262,538),(1280,570),(1280,640),(1235,640)],
 'standing boy': [(1322,528),(1345,525),(1355,560),(1352,672),(1325,672)],
 'dog': [(1172,628),(1210,615),(1250,625),(1290,655),(1280,670),(1200,668),(1172,650)],
 'backpack': [(1280,580),(1308,580),(1310,615),(1282,615)],
 'handbag': [(1120,590),(1146,590),(1146,612),(1120,612)],
 'stone wall': [(650,585),(900,590),(1200,600),(1500,605),(1500,655),(1200,655),(900,632),(650,612)],
 'sports bag': [(935,735),(985,735),(1035,745),(1035,790),(985,790),(935,780)],
 'water bottles': [
   [(910,745),(925,745),(925,792),(910,792)],
   [(930,745),(944,745),(944,795),(930,795)],
   [(945,752),(960,752),(960,795),(945,795)],
   [(968,760),(982,760),(982,794),(968,794)],
   [(1045,740),(1060,740),(1060,768),(1045,768)]],
 'pigeons': [
   [(1273,715),(1315,712),(1318,740),(1275,740)],
   [(1425,728),(1465,730),(1467,755),(1427,755)],
   [(1338,683),(1368,683),(1368,708),(1338,708)],
   [(1195,775),(1250,778),(1250,815),(1198,815)],
   [(1345,818),(1385,818),(1385,865),(1348,865)],
   [(1452,660),(1476,660),(1476,674),(1452,674)]],
 'lamp post': [(874,395),(890,395),(890,545),(874,545)],
 'wooden tree guards': [
   [(1343,512),(1357,512),(1357,600),(1343,600)],
   [(1405,510),(1420,510),(1420,590),(1405,590)]],
 'people in the distance': [(960,495),(1500,495),(1500,525),(960,525)],
 'path in the park': [(800,522),(1000,520),(1500,570),(1500,605),(1200,580),(800,540)],
 'court': [(0,615),(650,615),(900,632),(1235,690),(900,870),(500,1000),(0,1000)],
 'painted area': [(145,668),(400,640),(600,625),(850,665),(900,700),(600,722),(400,712)],
 'three-point line': [
   tel((30,722),(200,745),5),tel((200,745),(450,757),5),tel((450,757),(650,748),5),tel((650,748),(850,718),5),tel((850,718),(1075,683),5)],
 'court boundary lines': [
   tel((1235,690),(900,805),5),tel((900,805),(480,1000),6),
   tel((650,640),(1160,690),4)],
 'pink court edge': [(900,870),(1235,690),(1240,710),(1180,770),(700,1000),(500,1000)],
 'grass': [(900,700),(1235,700),(1500,640),(1500,1000),(700,1000),(900,880)],
 'grass behind the fence': [(0,500),(500,500),(660,520),(660,600),(0,600)],
 'distant buildings': [
   [(340,342),(378,345),(378,375),(340,375)],
   [(1280,372),(1312,372),(1312,400),(1280,400)]],
}
KEL = {
 'sky':('gökyüzü','skay'),'flying birds':('uçan kuşlar','flaying börds'),'trees on the left':('soldaki ağaçlar','triiz on dı left'),'large tree in the middle':('ortadaki büyük ağaç','larc tri in dı midıl'),'trees on the right':('sağdaki ağaçlar','triiz on dı rayt'),
 'pine trees':('çam ağaçları','payn triiz'),'chain-link fence':('tel örgü çit','çeyn link fens'),'fence posts':('çit direkleri','fens pousts'),'backboard':('pota tablası','bekbord'),'backboard square':('tabladaki kare','bekbord skver'),
 'hoop':('pota çemberi','huup'),'net':('pota filesi','net'),'basketball pole':('pota direği','basketbol poul'),'pole arm':('direk kolu','poul arm'),'floodlight':('projektör','flaadlayt'),'light pole':('aydınlatma direği','layt poul'),
 'basketball':('basketbol topu','basketbol'),'jumping player':('zıplayan oyuncu','campıng pleyır'),'jumping player\'s white shirt':('zıplayan oyuncunun beyaz tişörtü','vayt şört'),'jumping player\'s shorts':('zıplayan oyuncunun şortu','şorts'),
 'player in black':('siyahlı oyuncu','pleyır in blek'),'black t-shirt':('siyah tişört','blek tişört'),'black shorts':('siyah şortlar','blek şorts'),'player in white at the left':('soldaki beyazlı oyuncu','pleyır in vayt'),
 'white t-shirt':('beyaz tişörtler','vayt tişörts'),'striped shorts':('çizgili şort','straypt şorts'),'second player in white':('ikinci beyazlı oyuncu','sekınd pleyır in vayt'),'player in black and purple':('siyah mor giyimli oyuncu','pleyır in blek end pörpıl'),
 'purple shorts':('mor şort','pörpıl şorts'),'grey t-shirt player':('gri tişörtlü oyuncu','grey tişört pleyır'),'referee':('hakem','refıri'),'player in grey':('gri giyimli oyuncu','pleyır in grey'),'grey t-shirt':('gri tişört','grey tişört'),
 'sneakers':('spor ayakkabılar','sniikırz'),'woman on the bench':('bankta oturan kadın','vumın on dı benç'),'park bench':('park bankı','park benç'),'girl in plaid':('ekose giyimli kız','görl in pled'),'boy in white':('beyazlı çocuk','boy in vayt'),
 'boy in red':('kırmızılı çocuk','boy in red'),'boy in blue':('mavili çocuk','boy in blu'),'woman in green':('yeşilli kadın','vumın in griin'),'boy in a white t-shirt':('beyaz tişörtlü çocuk','boy in ı vayt tişört'),
 'man in black':('siyahlı adam','men in blek'),'standing boy':('ayakta duran çocuk','standing boy'),'dog':('köpek','dog'),'backpack':('sırt çantası','bekpek'),'handbag':('el çantası','hendbeg'),'stone wall':('taş duvar','stoun vol'),
 'sports bag':('spor çantası','sports beg'),'water bottles':('su şişeleri','votır botılz'),'pigeons':('güvercinler','picınz'),'lamp post':('lamba direği','lemp poust'),'wooden tree guards':('ağaç destekleri','vudın tri gardz'),
 'people in the distance':('uzaktaki insanlar','piipıl in dı distıns'),'path in the park':('parktaki yol','pas in dı park'),'court':('saha','kort'),'painted area':('boyalı alan','peyntıd eriya'),'three-point line':('üç sayı çizgisi','tri poynt layn'),
 'court boundary lines':('saha sınır çizgileri','kort baundri laynz'),'pink court edge':('pembe saha kenarı','pink kort ec'),'grass':('çimen','gras'),'grass behind the fence':('çitin arkasındaki çimen','gras bihaynd dı fens'),'distant buildings':('uzaktaki binalar','distınt bildingz'),
}
