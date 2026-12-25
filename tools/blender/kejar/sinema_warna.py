import cv2,numpy as np,sys
a=cv2.imread(sys.argv[1]).astype(np.float32)/255; h,w=a.shape[:2]
def bl(x,s): q=cv2.resize(x,(w//4,h//4),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),s/4),(w,h))
t=np.clip(a-.55,0,1); g=bl(t,14)*.9+bl(t,50)*.9; a=1-(1-np.clip(a,0,1))*(1-np.clip(g,0,1)) # cahaya mekar
L=(a@np.array([.11,.59,.3],np.float32))[...,None]; a=a+(1-L)**2*np.array([.055,.022,-.012],np.float32)+L**2*np.array([-.05,.0,.045],np.float32) # bayangan kebiruan, terang hangat
a=np.clip(a,0,1)**(float(sys.argv[4]) if len(sys.argv)>4 else 1); a=a*a*(3-2*a)*.45+a*.55; L=(a@np.array([.11,.59,.3],np.float32))[...,None]; a=L+(a-L)*1.10
Y,X=np.mgrid[0:h,0:w]; r=np.hypot((X-w/2)/(w/2),(Y-h/2)/(h/2)); a*=(1-.34*np.clip(r-.45,0,1)**1.4)[...,None]
b=a.copy()
for c,k in ((0,1.0016),(2,.9984)): b[...,c]=cv2.warpAffine(a[...,c],cv2.getRotationMatrix2D((w/2,h/2),0,k),(w,h),borderMode=cv2.BORDER_REPLICATE)
b+=cv2.GaussianBlur(np.random.RandomState(int(sys.argv[3]) if len(sys.argv)>3 else 1).randn(h,w,1).astype(np.float32),(0,0),.7)[...,None]*.016
cv2.imwrite(sys.argv[2],(np.clip(b,0,1)*255).astype(np.uint8))
