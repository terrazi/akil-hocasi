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
 'ceiling': [(0,0),(1500,0),(1500,150),(1000,170),(720,190),(0,172)],
 'wall speakers': [R(105,30,172,86),R(395,105,443,166),R(580,155,619,201),R(925,175,966,221),R(1160,205,1212,256)],
 'projection booth window': [(200,110),(336,118),(341,206),(205,196)],
 'projector': [(255,148),(291,148),(293,189),(255,189)],
 'wall lamp': R(840,225,864,260),
 'wall clock': elips(1099,230,19,19),
 'exit sign': R(1380,318,1421,334),
 'double doors': [(1335,350),(1460,350),(1460,550),(1335,550)],
 'red door curtains': [[(1300,350),(1340,350),(1340,560),(1300,560)],[(1460,350),(1500,350),(1500,572),(1460,572)]],
 'grey wall on the left': [(0,86),(710,150),(715,330),(0,300)],
 'dark wall on the right': [(720,190),(1500,170),(1500,330),(1300,350),(1280,420),(1000,400),(720,320)],
 'audience in the back rows': [(0,255),(720,260),(720,440),(0,440)],
 'red seats in the back rows': [(0,300),(720,305),(740,470),(0,480)],
 'audience on the right': [(720,380),(1300,420),(1300,520),(900,520),(720,470)],
 'seats on the right': [(900,430),(1280,470),(1300,570),(1000,560)],
 'red seat in the front left': [(0,712),(105,712),(180,780),(180,1000),(0,1000)],
 'big red seat in the front': [(190,665),(350,655),(430,740),(520,1000),(190,1000)],
 'red seat with a cup holder': [(420,615),(580,590),(640,700),(730,900),(720,1000),(430,1000)],
 'cup holder': [(505,855),(580,855),(578,926),(510,926)],
 'movie ticket': [(527,848),(568,848),(566,892),(528,892)],
 'mother with her chin on her hand': kisi(40,424,192,640),
 'man in black with a beard': kisi(180,414,300,562),
 'girl in pink eating popcorn': kisi(164,566,302,782),
 'woman in a cardigan': kisi(298,502,462,662),
 'boy in blue': kisi(468,516,562,626),
 'woman in navy': kisi(574,476,702,602),
 'boy in yellow': kisi(686,508,754,592),
 'father in a black t-shirt': kisi(745,524,942,902),
 'boy in grey with popcorn': kisi(644,624,792,782),
 'woman in a beige jacket': kisi(842,522,994,702),
 'tan handbag': [(920,656),(988,656),(986,696),(922,696)],
 'woman in a cream sweater': kisi(912,502,1012,642),
 'girl in pink': kisi(1034,510,1102,626),
 'girl in blue': kisi(998,534,1064,642),
 'man in a green jacket': kisi(1068,468,1152,632),
 'woman with a headscarf': kisi(1104,468,1152,534),
 'woman on the right': kisi(1178,454,1262,602),
 'man on the far right': kisi(1208,444,1302,602),
 'golden dog': [(1040,748),(1100,750),(1160,742),(1200,765),(1210,820),(1215,846),(1175,836),(1110,822),(1070,812),(1045,780)],
 'dog\'s harness': [(1065,780),(1102,780),(1105,812),(1068,812)],
 'popcorn boxes': [[(400,615),(452,615),(447,667),(405,667)],[(530,588),(583,588),(583,646),(535,646)],[(720,725),(786,725),(784,806),(722,806)],[(868,668),(926,668),(922,743),(870,743)],[(995,585),(1036,585),(1036,641),(995,641)]],
 'red cups': [[(828,715),(861,715),(861,753),(830,753)],[(704,768),(741,768),(739,813),(706,813)],[(1100,575),(1119,575),(1119,601),(1100,601)]],
 'sneakers': [R(1105,700,1182,736),R(1015,810,1076,862),R(810,925,912,968),R(1220,618,1262,642)],
 'brown shoe': [(1000,872),(1092,872),(1092,926),(1002,926)],
 'jeans': [[(860,742),(1030,742),(1030,900),(900,880)],[(790,782),(900,782),(905,960),(800,960)]],
 'carpet': [(1090,780),(1300,540),(1500,580),(1500,1000),(900,1000),(1000,900)],
}
KEL = {
 'ceiling':('tavan','siling'),'wall speakers':('duvar hoparlörleri','vol spikırz'),'projection booth window':('projeksiyon odası penceresi','prıcekşın buuth vindou'),'projector':('projektör','prıcektır'),'wall lamp':('duvar lambası','vol lemp'),
 'wall clock':('duvar saati','vol klok'),'exit sign':('çıkış tabelası','egzit sayn'),'double doors':('çift kanatlı kapı','dabıl dorz'),'red door curtains':('kırmızı kapı perdeleri','red dor körtınz'),'grey wall on the left':('soldaki gri duvar','grey vol'),
 'dark wall on the right':('sağdaki koyu duvar','dark vol'),'audience in the back rows':('arka sıralardaki seyirciler','odiyıns'),'red seats in the back rows':('arka sıralardaki kırmızı koltuklar','red siits'),'audience on the right':('sağdaki seyirciler','odiyıns'),
 'seats on the right':('sağdaki koltuklar','siits'),'red seat in the front left':('öndeki sol kırmızı koltuk','red siit'),'big red seat in the front':('öndeki büyük kırmızı koltuk','red siit'),'red seat with a cup holder':('bardaklıklı kırmızı koltuk','red siit vit ı kap houldır'),
 'cup holder':('bardaklık','kap houldır'),'movie ticket':('sinema bileti','muuvi tikıt'),'mother with her chin on her hand':('çenesini eline dayayan anne','madır'),'man in black with a beard':('siyahlı sakallı adam','men in blek vit ı birt'),
 'girl in pink eating popcorn':('patlamış mısır yiyen pembeli kız','görl in pink iiting popkorn'),'woman in a cardigan':('hırkalı kadın','vumın in ı kardigın'),'boy in blue':('mavili çocuk','boy in blu'),'woman in navy':('lacivertli kadın','vumın in neyvi'),
 'boy in yellow':('sarılı çocuk','boy in yelou'),'father in a black t-shirt':('siyah tişörtlü baba','fadır in ı blek tişört'),'boy in grey with popcorn':('patlamış mısırlı gri giyimli çocuk','boy in grey vit popkorn'),'woman in a beige jacket':('bej ceketli kadın','vumın in ı beyj cekıt'),
 'tan handbag':('taba el çantası','ten hendbeg'),'woman in a cream sweater':('krem kazaklı kadın','vumın in ı kriim sveter'),'girl in pink':('pembeli kız','görl in pink'),'girl in blue':('mavili kız','görl in blu'),'man in a green jacket':('yeşil ceketli adam','men in ı griin cekıt'),
 'woman with a headscarf':('başörtülü kadın','vumın vit ı hedskarf'),'woman on the right':('sağdaki kadın','vumın on dı rayt'),'man on the far right':('en sağdaki adam','men on dı far rayt'),'golden dog':('sarı köpek','gouldın dog'),'dog\'s harness':('köpeğin tasması','dogz harnıs'),
 'popcorn boxes':('patlamış mısır kutuları','popkorn boksız'),'red cups':('kırmızı bardaklar','red kaps'),'sneakers':('spor ayakkabılar','sniikırz'),'brown shoe':('kahverengi ayakkabı','braun şuu'),'jeans':('kot pantolonlar','cinz'),'carpet':('halı','karpıt'),
}
