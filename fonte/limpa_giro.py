import cv2, numpy as np, sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
N = len([f for f in os.listdir(src) if f.startswith('g') and f.endswith('.png')])
def carrega(i):
    im=Image.open(f'{src}/g{i:03d}.png').convert('RGBA'); b=Image.new('RGBA',im.size,(0,0,0,255)); b.alpha_composite(im)
    return cv2.cvtColor(np.array(b.convert('RGB')),cv2.COLOR_RGB2BGR)
fr=[carrega(i) for i in range(N)]
for i in range(N):
    idx=[min(N-1,max(0,i+k)) for k in (-2,-1,0,1,2)]
    o=fr[i]
    dn=cv2.fastNlMeansDenoisingColoredMulti([fr[j] for j in idx],2,5,None,16,16,7,21)
    dn=cv2.GaussianBlur(dn,(0,0),1.3)
    lum=cv2.cvtColor(cv2.medianBlur(o,5),cv2.COLOR_BGR2GRAY)
    lum=cv2.dilate(lum,np.ones((9,9),np.uint8)).astype(np.float32)
    m=cv2.GaussianBlur(np.clip((75-lum)/35,0,1),(0,0),3)[...,None]
    cv2.imwrite(f'{dst}/g{i:03d}.png',(o*(1-m)+dn*m).astype(np.uint8))
print('limpos',N)
