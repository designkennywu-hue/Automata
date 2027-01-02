from passages64 import *
x=np.load(home/'levels-64b.npz')['metres'];b=x[1].copy()
guard=np.zeros(b.shape,bool)
for g in [*p.st[:49],*p.net['motor'],*p.net['ramp'],*p.paths[:8]]:
 ij=np.floor((samp(g,.0005)+7)*50).astype(int)
 for i in range(2):
  for j in range(2):guard[ij[:,1]+i,ij[:,0]+j]=True
x[1][guard]=a[1][guard]
r=json.load(open(out/'rail-changes.json'))
print(np.sum(b!=x[1]),np.max(b-x[1]))
gate=sh.points(m[:,3:5]);road=p.st[m[:,2].astype(int)]
xy=sh.get_coordinates(sh.line_interpolate_point(road,sh.line_locate_point(road,gate)))
diff=app(a[0],m[:,3:5])-app(x[1],xy)
print(max(diff[r['restored']]),max(abs(diff-(app(a[0],m[:,3:5])-app(b,xy)))))
assert max(diff[r['restored']])<=1.5
for e in new['gradeDoors']:e['rise']=float(diff[e['title']])
maxgrad=0
for g in p.st:
 pts=samp(g,.006);profile=app(x[1],pts);maxgrad=max(maxgrad,abs(np.diff(profile)).max()*(len(pts)-1)/(10*g.length))
 assert np.max(app(a[0],pts)-profile)<18
print(maxgrad);assert maxgrad<7
r['maxPct']=maxgrad
for e in new['crossings64']:
 for ll in e.get('ends',[]):assert abs(app(x[1],[ll['xy']])[0]-ll['level'])<.001
print(maxgrad)
np.savez_compressed(home/'levels-64b.npz',metres=x)
new['levelGrid']['b64npz']=base64.b64encode((home/'levels-64b.npz').read_bytes()).decode()
write(out/'rail-changes.json',r);storeplan(new,64)
