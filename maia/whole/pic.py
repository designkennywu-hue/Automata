import sys;sys.path[:0]=['maia/roads'];from under import *
import pickle
N=pickle.load(open('maia/whole/net.pkl','rb'));box_=tuple(map(float,sys.argv[2].split(',')));px=float(sys.argv[3])
s=Sheet(box_,px,True);f=px/.2
for st,b,L,E in N['pieces']:s.fill(b,dict(works='#e6e1ea',mill='#eae4e4',wharf='#e4e8ee',garden='#eef3e6',estate='#ece9df',sub='#f1f1ee',village='#f1f1ee',old='#f3e7d3',exch='#f6ecd9',hotel='#f1e9da').get(st,'#f3efe2'))
for v in N['site'].values():s.fill(v,'#e3d3e6')
s.fill(N['fort'],'#d8c7a0');s.fill(N['lone'],'#e3b3c6');s.fill(N['S'],'#f7dfae');s.fill(N['yard'],'#d9d4cf')
for v in N['sq'].values():s.fill(v,'#ffe9a8')
for v in N['green'].values():s.fill(v,'#9ed9a8')
for g in rail:s.line(g,'#9c8f86',max(2,int(3*f)))
for st,b,L,E in N['pieces']:
 for l in L+E:s.line(l,'#b4bfca',max(1,int(1.6*f)))
for n,k,g in N['old']:s.line(g,'#b4bfca',max(1,int(1.3*f)))
for n,k,g in N['main']:s.line(g,dict(highway='#7f95bd',avenue='#8ea2c4',street='#9fb0c8',hill='#9aacc8')[k],max(1,int(dict(highway=5.5,avenue=4,street=2.8,hill=2)[k]*f)))
s.line(N['wall'].exterior,'#b58fb0',3);s.im.save(sys.argv[1]);print(s.im.size)
