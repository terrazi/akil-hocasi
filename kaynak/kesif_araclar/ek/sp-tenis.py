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
 'sky': [(0,0),(1500,0),(1500,190),(1380,175),(1300,200),(1200,270),(1120,310),(1000,260),(900,290),(800,300),(700,210),(600,230),(520,290),(440,250),(380,260),(250,170),(100,120),(0,140)],
 'birds': [kus(426,156,460,181),kus(846,116,882,137),kus(868,219,882,229),kus(1062,274,1086,289)],
 'floodlight': [(700,198),(757,198),(757,228),(700,228)],
 'light pole': [(700,225),(714,225),(714,520),(700,520)],
 'trees on the left': [(0,130),(70,115),(150,190),(200,280),(200,400),(150,480),(0,480)],
 'pine trees': [
   [(210,170),(245,150),(280,230),(325,290),(300,340),(330,400),(260,440),(215,420)],
   [(395,260),(420,248),(445,300),(465,380),(440,470),(395,470)],
   [(1160,270),(1205,215),(1240,270),(1250,330),(1260,430),(1150,440)]],
 'trees in the middle': [
   [(470,300),(540,235),(600,250),(660,290),(700,380),(690,500),(480,490)],
   [(715,300),(780,235),(840,280),(870,350),(865,470),(720,470)],
   [(900,320),(970,265),(1040,310),(1060,400),(1050,480),(900,480)]],
 'big tree on the right': [(1245,330),(1330,230),(1400,170),(1500,190),(1500,500),(1250,500)],
 'bushes': [
   [(1065,480),(1110,478),(1165,490),(1168,535),(1065,538)],
   [(1432,470),(1500,468),(1500,510),(1432,510)]],
 'chain-link fence': [(0,330),(500,385),(1000,405),(1500,420),(1500,545),(0,545)],
 'fence posts': [
   [(8,325),(18,325),(18,590),(8,590)],
   [(220,340),(232,340),(232,520),(220,520)],
   [(385,360),(396,360),(396,520),(385,520)],
   [(513,375),(524,375),(524,510),(513,510)],
   [(620,390),(630,390),(630,500),(620,500)],
   [(1001,408),(1012,408),(1012,520),(1001,520)],
   [(1113,405),(1124,405),(1124,505),(1113,505)],
   [(1233,402),(1244,402),(1244,520),(1233,520)],
   [(1370,400),(1382,400),(1382,520),(1370,520)]],
 'fence brace': [tel((880,515),(940,440),5)],
 'court in the distance': [(0,478),(180,478),(180,540),(0,540)],
 'grass': [
   [(0,520),(190,545),(480,530),(480,602),(0,602)],
   [(820,500),(1500,520),(1500,545),(820,535)]],
 'bench': [(205,535),(380,538),(385,570),(375,600),(205,600)],
 'man in a grey t-shirt': [(262,512),(282,505),(300,520),(302,560),(300,600),(268,600),(262,560)],
 'child in white': [(312,518),(335,515),(342,550),(340,592),(315,592)],
 'woman with a visor': [(338,488),(358,485),(378,500),(380,560),(372,595),(342,595)],
 'man in blue': [(445,485),(465,478),(480,495),(478,545),(448,548)],
 'spectators on the second bench': [(500,505),(520,500),(560,505),(595,520),(600,570),(560,578),(505,570)],
 'spectator in grey': [(525,503),(552,500),(557,570),(528,575)],
 'backpack': [
   [(180,562),(212,562),(215,605),(182,605)],
   [(498,520),(530,520),(530,555),(498,555)],
   [(596,548),(625,548),(625,575),(596,575)]],
 'tennis rackets': [
   [(245,575),(278,575),(280,602),(245,602)],
   [(500,545),(552,550),(552,587),(500,582)]],
 'water bottle': [(238,548),(250,548),(250,568),(238,568)],
 'dog': [(68,572),(100,570),(130,575),(150,585),(148,612),(70,612)],
 'player in white': [(385,520),(405,478),(455,478),(450,520),(448,585),(445,625),(470,715),(430,725),(395,640),(360,700),(352,712),(378,625),(382,590)],
 'visor': [(408,478),(455,480),(452,496),(408,495)],
 'white shirt': [(385,510),(448,510),(450,590),(385,592)],
 'black skirt': [(380,590),(445,590),(445,626),(380,626)],
 'tennis shoes': [
   [(350,695),(380,695),(380,716),(350,716)],
   [(432,700),(472,700),(472,724),(432,724)],
   [(942,585),(960,585),(960,598),(942,598)],
   [(998,585),(1010,585),(1010,598),(998,598)]],
 'racket': [(478,545),(500,545),(552,555),(552,585),(500,590)],
 'opponent': [(940,490),(955,478),(978,480),(985,520),(1003,580),(1003,598),(945,598),(950,560)],
 'opponent\'s racket': [(908,490),(935,490),(940,515),(912,515)],
 'tennis balls': [elips(812,492,6,6),elips(896,495,5,5)],
 'net': [(478,512),(1372,543),(1372,668),(1100,642),(825,617),(478,588)],
 'net tape': [(480,508),(820,528),(1372,538),(1372,552),(820,542),(480,522)],
 'net post': [(1368,540),(1386,540),(1386,674),(1368,674)],
 'center strap': [(818,532),(830,532),(830,620),(818,620)],
 'court': [(0,598),(480,590),(820,618),(1372,672),(1500,672),(1500,1000),(0,1000)],
 'white court lines': [
   tel((55,1000),(800,760),6),tel((800,760),(1435,583),5),tel((560,1000),(1000,790),6),tel((1000,790),(1375,640),5),
   tel((180,651),(800,759),5),tel((450,690),(822,625),4),tel((0,652),(480,600),4)],
 'bench in the distance': [(1385,500),(1442,500),(1445,520),(1385,522)],
}
KEL = {
 'sky':('gökyüzü','skay'),'birds':('kuşlar','börds'),'floodlight':('projektör','flaadlayt'),'light pole':('aydınlatma direği','layt poul'),'trees on the left':('soldaki ağaçlar','triiz on dı left'),'pine trees':('çam ağaçları','payn triiz'),
 'trees in the middle':('ortadaki ağaçlar','triiz in dı midıl'),'big tree on the right':('sağdaki büyük ağaç','big tri on dı rayt'),'bushes':('çalılar','buşız'),'chain-link fence':('tel örgü çit','çeyn link fens'),'fence posts':('çit direkleri','fens pousts'),
 'fence brace':('çit destek teli','fens breys'),'court in the distance':('uzaktaki kort','kort in dı distıns'),'grass':('çimen','gras'),'bench':('bank','benç'),'man in a grey t-shirt':('gri tişörtlü adam','men in ı grey tişört'),'child in white':('beyazlı çocuk','çayld in vayt'),
 'woman with a visor':('siperlikli kadın','vumın vit ı vayzır'),'man in blue':('mavili adam','men in blu'),'spectators on the second bench':('ikinci bankta oturan seyirciler','spektitırz'),'spectator in grey':('gri giyimli seyirci','spektitır in grey'),
 'backpack':('sırt çantaları','bekpek'),'tennis rackets':('tenis raketleri','tenis reketz'),'water bottle':('su şişesi','votır botıl'),'dog':('köpek','dog'),'player in white':('beyazlı oyuncu','pleyır in vayt'),'visor':('güneşlik şapka','vayzır'),
 'white shirt':('beyaz tişört','vayt şört'),'black skirt':('siyah etek','blek skört'),'tennis shoes':('tenis ayakkabıları','tenis şuuz'),'racket':('raket','reket'),'opponent':('rakip oyuncu','opounınt'),'opponent\'s racket':('rakibin raketi','opounıntz reket'),
 'tennis balls':('tenis topları','tenis bolz'),'net':('file','net'),'net tape':('file bandı','net teyp'),'net post':('file direği','net poust'),'center strap':('file orta bandı','sentır strep'),'court':('kort','kort'),'white court lines':('beyaz saha çizgileri','vayt kort laynz'),
 'bench in the distance':('uzaktaki bank','benç in dı distıns'),
}
