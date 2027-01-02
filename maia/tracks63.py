from shoulder63 import *
def tracks(p,street):
 q=json.loads((oldDir/'levels.json').read_text());stage=prior[3]
 from profile63 import alignment
 pts=[P(x,y)for _,_,x,y,*_ in q['railRoad']]
 dip=mask([s.buffer(.044)for s in [*pts,*p.stations]])
 train=alignment(p)
 street=blur(limit(np.minimum(street,np.where(dip,train-9,999)),.048),.86)
 return street,train
def test(p,ground,street,train):
 from pass63 import bins
 q=json.loads((oldDir/'levels.json').read_text())
 for i,g in enumerate(p.rail):
  u,t,z,k,l=bins(g,ground,train);print(i,np.bincount(k,minlength=5)*l,'grade',abs(np.diff(z)).max()/(l*10))
 u=np.array([r[2:4]for r in q['railRoad']]+[pt(s)for s in p.stations]);print('rail/road',min(app(train,u)-app(street,u)),'rail/land',np.round((app(train,u)-app(ground,u))[-8:],1))
 u=np.vstack([samp(l)for g in p.st for l in sh.get_parts(g.intersection(p.water)) if l.length]);print('free',min(app(street,u)-app(prior[3],u)))
 for j,g in enumerate(p.paths[:8]):
  x=samp(g,.005);h=app(street,x)
  print(j,round(np.max(abs(np.diff(h)))*(len(x)-1)/(g.length*10),2),np.round([h[0],h[-1]],2))
if __name__=='__main__':
 p=init();v=np.load(cache/'bench63.npz');street,train=tracks(p,v['street']);test(p,v['land'],street,train)
