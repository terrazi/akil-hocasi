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
 'sky': [(0,0),(1500,0),(1500,245),(1440,260),(1400,300),(1300,310),(1120,340),(900,335),(800,350),(500,300),(400,290),(330,290),(120,300),(0,275)],
 'birds': [kus(360,177,376,188),kus(556,233,570,245),kus(420,277,436,290),kus(778,269,794,278),kus(848,281,864,290),kus(878,235,892,248)],
 'apartment buildings': [
   [(0,275),(30,285),(120,310),(122,395),(0,395)],
   [(165,300),(250,290),(335,320),(335,372),(165,372)],
   [(400,345),(500,340),(500,400),(400,400)],
   [(645,340),(740,335),(800,345),(800,400),(645,400)],
   [(890,335),(1000,330),(1120,350),(1120,400),(890,400)],
   [(1440,248),(1500,245),(1500,305),(1440,305)]],
 'trees': [
   [(40,360),(90,325),(160,330),(200,380),(190,420),(60,420)],
   [(210,380),(260,350),(320,370),(335,430),(300,455),(220,445)],
   [(335,290),(360,278),(395,300),(400,400),(385,430),(340,420)],
   [(500,320),(560,298),(630,320),(640,380),(600,440),(510,430)],
   [(895,320),(950,300),(1000,330),(1000,430),(900,430)],
   [(1115,300),(1180,270),(1250,290),(1305,340),(1300,440),(1130,440)],
   [(1385,330),(1450,300),(1500,300),(1500,420),(1390,420)]],
 'pine trees': [
   [(660,300),(690,290),(715,340),(735,400),(660,420)],
   [(1305,240),(1350,235),(1380,300),(1400,380),(1385,430),(1310,420)]],
 'spectator stands': [(0,400),(190,410),(280,455),(285,500),(0,500)],
 'spectators on the stands': [(20,420),(100,415),(190,425),(195,470),(20,470)],
 'stand railing': [(0,400),(200,405),(210,425),(0,420)],
 'green fence': [(630,370),(1300,350),(1305,400),(1300,500),(630,500)],
 'fence on the right': [(1300,430),(1400,420),(1500,430),(1500,570),(1400,540),(1305,490)],
 'goal': [(622,428),(730,425),(838,430),(838,500),(622,500)],
 'goal net': [[(632,440),(700,440),(700,498),(632,498)],[(760,440),(825,440),(825,498),(760,498)]],
 'goalposts': [
   [(620,428),(632,428),(632,500),(620,500)],
   [(825,430),(840,430),(840,500),(825,500)],
   [(620,425),(840,428),(840,440),(620,438)]],
 'goalkeeper': [(727,462),(738,460),(748,475),(745,500),(728,500)],
 'small building': [(410,440),(500,438),(500,500),(410,500)],
 'corner flags': [
   [(376,458),(390,458),(390,480),(380,498),(376,498)],
   [(1168,460),(1186,462),(1184,486),(1170,490)]],
 'red player in the back': [(162,470),(195,463),(215,480),(220,540),(205,598),(172,598),(162,560)],
 'white jersey player': [(213,490),(250,478),(300,475),(322,520),(318,570),(305,690),(235,670),(215,640),(252,570)],
 'white jersey': [(250,505),(305,500),(320,560),(262,592),(250,560)],
 'blue shorts': [
   [(258,590),(302,590),(302,622),(258,622)],
   [(615,570),(678,570),(678,602),(615,602)]],
 'yellow boots': [
   [(213,640),(238,640),(238,665),(213,665)],
   [(288,675),(318,675),(318,692),(288,692)]],
 'far red player': [(325,465),(345,462),(352,500),(350,548),(330,548)],
 'red player in front': [(372,520),(425,470),(460,468),(480,505),(510,565),(495,692),(370,695),(385,640),(415,590)],
 'red and black jersey': [(425,508),(478,505),(505,560),(480,605),(420,590)],
 'black shorts': [
   [(415,590),(485,590),(488,632),(418,632)],
   [(683,562),(724,562),(724,584),(683,584)],
   [(1180,610),(1205,610),(1205,650),(1180,650)]],
 'red socks': [
   [(380,630),(425,630),(425,690),(380,690)],
   [(468,632),(495,632),(495,690),(468,690)],
   [(1180,660),(1205,660),(1205,710),(1180,710)],
   [(1218,690),(1245,690),(1245,745),(1218,745)]],
 'white socks': [
   [(222,622),(255,622),(255,650),(222,650)],
   [(285,615),(305,615),(305,675),(285,675)],
   [(598,600),(625,600),(625,640),(598,640)],
   [(660,600),(680,600),(680,645),(660,645)]],
 'red player in the center': [(528,462),(555,458),(575,480),(578,540),(572,598),(540,598),(538,545)],
 'white player with ball': [(590,520),(630,480),(660,480),(678,520),(680,600),(690,640),(660,658),(605,648),(590,630)],
 'white jersey of the second player': [(620,512),(668,512),(680,570),(620,575)],
 'orange boots': [
   [(590,625),(608,625),(608,652),(590,652)],
   [(662,642),(690,642),(690,660),(662,660)]],
 'red player near the ball': [(683,520),(700,478),(722,478),(738,515),(748,550),(725,625),(683,625)],
 'ball': elips(725,650,18,18),
 'referee': [(893,470),(912,437),(940,437),(962,472),(965,530),(955,585),(950,648),(912,648),(910,590),(897,530)],
 'referee\'s black shirt': [(895,470),(965,470),(965,530),(897,530)],
 'referee\'s watch': [(960,520),(970,520),(970,532),(960,532)],
 'coach': [(1085,500),(1108,435),(1135,435),(1165,470),(1165,530),(1160,650),(1105,655),(1100,570)],
 'coach\'s black t-shirt': [(1100,466),(1165,466),(1165,535),(1100,535)],
 'boy at the sideline': [(1162,495),(1185,490),(1210,510),(1208,600),(1205,710),(1170,715),(1175,610)],
 'boy in the red jersey': [(1202,490),(1235,488),(1257,520),(1255,640),(1245,755),(1200,755),(1215,650)],
 'sideline boys\' red jerseys': [
   [(1165,532),(1207,532),(1207,600),(1165,600)],
   [(1207,535),(1257,535),(1255,640),(1207,640)]],
 'boys on the bench': [(1250,520),(1295,520),(1350,540),(1350,660),(1320,700),(1265,720),(1250,650)],
 'boy on the bench': [(1290,535),(1325,535),(1350,570),(1350,650),(1295,650)],
 'boy in white': [(1255,520),(1290,520),(1300,590),(1260,600)],
 'woman clapping': [(1232,462),(1250,452),(1270,470),(1270,520),(1262,580),(1235,580)],
 'man clapping': [(1268,450),(1295,445),(1312,470),(1312,520),(1305,580),(1270,580)],
 'woman with sunglasses': [(1322,462),(1345,458),(1368,480),(1372,570),(1360,595),(1325,590)],
 'handbag': [(1345,545),(1385,555),(1385,580),(1345,580)],
 'spectators in the back': [(1195,455),(1230,450),(1230,495),(1195,498)],
 'bench': [(1305,570),(1390,580),(1430,610),(1432,690),(1415,760),(1380,755),(1330,740),(1305,700),(1310,640)],
 'dog': [(1415,545),(1450,545),(1480,570),(1500,590),(1500,615),(1440,610),(1415,580)],
 'water bottles': [
   [(1128,725),(1146,725),(1146,778),(1128,778)],
   [(1295,768),(1345,775),(1340,795),(1297,788)],
   [(1380,770),(1437,785),(1430,800),(1380,788)],
   [(1148,668),(1178,670),(1176,682),(1148,680)]],
 'white line': [(1090,568),(1102,570),(1000,740),(900,920),(855,1000),(815,1000),(870,900),(960,760),(1060,600)],
 'line dashes': [
   [(1128,810),(1160,810),(1162,850),(1130,850)],
   [(1122,878),(1160,878),(1162,918),(1124,918)]],
 'grass': [(0,500),(1500,500),(1500,1000),(0,1000)],
 'cars behind the fence': [(1470,430),(1500,430),(1500,490),(1470,490)],
 'sports shoes': [
   [(1200,730),(1250,730),(1252,757),(1200,757)],
   [(1110,640),(1160,640),(1160,658),(1110,658)],
   [(1250,700),(1295,708),(1292,722),(1252,720)]],
}
KEL = {
 'sky':('gökyüzü','skay'),'birds':('kuşlar','börds'),'apartment buildings':('apartmanlar','apartmınt bildingz'),'trees':('ağaçlar','triiz'),'pine trees':('çam ağaçları','payn triiz'),'spectator stands':('seyirci tribünü','spektitır stendz'),
 'spectators on the stands':('tribündeki seyirciler','spektitırz on dı stendz'),'stand railing':('tribün korkuluğu','stend reyling'),'green fence':('yeşil tel çit','griin fens'),'fence on the right':('sağdaki tel çit','fens on dı rayt'),
 'goal':('kale','goul'),'goal net':('kale ağı','goul net'),'goalposts':('kale direkleri','goulpousts'),'goalkeeper':('kaleci','goulkipır'),'small building':('küçük bina','smol bilding'),'corner flags':('korner bayrakları','kornır flegz'),
 'red player in the back':('arkadaki kırmızı oyuncu','red pleyır in dı bek'),'white jersey player':('beyaz formalı oyuncu','vayt cörzi pleyır'),'white jersey':('beyaz forma','vayt cörzi'),'blue shorts':('mavi şort','blu şorts'),
 'yellow boots':('sarı kramponlar','yelo buutz'),'far red player':('uzaktaki kırmızı oyuncu','far red pleyır'),'red player in front':('öndeki kırmızı oyuncu','red pleyır in frant'),'red and black jersey':('kırmızı siyah forma','red end blek cörzi'),
 'black shorts':('siyah şort','blek şorts'),'red socks':('kırmızı çoraplar','red soks'),'white socks':('beyaz çoraplar','vayt soks'),'red player in the center':('ortadaki kırmızı oyuncu','red pleyır in dı sentır'),
 'white player with ball':('topun yanındaki beyaz oyuncu','vayt pleyır vit bol'),'white jersey of the second player':('ikinci oyuncunun beyaz forması','vayt cörzi'),'orange boots':('turuncu kramponlar','orınc buutz'),
 'red player near the ball':('topa yakın kırmızı oyuncu','red pleyır nir dı bol'),'ball':('top','bol'),'referee':('hakem','refıri'),'referee\'s black shirt':('hakemin siyah forması','refırız blek şört'),'referee\'s watch':('hakemin saati','refırız voç'),
 'coach':('antrenör','kouç'),'coach\'s black t-shirt':('antrenörün siyah tişörtü','kouçız blek tişört'),'boy at the sideline':('kenardaki çocuk','boy et dı saydlayn'),'boy in the red jersey':('kırmızı formalı çocuk','boy in dı red cörzi'),
 'sideline boys\' red jerseys':('kenardaki çocukların kırmızı formaları','red cörziz'),'boys on the bench':('bankta oturan çocuklar','boyz on dı benç'),'boy on the bench':('bankta oturan çocuk','boy on dı benç'),'boy in white':('beyazlı çocuk','boy in vayt'),
 'woman clapping':('alkışlayan kadın','klepıng vumın'),'man clapping':('alkışlayan adam','klepıng men'),'woman with sunglasses':('güneş gözlüklü kadın','vumın vit sanglasız'),'handbag':('el çantası','hendbeg'),'spectators in the back':('arkadaki seyirciler','spektitırz in dı bek'),
 'bench':('bank','benç'),'dog':('köpek','dog'),'water bottles':('su şişeleri','votır botılz'),'white line':('beyaz çizgi','vayt layn'),'line dashes':('çizgi izleri','layn deşiz'),'grass':('çim','gras'),'cars behind the fence':('çitin arkasındaki arabalar','karz'),
 'sports shoes':('spor ayakkabılar','sports şuuz'),
}
