from seg import *
import os
os.makedirs('cut',exist_ok=True)
res=[]
for i in [2,3,4,5,6,8,9,10,11]:
    a,bg=bgmask(i);fg=~bg;fg=nd.binary_opening(fg,iterations=2)
    lab,n=nd.label(fg);objs=nd.find_objects(lab)
    j=0
    for k,s in enumerate(objs,1):
        h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
        if h*w<=8000:continue
        m=(lab==k)
        m=nd.binary_fill_holes(m)&~(bg&~nd.binary_erosion(m,iterations=0) if False else np.zeros_like(m))
        m=m&~bg  # keep holes that are pure background transparent
        y0,y1,x0,x1=s[0].start,s[0].stop,s[1].start,s[1].stop
        rgba=np.zeros((y1-y0,x1-x0,4),np.uint8);rgba[...,:3]=a[y0:y1,x0:x1];rgba[...,3]=(m[y0:y1,x0:x1]*255)
        Image.fromarray(rgba).save(f'cut/{i}_{j}.png');res.append(f'{i}_{j}');j+=1
# contact sheet
tiles=[Image.open(f'cut/{r}.png') for r in res]
W=1800;sheet=Image.new('RGBA',(W,1500),(120,104,82,255));x=y=0;rowh=0
for r,t in zip(res,tiles):
    t2=t.copy();t2.thumbnail((290,250));
    if x+t2.width>W:x=0;y+=rowh+20;rowh=0
    sheet.alpha_composite(t2,(x,y));
    from PIL import ImageDraw;ImageDraw.Draw(sheet).text((x+4,y+4),r,fill=(255,255,0,255))
    x+=t2.width+10;rowh=max(rowh,t2.height)
sheet.save('sheet.png');print(res)
