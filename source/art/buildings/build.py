# Builds assets/bld.webp + 2zb_bldmeta.js from the cut sheets: floor/roof diamonds (re-fitted to the game's
# 130x66 tile), flat wall strips and windows (skewed onto wall faces in game), and props.
from PIL import Image
import numpy as np, json
OL=np.array([23,17,12])
def tone(im):
    a=np.array(im.convert('RGBA')).astype(float);rgb=a[...,:3];lum=rgb.mean(2,keepdims=True)
    rgb=rgb*.88+lum*.12;dark=np.clip((60-lum)/40,0,1);a[...,:3]=rgb*(1-dark)+OL*dark
    return Image.fromarray(a.clip(0,255).astype(np.uint8))
def cut(n):return tone(Image.open(f'cut/{n}.png'))
def corners(im):
    al=np.array(im)[...,3]>0;ys,xs=np.nonzero(al)
    ty=ys.min();tx=xs[ys==ty].mean()
    lx=xs.min();ly=ys[xs==lx].min();rx=xs.max();ry=ys[xs==rx].min()
    return (tx,ty),(lx,ly),(rx,ry)
DW,DH=260,132
def warp(src,T,L,R,inset=0):
    T,L,R=[np.array(p,float) for p in(T,L,R)]
    if inset:
        C=(L+R)/2;T=T+(C-T)*inset;L=L+(C-L)*inset;R=R+(C-R)*inset
    # affine dest->src: dest (u,v) basis: T'=(130,0) L'=(0,66) R'=(260,66)
    D=np.array([[130,0,1],[0,66,1],[260,66,1]],float);S=np.array([T,L,R])
    cx=np.linalg.solve(D,S[:,0]);cy=np.linalg.solve(D,S[:,1])
    out=src.transform((DW,DH),Image.AFFINE,(*cx,*cy),resample=Image.BICUBIC)
    m=Image.new('L',(DW,DH),0);from PIL import ImageDraw;ImageDraw.Draw(m).polygon([(130,0),(260,66),(130,132),(0,66)],fill=255)
    out.putalpha(m);return out
sprites={}
# ---- floors ----
for i,n in enumerate(['14_0','14_1','14_5','14_3']):im=cut(n);sprites['F_SFLOOR%d'%i]=warp(im,*corners(im))
big=cut('15_0');a=np.array(big)[...,3]>0
# five touching diamonds: tops at the local peaks of the silhouette; corner offsets from the clean outer ones
top=np.array([np.argmax(a[:,x]) if a[:,x].any() else 99999 for x in range(a.shape[1])])
T0,L0,_=corners(big);xs=np.nonzero(a.any(0))[0];rx=xs.max();ry=np.nonzero(a[:,rx])[0].min()
half=T0[0]-L0[0];k=(L0[1]-T0[1])/half
peaks=[];step=(rx-L0[0])/5
for j in range(5):
    x0=int(L0[0]+step*j+step*.3);x1=int(L0[0]+step*(j+1)-step*.3);seg=top[x0:x1];px=x0+int(np.argmin(seg));peaks.append((px,top[px]))
half=peaks[0][0]-L0[0];k=(L0[1]-peaks[0][1])/half
names=['F_green','F_woodplank','F_checker','F_carpet','F_grate']
for (px,py),nm in zip(peaks,names):sprites[nm]=warp(big,(px,py+2),(px-half+6,py+half*k),(px+half-30,py+half*k-14),inset=.06)
for i in range(4):sprites['F_TILE%d'%i]=sprites['F_checker']
# ---- roofs ----
for i,n in enumerate(['16_19','16_20','16_21','16_22']):im=cut(n);sprites['R_flat%d'%i]=warp(im,*corners(im),inset=.13)
for i,n in enumerate(['14_6','14_9']):im=cut(n);sprites['R_metal%d'%i]=warp(im,*corners(im))
# ---- sloped house roofs: tile-sized patches of each roof plane, in the four ridge / downslope orientations ----
# plane corners in the cut: P00 ridge start, P10 ridge end, P01 eave start (texture u along the ridge, v downslope)
SLOPES={'c':('13_0',(158,6),(345,101),(8,138)),'s':('13_1',(120,6),(312,101),(8,147))}
for mk,(n,P00,P10,P01) in SLOPES.items():
    im=cut(n);P00,P10,P01=[np.array(p,float) for p in(P00,P10,P01)];U=P10-P00;V=P01-P00;S=.42
    for vi,(ou,ov) in enumerate([(.06,.06),(.5,.06),(.06,.5),(.5,.5)]):
        Q=lambda a,b:P00+(ou+a*S)*U+(ov+b*S)*V
        Q00,Q10,Q01,Q11=Q(0,0),Q(1,0),Q(0,1),Q(1,1)
        # orient 0: ridge along x, falls to +y | 1: ridge along x, falls to -y | 2: ridge along y, falls to +x | 3: ridge along y, falls to -x
        for o,(T_,L_,R_) in enumerate([(Q00,Q01,Q10),(Q01,Q00,Q11),(Q00,Q10,Q01),(Q01,Q11,Q00)]):
            sprites[f'H_{mk}{o}{vi}']=warp(im,T_,L_,R_).resize((130,66),Image.LANCZOS)
# ---- wall strips (height 128) and windows (height 96) ----
def hfit(im,h):return im.resize((max(1,round(im.width*h/im.height)),h),Image.LANCZOS)
WALLS={'conc':['16_0','16_1'],'block':['14_21','14_22'],'corr':['14_7','14_10','16_11','16_12','16_13','16_14']}
for fam,L in WALLS.items():
    for i,n in enumerate(L):
        im=cut(n);al=np.array(im)[...,3];ys,xs=np.nonzero(al>200)
        im=im.crop((xs.min()+3,ys.min()+3,xs.max()-3,ys.max()-3))   # trim the ink border so tiles join cleanly
        sprites[f'W_{fam}{i}']=hfit(im,128)
for i,n in enumerate(['16_4','16_5','16_6','16_7','16_8','16_9']):sprites[f'N_{i}']=hfit(cut(n),96)
# ---- props: [cut, key, logical width, pad] ----
PROPS=[('15_3','fridge',14,.64),('15_1','couch',20,.5),('15_2','cabinet',12,.6),('15_8','crate',12,.5),('15_6','barrel',11,.5),('15_7','chair',8,.5),('15_5','table',15,.6),
  ('15_4','scrappile',18,.5),('15_12','scrappile',16,.5),('14_26','scrappile',10,.5),('14_31','scrappile',10,.5),('14_35','scrappile',9,.5),('14_19','scrappile',11,.5),('14_20','scrappile',11,.5),
  ('15_9','decoh',9,.4),('15_10','decoh',6,.4),('15_11','decoh',5,.4),('15_13','decoh',8,.4),
  ('14_28','decow',6,.4),
  ('16_15','ruin',26,.8),('16_16','ruin',24,.8),('16_17','ruin',26,.8),('16_18','ruin',24,.8),('13_2','ruin',26,.8),('14_37','ruin',14,.6),('13_4','wtower',26,.8)]
# rooftop gear, drawn into the cached roof of flat / metal roofed buildings: [cut, id, logical width]
RES=4
GEAR=[('13_5','ac',12),('13_7','duct',15),('13_15','duct2',11),('13_8','pipe',4),('13_9','vent',4.5),('13_10','vent2',4.5),('13_11','elbow',5),('13_16','stack',3.5),('13_13','solar',12),('13_6','dish',10),('13_14','hatch',10),('13_12','sky',11)]
for n,gid,lw in GEAR:
    im=cut(n);tw=round(lw*RES);th=round(im.height*tw/im.width);sprites['G_'+gid]=im.resize((tw,th),Image.LANCZOS)
for i,n in enumerate(['14_36','16_10']):sprites[f'D_{i}']=hfit(cut(n),100)
sprites['S_store']=hfit(cut('14_39'),96);sprites['S_repair']=hfit(cut('14_40'),96)
RES=4;props={}
for n,key,lw,pad in PROPS:
    im=cut(n);tw=round(lw*RES);th=round(im.height*tw/im.width);im=im.resize((tw,th),Image.LANCZOS)
    sid=f'P_{key}_{n}';sprites[sid]=im;props.setdefault(key,[]).append([sid,lw,round(th/RES,2),pad])
# ---- pack ----
AW=2048;x=y=rowh=0;pos={}
order=sorted(sprites,key=lambda s:-sprites[s].height)
for s in order:
    w,h=sprites[s].size
    if x+w>AW:x=0;y+=rowh+2;rowh=0
    pos[s]=(x,y,w,h);x+=w+2;rowh=max(rowh,h)
atlas=Image.new('RGBA',(AW,y+rowh),(0,0,0,0))
for s,(x,y,w,h) in pos.items():atlas.alpha_composite(sprites[s],(x,y))
atlas.save('bld.webp',quality=90,method=6);atlas.save('bld_preview.png')
meta={s:list(p) for s,p in pos.items()}
pm={k:[[*pos[sid],lw,lh,pad,'bld'] for sid,lw,lh,pad in L] for k,L in props.items()}
open('2zb_bldmeta.js','w').write('// v10.84 building textures and props atlas (assets/bld.webp): built by source/art/buildings/build.py\nconst BLDA='+json.dumps(meta,separators=(",",":"))+';\nconst BLDPROPS='+json.dumps(pm,separators=(",",":"))+';\n')
print(atlas.size,len(sprites),peaks)
