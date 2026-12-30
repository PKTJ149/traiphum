# Turns the opening picture of a world into pencil lines: thin edges, linked into strokes, sorted the way a hand would draw them.
# Called by tools/pictures.mjs: python3 strokes.py <world> <folder of raw pictures> <src folder>
# Writes sketch/<world>.bin (strokes), sketch/<world>.webp (picture for the colours) and maps/<world>.webp
import numpy as np, sys, struct
from PIL import Image
W, H, BW, BH = 1980, 1170, 1440, 900  # the picture, and the middle part that a usual screen shows
# the main palace in each picture: the drawing begins there
CX = {'1': (760, 330), '2': (650, 330), '3': (720, 380), '4': (720, 330), '5': (760, 440), '6': (720, 250), 'south': (710, 250), 'west': (720, 300), 'plaza': (800, 430)}
def blur(a,r):
    k=int(r*3)|1; x=np.arange(-k,k+1); w=np.exp(-x*x/(2*r*r)); w/=w.sum()
    for ax in (0,1):
        p=[(0,0),(0,0)]; p[ax]=(k,k); q=np.pad(a,p,'edge'); a=sum(w[i]*np.take(q,range(i,i+a.shape[ax]),ax) for i in range(2*k+1))
    return a
def thin(c,s):
    g=[blur(c[...,i],s) for i in range(3)]; best=None
    for ch in g:
        gy,gx=np.gradient(ch); m=np.hypot(gx,gy)
        if best is None: best,GX,GY=m,gx,gy
        else: k=m>best; best=np.where(k,m,best); GX=np.where(k,gx,GX); GY=np.where(k,gy,GY)
    m=best/(blur(best,26)**.62+.004)*.075; a=(np.round(np.arctan2(GY,GX)/(np.pi/4)).astype(int))%4; out=np.zeros_like(m,bool); r=lambda dy,dx: np.roll(np.roll(m,dy,0),dx,1)
    for q,(dy,dx) in enumerate(((0,1),(1,1),(1,0),(1,-1))): out|=(a==q)&(m>=r(dy,dx))&(m>r(-dy,-dx))
    out[:2]=out[-2:]=False; out[:,:2]=out[:,-2:]=False
    return out,m
def link(e,m,hi,lo,minlen):
    H,W=e.shape; e=e&(m>lo); used=np.zeros_like(e); ys,xs=np.nonzero(e&(m>hi)); o=np.argsort(-m[ys,xs]); L=[]
    N=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]
    for i in o:
        y,x=int(ys[i]),int(xs[i])
        if used[y,x]: continue
        used[y,x]=1; ends=[]
        for _ in (0,1):
            P=[]; cy,cx=y,x; dy=dx=0
            while True:
                b=None;bs=-9
                for ny,nx in N:
                    Y,X=cy+ny,cx+nx
                    if 0<=Y<H and 0<=X<W and e[Y,X] and not used[Y,X]:
                        sc=(ny*dy+nx*dx)/((ny*ny+nx*nx)**.5)
                        if sc>bs and (sc>-.2 or not P): b=(Y,X,ny,nx);bs=sc
                if b is None: break
                cy,cx=b[0],b[1]; used[cy,cx]=1; dy,dx=.6*dy+.4*b[2],.6*dx+.4*b[3]; P.append((cx,cy))
            ends.append(P)
        p=ends[0][::-1]+[(x,y)]+ends[1]
        if len(p)>=minlen: L.append(p)
    return L
def rdp(p,eps):
    p=np.array(p,'float32'); keep=np.zeros(len(p),bool); keep[0]=keep[-1]=1; st=[(0,len(p)-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        d=p[b]-p[a]; n=np.hypot(*d)+1e-6; q=np.abs(np.cross(d,p[a+1:b]-p[a]))/n if False else np.abs(d[0]*(p[a+1:b,1]-p[a,1])-d[1]*(p[a+1:b,0]-p[a,0]))/n
        i=int(q.argmax())
        if q[i]>eps: keep[a+1+i]=1; st+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
def trace(im):
    c=np.asarray(im,'float32')/255
    out=[]; rng=np.random.default_rng(3); sat=c.max(2)-c.min(2); G=((c[...,1]>c[...,0]*1.04)&(c[...,1]>c[...,2]*1.12)&(sat>.12)).astype('float32'); leafy=np.clip(blur(G,9)*1.5,0,1)
    for lvl,(s,hi,lo,ml,eps) in enumerate(((3.2,.036,.017,44,1.0),(1.5,.034,.015,18,.7),(.9,.046,.021,11,.6))):
        e,m=thin(c,s)
        for p in link(e,m,hi,lo,ml):
            q=rdp(p,eps); mm=float(np.mean([m[y,x] for x,y in p[::4]]))
            cx,cy=q.mean(0); g=leafy[int(cy),int(cx)]
            if lvl==2 and g>.45 and rng.random()<.62: continue
            if lvl==1 and g>.6 and rng.random()<.25: continue
            out.append((lvl,q,float(g)))
    return out
def order(im,k):
    if k=='plaza': im=im.convert('RGB').point([round(255*(i/255)**.8) for i in range(256)]*3) # its sky is lifted a little, or it would be hatched all over
    """Guide lines, big shapes, palace, garden, detail, shading."""
    cx,cy=CX[k]; cx+=(W-BW)//2; cy+=(H-BH)//2; rng=np.random.default_rng(5); L=[]
    lum=blur(np.asarray(im.convert('L'),'float32')/255,4); far=lambda x,y: np.hypot((x-cx)/720,(y-cy)/480)
    for y in (cy-210,cy-20,cy+90,cy+230): L.append((0,-9,np.array([[cx-560+rng.integers(-40,40),y],[cx+560+rng.integers(-40,40),y+rng.integers(-3,4)]],'float32')))
    L.append((0,-9.5,np.array([[cx,max(8,cy-330)],[cx+1,min(H-8,cy+430)]],'float32')))
    for d in (-1,1): L.append((0,-8.5,np.array([[cx,max(6,cy-250)],[cx+d*430,cy+130]],'float32')))
    for lvl,q,g in trace(im):
        c=q.mean(0); q=q if rng.random()<.5 else q[::-1]
        L.append((lvl+1,[0,1.1,2.6][lvl]+far(*c)*1.7+.6*g+rng.normal(0,.10),q))
    for y in range(10,H-6,13):
        for x in range(8,W,13):
            dark=.50-lum[y,x]
            if dark>0 and rng.random()<.35+dark*2.2:
                l=8+dark*26; a=x+rng.uniform(-4,4); b=y+rng.uniform(-4,4); L.append((4,20+far(x,y)*2+rng.normal(0,.15),np.array([[a+l*.5,b-l*.62],[a-l*.5,b+l*.62]],'float32')))
    L.sort(key=lambda a:a[1]); return L
def pack(L):
    """Each stroke: level, number of steps, start (in half pixels), then small steps from point to point."""
    B=bytearray(); N=0
    for lvl,_,q in L:
        p=np.clip(np.round(q*2),0,4400).astype(int); out=[]; x,y=int(p[0,0]),int(p[0,1]); sx,sy=x,y
        for X,Y in p[1:]:
            X,Y=int(X),int(Y); m=max(1,-(-max(abs(X-x),abs(Y-y))//127))
            for i in range(1,m+1): out.append((x+round((X-x)*i/m),y+round((Y-y)*i/m)))
            x,y=X,Y
        for i in range(0,len(out),250):
            seg=out[i:i+250]; B+=struct.pack('<BBHH',lvl,len(seg),sx,sy)
            for nx,ny in seg: B+=struct.pack('<bb',nx-sx,ny-sy); sx,sy=nx,ny
            N+=1
    return bytes(B),N
if __name__=='__main__':
    k,raw,src=sys.argv[1:4]; im=Image.open(f'{raw}{k}.png').convert('RGB').resize((W,H),Image.LANCZOS); b,n=pack(order(im,k)); open(f'{src}sketch/{k}.bin','wb').write(b)
    im.resize((1520,898),Image.LANCZOS).save(f'{src}sketch/{k}.webp',quality=78,method=6); Image.open(f'{raw}{k}-top.jpg').convert('RGB').resize((1100,1100),Image.LANCZOS).save(f'{src}maps/{k}.webp',quality=70,method=6)
    import os; print(k,n,'strokes',*(f'{os.path.getsize(src+f)//1024} KB' for f in (f'sketch/{k}.bin',f'sketch/{k}.webp',f'maps/{k}.webp')))
