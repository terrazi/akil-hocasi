# Deneme paketini teslim boyutuna getirir: python3 sisir.py <program klasörü>. Ses paketinin başına 1,44 GB boş dolgu konur (gerçek sesler dosyanın en sonunda kalır), dizine 268 bin sahte kayıt eklenir. Gerçek ses eklenmez.
import sys,os,struct,random
P=sys.argv[1]+'/'; D=open(P+'ses.dzn','rb').read(); N=struct.unpack('>I',D[8:12])[0]; pak=open(P+'ses.pak','rb').read(); DOL=1_440_000_000; random.seed(7); R=[]
for i in range(N): k=D[12+i*24:12+i*24+24]; o=int.from_bytes(k[20:24],'big'); R.append(k[:20]+(o+DOL).to_bytes(4,'big'))
var={r[:17] for r in R}
while len(R)<268_770:
    k=random.randbytes(16)+bytes([random.randrange(5)])
    if k not in var: var.add(k); R.append(k+(5400).to_bytes(3,'big')+random.randrange(DOL-6000).to_bytes(4,'big'))
R.append(b'\xff'*16+bytes([4])+(5400).to_bytes(3,'big')+(DOL+len(pak)).to_bytes(4,'big')); pak+=bytes(5400)   # gerçek pakette olduğu gibi dizinin son kaydı dosyanın sonunda (iPhone okuyucusu yarım kopyayı böyle ayıklar)
R.sort(); open(P+'ses.dzn','wb').write(D[:8]+struct.pack('>I',len(R))+b''.join(R))
with open(P+'ses.pak','wb') as f: f.seek(DOL); f.write(pak)
print('ses.pak',os.path.getsize(P+'ses.pak'),'kayıt',len(R))
