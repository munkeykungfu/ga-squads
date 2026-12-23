# Run from the repo root, then data.py:  python3 tools/map3d/extract.py <empty work folder>
# Needs Python with OpenCV and NumPy.
# Fits the hex grid on each scenario map, reads elevation triangles, and cuts a clean board picture from the sheet.
import cv2,numpy as np,json,sys
A='app/img/scn/';W=sys.argv[1]+'/'
G={ # x0,dx,y0,h,cols,rows(even col), map suffix
'sleeping-leviathan':(179,60.2,106,69.85,15,14,''),'azure-fang':(179,60.2,106,69.85,15,14,''),
'operation-lockdown':(190.5,58.4,125,67.5,15,14,''),'operation-gravedigger':(191,53.45,95,61.7,15,14,''),
'operation-star-one':(224.5,42.72,77.7,49.55,19,18,''),'operation-ghost-colony':(189,48.15,90,55.95,19,18,''),
'operation-shattered-vortex':(205,62.5,80,72.8,15,14,'-2')}
out={}
for k,(x0,dx,y0,h,nc,nr,sf) in G.items():
  m=cv2.imread(A+k+'-map'+sf+'.jpg');s=cv2.imread(A+k+'-sheet.jpg')
  o=cv2.ORB_create(12000);k1,d1=o.detectAndCompute(m,None);k2,d2=o.detectAndCompute(s,None)
  M=sorted(cv2.BFMatcher(cv2.NORM_HAMMING,True).match(d1,d2),key=lambda z:z.distance)[:1500]
  T,inl=cv2.estimateAffinePartial2D(np.float32([k1[a.queryIdx].pt for a in M]),np.float32([k2[a.trainIdx].pt for a in M]),ransacReprojThreshold=2.5,maxIters=20000)
  sc=float(np.hypot(T[0,0],T[1,0]));clean=cv2.warpAffine(s,T,(m.shape[1],m.shape[0]),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP)
  g=cv2.cvtColor(m,cv2.COLOR_BGR2GRAY).astype(int);gc=cv2.cvtColor(clean,cv2.COLOR_BGR2GRAY).astype(int)
  ov=m.copy();lv=[[0]*(nr-(c&1)) for c in range(nc)];best=None
  for sz in (5,6,7,8):   # find the white elevation triangles by template
    t=np.full((sz*2+5,sz*2+5),60,'uint8');q=sz+2;cv2.fillPoly(t,[np.array([[q,q-sz+1],[q-sz+1,q+sz-2],[q+sz-1,q+sz-2]])],255)
    R=cv2.matchTemplate(g.astype('uint8'),t,cv2.TM_CCOEFF_NORMED);P=[]
    while 1:
      _,v,_,(X,Y)=cv2.minMaxLoc(R)
      if v<.72:break
      if g[Y+q-1:Y+q+3,X+q-1:X+q+2].min()>190:P.append((X+q,Y+q))
      cv2.circle(R,(X,Y),6,-1,-1)
    if best is None or len(P)>len(best):best=P
  for X,Y in best:
    d=[(np.hypot(X-(x0+dx*c),(Y-(y0+h*r+(h/2 if c&1 else 0)-h*.35))),c,r) for c in range(nc) for r in range(len(lv[c]))];d=min(d)
    if d[0]<h*.22:lv[d[1]][d[2]]+=1;cv2.circle(ov,(X,Y),8,(255,0,255),1)
  for c in range(nc):
    for r in range(len(lv[c])):
      x=x0+dx*c;y=y0+h*r+(h/2 if c&1 else 0)
      cv2.circle(ov,(int(x),int(y)),3,(0,0,255),-1);cv2.putText(ov,f"{c},{r}",(int(x-14),int(y+20)),0,.36,(255,255,255),1,cv2.LINE_AA)
  out[k]=lv;print(k,'scale %.3f inl %d'%(sc,inl.sum()),'L1',sum(v==1 for a in lv for v in a),'L2',sum(v==2 for a in lv for v in a))
  for c in range(nc):
    for r in range(len(lv[c])):
      x=x0+dx*c;y=y0+h*r+(h/2 if c&1 else 0)
      if lv[c][r]:cv2.putText(ov,str(lv[c][r]),(int(x-6),int(y+8)),0,.7,(0,255,255),2)
  cv2.imwrite(W+k+'-ov.jpg',ov);cv2.imwrite(W+k+'-clean.png',clean)
json.dump({'g':G,'lv':out},open(W+'grid.json','w'))
