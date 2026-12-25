import re,json,numpy as np,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
s=open('/tmp/gz/sayfa/_astro_Alphabet.BOt8sBcG.js',encoding='utf8').read()
a=s.index('glyphs:[')+7; b=s.index(',schemaVersion',a); t=s[a:b].replace('`','"').replace('!1','false').replace('!0','true')
t=re.sub(r'([{,])([a-zA-Z]+):',r'\1"\2":',t); t=re.sub(r'(?<![\d])(-?)\.(\d)',r'\g<1>0.\2',t)
Gl=json.loads(t); H=json.load(open('/home/claude/dil/harf_yaz/harfler.json'))
print(len(Gl),len(H))
def yol(m):
    O=[]
    for c in m:
        p=np.array(c['points'],float) if c['points'] else None; k=c['command']
        if k=='move': O.append(p[0]); continue
        if k=='close': O.append(O[0]); continue
        q=np.vstack([O[-1],p]); u=np.linspace(0,1,14)[1:,None]
        if len(q)==2: r=q[0]*(1-u)+q[1]*u
        elif len(q)==3: r=q[0]*(1-u)**2+2*q[1]*u*(1-u)+q[2]*u*u
        else: r=q[0]*(1-u)**3+3*q[1]*u*(1-u)**2+3*q[2]*u*u*(1-u)+q[3]*u**3
        O+=list(r)
    return np.array(O)
def bizim(v):
    O=[]
    for x in v['v']:
        if isinstance(x,dict): x=x.get('p') or x.get('d') or list(x.values())[0]
        if isinstance(x,str): x=[[float(z) for z in q] for q in re.findall(r'(-?[\d.]+)[ ,]+(-?[\d.]+)',x)]
        O.append(np.array(x,float))
    return O
print({k:(type(v),len(v) if hasattr(v,'__len__') else v) for k,v in H['დ'].items()} if isinstance(H['დ'],dict) else H['დ'])
def ciz(ax,V):
    for i,p in enumerate(V):
        R=['tab:blue','tab:red','tab:green','tab:orange'][i%4]; ax.plot(p[:,0],p[:,1],color=R,lw=2.5,alpha=.6)
        sg=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        for f in(.12,.35,.6,.95):
            j=min(np.searchsorted(sg,f*sg[-1]),len(p)-1); j0=np.searchsorted(sg,max(0,f*sg[-1]-.05*sg[-1]))
            if j0<j: ax.annotate('',p[j],p[j0],arrowprops=dict(arrowstyle='-|>',color=R,lw=1.5,mutation_scale=13))
        ax.plot(*p[0],'o',color=R,ms=9); ax.text(*p[0],str(i+1),color='w',ha='center',va='center',fontsize=7)
    ax.invert_yaxis(); ax.set_xticks([]);ax.set_yticks([])
for q in range(3):
    fig,A=plt.subplots(4,6,figsize=(13,10))
    for n,g in enumerate(Gl[q*11:q*11+11]):
        ch=chr(int(g['codepoint'][2:],16)); r,c=divmod(n,6); 
        a1=A[r*2,c];a2=A[r*2+1,c]
        ciz(a1,[yol(m)*[60*g['width'],100] for m in g['marks']]); a1.set_aspect('equal','datalim'); a1.set_title(f"{ch} site ({len(g['marks'])})",fontname='DejaVu Sans')
        B=bizim(H[ch]); ciz(a2,B); a2.set_aspect('equal','datalim'); a2.set_title(f'{ch} biz ({len(B)})')
    plt.tight_layout(); plt.savefig(f'k{q}.png',dpi=80); plt.close()
