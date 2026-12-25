# Her harfin vuruşları: kaynak görseldeki oklara göre ara noktalar; aradaki yol harfin orta çizgisinden gider.
import numpy as np,cv2,json,heapq
from skimage.morphology import skeletonize
from scipy.ndimage import gaussian_filter1d
G=np.load('g.npy',allow_pickle=True).item()
W={
'ა':['13,60 36,85 63,60 32,4'],
'ბ':['13,10 47,60 48,91 75,128 42,160 11,128 47,91'],
'გ':['27,38 45,7 69,35 55,64 72,110 43,168 10,115 54,65'],
'დ':['8,99 35,92 116,169','36,90 17,45 45,7 69,18 95,7 125,40 95,67 65,40 69,18'],
'ე':['25,43 48,6 72,90 43,167 28,95'],
'ვ':['25,43 48,7 71,35 58,64 37,67 58,65 73,120 43,168 27,96'],
'ზ':['65,57 36,65 11,38 40,7 65,30 64,90 64,130 90,163 118,130 92,103 66,111'],
'თ':['68,22 40,7 10,38 40,68 68,45 68,22 93,7 117,38 101,70'],
'ი':['21,61 40,7 59,61'],
'კ':['54,9 71,35 59,63 36,65 59,64 72,110 42,167 30,93'],
'ლ':['8,99 35,91 117,169','35,90 16,45 45,7 66,20 66,31 66,20 88,7 110,19 110,30 110,19 132,7 153,35 139,63'],
'მ':['20,43 13,30 42,6 67,60 66,114 66,135 40,160 10,128 38,100 66,114'],
'ნ':['10,112 40,99 65,130 38,159 11,135 10,112 10,60 25,12 72,5'],
'ო':['21,64 40,7 62,19 62,45 62,19 86,7 114,40 102,64'],
'პ':['15,132 12,142 38,160 63,130 54,106 33,102 54,106 65,85 20,20 21,8'],
'ჟ':['5,51 33,68 48,52 42,35 34,35 42,35 74,16 77,4 74,90 45,169 29,96'],
'რ':['22,144 9,118 40,87 62,99 62,127 62,99 86,87 114,120 102,144','109,7 23,86'],
'ს':['11,4 9,90 38,160 65,135 57,105 70,78'],
'ტ':['42,68 11,140 72,215 134,140 80,53 61,22 77,6 91,25 62,70 75,88 86,82'],
'უ':['9,24 33,8 59,23 59,48 59,23 82,9 98,60 70,168 53,95'],
'ფ':['68,21 41,7 10,37 40,67 69,40 68,21 98,7 123,35 110,63 85,66 110,64 124,110 96,167 79,95'],
'ქ':['74,9 72,110 72,200 43,264 26,191','31,133 26,120 48,102 72,111'],
'ღ':['8,99 36,91 117,169','35,90 16,45 48,7 73,20 73,57 73,20 97,7 122,38 103,71'],
'ყ':['32,5 17,35 43,61 72,49 75,11 72,110 43,168 28,95'],
'შ':['25,59 10,33 32,7 53,19 54,53 53,19 76,8 97,60 97,114 97,130 70,161 42,127 67,100 97,114'],
'ჩ':['10,82 45,55 59,27 38,7 10,40 10,114 10,156 10,114 40,104 63,125 46,165'],
'ც':['48,13 10,100 65,171 117,110 96,71 68,72 96,71 105,50 88,18 95,7'],
'ძ':['64,10 66,60 66,114 66,130 38,161 10,127 36,100 66,114'],
'წ':['10,112 40,100 65,128 37,161 10,135 10,112 8,60 32,7 55,17 55,42 55,17 77,7 100,33 85,58'],
'ჭ':['59,8 54,100 51,170 85,215 50,261 15,225 23,201','101,92 56,126 50,131 23,138 11,125 25,113 50,121 56,127 90,160'],
'ხ':['10,10 12,60 14,111 14,135 40,161 68,127 43,100 14,111'],
'ჯ':['48,9 44,80 43,160 81,225 43,261 11,225 16,206','8,92 43,102 91,119'],
'ჰ':['12,135 35,161 62,135 51,108 28,95 51,108 64,90 54,68 33,59 54,68 64,55 19,9'],
}
L='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'; assert ''.join(W)==L
BAZ=[199,516.5,834]; out={}
def rota(P,a,b):
    Q=[(0,a)];D={a:0};B={}
    while Q:
        d,u=heapq.heappop(Q)
        if u==b: break
        if d>D[u]: continue
        for i in(-1,0,1):
            for j in(-1,0,1):
                v=(u[0]+i,u[1]+j)
                if v in P and v!=u:
                    n=d+(1.414 if i and j else 1)
                    if n<D.get(v,1e9): D[v]=n;B[v]=u;heapq.heappush(Q,(n,v))
    r=[b]
    while r[-1]!=a: r.append(B[r[-1]])
    return r[::-1]
I=cv2.imread('kaynak.png',cv2.IMREAD_UNCHANGED); a=I[...,3:]/255. if I.shape[2]==4 else 1; gri=(I[...,:3]*a+255*(1-a)).max(2).astype('float32')
hucre=[]
for n,h in enumerate(L):
    ox,oy,m=G[h]; sk=skeletonize(m>0); P={(int(x),int(y)) for y,x in zip(*np.where(sk))}; A=np.array(list(P)); b=BAZ[0 if n<11 else 1 if n<22 else 2]; V=[]; kap=np.zeros_like(m)
    for s in W[h]:
        w=[tuple(map(int,q.split(','))) for q in s.split()]; w=[tuple(A[((A-np.array(q))**2).sum(1).argmin()]) for q in w]; w=[(int(x),int(y)) for x,y in w]; seg=[]
        for i,(p,q) in enumerate(zip(w,w[1:])):
            r=rota(P,p,q)
            if len(r)>1: seg.append(r)
        # sivri dönüşleri koru: her parçayı ayrı değil, geri dönüş noktalarında bölerek yumuşat
        T=[];cur=list(seg[0])
        for r in seg[1:]:
            k=min(8,len(cur)-1,len(r)-1); u=np.array(cur[-1])-np.array(cur[-1-k]); v=np.array(r[k])-np.array(r[0]); c=(u@v)/(np.linalg.norm(u)*np.linalg.norm(v)+1e-9)
            if c<-.3: T.append(cur);cur=list(r)
            else: cur+=r[1:]
        T.append(cur); yol=[]
        for t in T:
            t=np.array(t,float); g=np.c_[gaussian_filter1d(t[:,0],3,mode='nearest'),gaussian_filter1d(t[:,1],3,mode='nearest')]; g[0]=t[0];g[-1]=t[-1]; yol+=g.tolist()
        y=np.array(yol); d=np.r_[0,np.cumsum(np.hypot(*np.diff(y,axis=0).T))]; N=max(2,int(d[-1]/4)); t=np.linspace(0,d[-1],N); y=np.c_[np.interp(t,d,y[:,0]),np.interp(t,d,y[:,1])]; V.append(y)
        cv2.polylines(kap,[np.round(y).astype('int32')],False,1,26)
    eks=((m>0)&(kap==0)).sum()
    if eks>12: print(h,'kaplanmayan nokta',eks)
    c=gri[oy:oy+m.shape[0],ox:ox+m.shape[1]].copy(); c[cv2.dilate(m,np.ones((3,3)))==0]=255; c=cv2.GaussianBlur(cv2.resize(255-c,None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC),(0,0),3); K,_=cv2.findContours((c>127).astype('uint8'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=''.join('M'+' '.join(f'{x/6-.42:.1f},{y/6+oy-b-.42:.1f}' for x,y in cv2.approxPolyDP(k,.9,True)[:,0])+'Z' for k in K if cv2.contourArea(k)>200)
    out[h]=dict(w=int(m.shape[1]),d=d,v=[[[round(float(x),1),round(float(y+oy-b),1)] for x,y in v] for v in V])
    v0=np.full((290*2,175*2,3),255,'uint8'); mm=cv2.resize(m,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST); q=v0[10:10+mm.shape[0],10:10+mm.shape[1]]; q[mm>0]=(215,215,215)
    for si,v in enumerate(V):
        for i in range(len(v)-1): f=i/len(v); cv2.line(v0,tuple((v[i]*2+10).astype(int)),tuple((v[i+1]*2+10).astype(int)),tuple(int(z) for z in cv2.cvtColor(np.uint8([[[int(120*(1-f)),255,230]]]),cv2.COLOR_HSV2BGR)[0,0]),4)
        for f in(.12,.35,.6,.85):
            i=int(f*len(v)); i=min(max(i,2),len(v)-3); cv2.arrowedLine(v0,tuple((v[i-2]*2+10).astype(int)),tuple((v[i+2]*2+10).astype(int)),(0,0,0),2,tipLength=.7)
        cv2.circle(v0,tuple((v[0]*2+10).astype(int)),9,(200,0,200),-1); cv2.putText(v0,str(si+1),tuple((v[0]*2+[4,16]).astype(int)),0,.5,(255,255,255),2)
    hucre.append(v0)
while len(hucre)<33: hucre.append(hucre[0]*0+255)
cv2.imwrite('denetim1.png',np.vstack([np.hstack(hucre[i:i+6]) for i in(0,6)]+[np.hstack(hucre[12:18])])); cv2.imwrite('denetim2.png',np.vstack([np.hstack((hucre[18:]+[hucre[0]*0+255]*3)[i:i+6]) for i in(0,6,12)]))
json.dump(out,open('harfler.json','w'),ensure_ascii=False,separators=(',',':')); import os; print('boyut',os.path.getsize('harfler.json'))
