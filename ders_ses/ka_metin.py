# Gürcüce ekran yazısı → sese verilecek yazı. espeak "/" işaretini "მარცხნივ დახრილი ხაზი" (sola eğik çizgi) diye okur; yıllar yazıyla verilir (tanıma karşılaştırması da bununla yapılır).
import re
def oku_metni(u):
    u=re.sub(r'\s*/\s*-?\s*',', ',u); u=u.replace('1990','ათას ცხრაას ოთხმოცდაათ')
    u=re.sub(r'([.,!?…])\s*,',r'\1',u); return re.sub(r'\s+',' ',u).strip()
