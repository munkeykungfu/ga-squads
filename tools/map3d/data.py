# Run from the repo root after extract.py:  python3 tools/map3d/data.py <same work folder>
# Writes app/map3d-data.js and app/img/scn3d/<key>.jpg (tokens.jpg, the token art, is hand-cut). If a picture changes, give the
# folder a new name (here, map3d-view.js, sw.js): phones keep the old copy for good.
# Hex data for the 3D maps: elevation (from extract.py + checks by eye), tokens read off the sheets, plain-hex texture swaps, terrain.
import cv2,numpy as np,json,sys
W=sys.argv[1]+'/';D=json.load(open(W+'grid.json'));O='app/img/scn3d/'
fix={'sleeping-leviathan':{'6,5':1,'8,8':1},'azure-fang':{'4,4':1,'10,9':1},'operation-star-one':{**{k:2 for k in '9,3 8,4 10,4 8,5 10,5 9,5 9,4 7,4 11,4'.split()},'6,9':1,'12,9':1},'operation-ghost-colony':{'3,10':1,'0,9':1,'18,8':1},'operation-shattered-vortex':{'7,6':2}}
T={
'sleeping-leviathan':dict(Br='7,0',Bb='7,12',Gr='0,3 13,2 8,5 3,6 2,9 11,9 8,10',Gb='3,3 6,3 12,4 11,6 6,8 1,10 14,10',U='1,2 11,2 4,4 7,6 14,6 0,7 10,9 3,10 13,10',E='12,5 2,8',O='8,8 6,5 1,6 13,6'),
'azure-fang':dict(Br='14,0',Bb='0,13',Gb='5,0 11,2 2,3 12,7 7,7 2,8 14,8 7,12',Gr='7,0 0,5 2,6 7,5 12,5 3,10 12,10 9,12',U='2,1 7,2 14,4 5,5 7,6 9,7 0,9 7,10 12,12',E='12,6 2,7',O='4,4 8,5 6,8 10,9'),
'operation-lockdown':dict(Br='7,0',Bb='7,12',Gr='2,2 12,2 3,5 12,6 0,9 8,9 11,9',Gb='0,4 8,4 11,3 12,7 3,7 2,11 12,11',U='0,2 11,2 4,4 9,5 3,6 9,7 4,9 11,10 0,11',E='1,6 13,6',O='7,6 1,2 1,10 11,6',X='7,3 5,4 6,5 5,6 8,6 8,7 6,8 5,8 7,9'),
'operation-gravedigger':dict(Br='7,0',Bb='7,12',Gr='12,0 4,2 5,5 1,7 11,7 2,10 11,12',Gb='3,0 12,3 3,5 13,5 9,7 10,11 2,13',U='11,0 0,4 8,4 14,5 0,8 6,9 14,9 3,12',E='2,6 12,7',O='7,6 0,6 14,7',X='5,3 7,3 8,3 7,9 9,9 6,10',I='3,2 11,10'),
'operation-star-one':dict(Bb='16,15 17,15 18,15 18,16 17,16',Br='0,17 1,16 2,16',Gr='3,5 3,7 7,4 8,8 10,8 17,7 10,11 13,11 4,13 11,15',Gb='11,4 8,6 10,6 18,7 2,8 14,9 2,11 8,11 16,11 7,15',U='5,5 13,5 7,7 11,7 0,11 7,10 11,10 18,10 9,15',E='9,3 9,9 7,16 11,16',O='9,13 6,9 12,9 9,4 17,5',X='2,7 17,8 3,11 4,12 12,12 8,15 9,16 10,16',K='9,7'),
'operation-ghost-colony':dict(Br='8,0 8,1 8,2',Bb='10,15 10,16 9,16 11,16 10,17',Gr='6,4 15,2 0,7 15,7 9,10 16,11 6,12 18,13 8,14 14,14',Gb='0,4 4,3 10,3 2,6 12,5 9,6 3,9 18,10 12,13 3,14',U='9,5 3,6 16,4 5,8 13,8 9,8 15,10 9,11 2,13',E='15,6 3,10',O='7,9 11,7 0,9 18,8',I='8,7 10,10'),
'operation-shattered-vortex':dict(Br='0,0 14,0',Bb='0,13 14,13',Gr='2,3 9,3 1,6 9,6 7,7 5,9 12,10',Gb='5,3 12,3 7,5 5,6 13,6 2,10 9,9',U='7,1 4,2 10,2 3,6 11,6 0,7 14,6 4,11 10,11 7,11',E='0,6 14,7',O='7,6 2,4 12,4 2,9 12,9')}
MV={'operation-gravedigger':{2:[(2,3)],3:[(1,3)],4:[(3,3)],5:[(5,9)],6:[(5,9)],7:[(4,8)],8:[(4,8)],9:[(3,7)],10:[(10,10)],11:[(9,11)],12:[(10,11)]},
'operation-star-one':{2:[(4,6)],3:[(3,10)],4:[(3,11)],5:[(2,14)],6:[(2,15)],7:[(1,14)],8:[(1,16)],9:[(0,14)],10:[(1,15)],11:[(1,14)],12:[(2,15)],13:[(2,14)],14:[(3,12)],15:[(3,10)],16:[(4,8)]}}
out={}
for k,(x0,dx,y0,h,nc,nr,sf) in D['g'].items():
  lv=D['lv'][k]
  for p,v in fix.get(k,{}).items():c,r=map(int,p.split(','));lv[c][r]=v
  im=cv2.imread(W+k+'-clean.png')
  if k=='operation-shattered-vortex':
    im=np.zeros((1100,1129,3),'uint8');s=cv2.imread('tools/map3d/shattered-vortex.png')
    if s.shape[0]!=1100:s=cv2.resize(s,None,fx=1100/s.shape[0],fy=1100/s.shape[0])
    w=min(979,s.shape[1]);im[:,150:150+w]=s[:,-w:] if s.shape[1]>979 else s[:,:w]
  X0=int(x0-dx*.85);Y0=int(y0-h*.75);X1=int(x0+dx*(nc-1)+dx*.85);Y1=int(y0+h*(nr-1)+h*.75);im=im[Y0:Y1,X0:X1]
  cv2.imwrite(O+k+'.jpg',im,[1,84])
  cen=lambda c,r:(x0-X0+dx*c,y0-Y0+h*r+(h/2 if c&1 else 0))
  tok={p:t for t,s in T[k].items() for p in s.split()}
  assert len(tok)==sum(len(s.split()) for s in T[k].values()),k
  def mean(c,r,a,b):
    x,y=cen(c,r);yy,xx=np.mgrid[0:im.shape[0],0:im.shape[1]] if 0 else np.ogrid[0:im.shape[0],0:im.shape[1]]
    d=(xx-x)**2+(yy-y)**2;m=(d<(b*h/2)**2)&(d>=(a*h/2)**2);return im[m].mean(0)
  H=[(c,r) for c in range(nc) for r in range(len(lv[c]))]
  col={p:mean(*p,0,.7) for p in H};ring={p:mean(*p,.84,1.02) for p in H}
  nb=lambda c,r:[q for q in ([(c,r-1),(c,r+1)]+[(c+s,r+o) for s in(-1,1) for o in((0,1) if c&1 else (-1,0))]) if q in col]
  ter={}
  def cls(m):
    B,G,R=m
    if k=='azure-fang':return 'w' if B>G+15 else ''
    if k=='operation-gravedigger':return 'm' if G>R*1.7 and B<G*1.4 and G>62 else ''
    if k=='operation-star-one':return 'm' if G>R+12 and G>B+3 else ''
    return ''
  for p in H:
    t=tok.get('%d,%d'%p)
    if not t:ter[p]=cls(ring[p] if k!='azure-fang' else col[p]) if lv[p[0]][p[1]]==0 else ''
  for p in H:
    if p not in ter:
      if lv[p[0]][p[1]]:ter[p]='';continue
      n=[ter[q] for q in nb(*p) if q in ter and lv[q[0]][q[1]]==0];ter[p]=max(set(n),key=n.count) if n else ''
  if k=='azure-fang': # dry hexes in the lake that hold tokens
    for p in ((7,5),(7,6),(7,7),(5,5),(9,7)):ter[p]=''
  if k in MV: # Minovsky Particles hexes, read by eye: column -> first,last row (level 0 only)
    for p in H:ter[p]=''
    for c,rs in MV[k].items():
      for lo,hi in rs:
        for r in range(lo,hi+1):
          if (c,r) in ter and lv[c][r]==0:ter[(c,r)]='m'
  hx=[]
  for c,r in H:
    l=lv[c][r];x,y=cen(c,r);dk=0;s=(c,r)
    if '%d,%d'%(c,r) in tok:
      for L in (l,l-1,0):
        cand=[q for q in H if '%d,%d'%q not in tok and lv[q[0]][q[1]]==L and (ter[q]==ter[(c,r)] or l)]
        if cand:break
      s=min(cand,key=lambda q:(cen(*q)[0]-x)**2+(cen(*q)[1]-y)**2);dk=l-L
    sx,sy=cen(*s);hx.append([c,r,l,round(sx,1),round(sy,1),ter[(c,r)],dk])
  out[k]=dict(w=im.shape[1],h=im.shape[0],s=h,nc=nc,nr=nr,hex=hx,tok=T[k])
  print(k,im.shape,'L1',sum(a[2]==1 for a in hx),'L2',sum(a[2]==2 for a in hx),'ter',sum(a[5]!='' for a in hx),'dark',sum(a[6]>0 for a in hx),'n',len(hx))
  if any(ter.values()):
    for r in range(nr):print(' '.join((ter.get((c,r)) or '.') if (c,r) in ter else ' ' for c in range(nc)))
A='app/map3d-data.js';head=open(A).read().split('export default')[0]
open(A,'w').write(head+'export default {\n'+',\n'.join('"%s":%s'%(k,json.dumps(v,separators=(',',':'))) for k,v in out.items())+'\n};\n')
