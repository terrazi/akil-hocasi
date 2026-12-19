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
