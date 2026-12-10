from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as nd
IM=r'C:/Users/PC/AppData/Local/Temp/claude/8c745a368aa41527/df94ed59-a6db-4a6a-ab6a-52f7e8d2fdd1/images'
def bgmask(i):
    a=np.array(Image.open(f'{IM}/{i}.jpg').convert('RGB')).astype(int)
    lum=a.mean(2);sat=a.max(2)-a.min(2)
    cand=(sat<22)&(lum>228)
    lab,n=nd.label(cand)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    pure=(sat<10)&(lum>242)
    pl,pn=nd.label(pure&~bg)
    if pn:
        sizes=nd.sum(np.ones_like(pl),pl,range(1,pn+1))
        for k,s in enumerate(sizes,1):
            if s>40: bg|=pl==k
    return a,bg
if __name__=='__main__':
    import sys
    for i in [13,14,15,16]:
        a,bg=bgmask(i);fg=nd.binary_opening(~bg,iterations=1)
        lab,n=nd.label(fg);objs=nd.find_objects(lab)
        items=[]
        for k,s in enumerate(objs,1):
            h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
            if h*w<1500:continue
            items.append((s[0].start,s[1].start,k,s))
        items.sort(key=lambda t:(round(t[0]/60),t[1]))
        img=Image.fromarray(a.astype(np.uint8));d=ImageDraw.Draw(img)
        for j,(y,x,k,s) in enumerate(items):
            m=(lab==k);y0,y1,x0,x1=s[0].start,s[0].stop,s[1].start,s[1].stop
            m=nd.binary_fill_holes(m)&~bg
            rgba=np.zeros((y1-y0,x1-x0,4),np.uint8);rgba[...,:3]=a[y0:y1,x0:x1];rgba[...,3]=m[y0:y1,x0:x1]*255
            Image.fromarray(rgba).save(f'cut/{i}_{j}.png')
            d.rectangle([x0,y0,x1,y1],outline=(255,0,0));d.text((x0+3,y0+3),str(j),fill=(255,0,255))
        img.save(f'lab{i}.png');print(i,len(items))
