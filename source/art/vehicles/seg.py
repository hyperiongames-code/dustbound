from PIL import Image
import numpy as np
from scipy import ndimage as nd
IM=r'C:\Users\PC\AppData\Local\Temp\claude\8c745a368aa41527\df94ed59-a6db-4a6a-ab6a-52f7e8d2fdd1\images'
def bgmask(i):
    a=np.array(Image.open(f'{IM}/{i}.jpg').convert('RGB')).astype(int)
    mx=a.max(2);mn=a.min(2);lum=a.mean(2);sat=mx-mn
    cand=(sat<26)&(lum>(95 if i==6 else 200))
    lab,n=nd.label(cand)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    # enclosed holes showing pure background (window gaps, ladder rungs)
    pure=(sat<10)&(lum>(238 if i!=6 else 236))
    pl,pn=nd.label(pure&~bg)
    if pn:
        sizes=nd.sum(np.ones_like(pl),pl,range(1,pn+1))
        for k,s in enumerate(sizes,1):
            if s>(6 if i==12 else 60): bg|=pl==k
    return a,bg
if __name__=='__main__':
    for i in range(2,12):
        a,bg=bgmask(i);fg=~bg
        fg=nd.binary_opening(fg,iterations=2)
        lab,n=nd.label(fg);objs=nd.find_objects(lab)
        out=[]
        for k,s in enumerate(objs,1):
            h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
            if h*w>8000: out.append((s[1].start,s[0].start,w,h,int((lab[s]==k).sum())))
        print(i,out)
