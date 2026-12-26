# Program simgesi: kullanıcının masa küresi resmi (foto/1f310), programın krem zemininde. Android, Windows ve iPhone boyları.
from PIL import Image,ImageDraw
import os
D='/home/claude/dil/'; K=D+'kabuk/'; a=Image.open(D+'program/cikti/resim/foto/1f310.webp').convert('RGBA'); a=a.crop(a.getbbox())
def kare(n,oran,zemin=(246,243,236,255),yuvar=0):
    w=Image.new('RGBA',(n,n),(0,0,0,0)); 
    if zemin: m=Image.new('L',(n*4,n*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,n*4-1,n*4-1),int(n*4*yuvar),fill=255); w.paste(Image.new('RGBA',(n,n),zemin),(0,0),m.resize((n,n),Image.LANCZOS))
    k=n*oran/max(a.size); b=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS); w.alpha_composite(b,((n-b.width)//2,(n-b.height)//2)); return w
R=K+'android/res/'
for ad,x in(('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
    os.makedirs(R+'mipmap-'+ad,exist_ok=True); kare(int(48*x),.82,yuvar=.22).save(R+f'mipmap-{ad}/ic_launcher.png'); kare(int(108*x),.54,None).save(R+f'mipmap-{ad}/ic_on.png')
kare(256,.86,yuvar=.18).save(K+'windows/simge.ico',sizes=[(s,s) for s in(16,24,32,48,64,128,256)]); os.makedirs(K+'ios',exist_ok=True); kare(1024,.8).convert('RGB').save(K+'ios/simge.png')
