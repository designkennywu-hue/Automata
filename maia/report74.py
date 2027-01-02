"""Join-to-join comparison and independent controls on the packed survey."""
import os,json,gzip
from pathlib import Path
import fit73 as f,streets73 as s,blocks as b,region73 as r
from turn73 import curvature
from fit73 import np,sh
def read(name):return json.loads((r.out/(name+'.json')).read_text())
def save(name,data):(r.out/(name+'.json')).write_text(json.dumps(data,indent=1,default=f.clean))
def survey(version):
 os.environ['MAIA_JOIN_VERSION']=str(version);f.read()
 rad={}
 for q in f.info:
  i=q['ramp'];p=sh.get_coordinates(f.fit[i])
  if not q['start']:p=p[::-1]
  x=f.distances(p)[1:-1];k=abs(curvature(p))
  end=min(q['extension']+q['sharedToM']+64,f.fit[i].length/(2 if len(f.links[i])>1 else 1))
  j=np.argmax(k*(x<=end))
  rad[i,q['start']]=[1/max(1.e-10,k[j]),x[j],end]
 return rad,f.fit.copy(),f.profiles.copy()
def main():
 s.read()
 start,axes,profiles=survey(73)
 end,_,_=survey(74)
 before=read('tops-before');after=read('tops-after')
 rows=[];steep=[];checks={}
 for i in (8,11,48):
  a=axes[i];g=f.fit[i]
  p=sh.get_coordinates(a);q=sh.get_coordinates(g)
  assert len(p)==len(q)
  d=f.distances(p);e=f.distances(q)
  if i!=48:
   wet=sh.intersects(sh.linestrings(np.stack([p[:-1],p[1:]],1)),f.metres(s.wet).buffer(3.01))
   sel=np.r_[wet,False]|np.r_[False,wet]
   delta=np.linalg.norm(q-p,axis=1)
   checks[i]={'maxMoveOverWaterM':delta[sel].max(),'maxMoveWholeM':delta.max()}
   assert checks[i]['maxMoveOverWaterM']<=1
  else:
   pins=[]
   for v in read('overlaps')['centres']:
    xy=np.asarray(v['position'])[0]*1000
    h=np.interp(a.project(sh.Point(xy)),*profiles[i])
    pins.append(dict(road=v['road'],posM=xy,moveM=v['moveM'],oldM=h,packedM=v['level'],differenceM=abs(h-v['level'])))
   checks[i]=pins
 save('controls',checks)
 print('controls',checks,flush=True)
 for k,row in after['decks'].items():
  i=int(k);g=f.fit[i]
  for v in row['steep']:
   x,z,y=v['point'];u=g.project(sh.Point(x,-y))
   nearest=min(u,g.length-u)
   terminal=i in f.ends and (u if f.ends[i]['start'] else g.length-u)<f.ends[i]['flat']+22
   if v['widthM']<.005:reason='Sub-5 mm tip after clipping or float32 packing'
   elif terminal:reason='Crossfall into the graded street terminal'
   elif i<4:reason='Motorway shoulder at a width or heading change'
   elif nearest<180:reason='Ramp shoulder at the shared motorway cut or taper'
   else:reason='Inside edge on a bend or vertical grade break'
   steep.append(dict(deck=i,stationM=u,**v,reason=reason))
 save('steep',sorted(steep,key=lambda v:-v['pct']))
 print('steep',len(steep),sorted(set(v['reason']for v in steep)))
 joins=read('fit-report')['joins']
 for q in before['joins']:
  i=q['ramp'];key=(i,q['fromStart'])
  v=next(v for v in after['joins'] if (v['ramp'],v['fromStart'])==key)
  fit=next(v for v in joins if (v['ramp'],v['start'])==key)
  rows.append(dict(ramp=i,motor=q['motor'],start=key[1],joinBeforeM=start[key][0],joinAfterM=end[key][0],stationM=end[key][1],joinEndM=end[key][2],surveyBeforeM=q['radiusM'],surveyAfterM=v['radiusM'],surveyStationM=v['atM'],foldsBefore=q['folds'],foldsAfter=v['folds'],stepBeforeM=q['stepM'],stepAfterM=v['stepM'],seamM=fit['edgeMismatchM'],peakBeforePct=q['peakPct'],peakAfterPct=v['peakPct'],motorPeakPct=v['motorPeakPct']))
 save('joins',rows)
 lines=['# Motorway joins, worst original step first','','Radii in metres along each approach from the motorway. Join ends 64 m beyond the shared surface, capped at the midpoint for two-ended ramps. Long survey extends to 260 m or the midpoint. Steps and peak face slopes cover the entire deck, including both ends. [All slopes above 8% and causes](steep.json) · [Full precision](joins.json) · [Crossings](overlaps.json) · [Controls](controls.json).','','Ramp / motor | Join radius before → after | Long survey before → after | Folds | Deck step mm | Seam mm | Peak face % before → after','---|---:|---:|---:|---:|---:|---:']
 for v in rows:
  lines.append('{ramp} / {motor} | {joinBeforeM:.2f} → {joinAfterM:.2f} | {surveyBeforeM:.2f} → {surveyAfterM:.2f} | {foldsBefore} → {foldsAfter} | {old:.2f} → {new:.2f} | {seam:.2f} | {peakBeforePct:.2f} → {peakAfterPct:.2f}'.format(**v,old=1000*v['stepBeforeM'],new=1000*v['stepAfterM'],seam=1000*v['seamM']))
 (r.out/'joins.md').write_text('\n'.join(lines)+'\n')
 print('low radii',[(v['ramp'],v['joinAfterM'],v['surveyAfterM'],v['surveyStationM'])for v in rows if min(v['joinAfterM'],v['surveyAfterM'])<12])
 print('limits',[(k,max(abs(v[k])for v in joins))for k in ('verticalM','changeM','gradePct','offsetM','edgeMismatchM')])
 print('conflicts',[(q['ramp'],q['outsideConflict'])for q in joins if q['outsideConflict']])
 assert len(rows)==56 and all(v['joinAfterM']>=6 and v['seamM']<=.02 for v in rows)
 assert not any(v['folds'] or v['edgeStepM']>.02 for v in after['decks'].values())
 assert after['planted']['foundM']>.29
 assert all(v['differenceM']<=.01 and v['moveM']<=.25 for v in checks[48])
 assert all(not v['outsideConflict'] and v['verticalM']<=2 and v['offsetM']<=9.5 and abs(v['changeM'])<=10 and v['gradePct']<=6.5 for v in joins)
if __name__=='__main__':main()
