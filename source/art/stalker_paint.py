from PIL import Image
import numpy as np
src=r'C:\Users\PC\AppData\Local\Temp\claude\8c745a368aa41527\df94ed59-a6db-4a6a-ab6a-52f7e8d2fdd1\images\1.png'
a=np.array(Image.open(src).convert('RGBA')).astype(float)
al=a[:,:,3];m=al>20
lum=(0.7*a[:,:,0]+0.2*a[:,:,1]+0.1*a[:,:,2])
lo,hi=np.percentile(lum[m],2),np.percentile(lum[m],99)
t=np.zeros_like(lum)
vals=np.sort(lum[m]);t[m]=np.searchsorted(vals,lum[m])/len(vals)
t=t**1.15
ramp=np.array([[0x16,0x10,0x10],[0x2e,0x24,0x26],[0x4a,0x3c,0x3a],[0x68,0x58,0x52],[0x8a,0x78,0x6c],[0xae,0x9c,0x8a]],float)
q=np.clip(np.round(t*(len(ramp)-1)),0,len(ramp)-1).astype(int)
out=np.zeros_like(a)
out[:,:,:3]=ramp[q]
# deep crevices keep a raw, bloody tint
raw=(t<.22)&m
out[raw,:3]=out[raw,:3]*.4+np.array([0x7a,0x1c,0x14])*.6
# dust and grime toward the feet: lower part of each 64px cell
H,W=al.shape
yy=np.arange(H)[:,None]%64
dust=np.clip((yy-44)/16,0,1)*np.ones((1,W))
out[:,:,:3]=out[:,:,:3]*(1-dust[...,None]*.35)+np.array([0x7a,0x68,0x50])*dust[...,None]*.45
out[:,:,3]=np.where(m,np.maximum(al,200),0)
# dark outline like the hand-painted creatures (#120c08)
mm=out[:,:,3]>0
nb=np.zeros_like(mm)
nb[1:,:]|=mm[:-1,:];nb[:-1,:]|=mm[1:,:];nb[:,1:]|=mm[:,:-1];nb[:,:-1]|=mm[:,1:]
# don't bleed outline across cell borders
edge=nb&~mm
for c in range(1,12):edge[:,c*64]&=mm[:,c*64+1] if False else edge[:,c*64]
out[edge]=[0x12,0x0c,0x08,215]
Image.fromarray(out.astype(np.uint8)).save('stalker.png')
Image.fromarray(out.astype(np.uint8)).save('stalker.webp',lossless=True)
im=Image.fromarray(out.astype(np.uint8)).resize((1536,1280),Image.NEAREST);bg=Image.new('RGBA',im.size,(120,104,82,255));bg.alpha_composite(im);bg.save('preview.png')
