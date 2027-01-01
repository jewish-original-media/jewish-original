import math,random,sys
random.seed(11)
W,H,SC=2000,1120,1.4
G,N,C,S,K,O='#d29046','#2e3460','#768fb5','#eee0cb','#e0e5eb','#505a2a'
RU,GL,CL,ND,OL,PA='#b8602b','#e9b878','#a9bcd9','#1f2448','#7d8a4a','#fbf6ea'
B=[];T=[];D=[];nid=[0];MARK={}
def mark(k): MARK.setdefault(k,[]).append((len(B),len(T)))
def uid():
    nid[0]+=1; return f'i{nid[0]}'
def grad(sh):
    """sh: ('l',x1,y1,x2,y2,[(off,tone)...]) or ('r',cx,cy,r,[...]); tone -1 dark .. 1 light"""
    k=uid(); st=''.join(f'<stop offset="{o}" stop-color="{"#fff" if t>0 else "#000"}" stop-opacity="{abs(t)}"/>' for o,t in sh[-1])
    if sh[0]=='l': D.append(f'<linearGradient id="{k}" x1="{sh[1]}" y1="{sh[2]}" x2="{sh[3]}" y2="{sh[4]}">{st}</linearGradient>')
    else: D.append(f'<radialGradient id="{k}" cx="{sh[1]}" cy="{sh[2]}" r="{sh[3]}">{st}</radialGradient>')
    return k
def P(d,c,sh=None,flat=0,ex=''):
    B.append(f'<path d="{d}" fill="{c}" {ex}/>')
    v=int(128+127*flat); T.append(f'<path d="{d}" fill="rgb({v},{v},{v})" {ex}/>')
    if sh:
        for s in (sh if isinstance(sh,list) else [sh]): T.append(f'<path d="{d}" fill="url(#{grad(s)})" {ex}/>')
def L(d,c,w,cap='round'):
    e=f'fill="none" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"'
    B.append(f'<path d="{d}" stroke="{c}" {e}/>'); T.append(f'<path d="{d}" stroke="#808080" {e}/>')
def TL(d,w,t,cap='round'):  # tone only line
    T.append(f'<path d="{d}" fill="none" stroke="{"#fff" if t>0 else "#000"}" stroke-opacity="{abs(t)}" stroke-width="{w}" stroke-linecap="{cap}"/>')
def TP(d,t=None,sh=None):
    T.append(f'<path d="{d}" fill="{"url(#"+grad(sh)+")" if sh else ("#fff" if t>0 else "#000")}" {"" if sh else f"fill-opacity=\"{abs(t)}\""}/>')
def open_(a):
    for l in(B,T): l.append(f'<g {a}>')
def close():
    for l in(B,T): l.append('</g>')
def clip(d):
    k=uid(); D.append(f'<clipPath id="{k}"><path d="{d}"/></clipPath>'); open_(f'clip-path="url(#{k})"')
R=lambda x,y,w,h:f'M{x:.1f},{y:.1f}h{w:.1f}v{h:.1f}h{-w:.1f}Z'
def circ(x,y,r,ry=None):
    ry=ry or r; return f'M{x-r:.1f},{y:.1f}a{r:.1f},{ry:.1f} 0 1 0 {2*r:.1f},0a{r:.1f},{ry:.1f} 0 1 0 {-2*r:.1f},0Z'
def arch(cx,y0,w,h): # round headed; y0 top
    r=w/2; return f'M{cx-r:.1f},{y0+h:.1f}V{y0+r:.1f}A{r:.1f},{r:.1f} 0 0 1 {cx+r:.1f},{y0+r:.1f}V{y0+h:.1f}Z'
def parch(cx,y0,w,h,k=.62): # pointed
    r=w/2; return f'M{cx-r:.1f},{y0+h:.1f}V{y0+w*k:.1f}C{cx-r:.1f},{y0+w*k*.42:.1f} {cx-r*.45:.1f},{y0+w*.1:.1f} {cx},{y0:.1f}C{cx+r*.45:.1f},{y0+w*.1:.1f} {cx+r:.1f},{y0+w*k*.42:.1f} {cx+r:.1f},{y0+w*k:.1f}V{y0+h:.1f}Z'
def mix(a,b,t):
    f=lambda s:[int(s[i:i+2],16) for i in(1,3,5)]; return '#'+''.join(f'{round(p+(q-p)*t):02x}' for p,q in zip(f(a),f(b)))
LR=('l',0,0,1,0,[(0,-.42),(.45,-.02),(1,.22)])
VD=('l',0,0,0,1,[(0,.12),(.5,0),(1,-.38)])
def star(x,y,r,c):
    for b in(-90,90): P('M'+'L'.join(f'{x+r*math.cos(math.radians(b+120*i)):.1f},{y+r*math.sin(math.radians(b+120*i)):.1f}' for i in range(3))+'Z',c)
def masonry(x,y,w,h,ch,cols,mort,wmin,wmax,gap=1.6,drafted=False,grow=0):
    P(R(x,y,w,h),mort); yy=y; r=0
    while yy<y+h:
        c=ch*(1+grow*(yy-y)/h); xx=x-random.uniform(0,wmax)
        while xx<x+w:
            ww=random.uniform(wmin,wmax)*(1+grow*(yy-y)/h); a=max(xx,x);b=min(xx+ww,x+w)
            if b-a>3:
                j=random.uniform(-.5,.5); q=min(2.6,c*.16); yb=min(yy+c,y+h)
                if yb-yy>3:
                    d=f'M{a+gap/2+q:.1f},{yy+gap/2+j:.1f}L{b-gap/2-q:.1f},{yy+gap/2-j:.1f}Q{b-gap/2:.1f},{yy+gap/2:.1f} {b-gap/2:.1f},{yy+gap/2+q:.1f}V{yb-gap/2-q:.1f}Q{b-gap/2:.1f},{yb-gap/2:.1f} {b-gap/2-q:.1f},{yb-gap/2+j:.1f}L{a+gap/2+q:.1f},{yb-gap/2:.1f}Q{a+gap/2:.1f},{yb-gap/2:.1f} {a+gap/2:.1f},{yb-gap/2-q:.1f}V{yy+gap/2+q:.1f}Q{a+gap/2:.1f},{yy+gap/2:.1f} {a+gap/2+q:.1f},{yy+gap/2:.1f}Z'
                    P(d,random.choice(cols),('l',0,0,.25,1,[(0,.22),(.5,0),(1,-random.uniform(.12,.34))]),random.uniform(-.1,.08))
                    if drafted and b-a>18: TL(f'M{a+5:.1f},{yb-5:.1f}H{b-5:.1f}V{yy+5:.1f}',1.3,-.4)
            xx+=ww
        yy+=c; r+=1
# ---------------- sky
sx,sy=1330,600
P(R(0,0,W,H),'#f6ecd9'); n=44
for i in range(0,n,2):
    t0,t1=2*math.pi*i/n,2*math.pi*(i+1)/n; w=.012
    P(f'M{sx},{sy}L{sx+2400*math.cos(t0+w):.0f},{sy+2400*math.sin(t0+w):.0f}L{sx+2400*math.cos(t1-w):.0f},{sy+2400*math.sin(t1-w):.0f}Z','#d9e3f0')
# ---- every blue ray carries a pattern from one Jewish community, all of them meeting in Jerusalem
RB='#d9e3f0'
def at(x,y,a,s): open_(f'transform="translate({x:.1f},{y:.1f}) rotate({a:.1f}) scale({s:.3f})"')
def poly(pts): return 'M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in pts)+'Z'
def sq(r,o): return poly([(r*math.cos(math.radians(o+90*k)),r*math.sin(math.radians(o+90*k))) for k in range(4)])
# all motifs sit in a box of about -50..50, top of the motif pointing away from the city
def m_star(a,b):    # Morocco, star tilework
    P(sq(46,0),a);P(sq(46,45),a);P(sq(27,0),b);P(sq(27,45),b);P(circ(0,0,10),a)
def m_tulip(a,b):   # Poland, paper-cut tulip
    L('M0,48V-4',a,6);P('M0,40C-26,38 -42,20 -44,2C-22,4 -6,18 0,40Z',a);P('M0,40C26,38 42,20 44,2C22,4 6,18 0,40Z',a)
    P('M0,4C-26,0 -28,-26 -22,-48L-9,-30L0,-50L9,-30L22,-48C28,-26 26,0 0,4Z',b);P(circ(0,-16,6),a)
def m_basket(a,b):  # Ethiopia, coiled baskets
    for k,c in((34,a),(12,b),(-10,a),(-32,b)): L(f'M-46,{k+10}L-23,{k-10}L0,{k+10}L23,{k-10}L46,{k+10}',c,9,'butt')
def m_pom(a,b):     # Bukhara, pomegranate
    P('M0,-22C28,-26 44,-8 42,14C40,36 20,46 0,46C-20,46 -40,36 -42,14C-44,-8 -28,-26 0,-22Z',a);P('M-15,-50L-7,-40L0,-52L7,-40L15,-50L9,-20H-9Z',a);P(circ(0,13,23),b)
    for x,y in((0,2),(-10,12),(10,12),(0,23)): P(circ(x,y,4.6),a)
def m_lotus(a,b):   # Cochin, lotus
    for r in(-62,62,-34,34): at(0,34,r,1);P('M0,4C-15,-20 -13,-48 0,-70C13,-48 15,-20 0,4Z',a if abs(r)>40 else b);close()
    P('M0,38C-17,10 -15,-22 0,-48C15,-22 17,10 0,38Z',a)
def m_filigree(a,b):# Yemen, silver filigree
    L(circ(0,0,40),a,4);L(circ(0,0,22),b,5);P(circ(0,0,9),a)
    for k in range(12): t=k*math.pi/6;P(circ(31*math.cos(t),31*math.sin(t),4.6),b if k%2 else a)
def m_boteh(a,b):   # Persia, boteh
    P('M6,48C-32,48 -42,16 -24,-6C-10,-24 12,-26 10,-50C40,-30 48,48 6,48Z',a);P('M4,34C-18,34 -22,14 -10,2C0,-8 14,-12 18,-22C30,0 26,34 4,34Z',b);P(circ(4,18,6),a)
def m_deco(a,b):    # New York, deco fan
    for r,c in((48,a),(36,b),(24,a),(12,b)): P(f'M{-r},30A{r},{r*1.5:.0f} 0 0 1 {r},30Z',c)
    L('M-48,42H48',a,6)
def m_carn(a,b):    # Istanbul, carnation
    L('M0,50V4',a,5)
    for r in(-64,-32,0,32,64): at(0,10,r,1);P('M0,2L-15,-42L-8,-52L-2,-44L2,-44L8,-52L15,-42Z',a if r%64==0 else b);close()
    P(circ(0,8,9),a)
def m_bird(a,b):    # Lithuania, paper-cut bird
    P('M-46,-20C-30,-18 -22,-2 -4,-4C4,-26 24,-34 36,-22L50,-17L37,-11C36,14 14,32 -10,26C-28,22 -38,4 -46,-20Z',a);P('M-12,2C4,-2 14,2 18,10C8,20 -6,18 -12,2Z',b);P(circ(28,-18,3.6),b)
    L('M-4,27v16M8,24v18',a,4)
MOT=[m_star,m_tulip,m_basket,m_pom,m_lotus,m_filigree,m_boteh,m_deco,m_carn,m_bird]
for i,m_ in((22,6),(24,5),(26,3),(28,1),(30,0),(32,4),(34,8),(36,7),(38,9),(40,2),(42,0)):
    ang=math.degrees(2*math.pi*(i+.5)/n); quiet=i<28; r_=575
    while r_<1700:
        wd=2*r_*math.tan(math.pi/n); x_=sx+r_*math.cos(math.radians(ang)); y_=sy+r_*math.sin(math.radians(ang))
        if -90<x_<W+90 and -90<y_<H:
            at(x_,y_,ang+90,wd*.0066)
            if quiet: MOT[m_](mix(RB,CL,.42),mix(RB,PA,.55))
            else: MOT[m_](mix(RB,C,.62),(mix(G,RB,.12),PA,mix(G,RB,.12))[(i//2)%3])
            close()
        r_+=wd*.84
TP(R(0,0,W,H),sh=('l',0,0,0,1,[(0,-.10),(.35,0),(.8,.14)]))
SKY=len(B)
# sun rings, each airbrushed
prev=None
for r,c,t in((530,CL,-.30),(484,PA,-.12),(440,GL,-.34),(396,PA,-.12),(354,RU,-.34),(328,G,0)):
    P(circ(sx,sy,r),c,('r',.5,.5,.5,[(0,0),(max(.01,(r-46)/r),.12),(1,0)]))
for rr,wd in((530,26),(440,24),(354,14)): TL(circ(sx,sy,rr-wd),wd*.9,-.13)
TP(circ(sx,sy,328),sh=('r',.5,.42,.62,[(0,.36),(.45,.10),(.8,-.10),(1,-.42)]))
for k in range(60): # fine engraved rays in the sun
    a_=math.pi+math.pi*(k+.5)/60; r0=232+ (k%2)*22; L(f'M{sx+r0*math.cos(a_):.1f},{sy+r0*math.sin(a_):.1f}L{sx+(306)*math.cos(a_):.1f},{sy+(306)*math.sin(a_):.1f}',mix(G,RU,.38),2.1)
for x,y,r in((1010,86,13),(1560,60,12),(1888,168,14),(944,26,7),(1240,40,8),(480,92,8),(1690,44,7),(300,56,10),(1965,40,8),(184,52,7)): star(x,y,r,N if r>9 else G)
# swifts, which nest in the city's old stones each spring
def swift(x,y,s,a):
    open_(f'transform="translate({x},{y}) rotate({a}) scale({s})"')
    P('M0,-3C8,-10 24,-17 46,-13C30,-9 16,-1 7,5C6,11 7,17 11,23C6,20 3,17 0,14C-3,17 -6,20 -11,23C-7,17 -6,11 -7,5C-16,-1 -30,-9 -46,-13C-24,-17 -8,-10 0,-3Z',N); close()
for a_ in((1120,300,.62,-22),(1182,262,.46,-14),(1060,348,.42,-30),(1240,318,.36,-8),(1010,262,.34,-26)): mark('birds'); swift(*a_); mark('birds')
# ---------------- Judean hills with dry-stone terraces
P('M0,872C230,792 420,818 640,782C860,744 980,792 1160,764C1400,728 1600,792 2000,734V1120H0Z',CL,('l',0,0,0,1,[(0,.26),(.18,0),(.5,-.2)]))
P('M0,930C160,858 330,838 520,860C700,880 820,862 1000,872L1000,1120H0Z',mix(CL,C,.62),('l',0,0,0,1,[(0,.24),(.3,0),(.8,-.3)]))
clip('M0,930C160,858 330,838 520,860C700,880 820,862 1000,872L1000,1120H0Z')
for k in range(7):
    y=884+k*21; L(f'M-10,{y+52-k*2}C160,{y-8} 330,{y-24} 520,{y-2}C700,{y+18} 820,{y+2} 1000,{y+10}',mix(CL,PA,.42),3.2); TL(f'M-10,{y+57-k*2}C160,{y-3} 330,{y-19} 520,{y+3}C700,{y+23} 820,{y+7} 1000,{y+15}',5,-.3)
close()
def olive(x,y,s,far=False):
    c1,c2=(mix(O,C,.5),mix(OL,CL,.5)) if far else (O,OL)
    L(f'M{x},{y}C{x-3*s:.1f},{y-9*s:.1f} {x+5*s:.1f},{y-14*s:.1f} {x},{y-24*s:.1f}M{x+1*s:.1f},{y-13*s:.1f}L{x+9*s:.1f},{y-24*s:.1f}',mix(N,RU,.35) if not far else mix(N,C,.5),3.4*s)
    for dx,dy,r in((-13,-26,11),(12,-27,12),(0,-36,14),(-7,-22,9),(8,-20,8)): P(circ(x+dx*s,y+dy*s,r*s,r*.8*s),c1,('r',.62,.3,.75,[(0,.42),(.5,0),(1,-.32)]))
    for dx,dy,r in((-10,-31,5),(13,-32,5.5),(2,-41,7),(5,-26,4)): P(circ(x+dx*s,y+dy*s,r*s,r*.62*s),c2)
RN=random.Random(5)
SH=('l',0,0,1,0,[(0,-.36),(.45,0),(1,.16)])
def door(cx,y,w,h,c=N,f=PA): P(arch(cx,y-h-3,w+6,h+3),f);P(arch(cx,y-h,w,h),c)
def horseshoe(cx,y,w,h,c):
    r=w*.58; P(f'M{cx-w/2:.1f},{y}V{y-h+r*1.5:.1f}A{r:.1f},{r:.1f} 0 1 1 {cx+w/2:.1f},{y-h+r*1.5:.1f}V{y}Z',c)
def cochin(x,y): # Paradesi, Cochin: white clock tower, tiled roofs, palms
    palm(x-34,y,92);palm(x+62,y+2,78)
    P(R(x+14,y-52,58,52),LT0,[SH,VD]);P(f'M{x+8},{y-50}L{x+20},{y-74}H{x+66}L{x+78},{y-50}Z',RU,[SH])
    for k in range(6): TL(f'M{x+14+k*11},{y-51}L{x+21+k*8.6:.1f},{y-73}',1.6,-.4)
    for k in(30,54): door(x+k,y-14,10,20)
    P(R(x-20,y-96,36,96),LT0,[SH,VD]);P(R(x-23,y-66,42,5),C);P(f'M{x-26},{y-96}L{x-2},{y-124}L{x+22},{y-96}Z',RU,[SH]);L(f'M{x-2},{y-124}v-9',N,2.4);P(circ(x-2,y-134,3),G)
    P(circ(x-2,y-81,10.5),N);P(circ(x-2,y-81,8),PA);L(f'M{x-2},{y-87}V{y-81}H{x+3}',N,1.9);door(x-2,y,15,30,C)
def gondar(x,y): # Gondar: round house of prayer with a thatched roof
    for xx,yy,q_ in((x+56,y+2,.62),(x,y,1)):
        P(R(xx-34*q_,yy-38*q_,68*q_,38*q_),'#e6b98a',[SH]);door(xx,yy,15*q_,29*q_,'#7b3a20','#f3dcb8')
        for k in(-24,24): P(circ(xx+k*q_,yy-20*q_,4*q_),N)
        P(f'M{xx-50*q_:.1f},{yy-33*q_:.1f}Q{xx-20*q_:.1f},{yy-58*q_:.1f} {xx},{yy-96*q_:.1f}Q{xx+20*q_:.1f},{yy-58*q_:.1f} {xx+50*q_:.1f},{yy-33*q_:.1f}Q{xx},{yy-22*q_:.1f} {xx-50*q_:.1f},{yy-33*q_:.1f}Z',mix(G,RU,.25),[SH,VD])
        for k in range(-5,6): TL(f'M{xx},{yy-92*q_:.1f}Q{xx+k*4*q_:.1f},{yy-58*q_:.1f} {xx+k*9*q_:.1f},{yy-31*q_:.1f}',1.5,-.42)
        L(f'M{xx},{yy-95*q_:.1f}v{-9*q_:.1f}',N,2.2)
        if q_==1: star(xx,yy-112,8,N)
def fez(x,y): # Fez: horseshoe gate with star tiles and a balcony house
    P(R(x+40,y-96,46,96),'#f1dfc2',[SH,VD]);P(R(x+37,y-101,52,7),PA)
    P(R(x+45,y-62,36,24),O,[SH]);L(f'M{x+45},{y-50}h36',PA,1.5)
    for k in range(7): L(f'M{x+47+k*5.3:.1f},{y-50}v11',PA,1.3)
    for k in(54,72): door(x+k,y-70,9,17)
    door(x+63,y,14,26,C)
    P(R(x-40,y-112,80,112),LT0,[SH,VD])
    for k in range(6): P(f'M{x-40+k*13.8:.1f},{y-111}v-6h4v-5h3.5v5h4v6Z',LT0)
    P(R(x-33,y-103,66,13),C)
    for k in range(5): at(x-26+k*13,y-96.5,0,.12);P(sq(46,0),PA);P(sq(46,45),PA);close()
    P(R(x-28,y-84,56,84),C,[VD]);horseshoe(x,y,42,76,PA);horseshoe(x,y,33,68,RU);horseshoe(x,y,26,61,N)
def venice(x,y): # Venice: the tall Ghetto houses, five arched windows of a synagogue on top
    for xx,w,h,c,rows in((x-48,40,126,'#d98e63',4),(x-7,58,150,'#eec79a',4),(x+52,34,112,'#c9743f',3)):
        P(R(xx,y-h,w,h),c,[SH,VD]);P(f'M{xx-4},{y-h+1}L{xx+5},{y-h-13}H{xx+w-5}L{xx+w+4},{y-h+1}Z',RU,[SH])
        P(R(xx+w*.68,y-h-25,6,18),c);P(R(xx+w*.68-3,y-h-29,12,6),PA)
        for r in range(rows):
            yy=y-h+22+r*27
            if w==58 and r==0:
                for k in range(5): door(xx+8+k*10.5,yy+17,6.5,20)
            else:
                m=2 if w<50 else 3
                for k in range(m): fx=xx+w*(k+.5)/m; P(R(fx-8,yy,4,14),O);P(R(fx+4,yy,4,14),O);P(R(fx-4,yy,8,14),N);L(f'M{fx-5},{yy+16}h10',PA,2)
def wooden(x,y): # Poland: wooden synagogue, roof above roof
    WD,RF='#b9743f','#6f3a24'
    P(R(x-58,y-44,116,44),WD,[SH,VD])
    for k in range(5): TL(f'M{x-58},{y-9-k*8}h116',1.5,-.4)
    for k in(-40,40): door(x+k,y-14,13,20)
    door(x,y,18,31)
    def roof(w0,w1,y0,h): 
        P(f'M{x-w0},{y0}Q{x-w1*1.15:.1f},{y0-h*.25:.1f} {x-w1},{y0-h}H{x+w1}Q{x+w1*1.15:.1f},{y0-h*.25:.1f} {x+w0},{y0}Z',RF,[SH,('l',0,0,0,1,[(0,.18),(1,-.3)])])
        for k in range(1,4): TL(f'M{x-w0+(w0-w1)*k/4*1.1:.1f},{y0-h*k/4:.1f}H{x+w0-(w0-w1)*k/4*1.1:.1f}',1.5,.34)
    roof(68,42,y-41,34);P(R(x-40,y-85,80,13),WD,[SH]); 
    for k in(-26,-9,9,26): P(R(x+k-4,y-83,8,8),GL)
    roof(50,28,y-84,26);P(R(x-27,y-119,54,11),WD,[SH]);roof(35,3,y-117,28);L(f'M{x},{y-144}v-12',N,2.4);star(x,y-160,7.5,G)
def newyork(x,y): # New York: brownstone, fire escape and a water tank
    P(R(x-40,y-128,46,128),RU,[SH,VD]);P(R(x-44,y-134,54,8),mix(RU,ND,.3));P(R(x+6,y-104,42,104),'#d9a273',[SH,VD]);P(R(x+4,y-110,48,7),PA)
    for r in range(4):
        for k in range(3): P(R(x-34+k*14,y-118+r*25,8,14),GL if (r*3+k)%4==1 else N);L(f'M{x-35+k*14},{y-102+r*25}h10',PA,2)
    for r in range(3):
        for k in range(2): P(R(x+14+k*17,y-94+r*25,9,14),N if (r+k)%3 else GL);L(f'M{x+13+k*17},{y-78+r*25}h11',PA,2)
    for r in range(3): L(f'M{x-37},{y-99+r*25}h40M{x-37},{y-106+r*25}h40',ND,1.5);L(f'M{x-33+r%2*30},{y-99+r*25}L{x-3-r%2*30},{y-76+r*25}',ND,1.5)
    for k in range(4): P(R(x-27+k*0,y-4-k*5,20-k*4,5),PA)
    door(x-17,y-18,10,1,ND)
    L(f'M{x-32},{y-134}v-12M{x-12},{y-134}v-12',ND,2.6);P(R(x-36,y-165,28,21),mix(RU,G,.4),[SH]);P(f'M{x-39},{y-164}L{x-22},{y-179}L{x-5},{y-164}Z',ND)
LT0='#fbf5e9'
def later_places():
    for f,x,y in((cochin,58,926),(gondar,158,900),(fez,262,888),(venice,368,884),(wooden,474,892),(newyork,578,900)): f(x,y)
    for x,y,s in((108,952,1),(212,940,.95),(316,934,1),(424,930,.95),(530,940,1.05),(34,978,1.1),(636,934,.9)): olive(x,y,s)
# ---------------- Bridge of Strings: mast leans away from the span, kinked, 66 cables in life
def q(p0,p1,p2,t): return tuple((1-t)**2*a+2*(1-t)*t*b+t*t*c for a,b,c in zip(p0,p1,p2))
tip,kn,ft=(1640,214),(1668,520),(1722,802)
def mast(t): # 0 top
    return (tip[0]+(kn[0]-tip[0])*t/.55,tip[1]+(kn[1]-tip[1])*t/.55) if t<.55 else (kn[0]+(ft[0]-kn[0])*(t-.55)/.45,kn[1]+(ft[1]-kn[1])*(t-.55)/.45)
for i in range(33):
    t=i/32; m=mast(.03+.70*t); d=q((2060,752),(1900,744),(1748,792),t); L(f'M{m[0]+4:.1f},{m[1]:.1f}L{d[0]:.1f},{d[1]:.1f}',N,2.1)
for i in range(6):
    m=mast(.05+.05*i); L(f'M{m[0]:.1f},{m[1]:.1f}L{1560+i*9},{806}',N,1.8)
P(f'M{tip[0]-3},{tip[1]}L{tip[0]+4},{tip[1]-6}L{kn[0]+13},{kn[1]}L{ft[0]+16},{ft[1]+8}L{ft[0]-22},{ft[1]+8}L{kn[0]-12},{kn[1]+6}Z',PA,('l',0,0,1,0,[(0,-.5),(.5,0),(1,.1)]),ex=f'stroke="{N}" stroke-width="3.4" stroke-linejoin="round"')
P('M1500,812Q1740,776 2010,748V770Q1750,802 1500,832Z',PA,('l',0,0,0,1,[(0,.2),(.4,0),(1,-.5)]),ex=f'stroke="{N}" stroke-width="3.4"')
for k in range(26): x=1510+k*19.5; yy=812-(x-1500)*.128; L(f'M{x:.1f},{yy:.1f}v-9',N,1.5)
L('M1500,803Q1740,766 2010,739',N,1.8)
# ---------------- city behind the walls
LT,LS,ST='#f9f2e4','#efe0c6','#e3cda6'
def win(cx,y,w,h,frame=PA,c=N):
    P(arch(cx,y-3,w+6,h+3),frame,VD); P(arch(cx,y,w,h),c,('l',0,0,0,1,[(0,-.3),(.6,0),(1,.2)])); L(f'M{cx},{y+2}V{y+h}M{cx-w/2+1},{y+h*.52:.1f}H{cx+w/2-1}',mix(c,CL,.55),1.2)
def house(x,y,w,h,c,dm=0,wins=(),stair=False,awn=None):
    if dm:
        r=w*dm; cx=x+w*.5; P(f'M{cx-r:.1f},{y+1}A{r:.1f},{r*.82:.1f} 0 0 1 {cx+r:.1f},{y+1}Z',mix(c,'#ffffff',.35),('r',.68,.25,.8,[(0,.3),(.4,0),(1,-.62)])); L(f'M{cx},{y-r*.82:.1f}v-8',N,2.2); P(circ(cx,y-r*.82-9,2.6),G)
    P(R(x,y,w,h),c,[LR,VD])
    for k in range(int(h//13)): # suggestion of courses
        yy=y+10+k*13
        for _ in range(int(w//34)): xx=random.uniform(x+3,x+w-18); TL(f'M{xx:.1f},{yy}h{random.uniform(8,16):.1f}',1.3,-.24)
    P(R(x-3,y-5,w+6,8),mix(c,PA,.5),('l',0,0,0,1,[(0,.2),(1,-.45)]))
    for fx,fy,ww,hh in wins: win(x+w*fx,y+fy,ww,hh)
    if awn: P(f'M{x+w*.2:.1f},{y+awn}h{w*.6:.1f}l7,14h{-w*.6-14:.1f}Z',C,LR)
def cyp(x,y,h):
    d=f'M{x},{y-h}C{x+h*.05:.1f},{y-h*.86:.1f} {x+h*.145:.1f},{y-h*.5:.1f} {x+h*.12:.1f},{y-h*.16:.1f}C{x+h*.1:.1f},{y-h*.02:.1f} {x-h*.1:.1f},{y-h*.02:.1f} {x-h*.12:.1f},{y-h*.16:.1f}C{x-h*.145:.1f},{y-h*.5:.1f} {x-h*.05:.1f},{y-h*.86:.1f} {x},{y-h}Z'
    L(f'M{x},{y-6}v8',mix(N,RU,.4),4); P(d,O,('l',0,0,1,0,[(0,-.5),(.5,0),(1,.3)])); clip(d)
    for k in range(int(h/7)):
        yy=y-h+8+k*7.4; s=random.choice((-1,1)); xx=x+random.uniform(-.09,.09)*h; L(f'M{xx:.1f},{yy+9:.1f}q{s*2.5},-6 {s*.6},-13',OL if random.random()<.62 else mix(O,ND,.45),2.3)
    close()
def palm(x,y,h):
    L(f'M{x},{y}Q{x+5},{y-h*.5:.1f} {x-2},{y-h}',mix(RU,N,.3),6); TL(f'M{x-2},{y}Q{x+3},{y-h*.5:.1f} {x-4},{y-h}',3,-.4)
    for a_ in(-168,-140,-112,-84,-58,-30,-6,18,162):
        t=math.radians(a_); l=34; ex_,ey=x-2+l*math.cos(t),y-h+l*.8*math.sin(t)+9; mx_,my_=x-2+l*.55*math.cos(t),y-h+l*.95*math.sin(t)-6
        P(f'M{x-2},{y-h}Q{mx_:.1f},{my_-4:.1f} {ex_:.1f},{ey:.1f}Q{mx_:.1f},{my_+7:.1f} {x-2},{y-h}Z',O if a_%4 else OL,LR)
later_places()
for v in((1036,742,66,140,LS,.0,((.3,24,11,24),(.7,24,11,24),(.5,70,12,26))),(1424,716,74,150,LS,.36,((.32,28,12,26),(.7,28,12,26),(.5,76,13,28)))): house(*v)
palm(1132,790,96)
for v in((1086,772,70,110,ST,.34,((.32,24,11,24),(.7,24,11,24))),(1000,792,58,90,LT,.36,((.5,24,12,26),)),(1460,764,66,120,LT,0,((.3,22,11,24),(.7,22,11,24)),False,58),(1524,784,60,90,ST,.36,((.5,24,12,26),)),(1786,790,70,90,LS,.36,((.34,22,11,24),(.7,22,11,24))),(1868,800,82,80,LT,0,((.25,20,11,22),(.55,20,11,22),(.82,20,11,22))),(1950,782,70,100,ST,.34,((.4,24,11,24),))): house(*v)
cyp(1122,872,128); cyp(1454,872,150)
# ---- the Hurva
hx=1290
def hurva():
    # dome, drum, gallery
    P(f'M{hx-101},592C{hx-101},536 {hx-58},500 {hx},500C{hx+58},500 {hx+101},536 {hx+101},592Z','#fdf9f0',[('r',.70,.24,.95,[(0,.3),(.38,.02),(.72,-.24),(1,-.7)])])
    for k in(-68,-36,0,36,68): TL(f'M{hx+k*1.38:.1f},591C{hx+k*1.32:.1f},548 {hx+k*.72:.1f},514 {hx},501',1.5,-.24)
    P(f'M{hx-15},502Q{hx-6},492 {hx-4},484H{hx+4}Q{hx+6},492 {hx+15},502Z',PA,LR); L(f'M{hx},486V452',N,3.6); P(circ(hx,476,6.4),PA,LR,ex=f'stroke="{N}" stroke-width="2"'); P(circ(hx,461,4),PA,ex=f'stroke="{N}" stroke-width="1.8"')
    P(R(hx-104,588,208,9),LT,('l',0,0,0,1,[(0,.2),(1,-.5)]))
    P(R(hx-97,597,194,56),LS,LR)
    for k in range(9):
        cx=hx-84+k*21; f=1-abs(k-4)*.085; win(cx,603,11*f+1,38)
    # body shoulder and corner towers
    P(f'M{hx-152},868V676H{hx-112}C{hx-88},650 {hx-46},640 {hx},640C{hx+46},640 {hx+88},650 {hx+112},676H{hx+152}V868Z',LT,[LR,VD])
    for sgn in(-1,1):
        x=hx+sgn*139-30; P(R(x,652,60,220),LS if sgn<0 else LT,[LR,VD]); P(R(x-5,646,70,9),PA,('l',0,0,0,1,[(0,.2),(1,-.5)])); P(R(x+2,634,56,13),LT,LR); P(R(x-1,629,62,6),PA,('l',0,0,0,1,[(0,.2),(1,-.4)]))
        P(f'M{x+12},629Q{x+30},606 {x+48},629Z','#fdf9f0',('r',.7,.3,.9,[(0,.3),(.4,0),(1,-.6)]))
        win(x+30,674,15,34); win(x+30,742,13,30)
        for k in range(9): yy=672+k*22; TL(f'M{x+3},{yy}h9M{x+48},{yy+9}h9',1.4,-.26)
    # great arch
    P(f'M{hx-104},868V762A104,104 0 0 1 {hx+104},762V868Z',PA,('l',0,0,1,1,[(0,.2),(.6,0),(1,-.2)]))
    for k in range(25): # voussoirs
        a_=math.pi+math.pi*k/24; TL(f'M{hx+89*math.cos(a_):.1f},{762+89*math.sin(a_):.1f}L{hx+103*math.cos(a_):.1f},{762+103*math.sin(a_):.1f}',1.5,-.42)
    P(f'M{hx-88},868V762A88,88 0 0 1 {hx+88},762V868Z',ST,[('l',0,0,0,1,[(0,-.55),(.28,-.12),(.7,0),(1,-.1)])])
    for k in range(9):
        yy=700+k*17
        for _ in range(4): xx=random.uniform(hx-76,hx+58); TL(f'M{xx:.1f},{yy}h{random.uniform(9,17):.1f}',1.3,-.22)
    win(hx,704,29,78); win(hx-48,724,25,60); win(hx+48,724,25,60)
    for k in(-48,0,48): win(hx+k,804,17,24)
    P(R(hx-88,792,176,5),PA,('l',0,0,0,1,[(0,.1),(1,-.5)]))
    # iron gallery round the drum
    P(f'M{hx-116},652Q{hx},664 {hx+116},652V659Q{hx},671 {hx-116},659Z',PA,('l',0,0,0,1,[(0,.1),(1,-.5)]))
    f=lambda x:652+12*(1-((x-hx)/116)**2)*.5
    for k in range(39): x=hx-114+k*6; L(f'M{x},{f(x):.1f}v-15',N,1.3)
    L(f'M{hx-116},637Q{hx},649 {hx+116},637',N,2.6); L(f'M{hx-116},644Q{hx},656 {hx+116},644',N,1.2)
hurva()
cyp(1136,884,150); cyp(1448,888,132); cyp(1172,892,98)
# ---- the Citadel: Herod's great tower, big drafted stones below, smaller above
def merl(x,y,w,n_,c,mw=.62,h=15):
    s=w/n_
    for i in range(n_):
        a_=x+i*s+s*(1-mw)/2; ww=s*mw; P(f'M{a_:.1f},{y+2}V{y-h}L{a_+ww/2:.1f},{y-h-5}L{a_+ww:.1f},{y-h}V{y+2}Z',c if isinstance(c,str) else random.choice(c),LR); TL(f'M{a_+ww/2:.1f},{y-h+4}v6',1.8,-.7)
CS=['#dfae6c','#d9a35c','#e4b87a','#d69c53','#e8c088']; CM='#a9682f'
def tower(x,y,w,h,ch,slits=(),n_=5,gr=.35):
    merl(x-4,y,w+8,n_,CS); masonry(x,y,w,h,ch,CS,CM,20,40,drafted=True,grow=gr); TP(R(x,y,w,h),sh=LR); TP(R(x,y,w,9),-.22)
    for sx_,sy_ in slits: P(arch(x+w*sx_,y+sy_,8,26),ND)
tower(1604,752,84,150,13,((.5,34),),5); tower(1530,700,104,190,14,((.32,40),(.68,40),(.5,96)),6)
cyp(1712,884,122); cyp(1764,890,96)
# ---------------- the old wall, built 1537 to 1541
WC=['#d59549','#cf8b40','#dca45c','#c98338','#e0ad69','#d29046']
def wall(x,y,w,h,n_): merl(x,y,w,n_,WC,.64,17); masonry(x,y,w,h,15,WC,'#a05a26',18,42,grow=.4); TP(R(x,y,w,7),.25); TP(R(x,y+7,w,6),-.3); TP(R(x,y,w,h),sh=('l',0,0,0,1,[(0,.06),(.5,-.02),(1,-.34)]))
wall(1010,866,210,140,6); wall(1360,860,300,150,8); wall(1660,872,350,140,10)
def bast(x,y,w,h,n_): TP(R(x-14,y+10,14,h),sh=('l',0,0,1,0,[(0,0),(1,-.5)])); wall(x,y,w,h,n_); TP(R(x,y,w,h),sh=LR)
bast(1058,846,74,150,3); bast(1500,842,78,160,3); bast(1828,852,80,150,3)
for x,y in((1095,882),(1539,880),(1868,890),(1190,896),(1420,894),(1640,896),(1720,902)): P(arch(x,y,6,24),ND)
# gate tower with its pointed arch, carved band and little box above
bast(1206,824,168,170,6)
P(parch(1290,858,112,140,.6),'#e9bf83',('l',0,0,0,1,[(0,.2),(1,-.25)]))
for k in range(17):
    a_=math.pi*1.06+math.pi*.88*k/16; TL(f'M{1290+42*math.cos(a_):.1f},{915+50*math.sin(a_):.1f}L{1290+54*math.cos(a_):.1f},{915+60*math.sin(a_):.1f}',1.8,-.5)
P(parch(1290,874,84,130,.6),'#b8692f',('l',0,0,0,1,[(0,-.4),(1,0)])); P(parch(1290,888,64,120,.6),ND,('l',0,0,0,1,[(0,-.3),(.5,0),(1,.3)]))
P(parch(1290,908,34,90,.6),GL,('r',.5,.9,.9,[(0,.5),(.6,0),(1,-.5)]))
P(R(1262,838,56,12),'#e9bf83',VD); 
for k in range(9): TL(f'M{1267+k*5.7:.1f},{841+(k%2)*2}q2,3 0,5',1.5,-.6)
for x in(1234,1346): P(circ(x,884,8),'#e9bf83',VD); P(circ(x,884,3.4),RU)
# ---------------- outside the wall: Mishkenot Sha'ananim and the mill
P('M430,1004C560,960 660,914 770,908C880,902 960,918 1060,950C1130,972 1180,980 1240,984V1100H400Z',mix(OL,GL,.42),('l',0,0,0,1,[(0,.25),(.35,0),(1,-.4)]))
def tiled(x,y,w,h,rh):
    P(R(x,y,w,h),LT,[LR,VD]); P(f'M{x-6},{y+2}L{x+w*.16:.1f},{y-rh}H{x+w*.84:.1f}L{x+w+6},{y+2}Z',RU,[LR,VD])
    for k in range(int(w//7)): xx=x+2+k*7; t=(xx-x)/w; TL(f'M{xx:.1f},{y}L{x+w*.16+w*.68*t:.1f},{y-rh+2}',1.5,-.34)
    for k in range(max(1,int(w//24))): win(x+14+k*24,y+13,9,19)
for v in((902,868,58,46,20),(956,884,54,46,18),(884,894,52,40,17)): tiled(*v)
olive(872,926,1.05); cyp(1000,936,92); cyp(1022,944,72)
P(R(896,912,150,46),LS,[LR,VD]); merl(896,912,150,11,LT,.6,8)
for k in range(8): cx=908+k*18; P(arch(cx,924,13,34),mix(N,C,.25)); L(f'M{cx+9},{958}V926',PA,2)
L('M899,922H1045',N,2)
mxc=800
# path to the mill, grass and kalaniyot, the red winter anemones
P('M786,934C792,956 760,972 700,1000H752C806,976 826,958 812,934Z',mix(GL,PA,.55),('l',0,0,0,1,[(0,-.2),(.4,0),(1,-.2)]))
for _ in range(230):
    x=random.uniform(500,1180); y=random.uniform(918,1000)
    top=1004-(x-430)*.29 if x<770 else 906+(x-770)*.10+max(0,x-960)*.17
    if y>top+6 and not(735<x<815): L(f'M{x:.1f},{y:.1f}l{random.uniform(-3,3):.1f},{-random.uniform(5,10):.1f}',random.choice((O,OL,mix(OL,GL,.5))),1.6)
for _ in range(46):
    x=random.choice((random.uniform(560,735),random.uniform(830,900),random.uniform(1050,1130))); top=1004-(x-430)*.29 if x<770 else 912+(x-770)*.10+max(0,x-960)*.17; y=top+random.uniform(12,46)
    L(f'M{x:.1f},{y:.1f}v6',O,1.3); P(circ(x,y,3.5,2.9),'#c0432a'); P(circ(x,y,1.2),ND)
def mill():
    d=f'M{mxc-64},936C{mxc-56},870 {mxc-48},800 {mxc-41},738H{mxc+41}C{mxc+48},800 {mxc+56},870 {mxc+64},936Z'
    clip(d); masonry(mxc-70,736,140,204,12.6,['#f8f0e1','#f3e7d1','#eddcbf','#faf5ea','#e9d5b2'],'#c39d67',15,30,1.3); TP(d,sh=('l',0,0,1,0,[(0,-.72),(.4,-.12),(.72,.22),(1,-.12)])); close()
    for y,w in((760,14),(816,15),(868,16)): win(mxc+2,y,w,25)
    P(arch(mxc-2,898,24,40),RU,LR); L(f'M{mxc-2},902v34',ND,1.4)
    P(R(mxc-45,731,90,9),LT,('l',0,0,0,1,[(0,.2),(1,-.5)]))
    # boat-shaped cap
    P(f'M{mxc-46},733C{mxc-50},706 {mxc-30},672 {mxc+4},668C{mxc+34},672 {mxc+48},704 {mxc+46},733Z',C,[('r',.66,.3,.85,[(0,.42),(.45,0),(1,-.6)])])
    for k in(-30,-16,-2,14,30): TL(f'M{mxc+k*1.4:.1f},732Q{mxc+k*1.3:.1f},698 {mxc+2+k*.24:.1f},670',1.6,-.42)
    cx,cy=mxc-8,702
    mark('sails')
    for ang in(-62,28,118,208):
        t=math.radians(ang);ux,uy=math.cos(t),math.sin(t);px,py=-uy,ux
        Q=lambda l,s:f'{cx+ux*l+px*s:.1f},{cy+uy*l+py*s:.1f}'
        P(f'M{Q(30,-6)}L{Q(158,-6)}L{Q(158,25)}L{Q(30,21)}Z',PA,('l',0,0,1,1,[(0,.1),(1,-.24)]),ex=f'stroke="{N}" stroke-width="3"')
        for k in range(17): l=37+k*7.2; L(f'M{Q(l,-5)}L{Q(l+1.6,22+k*.15)}',N,1.5)
        L(f'M{Q(32,10)}L{Q(157,11)}',N,1.7); L(f'M{cx},{cy}L{Q(163,0)}',N,6.4); TL(f'M{Q(20,1.4)}L{Q(162,1.4)}',1.6,.5)
    P(circ(cx,cy,10.5),G,('r',.65,.3,.8,[(0,.5),(.5,0),(1,-.5)]),ex=f'stroke="{N}" stroke-width="2.6"'); P(circ(cx,cy,3),N); mark('sails')
mill()
mark('front'); cyp(706,946,122); mark('front'); olive(740,950,1.35); olive(668,956,1.15); olive(862,956,1.1)
# ---------------- slope below the wall and ribbons
P('M990,1000C1090,966 1230,980 1290,984C1420,990 1560,960 2000,982V1120H960Z',mix(OL,GL,.3),('l',0,0,0,1,[(0,.2),(.3,0),(1,-.3)]))
P('M1258,984L1322,984L1372,1040H1206Z','#f0dfc1',('l',0,0,0,1,[(0,.1),(1,-.24)]))
for x,y,s in((1150,1000,1.1),(1112,994,.9),(1400,1000,1.05),(1452,996,.95),(1590,994,1.1)): olive(x,y,s)
def rib(y,c,t):
    d=f'M0,{y+90}C340,{y-10} 640,{y+100} 960,{y+36}C1240,{y-22} 1500,{y+66} 2000,{y-10}V1130H0Z'; P(d,c)
    TL(f'M0,{y+92}C340,{y-8} 640,{y+102} 960,{y+38}C1240,{y-20} 1500,{y+68} 2000,{y-8}',7,.34); TL(f'M0,{y+112}C340,{y+12} 640,{y+122} 960,{y+58}C1240,{y} 1500,{y+88} 2000,{y+12}',18,t)
for y,c,t in((922,PA,-.10),(944,C,-.22),(976,PA,-.10),(990,G,-.22),(1024,PA,-.10)): rib(y,c,t)
def ribxy(x,y):
    sg=((0,90,340,-10,640,100,960,36),(960,36,1240,-22,1500,66,2000,-10)); g_=sg[0] if x<960 else sg[1]; lo,hi=0,1
    bz=lambda t,o:(1-t)**3*g_[o]+3*(1-t)**2*t*g_[2+o]+3*(1-t)*t*t*g_[4+o]+t**3*g_[6+o]
    for _ in range(24):
        mid=(lo+hi)/2
        if bz(mid,0)<x: lo=mid
        else: hi=mid
    return bz(lo,1)+y,math.degrees(math.atan2(bz(lo+.01,1)-bz(lo,1),bz(lo+.01,0)-bz(lo,0)))
def w_dia(a,b): P('M0,-10L13,0L0,10L-13,0Z',a);P('M0,-4.5L6,0L0,4.5L-6,0Z',b)
def w_star(a,b): P(sq(10,0),a);P(sq(10,45),a);P(circ(0,0,3.6),b);P(circ(14,0,2.4),a)
def w_zig(a,b): L('M-14,8L-7,-8L0,8L7,-8L14,8',a,3.4);P(circ(-7,5.5,2.2),b);P(circ(7,5.5,2.2),b)
def w_flow(a,b):
    for k in range(6): t=k*math.pi/3;P(circ(6.4*math.cos(t),6.4*math.sin(t),3.7),a)
    P(circ(0,0,3.2),b);P('M11,0Q14,-7 17,0Q14,7 11,0Z',a)
def w_leaf(a,b): L('M-14,0H14',a,2);P('M-10,0Q-4,-10 3,-9Q0,-1 -10,0Z',a);P('M-4,0Q2,10 9,9Q6,1 -4,0Z',a);P(circ(11,0,2.2),b)
for y0,off,a,b in((944,18,PA,GL),(990,19,PA,N)):
    fs=[w_dia,w_star,w_zig,w_flow,w_leaf]; x=10;k=0
    if y0==990: fs=fs[2:]+fs[:2]
    while x<W+20:
        seg=int(x//230)%5; yy,an=ribxy(min(max(x,1),W-1),y0+off); at(x,yy,an,.92); fs[seg](a,b); close(); nx=x+28
        if int(nx//230)!=int(x//230): yy,an=ribxy(min(nx-2,W-1),y0+off); L(f'M{nx-6},{yy-11:.1f}v22M{nx},{yy-11:.1f}v22',a,2.4); nx+=20
        x=nx
y=1038;P(f'M0,{y+90}C340,{y-10} 640,{y+100} 960,{y+36}C1240,{y-22} 1500,{y+66} 2000,{y-10}V1130H0Z',N)
# ---------------- pomegranate branch
def leaf(x,y,l,ang,c=O,c2=OL):
    open_(f'transform="translate({x},{y}) rotate({ang})"'); w=l*.17
    P(f'M0,0C{l*.22:.1f},{-w*1.45:.1f} {l*.72:.1f},{-w*1.25:.1f} {l},{-w*.1:.1f}C{l*.72:.1f},{w*1.1:.1f} {l*.24:.1f},{w*1.4:.1f} 0,0Z',c,('l',0,0,1,0,[(0,-.45),(.4,0),(1,.16)]))
    P(f'M0,0C{l*.22:.1f},{-w*1.45:.1f} {l*.72:.1f},{-w*1.25:.1f} {l},{-w*.1:.1f}C{l*.6:.1f},{-w*.05:.1f} {l*.3:.1f},{w*.1:.1f} 0,0Z',c2,('l',0,0,0,1,[(0,.32),(1,-.3)]))
    L(f'M2,0C{l*.3:.1f},{w*.12:.1f} {l*.6:.1f},{-w*.04:.1f} {l*.95:.1f},{-w*.1:.1f}',mix(OL,PA,.55),1.8)
    for k in range(1,8): xx=l*(.08+k*.105); b=w*(.9-abs(k-4)*.13); L(f'M{xx:.1f},{0}q{l*.05:.1f},{-b*.5:.1f} {l*.085:.1f},{-b*.86:.1f}M{xx:.1f},{1}q{l*.05:.1f},{b*.45:.1f} {l*.085:.1f},{b*.76:.1f}',mix(OL,PA,.25),1)
    close()
RD,RL='#b4532a','#cf7a3c'
def crown(r):
    for a_,l,c in((-34,.50,mix(RD,ND,.18)),(34,.50,mix(RD,ND,.18)),(-17,.58,RD),(17,.58,RD),(0,.64,RL)):
        open_(f'transform="translate(0,{-r*.9:.1f}) rotate({a_})"'); P(f'M{-r*.13:.1f},{r*.05:.1f}C{-r*.15:.1f},{-r*.2:.1f} {-r*.06:.1f},{-r*l*.7:.1f} 0,{-r*l:.1f}C{r*.06:.1f},{-r*l*.7:.1f} {r*.15:.1f},{-r*.2:.1f} {r*.13:.1f},{r*.05:.1f}Z',c,('l',0,0,1,0,[(0,-.4),(.6,0),(1,.3)])); close()
def fruit(r): return f'M0,{-r*.96:.1f}C{r*.62:.1f},{-r*1.03:.1f} {r*1.05:.1f},{-r*.5:.1f} {r*1.02:.1f},{r*.06:.1f}C{r*.99:.1f},{r*.62:.1f} {r*.55:.1f},{r:.1f} 0,{r*.97:.1f}C{-r*.56:.1f},{r:.1f} {-r*1.0:.1f},{r*.6:.1f} {-r*1.02:.1f},{r*.05:.1f}C{-r*1.04:.1f},{-r*.5:.1f} {-r*.6:.1f},{-r*1.03:.1f} 0,{-r*.96:.1f}Z'
def pom(x,y,r,rot,cut=False):
    open_(f'transform="translate({x},{y}) rotate({rot})"'); crown(r); d=fruit(r)
    P(d,RD,('r',.66,.3,.86,[(0,.44),(.3,.06),(.62,-.16),(1,-.72)])); clip(d)
    P(f'M{r*.3:.1f},{-r*1.1:.1f}C{r*1.3:.1f},{-r*.6:.1f} {r*1.3:.1f},{r*.7:.1f} {r*.35:.1f},{r*1.1:.1f}C{r*.86:.1f},{r*.4:.1f} {r*.82:.1f},{-r*.4:.1f} {r*.3:.1f},{-r*1.1:.1f}Z',G,('l',0,0,1,0,[(0,-.2),(.6,.2),(1,-.2)]))
    for _ in range(int(r*1.3)): # freckles
        a_,q_=random.uniform(0,6.28),r*math.sqrt(random.random()); P(circ(q_*math.cos(a_),q_*math.sin(a_),random.uniform(.7,1.7)),random.choice((GL,mix(RD,ND,.4),RL)))
    close()
    P(f'M{-r*.66:.1f},{-r*.36:.1f}C{-r*.6:.1f},{-r*.62:.1f} {-r*.42:.1f},{-r*.76:.1f} {-r*.2:.1f},{-r*.8:.1f}C{-r*.38:.1f},{-r*.66:.1f} {-r*.52:.1f},{-r*.5:.1f} {-r*.66:.1f},{-r*.36:.1f}Z',GL,.2 and None)
    if cut:
        o=f'M{-r*.12:.1f},{-r*.62:.1f}C{r*.34:.1f},{-r*.74:.1f} {r*.72:.1f},{-r*.32:.1f} {r*.68:.1f},{r*.14:.1f}C{r*.66:.1f},{r*.58:.1f} {r*.2:.1f},{r*.78:.1f} {-r*.16:.1f},{r*.68:.1f}C{-r*.6:.1f},{r*.56:.1f} {-r*.76:.1f},{r*.1:.1f} {-r*.62:.1f},{-r*.24:.1f}C{-r*.54:.1f},{-r*.5:.1f} {-r*.36:.1f},{-r*.56:.1f} {-r*.12:.1f},{-r*.62:.1f}Z'
        P(o,GL,ex=f'stroke="{mix(RD,ND,.2)}" stroke-width="{r*.035:.1f}"',sh=('r',.5,.5,.6,[(0,0),(.7,0),(1,-.4)]))
        P(o,PA,('r',.55,.45,.6,[(0,.1),(.8,0),(1,-.3)]),ex='transform="scale(.93)"')
        # chambers full of seeds, split by pale membranes
        def ply(pts): # soft closed curve through points
            n_=len(pts); m=lambda u,v:((u[0]+v[0])/2,(u[1]+v[1])/2); q0=m(pts[-1],pts[0]); d_=f'M{q0[0]:.1f},{q0[1]:.1f}'
            for i in range(n_): e_=m(pts[i],pts[(i+1)%n_]); d_+=f'Q{pts[i][0]:.1f},{pts[i][1]:.1f} {e_[0]:.1f},{e_[1]:.1f}'
            return d_+'Z'
        an=[-104,-46,14,52,118,186]; c0=(.03*r,.03*r)
        for i,a0 in enumerate(an):
            a1=an[(i+1)%6]+(360 if i==5 else 0); a0+=1.6; a1-=1.6; pts=[]
            for t_ in(0,.2,.5,.8,1):
                g_=math.radians(a0+(a1-a0)*t_); q_=r*(.60+.045*math.sin(3*g_+1)); pts.append((c0[0]+q_*math.cos(g_)*1.03,c0[1]+q_*math.sin(g_)*1.04))
            for t_ in(1,.5,0):
                g_=math.radians(a0+(a1-a0)*t_); q_=r*(.10 if t_!=.5 else .04); pts.append((c0[0]+q_*math.cos(g_),c0[1]+q_*math.sin(g_)))
            e=ply(pts); P(e,mix(RD,ND,.28)); clip(e); st=r*.132; seeds=[]
            for j in range(-7,8):
                for k in range(-7,8): seeds.append(((k+(j%2)*.5)*st+random.uniform(-1.6,1.6),j*st*.86+random.uniform(-1.6,1.6)))
            for X,Y in seeds:
                th=math.degrees(math.atan2(Y,X)); rel=(th-a0)%360
                if rel<(a1-a0)+8 and .05*r<math.hypot(X,Y)<.68*r:
                    open_(f'transform="translate({X:.1f},{Y:.1f}) rotate({th+90+random.uniform(-22,22):.0f})"'); z=r*.079*random.uniform(.9,1.1)
                    P(f'M0,{-z*1.05:.1f}C{z*1.05:.1f},{-z*1.05:.1f} {z*1.05:.1f},{z*.5:.1f} 0,{z*1.4:.1f}C{-z*1.05:.1f},{z*.5:.1f} {-z*1.05:.1f},{-z*1.05:.1f} 0,{-z*1.05:.1f}Z',random.choice(('#c04a27','#cb5a2c','#b3421f','#d56f38')),('r',.6,.3,.75,[(0,.32),(.5,0),(1,-.5)])); P(circ(z*.32,-z*.36,z*.24),'#fbe3c4'); close()
            close()
    close()
def blossom(x,y,s,rot):
    open_(f'transform="translate({x},{y}) rotate({rot}) scale({s})"')
    for a_ in(-62,-36,-12,14,38,62): open_(f'transform="rotate({a_})"'); P('M0,0C-15,-16 -17,-38 -4,-50C2,-46 6,-50 10,-46C18,-34 13,-14 0,0Z',random.choice(('#d9763a','#cf6630','#e38b48')),('l',0,0,0,1,[(0,.3),(.5,0),(1,-.5)])); close()
    for a_ in(-30,-16,-4,8,20,32): L(f'M0,-8L{34*math.sin(math.radians(a_)):.1f},{-34*math.cos(math.radians(a_)):.1f}',GL,1.6); P(circ(35*math.sin(math.radians(a_)),-35*math.cos(math.radians(a_)),2.4),PA)
    P('M-11,-14C-13,2 -8,16 0,20C8,16 13,2 11,-14L6,-8L0,-16L-6,-8Z',RU,LR); close()
BR=mix(ND,RU,.22)
br='M2012,322C1930,420 1892,520 1868,630C1846,740 1800,850 1712,930C1676,962 1640,984 1600,1004'
L(br,BR,15); TL('M2008,328C1928,424 1890,522 1866,632C1844,740 1798,850 1710,930',4,.42)
L('M1868,632C1886,650 1898,662 1903,680M1800,846C1822,870 1836,884 1842,906M1602,1002C1590,1006 1578,1012 1572,1022M1906,482C1892,468 1864,462 1834,452M1712,930C1690,912 1676,898 1668,880',BR,7)
for x,y,l,an in((1962,384,142,-168),(1950,398,120,48),(1912,476,128,28),(1880,580,130,-172),(1874,604,120,22),(1852,700,126,-190),(1836,748,120,36),(1812,820,128,-178),(1786,862,112,-160),(1742,904,118,64),(1684,950,120,-172),(1640,984,116,142),(1668,884,92,-120),(1846,456,92,-212),(1716,926,100,18)): leaf(x,y,l,an)
blossom(1668,872,.72,-28); blossom(1832,452,.62,-66)
pom(1905,772,84,-14); pom(1562,1062,58,-24); pom(1838,1010,112,12,True)
leaf(1840,902,104,196); leaf(1846,900,96,-28); leaf(1572,1010,84,20)
# ---------------- hoopoe, Israel's national bird
def hoopoe(x,y,s):
    open_(f'transform="translate({x},{y}) scale({-s},{s})"'); BU,BD='#dfa06a','#c97f45'
    P('M-30,52L-74,112L-58,120L-14,66Z',ND); P('M-58,86L-49,94L-40,82L-47,74Z',PA)
    P('M34,-24C48,-4 38,42 8,64C-10,76 -30,72 -40,58C-34,22 -16,-12 8,-30Z',BU,('l',0,0,1,1,[(0,.1),(.5,0),(1,-.42)]))
    w='M8,-14C14,14 0,52 -46,82C-52,54 -36,10 -4,-16Z'; P(w,ND); clip(w)
    for k in range(6): L(f'M{-60+k*3},{62-k*17}Q{-20},{70-k*17} {24},{30-k*14}',PA,6.4)
    close()
    for k,a_ in enumerate((-74,-58,-42,-26,-10,6)): 
        open_(f'transform="translate(24,-50) rotate({a_})"'); P('M-5,0C-9,-18 -7,-36 0,-46C7,-36 9,-18 5,0Z',BU,('l',0,0,0,1,[(0,0),(1,-.35)])); P('M-5.4,-34C-4,-40 -2,-44 0,-46C2,-44 4,-40 5.4,-34C3,-32 -3,-32 -5.4,-34Z',ND); close()
    P('M8,-34C6,-56 24,-66 38,-60C52,-54 52,-34 38,-24C26,-18 12,-18 8,-34Z',BU,('r',.6,.3,.8,[(0,.3),(.5,0),(1,-.3)]))
    P('M46,-50C70,-48 92,-40 108,-26C90,-34 70,-38 47,-38Z',ND); P(circ(36,-45,4.2),ND); P(circ(37.4,-46.4,1.4),PA)
    L('M-2,66v14M12,62v16',BD,4); close()
hoopoe(1898,392,.86)
hd=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>'+''.join(D)+'</defs>'
def cut(l,j,ks):
    drop=set()
    for k in ks:
        m=MARK[k]
        for q0,q1 in zip(m[::2],m[1::2]): drop.update(range(q0[j],q1[j]))
    return ''.join(x for n,x in enumerate(l) if n not in drop)
def only(k,q): m=MARK[k]; return ''.join(B[m[2*q][0]:m[2*q+1][0]])
gray=f'<rect width="{W}" height="{H}" fill="#808080"/>'
out={'fullb':''.join(B),'fullt':gray+''.join(T),'baseb':cut(B,0,('birds','sails')),'baset':gray+cut(T,1,('birds','sails')),'a_sails':only('sails',0),'a_front':only('front',0)}
out['a_ground']=''.join(B[SKY:])
for q in range(5): out[f'a_bird{q}']=only('birds',q)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=SC)
    for f,x in out.items():
        g.set_content('<style>html,body{margin:0;background:transparent}</style>'+hd+x+'</svg>'); g.screenshot(path=f'L_{f}.png',omit_background=f[0]=='a')
