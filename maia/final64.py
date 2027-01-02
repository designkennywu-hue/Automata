from survey64 import *
from collections import Counter
q=loadplan(64);p=Plan(q)
def read(name):return json.load(open(out/(name+'.json')))
a=read('audit');c=a['checks'];c.pop('numbered',None);c.pop('railStreetWater',None)
b=read('borders-test');h=read('rail-changes')
d=read('plot-check');d.update(deep=h['after'],removed=dict(Counter(e['use']for e in q['exclusions'])),readdress=len(q['gradeDoors']),net=len(q['titles']))
v=vec(q['titles']);u=vec(q['jurisdictions'])
for name,lines,width in [('motor',p.net['motor'],11),('ramp',p.net['ramp'],6),('rail',p.rail,6)]:
 g=uni(sh.buffer(lines,width/1000));i=sh.STRtree(v).query(g,predicate='intersects');areas=sh.area(sh.intersection(v[i],g))*1e6;d['strips'][name]=[float(sum(areas)),int(sum(areas>.0001))]
a['plots']=d;c['plots']=all(z[1]==0 for z in d['strips'].values()) and len(set(q['titleIDs']))==d['net']==43268-sum(d['removed'].values())
c['ownership']=q['district64']==[f[1]for f in q['front']]==[q['districtByTitle63'][i]for i in q['titleIDs']]
c['whole']=sh.STRtree(sh.buffer(v,-.000001)).query(sh.boundary(u),predicate='intersects').shape[1]==0 and b['planted']==1 and b['after']==0
c['edges']=len(q['edges64'])==2514 and len(q['steps64'])==10
r=read('roadtest');r.update(maxMotor=max(a['gradePct'][:4]),maxRamp=max(a['gradePct'][4:]),maxStreet=h['maxPct'])
x=np.load(home/'levels-64b.npz')['metres'];y=np.load(home/'levels-63.npz')['metres']
c['railWater']=np.array_equal(x[2:],y[2:])
c['mainStreets']=all(np.array_equal(app(x[1],samp(g,.004)),app(y[1],samp(g,.004)))for g in p.st[:49])
c['street']=h['maxPct']<7 and h['roadClear']>=5 and len(h['foot'])==11 and len(q['crossings64'])==45 and not r['tunnels']
s=read('spacing');t=read('crossing-test');t.update(marked=sum(len(r['crossings'])for r in q['junctions64']),initial=13410,retired=len(s['removed']),minAvenueM=min(min(np.diff(sorted(g)))*1000 for g in s['positions'].values()))
c['density']=t['minAvenueM']>=38 and t['marked']==s['retained']
print(c,d,t)
assert all(c.values())
for n,i in [('audit',a),('plot-check',d),('roadtest',r),('crossing-test',t)]:write(out/(n+'.json'),i)
