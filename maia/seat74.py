"""Preserve plan positions. Fit floors to the graded entrance, per Claude's plinth decision."""
from mass74 import *
def solve(dst):
 b.read();m,_=pack.load(dst/'roads.bin.gz')
 base=np.array([q['base'] for q in b.rows]);height=np.array([q['height']for q in b.rows])
 door=np.array([q['door'] for q in b.rows])
 pr=Probe(m,['soil','clay','walk','green','parking','asphalt','tram','path','apronroad'])
 p,ix=sh.get_coordinates(sh.segmentize(b.fp,.001),return_index=True)
 ground=pr.query(p,base[ix]);street=pr.query(door,base)
 assert np.isfinite(ground).all() and np.isfinite(street).all()
 lo=base*0+1e5;hi=base*0-1e5
 np.minimum.at(lo,ix,ground);np.maximum.at(hi,ix,ground)
 # Retain one metre below the lowest eaves. Measure each actual roof
 # drop from the same construction rule used in the block section.
 roof=np.array([q.get('crown',b.z['types65'][q['type']]['roof'])for q in b.rows])
 angle=np.array([q['angle']for q in b.rows])
 u=(p*np.c_[-np.sin(angle),np.cos(angle)][ix]).sum(1)
 a=base*0+1e5;c=base*0-1e5;np.minimum.at(a,ix,u);np.maximum.at(c,ix,u)
 drop=np.minimum(np.minimum(np.where(np.isin(roof,['hip','mansard']),.25,.21)*height,(c-a)*180.),3.5)
 drop[np.isin(roof,['flat','terrace'])]=0
 drop[roof=='skillion']=np.minimum(drop[roof=='skillion'],height[roof=='skillion']*.12)
 # Follow the actual ring on both sides, including doors near a corner.
 ring=sh.get_exterior_ring(b.fp);u=sh.line_locate_point(ring,sh.points(door))
 length=sh.length(ring)
 front=street.copy()
 for side in (-1,1):
  for v in (.000375,.00075,.001125,.0015):
   sample=sh.get_coordinates(sh.line_interpolate_point(ring,(u+v*side)%length))
   front=np.maximum(front,pr.query(sample,base))
 assert np.isfinite(front).all()
 needs=hi-height+drop+1.005
 # B77 records each compound shell (including twin, court and stepped
 # wings) once. Combine touching podiums, never unrelated party walls.
 import networkx as nx
 group=nx.Graph()
 for i,j,_ in b.z['walls65']:
  if all(b.z['types65'][b.rows[k]['type']]['plan']=='podium' for k in [i,j]):group.add_edge(i,j)
 assert len({q['id']for q in b.rows[:41849]})==41849
 proposed=np.maximum.reduce([front+.001,needs,np.minimum(hi-2.495,street+1.199),np.where(abs(street-base)<=.15,base,street)])
 for members in nx.connected_components(group):
  members=list(members);proposed[members]=base[members]+max(proposed[members]-base[members])
 proposed[41849:41859]=base[41849:41859]
 wet=sh.geometry.shape(b.z['water'])
 near=sh.dwithin(b.fp,wet,.01)
 proposed[near]=np.maximum(proposed[near],base[near])
 change=proposed-base;show=proposed-lo;rise=proposed-street
 records=[];ask=[];marks=[]
 for i,q in enumerate(b.rows):
  reasons=[]
  if i in range(41849,41859):
   proposed[i]=base[i];reasons.append('landmark held')
  else:
   if abs(change[i])>7:reasons.append('shift')
   if rise[i]>2 or rise[i]>1.2 and needs[i]<proposed[i]-.0001:reasons.append('stoop')
   if show[i]>7:reasons.append('foot')
   if hi[i]-proposed[i]>5.5:reasons.append('wall')
  rec=dict(id=i,baseM=float(base[i]),builtM=float(proposed[i]),footingM=float(min(lo[i],proposed[i])-.35),doorM=float(street[i]),highM=float(hi[i]),lowM=float(lo[i]),eavesDropM=float(drop[i]),doorHighM=float(front[i]),reason='landmark' if i in range(41849,41859)else 'water' if near[i]and proposed[i]>street[i]+.15 else 'high wall' if rise[i]>.15 else 'frontage' if change[i] else 'plan')
  records.append(rec)
  if reasons:
   item=dict(id=i,xy=(door[i]*1000).round(2).tolist(),height=q['height'],shift=round(float(proposed[i]-base[i]),4),stoop=round(float(proposed[i]-street[i]),4),foot=round(float(proposed[i]-lo[i]),4),buried=round(float(hi[i]-proposed[i]),4),reason=reasons)
   (marks if reasons==['landmark held']else ask).append(item)
 def stats(x):return [int(len(x)),round(float(min(x,default=0)),4),round(float(max(x,default=0)),4)]
 summary=dict(moved=stats(change[change!=0]),up=stats(change[change>0]),down=stats(change[change<0]),stoops=stats(rise[rise>.15]),exception=len(ask),why=Counter(k for q in ask for k in q['reason']),closeToWater=int(near.sum()))
 ordinary=np.r_[0:41849,41859:len(base)]
 def ranges(values,limit):
  a=values[ordinary]
  return dict(normal=int((a<=limit).sum()),listed=int((a>limit).sum()),largest=float(max(a)))
 summary.update(shift=ranges(abs(change),3),footing=ranges(show,3),wall=ranges(hi-proposed,2.5),stoop=ranges(rise,.15),podiums=[sorted(q)for q in nx.connected_components(group)])
 print(summary,flush=True)
 (r.out/'seat-check.json').write_text(json.dumps(dict(summary=summary,landmarks=marks,ask=ask),indent=1))
 (dst/'seat.json').write_text(json.dumps(records,separators=(',',':')))
if __name__=='__main__':solve(Path(sys.argv[1]))
