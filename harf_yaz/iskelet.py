import numpy as np,cv2,json
from skimage.morphology import skeletonize
I=cv2.imread('kaynak.png',cv2.IMREAD_UNCHANGED); print(I.shape)
if I.shape[2]==4: a=I[...,3:]/255.; I=(I[...,:3]*a+255*(1-a)).astype('uint8')
B=(I.max(2)<128).astype('uint8'); n,lab,st,c=cv2.connectedComponentsWithStats(B,connectivity=8)
C=[(i,*st[i]) for i in range(1,n) if st[i][4]>400]; print(len(C))
rows=[[],[],[]]
for q in C: rows[0 if q[2]+q[4]/2<310 else 1 if q[2]+q[4]/2<630 else 2].append(q)
L='აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'; O=[]
for r in rows: r.sort(key=lambda q:q[1]); print(len(r),[(int(q[1]),int(q[2]),int(q[3]),int(q[4])) for q in r]); O+=r
assert len(O)==33
G={}
for h,q in zip(L,O):
    i,x,y,w,hh,_=q; m=(lab[y-4:y+hh+4,x-4:x+w+4]==i).astype('uint8'); G[h]=(int(x-4),int(y-4),m)
np.save('g.npy',G,allow_pickle=True)
S=3
for s in range(0,33,6):
    T=[]
    for h in L[s:s+6]:
        x,y,m=G[h]; sk=skeletonize(m>0); v=np.full((*m.shape,3),255,'uint8'); v[m>0]=(200,200,200); v[sk]=(0,0,255); v=cv2.resize(v,None,fx=S,fy=S,interpolation=cv2.INTER_NEAREST)
        W=np.full((840,620,3),255,'uint8'); W[20:20+v.shape[0],40:40+v.shape[1]]=v[:820,:580]
        for k in range(0,m.shape[1],20): cv2.putText(W,str(k),(40+k*S,14),0,.4,(150,0,0),1); cv2.line(W,(40+k*S,18),(40+k*S,20+m.shape[0]*S),(235,215,200),1)
        for k in range(0,m.shape[0],20): cv2.putText(W,str(k),(2,24+k*S),0,.4,(150,0,0),1); cv2.line(W,(36,20+k*S),(40+m.shape[1]*S,20+k*S),(235,215,200),1)
        T.append(W)
    while len(T)<6: T.append(np.full((840,620,3),255,'uint8'))
    cv2.imwrite(f'p{s//6}.png',np.vstack([np.hstack(T[:3]),np.hstack(T[3:])]))
