from PIL import Image
import numpy as np, json
# id, cut file, pool, L, W  (L/W from the matching procedural kind, so the footprint matches the world)
S=[('bus','2_0','t',58,17),('bus_burnt','9_0','t',58,17),('fire','4_0','t',52,17),('fire_rear','4_1','t',52,17),('semi','5_0','t',46,17),('semi_rear','5_1','t',46,17),
   ('amb','2_1','c',40,16),('amb2','2_2','c',40,16),('amb_rear','11_1','c',40,16),('amb_burnt','8_2','c',40,16),('amb_burnt2','8_3','c',40,16),
   ('jeep','2_3','c',30,14),('jeep_burnt','10_0','c',30,14),('jeep_rear','11_2','c',30,14),('tractor','3_0','f',30,14),('tractor_rear','3_1','f',30,14),
   ('pickup','6_0','c',38,15.5),('police','6_1','c',36,15),('stepvan','6_2','c',38,16),('muscle','6_3','c',36,15.5),
   ('compact','12_2','c',31,14.5),('van_side','12_0','c',38,20),('suv_burnt','12_1','c',36,16),('tanker_burnt','12_3','t',54,17),('fire_side','12_4','t',52,22),('tractor_flip','12_5','f',30,16)]
RES=4  # stored pixels per logical pixel
OL=np.array([23,17,12])
items=[]
for sid,f,pool,L,W in S:
    im=Image.open(f'cut/{f}.png').convert('RGBA');a=np.array(im).astype(float)
    rgb=a[...,:3];lum=rgb.mean(2,keepdims=True)
    rgb=rgb*0.88+lum*0.12                      # slight desaturation toward the game's muted palette
    dark=np.clip((60-lum)/40,0,1)              # ink lines -> the game's warm outline colour
    rgb=rgb*(1-dark)+OL*dark
    a[...,:3]=rgb;im=Image.fromarray(a.clip(0,255).astype(np.uint8))
    lw=L+W                                       # screen width of an L x W box in 2:1 iso
    tw=int(round(lw*RES));th=int(round(im.height*tw/im.width))
    im=im.resize((tw,th),Image.LANCZOS)
    lh=th/RES
    items.append(dict(id=sid,pool=pool,L=L,W=W,img=im,lw=lw,lh=round(lh,2),ax=round(lw/2,2),ay=round(lh-lw/4-.5,2)))
# shelf pack
AW=2048;x=y=rowh=0
for it in items:
    w,h=it['img'].size
    if x+w>AW:x=0;y+=rowh+2;rowh=0
    it['x'],it['y']=x,y;x+=w+2;rowh=max(rowh,h)
AH=y+rowh
atlas=Image.new('RGBA',(AW,AH),(0,0,0,0))
for it in items:atlas.alpha_composite(it['img'],(it['x'],it['y']))
atlas.save('vehicles.webp',quality=90,method=6);atlas.save('vehicles_preview.png')
meta={it['id']:[it['pool'],it['x'],it['y'],*it['img'].size,it['lw'],it['lh'],it['ax'],it['ay'],it['L'],it['W']] for it in items}
open('vehmeta.js','w').write('// v10.81/v10.83 painted vehicle atlas (assets/vehicles.webp): id -> [pool c|t, x, y, w, h, lw, lh, ax, ay, L, W]\nconst VEHA='+json.dumps(meta,separators=(",",":"))+';\n')
print(AW,AH)
