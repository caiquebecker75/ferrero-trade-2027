"""Limpeza leve de ruído só no fundo escuro (teto e piso), fora da silhueta da peça. Sem desfoque extra."""
import cv2, numpy as np
def silhueta(bgr):
    hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV)
    cor=((hsv[...,1]>55)&(hsv[...,2]>45)).astype(np.uint8)*255          # dourado, embalagens, chocolate: tudo que tem cor
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61))
    m=cv2.morphologyEx(cor,cv2.MORPH_CLOSE,k)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    h,w=m.shape; f=m.copy(); mm=np.zeros((h+2,w+2),np.uint8); cv2.floodFill(f,mm,(0,0),255)
    m=m|cv2.bitwise_not(f)                                                # preenche os buracos (painéis escuros da peça)
    return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
def mascara(bgr):
    lum=cv2.cvtColor(cv2.medianBlur(bgr,5),cv2.COLOR_BGR2GRAY)
    lum=cv2.dilate(lum,np.ones((7,7),np.uint8)).astype(np.float32)
    m=np.clip((60-lum)/25,0,1)*(1-silhueta(bgr).astype(np.float32)/255)
    return cv2.GaussianBlur(m,(0,0),4)[...,None]
def limpa(quadros,i=None,h=8):
    if i is None: o=quadros; dn=cv2.fastNlMeansDenoisingColored(o,None,h,h,7,21)
    else:
        n=len(quadros); idx=[min(n-1,max(0,i+k)) for k in (-2,-1,0,1,2)]; o=quadros[i]
        dn=cv2.fastNlMeansDenoisingColoredMulti([quadros[j] for j in idx],2,5,None,h,h,7,21)
    m=mascara(o)
    return (o*(1-m)+dn*m).astype(np.uint8), m
