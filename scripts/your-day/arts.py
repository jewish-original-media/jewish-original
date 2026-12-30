from geo import *
FR=R(-4,-4,84,104)
def frame_arch(inner,border=None): return FR.difference(inner)

# ---------- 1. JERUSALEM ----------
def windows(x0,x1,y0,y1,rnd,w=.8,h=1.7,gap=2.1,p=.75):
    o=[];y=y0
    while y+h<y1:
        x=x0+gap*.5
        while x+w<x1:
            if rnd.random()<p:o.append(arch(x+w/2,y,w,h))
            x+=gap
        y+=h+1.7
    return o
def city(rnd,base,hmin,hmax,wmin,wmax,ws=1.0):
    s=[];c=[];x=-5
    while x<85:
        w=rnd.uniform(wmin,wmax);h=rnd.uniform(hmin,hmax);t=base+h
        s.append(R(x,-4,x+w+.02,t));k=rnd.random()
        if k<.34 and w>4: 
            r=w*.33;s+=[A.scale(C(x+w/2,t,r),1,1.0),R(x+w/2-r*1.1,t-.2,x+w/2+r*1.1,t+.5)]
        elif k<.55: s+=[R(x-.25,t-.05,x+w+.25,t+.55)]
        elif k<.72: s+=[R(x+w*.15,t,x+w*.6,t+rnd.uniform(1.5,3))]
        elif k<.8: s+=[R(x+i*1.1+.2,t,x+i*1.1+.8,t+.7) for i in range(int(w/1.1))]
        c+=windows(x+.3,x+w-.3,base-12,t-1.2,rnd,.8*ws,1.7*ws,2.2*ws,.62)
        x+=w
    return U(s).difference(U(c))
def cypress(x,y,h,w):
    g=blob([(0,h),(w*.28,h*.72),(w*.5,h*.36),(w*.38,h*.08),(0,0),(-w*.38,h*.08),(-w*.5,h*.36),(-w*.28,h*.72)])
    cut=U([stroke([(sx*w*.05,h*(.16+i*.13)),(sx*w*.2,h*(.22+i*.13)),(sx*w*.2*(1-i*.12),h*(.31+i*.13))],w*.05,w*.02) for i in range(5) for sx in(-1,1)])
    return A.translate(U([g.difference(cut),R(-w*.06,-3,w*.06,h*.1)]),x,y)
def olive(x,y,s,rnd):
    g=[stroke([(0,-2),(.4,2),(-.6,5),(.2,8)],2.2,1.1),stroke([(-.2,4),(2.6,7),(5,9)],1.1,.5),stroke([(0,5),(-3,7.5),(-5,10)],1.1,.5)]
    for bx,by in[(0,8),(5,9),(-5,10),(2.5,7),(-3,7.5)]:
        for _ in range(8):
            a=rnd.uniform(10,170);l=rnd.uniform(3,5.2);p=[(bx,by),(bx+l*.5*math.cos(math.radians(a)),by+l*.55*math.sin(math.radians(a))),(bx+l*math.cos(math.radians(a)),by+l*.9*math.sin(math.radians(a)))]
            g.append(branch(p,.22,.1,4,1.7,.55,.1,42))
    return A.translate(A.scale(U(g),s,s,origin=(0,0)),x,y)
def jerusalem():
    r=random.Random(18);L=[]
    sun=(40,62)
    rays=U([Polygon([sun,(40+95*math.cos(a-.032),62+95*math.sin(a-.032)),(40+95*math.cos(a+.032),62+95*math.sin(a+.032))]) for a in[2*math.pi*i/36 for i in range(36)]]).difference(C(*sun,25))
    L.append(dict(g=rays.intersection(FR),z=0,c='#d98a35',lit=.35))
    L.append(dict(g=U([C(*sun,22).difference(C(*sun,20.9)),C(*sun,19.6)]).difference(magen(40,64,14.5,2.0)),z=.5,c='#e39a45',lit=.42))
    hills=lambda pts:U([Polygon([(-5,-4)]+smooth(pts,False)+[(85,-4)]).buffer(0)])
    L.append(dict(g=hills([(-5,49),(8,53),(22,48),(36,52),(52,47),(66,53),(85,48)]),z=1.0,c='#c9d3e2'))
    # far city with the Hurva dome and Tower of David
    far=city(random.Random(4),41,2,8,4,8,.8)
    hx=26;hur=U([R(hx-7,30,hx+7,49),R(hx-7.6,48.6,hx+7.6,49.6),R(hx-5.6,49,hx+5.6,53),A.scale(C(hx,53,5.4),1,1.02),R(hx-.35,58,hx+.35,61.5),C(hx,61.7,.6)])
    hur=hur.difference(U([arch(hx+d,49.7,1.3,2.6) for d in(-3.9,-1.95,0,1.95,3.9)]+[arch(hx,38,6,8.6).difference(arch(hx,38,4.9,7.9))]+[arch(hx+d,38.5,1.1,5.5) for d in(-1.4,0,1.4)]+[stroke([(hx+d,53.4),(hx+d*.72,56.4),(hx+d*.2,58)],.22,.1) for d in(-4,-2,2,4)]))
    tx=57;tow=U([R(tx-4.4,30,tx+4.4,56),R(tx-5,55.4,tx+5,57)]+[R(tx-5+i*1.76,57,tx-5+i*1.76+1.05,58.4) for i in range(6)]+[R(tx-9.6,30,tx-4,50),R(tx-10,49.6,tx-4,50.8)]+[R(tx-10+i*1.76,50.8,tx-10+i*1.76+1.05,52) for i in range(3)])
    tow=tow.difference(U([arch(tx-1.8,49,1.1,3),arch(tx+1.8,49,1.1,3),arch(tx,43,1.2,3),arch(tx-7,45,1.0,2.6)]+[R(tx-4,y,tx+4,y+.14) for y in(47.4,53.8)]))
    L.append(dict(g=U([far.difference(U([R(hx-7,30,hx+7,70),R(tx-9.6,30,tx+4.4,70)])),hur,tow]),z=1.6,c='#8fa6c9',glow=1))
    # windmill layer
    mid=city(random.Random(11),30,2,8,5,9)
    mx=68;mill=U([Polygon([(mx-4.4,24),(mx-3,43),(mx+3,43),(mx+4.4,24)]),A.scale(C(mx,43,3.2),1,.95),R(mx-3.5,42.4,mx+3.5,43.3)])
    mill=mill.difference(U([arch(mx,27,1.6,3.4),arch(mx,34,1.2,2.6)]))
    sail=[]
    for i in range(4):
        q=U([R(-.22,0,.22,11.5),R(.22,2.4,2.5,11.2).difference(U([R(.6,2.8+k*1.66,1.3,4.1+k*1.66) for k in range(5)]+[R(1.55,2.8+k*1.66,2.2,4.1+k*1.66) for k in range(5)]))])
        sail.append(A.translate(A.rotate(q,28+90*i,origin=(0,0)),mx,44.5))
    L.append(dict(g=U([mid.difference(R(mx-4.4,20,mx+4.4,60)),mill]),z=2.2,c='#5f78a8',glow=1))
    L.append(dict(g=U(sail+[C(mx,44.5,.9)]),z=2.45,c='#f3e6cc'))
    # the walls and gate
    top=26;wall=U([R(-5,-4,85,top)]+[R(-4+i*2.6,top,-4+i*2.6+1.6,top+1.9) for i in range(35)])
    for gx,w,h in((33,15,33),(5,8,31),(77,9,31)):
        wall=U([wall,R(gx-w/2,-4,gx+w/2,h),R(gx-w/2-.5,h-.9,gx+w/2+.5,h)]+[R(gx-w/2-.3+i*2.1,h,gx-w/2-.3+i*2.1+1.3,h+1.8) for i in range(int(w/2.1)+1)])
    st=[]
    y=2.5;row=0
    while y<top-1:
        x=-4+(row%2)*2.6
        while x<84:
            st+=[R(x,y-.09,x+4.6,y+.09),R(x+4.75,y-.09,x+4.93,y+2.0)] if not(24<x+2<41) else []
            x+=5.2
        y+=2.5;row+=1
    gate=arch(33,-4,8.6,24.5)
    rim=arch(33,-4,11,26.2).difference(arch(33,-4,10.2,25.6))
    slits=U([R(a-.22,28,a+.22,30.6) for a in(29,33,37,5,77)])
    L.append(dict(g=wall.difference(U(st+[gate,rim,slits])),z=2.9,c='#3f4f86',glow=1))
    ol=random.Random(3)
    ter=hills([(-5,13),(10,15),(24,10),(34,7.5),(46,9),(60,14),(85,12)])
    L.append(dict(g=U([ter,cypress(57,12,25,5),cypress(63,13,18,4.2),cypress(14,13,21,4.6),cypress(48,9,13,3.4)]),z=3.5,c='#37437a'))
    fr2=hills([(-5,8),(14,6),(30,3),(50,4),(66,7),(85,9)])
    L.append(dict(g=U([fr2,olive(68,6,1.35,ol),olive(9,6,1.1,ol)]),z=4.0,c='#2a3368'))
    # border: arch of pomegranate branches, doves, verse
    fr=FR.difference(arch(40,8.5,72,87.5)).union(R(-4,-4,84,9.5))
    fr=fr.difference(U([arch(40,8.5,74.4,88.9).difference(arch(40,8.5,73.6,88.45)).intersection(R(0,11,80,104))]))
    v=both(U([branch([(3.5,10),(6,26),(4.6,42),(7,58),(13,72),(24,84),(36,90.5)],1.0,.35,17,5.2,2.0,.03,46),stroke([(5.4,29),(8,30)],.5),stroke([(6.4,51),(9,52.6)],.5),stroke([(13,71),(16.5,71.5)],.5)]))
    pm=both(U([pom(9.6,31,2.9,-12),pom(10.8,54,2.9,-20),pom(18.6,72,2.9,-38)]))
    corner=both(U([starp(5.2,94.5,3,1.4,8),starp(12.6,97.2,1.4,.6,6),starp(2.6,87,1.4,.6,6)]))
    L.append(dict(g=U([fr.difference(corner)]),z=4.9,c='#1b2047'))
    L.append(dict(g=v,z=5.15,c='#5673ad'));L.append(dict(g=pm,z=5.4,c='#e09a45',gold=1))
    L.append(dict(g=both(bird(27,79.5,.78,8,True)),z=5.4,c='#fff6e2'))
    L.append(dict(g=text('אם אשכחך ירושלים',6.2,40,2.6),z=5.2,c='#dda25c',thin=1))
    return dict(layers=L,bg=('#f59a3c','#ffd48a','#d8702c'),power=1.15,sun=(40,62),light='#ffcf8a')

# ---------- 2. MOROCCO ----------
def girih(x0,y0,x1,y1,S,w):
    """eight point star lattice (positive strips)"""
    o=[];nx=int((x1-x0)/S)+2;ny=int((y1-y0)/S)+2
    for i in range(nx):
        for j in range(ny):
            cx,cy=x0+i*S,y0+j*S;r=S*.5
            a=U([A.rotate(R(cx-r*.707,cy-r*.707,cx+r*.707,cy+r*.707),k) for k in(0,45)])
            o.append(a.difference(a.buffer(-w,join_style=2)))
            s=starp(cx,cy,r*.5,r*.26,8,0);o.append(s.difference(s.buffer(-w*.8,join_style=2)))
            o+=[LineString([(cx+r*.5*math.cos(t),cy+r*.5*math.sin(t)),(cx+r*.77*math.cos(t),cy+r*.77*math.sin(t))]).buffer(w*.42) for t in[math.pi/8+k*math.pi/4 for k in range(8)]]
            d=A.rotate(R(cx+S/2-r*.27,cy+S/2-r*.27,cx+S/2+r*.27,cy+S/2+r*.27),45);o.append(d.difference(d.buffer(-w,join_style=2)))
            o+=[LineString([(cx+S/2+u*r*.38,cy+S/2+v*r*.38),(cx+S/2+u*r*.62,cy+S/2+v*r*.62)]).buffer(w*.42) for u,v in((1,0),(-1,0),(0,1),(0,-1))]
    return U(o)
def scallop(g_cx,y0,w,h,k,n,rr):
    """horseshoe opening with a lobed edge"""
    r=w/2*k;cy=y0+h-r;b=U([R(g_cx-w/2,y0,g_cx+w/2,cy-r*.45),C(g_cx,cy,r)])
    return U([b]+[C(g_cx+r*math.cos(t),cy+r*math.sin(t),rr) for t in np.linspace(math.radians(-24),math.radians(204),n)])
def hamsa():
    # symmetrical hand, thumbs both sides
    f=[]
    half=[(0,-16),(5,-14.6),(9.4,-10.6),(11.2,-5),(11.6,-1),(13.4,1.8),(16.4,2.6),(17.8,1.2),(19.6,2.0),(19.2,5.0),(16.4,7.2),(13,7.2),(10.7,6.6),(10.4,10),(10.2,16),(9.3,19),(7.6,20),(6,19),(5.2,16),(5,10.6),(4.4,9.8),(3.9,10.6),(3.6,17),(3.0,21.5),(1.6,24.2),(0,25)]
    pts=half+[(-x,y) for x,y in half[::-1][1:-1]]
    g=blob(pts,6);out=g
    inner=g.buffer(-1.0)
    rim=g.difference(g.buffer(-.95));pat=[]
    eye=blob([(-7.6,-3),(-4,.2),(0,1.4),(4,.2),(7.6,-3),(4,-6.2),(0,-7.4),(-4,-6.2)])
    pat+=[eye.difference(eye.buffer(-.75)),C(0,-3,3.1).difference(C(0,-3,2.35)),magen(0,-3,2.5,.5)]
    pat+=[LineString([(x,-3+y),(x*1.6,-3+y*2.2)]).buffer(.2) for x,y in[]]
    for t in range(200,341,20):
        a=math.radians(t);pat.append(leaf(6.6*math.cos(a),-4+4.6*math.sin(a),4.6,1.9,t))
    for t in range(30,151,24):
        a=math.radians(t);pat.append(leaf(5.2*math.cos(a),-2.6+4.4*math.sin(a),4.2,1.7,t))
    for x,y0,y1 in((0,8,22.4),(7.6,8,17.6),(-7.6,8,17.6)):
        s=1 if x==0 else .92;pat.append(R(x-.18,y0-2,x+.18,y1+1.5))
        y=y0
        while y<y1-1.6: pat+=[leaf(x,y,2.5*s,1.05,52),leaf(x,y,2.5*s,1.05,128)];y+=2.1
        pat.append(starp(x,y1-.2,1.15,.5,8))
    for sx in(1,-1): pat+=[C(sx*15.7,4.8,1.15).difference(C(sx*15.7,4.8,.55)),stroke([(sx*11,3.6),(sx*13,4.6),(sx*14.6,4.8)],.4),stroke([(sx*16.9,4.8),(sx*18.6,3.6)],.4)]
    pat+=[C(0,-12.6,1).difference(C(0,-12.6,.45))]
    lat=U(pat).intersection(g)
    dots=U([C(x,y,.36) for x in np.arange(-19,20,1.5) for y in np.arange(-16,25,1.5)])
    return U([rim,lat]),g
def lantern(x,y,s):
    b=U([Polygon([(-3,0),(3,0),(3.8,2),(3.8,9),(2.6,11.5),(-2.6,11.5),(-3.8,9),(-3.8,2)]),A.scale(C(0,11.6,2.6),1,1.15),R(-.25,14,.25,40),Polygon([(-2,0),(2,0),(0,-3.4)]),C(0,-3.6,.6),C(0,15,.7)])
    cut=U([starp(0,5.3,1.75,.8,8)]+[leaf(d,3.6,3.4,.9,90,False) for d in(-2.75,2.75)]+[arch(d,1.0,.7,1.5) for d in(-1.2,0,1.2)]+[arch(d,8.3,.9,2) for d in(-1.7,0,1.7)]+[C(d,12.7,.4) for d in(-1.2,0,1.2)])
    return A.translate(A.scale(b.difference(cut),s,s,origin=(0,0)),x,y)
def tree_orange(x,y,s,rnd):
    g=[stroke([(0,0),(.3,6),(0,12)],1.1,.7)];o=[]
    for _ in range(64):
        a=rnd.uniform(0,2*math.pi);q=6.4*math.sqrt(rnd.random());g.append(leaf(q*math.cos(a),16+q*1.05*math.sin(a),3.0,1.25,math.degrees(a)+rnd.uniform(-35,35),False))
    for _ in range(9):
        a=rnd.uniform(0,2*math.pi);q=5.6*math.sqrt(rnd.random());o.append(C(q*math.cos(a),16+q*math.sin(a),.95))
    pot=Polygon([(-3,0),(3,0),(2.2,-6),(-2.2,-6)]).union(R(-3.5,-.9,3.5,.4)).difference(U([starp(d,-3.2,1,.45,8) for d in(-1.2,1.2)]))
    f=lambda k:A.translate(A.scale(k,s,s,origin=(0,0)),x,y)
    return f(U(g)),f(U(o)),f(pot)
def morocco():
    L=[];rnd=random.Random(5)
    L.append(dict(g=girih(-4,20,84,104,11,.42).intersection(FR),z=0,c='#f2c98a',lit=.5))
    a1=FR.difference(horseshoe(40,14,30,66,1.12));L.append(dict(g=a1.difference(both(U([arch(12,30,6,14)]))).difference(U([horseshoe(40,14,33.4,68.3,1.12).difference(horseshoe(40,14,32.2,67.5,1.12))])),z=.9,c='#c9643c'))
    big=horseshoe(40,10,42,76,1.12)
    lat=girih(-4,-4,84,104,8.8,.62)
    band=big.buffer(2.0).difference(big)
    L.append(dict(g=U([lat.difference(big),band]).intersection(FR),z=1.7,c='#eee0cb'))
    big2=scallop(40,6,50,82,1.08,17,2.2)
    a3=FR.difference(big2);ring=U([starp(40+31.6*math.cos(t),58.6+31.6*math.sin(t),1.7,.8,8) for t in np.linspace(math.radians(-12),math.radians(192),19)])
    L.append(dict(g=a3.difference(ring),z=2.5,c='#5f7eb8'))
    L.append(dict(g=girih(-4,-4,84,104,8.2,.42).intersection(a3.buffer(-3.6)),z=2.62,c='#a9bcdc',thin=1))
    for sx in(1,-1):
        l,o,p=tree_orange(40+sx*15.8,15.2,.86,rnd)
        L+= [dict(g=l,z=3.0,c='#4c6a4a'),dict(g=o,z=3.12,c='#e58a35',thin=1),dict(g=p,z=3.2,c='#2e3460')]
    stairs=U([R(-4,-4,84,6.5),R(18,-4,62,9),R(23,-4,57,11.5)])
    zel=girih(-4,-4,84,14,5.2,.36)
    L.append(dict(g=stairs.difference(U([R(-4,1,84,1.25),R(-4,6.2,84,6.45)])),z=2.8,c='#c9643c'))
    h,solid=hamsa();f=lambda g:A.translate(A.scale(g,.98,.98,origin=(0,0)),40,46)
    L.append(dict(g=U([f(h),R(39.85,70,40.15,95.6),starp(40,95.2,2,.9,8),C(40,71,1.1).difference(C(40,71,.5))]),z=4.1,c='#dda25c',gold=1))
    L.append(dict(g=f(solid),z=3.7,c='#2e3460'))
    L.append(dict(g=U([lantern(13.5,64,1.0),lantern(66.5,64,1.0)]),z=4.3,c='#1b2047',glow=1))
    b=scallop(40,9.5,66,87.5,1.035,25,1.7)
    fr=FR.difference(b).union(R(-4,-4,84,9.5))
    sp=U([girih(-4,64,84,104,7.4,.5)])
    out=fr.difference(b.buffer(2.2)).intersection(R(-4,60,84,104)).intersection(FR.buffer(-5.4))
    fr=U([fr.difference(out),sp.intersection(out)])
    fr=fr.difference(both(U([starp(2.6,18+i*7,1.35,.6,8) for i in range(7)])))
    L.append(dict(g=fr,z=5.1,c='#1b2047'))
    L.append(dict(g=text('ברוך אתה בבאך',6.4,40,2.5),z=5.4,c='#dda25c',thin=1))
    return dict(layers=L,power=1.1,bg=('#f08a3c','#ffd894','#c9581f'),sun=(40,50),light='#ffc27a')

# ---------- 3. POLAND ----------
def flower(x,y,r,n=8):
    g=U([leaf(x,y,r,r*.5,360/n*i,False) for i in range(n)]+[C(x,y,r*.34)])
    return g.difference(U([C(x,y,r*.16)]+[LineString([(x+r*.48*math.cos(t),y+r*.48*math.sin(t)),(x+r*.8*math.cos(t),y+r*.8*math.sin(t))]).buffer(r*.045) for t in[2*math.pi*i/n for i in range(n)]]))
def tulip(x,y,s,a):
    g=blob([(0,0),(2,1.6),(2.5,4.2),(1.9,6.6),(1,4.9),(0,7.2),(-1,4.9),(-1.9,6.6),(-2.5,4.2),(-2,1.6)]).difference(U([leaf(0,1.2,3.4,1.2,90,False),stroke([(1.2,2.4),(1.6,4.2)],.3,.15),stroke([(-1.2,2.4),(-1.6,4.2)],.3,.15)]))
    return A.translate(A.rotate(A.scale(g,s,s,origin=(0,0)),a-90,origin=(0,0)),x,y)
def deer(x,y,s):
    b=blob([(0,0),(.3,3),(-.2,5.4),(1.2,7),(4.6,7.3),(7.4,7.2),(8.6,8.6),(9.2,11.2),(10.4,12.8),(12.6,12.6),(13.6,11.8),(12.4,11.2),(11.2,10.6),(10.8,8.4),(10.2,6.2),(9.4,4.6),(9.9,2.4),(9.7,0),(8.9,0),(8.7,2.4),(7.6,4.2),(4.8,4.1),(2.8,4.3),(1.7,2.8),(1.2,0)],6)
    ant=U([stroke([(10.5,12.6),(9.6,15),(10.2,17.6),(9.2,19.6)],.55,.2),stroke([(9.7,15),(8,16.4),(7.4,18.2)],.4,.18),stroke([(10.1,17),(11.6,18.2),(12,19.8)],.4,.18),stroke([(10.8,12.7),(12,14.6),(13.6,15.4),(14,17.2)],.5,.18),stroke([(12.1,14.7),(12.2,16.4)],.36,.15),leaf(-.2,6,2,.9,150,False),leaf(9.9,12.6,1.6,.8,150,False)])
    cut=U([C(11.2,11.9,.2)]+[C(2.4+i*1.5,5.9+(i%2)*.35,.28) for i in range(4)])
    return A.translate(A.scale(U([b,ant]).difference(cut),s,s,origin=(0,0)),x,y)
def crown(x,y,s):
    g=U([Polygon([(-7,0),(7,0),(8.4,8),(4.8,4.2),(3.2,9.6),(0,5),(-3.2,9.6),(-4.8,4.2),(-8.4,8)]),R(-7.3,-1.6,7.3,.2)]+[C(a,b,.85) for a,b in((8.4,8.4),(-8.4,8.4),(3.2,10.2),(-3.2,10.2),(0,5.8))])
    g=g.difference(U([starp(d,-.7,.55,.28,6) for d in(-5,-2.5,0,2.5,5)]+[leaf(d,1.4,2.7,1.3,90,False) for d in(-4.6,0,4.6)]))
    return A.translate(A.scale(g,s,s,origin=(0,0)),x,y)
def poland():
    L=[];lion=trace('/home/claude/jo/public/brand/otd-lion.png',19)
    rays=U([Polygon([(40,58),(40+90*math.cos(a-.045),58+90*math.sin(a-.045)),(40+90*math.cos(a+.045),58+90*math.sin(a+.045))]) for a in[2*math.pi*(i+.5)/24 for i in range(24)]]).difference(C(40,58,17))
    L.append(dict(g=rays.intersection(FR),z=0,c='#4a67a6',lit=.12))
    ring=U([C(40,58,31).difference(C(40,58,30)),C(40,58,28.6).difference(C(40,58,28.1))]+[leaf(40+31*math.cos(t),58+31*math.sin(t),4.2,1.9,math.degrees(t),False) for t in[2*math.pi*i/44 for i in range(44)]])
    L.append(dict(g=ring,z=.7,c='#8fa9d6'))
    back=[]
    for pts,n in(([(40,34),(30,44),(16,46),(9,56)],8),([(40,40),(33,56),(20,62),(15,74)],8),([(40,46),(36,64),(30,74),(29,86)],8),([(40,30),(26,33),(14,33),(8,40)],7)):
        back.append(branch(pts,1.2,.35,n,5.2,2.1,.2,44))
    L.append(dict(g=both(U(back)),z=1.5,c='#6f8fcb'))
    tr=[stroke([(40,14),(40,30),(40,50),(40,74)],3.6,.9)]
    fl=[]
    sp=[([(40,31),(28,30),(18,37),(15,48)],7),([(40,38),(29,42),(21,50),(21,62)],7),([(40,47),(31,53),(26,62),(28,74)],6),([(40,56),(35,64),(34,74),(37,81)],5),([(40,27),(27,22.5),(15,26),(9.5,33)],6)]
    for i,(p,n) in enumerate(sp):
        tr.append(branch(p,1.5,.45,n,4.6,2.0,.24,50,False));x,y=p[-1]
        fl.append([tulip(x,y-1,1.05,100),flower(x,y+1.4,4.0),tulip(x,y-1,1.05,84),flower(x,y+1,3.2),flower(x,y+1.4,3.8)][i])
    fl+=[pom(23.6,36.4,2.4,-160),pom(27.6,49,2.3,-165),pom(32.6,58.6,2.1,-165),pom(20,29.6,2.2,-170)]
    tr.append(stroke([(40,74),(40,80)],.8,.4))
    roots=both(U([stroke([(40,18),(36,14.5),(30,13.5),(24,15)],1.6,.3),stroke([(40,16),(37,12.5),(33,11)],1.3,.4)]))
    L.append(dict(g=U([both(U(tr)),roots]).difference(U([leaf(40,20+i*4.4,3.2,1.05,90,False) for i in range(8)])),z=2.4,c='#fff6e2'))
    L.append(dict(g=both(U(fl)),z=2.75,c='#dda25c',gold=1))
    L.append(dict(g=both(U([bird(24.5,69,.62,-6,True),bird(11.5,60.5,.62,4),bird(30,85.5,.55,10,True)])),z=3.1,c='#fffaf0'))
    ground=Polygon([(-5,-4)]+smooth([(-5,15),(12,16.5),(27,12.5),(40,14.5),(53,12.5),(68,16.5),(85,15)],False)+[(85,-4)]).buffer(0)
    grass=both(U([leaf(2+i*2.1,14.5+math.sin(i)*.7,2.6+(i%3)*.8,.8,90+((i*37)%40-20),False) for i in range(17)]))
    L.append(dict(g=U([ground,grass]).difference(both(U([starp(8+i*7,11.6,.9,.4,6) for i in range(4)]))),z=3.3,c='#2e3460'))
    lb=lion.bounds;li=A.translate(A.scale(lion,1,1,origin=(0,0)),0,0)
    w=lb[2];ll=A.translate(li,31.5-w,14)          # assume brand lion faces left; flipped below
    L.append(dict(g=U([A.translate(A.scale(li,-1,1,origin=(w/2,0)),32-w,14),A.translate(li,48,14)]),z=3.9,c='#dda25c',gold=1))
    L.append(dict(g=crown(40,82.2,.82),z=3.4,c='#dda25c',gold=1))
    # lacy scalloped border
    b=FR.buffer(0);inner=box(7,11,73,93.5).buffer(3).buffer(-1)
    edge=[C(7-.2,y,2.0) for y in np.arange(13,95,4.0)]+[C(73.2,y,2.0) for y in np.arange(13,95,4.0)]+[C(x,95.3,2.0) for x in np.arange(8,73,4.0)]
    fr=U([FR.difference(box(7,9.5,73,95.3))]+edge)
    holes=[C(7,y,.8) for y in np.arange(13,95,4.0)]+[C(73,y,.8) for y in np.arange(13,95,4.0)]+[C(x,95.3,.8) for x in np.arange(8,73,4.0)]
    vs=[]
    for y in np.arange(14,92,8): vs+=[flower(2.9,y,2.3,6).buffer(0),leaf(2.9,y+2.6,2.8,1.2,90,False)]
    hs=[flower(x,99.2,2.3,6) for x in np.arange(12,69,8)]+[leaf(x+2.6,99.2,2.8,1.2,0,False) for x in np.arange(12,66,8)]
    fr=fr.difference(U(holes+[both(U(vs))]+hs+[magen(3,98,2.6,.55),magen(77,98,2.6,.55)]))
    L.append(dict(g=fr,z=4.9,c='#eee0cb'))
    L.append(dict(g=R(9,.2,71,8.6).buffer(.6),z=5.0,c='#1b2047',thin=1))
    L.append(dict(g=text('עץ חיים היא',6.4,40,2.6),z=5.2,c='#dda25c',thin=1))
    return dict(layers=L,bg=('#2c447f','#f4bd6a','#1c2c60'),power=1.0,tight=.6,sun=(40,58),light='#ffdca6')
ARTS=dict(jerusalem=jerusalem,morocco=morocco,poland=poland)
