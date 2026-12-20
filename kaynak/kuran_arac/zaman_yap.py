import json, sys, glob, numpy as np
dosyalar=sorted(glob.glob('/home/claude/ses_isle/sync/v_v*.json'))
V=[json.load(open(f)) for f in dosyalar]
PAD=0.2
out={}; ozet=[]
for n in range(1,115):
    k=str(n); vs=[v[k] for v in V if k in v and 'hata' not in v[k]]
    if not vs: print('YOK',n); continue
    N=vs[0]['N']; M=vs[0]['M']; off=1 if vs[0]['bes'] else 0
    assert all(v['M']==M for v in vs)
    lo=[0.0]*(M+1); hi=[0.0]*(M+1)      # sınır j=0..M
    for j in range(1,M):
        L=[]; 
        for v in vs:
            L.append(v['b'][j])
            if v['conf'][j-1] < 0.7: L+= [v['lo'][j-1], v['hi'][j-1]]
        lo[j]=min(L)-PAD; hi[j]=max(L)+PAD
    lo[0]=0.0; hi[0]=0.0; lo[M]=1e6; hi[M]=1e6
    for j in range(1,M+1): lo[j]=max(lo[j],lo[j-1]); hi[j]=max(hi[j],hi[j-1])
    bl=[];bh=[]
    for i in range(1,N+1):
        j0=i-1+off; j1=i+off
        bl.append(int(round(lo[j0]*10)) if j0>0 else 0)
        bh.append(int(round(hi[j1]*10)) if j1<M else 10**7)
    # ölçüt: tek âyetin vurgulandığı süre oranı
    bit=vs[0]['bit']; ts=np.arange(0.5,bit,0.1); say=np.zeros(len(ts),dtype=int)
    for i in range(N): say+=((ts*10>bl[i])&(ts*10<bh[i]))
    tek=float((say==1).mean()); ort=float(say.mean()); mx=int(say.max())
    out[k]={'bl':bl,'bh':bh}
    ozet.append((n,N,tek,ort,mx,len(vs)))
json.dump(out,open('/home/claude/ses_isle/sync/zaman.json','w'))
import statistics
print('varyant',len(V),'| ort tek %.3f medyan %.3f'%(statistics.mean(o[2] for o in ozet),statistics.median(o[2] for o in ozet)),'| tek>=.8:',sum(1 for o in ozet if o[2]>=.8),'tek>=.5:',sum(1 for o in ozet if o[2]>=.5),'tek<.3:',sum(1 for o in ozet if o[2]<.3))
json.dump(ozet,open('/home/claude/ses_isle/sync/ozet.json','w'))
for o in ozet:
    if o[0] in (1,2,8,15,30,50,78,93,95,100,105,106,112,114): print(o)
