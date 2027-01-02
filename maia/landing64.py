from joints64 import *
def clear():
 jj=allnodes();wrong=kept=0;h=[];sets=Counter()
 width=np.array([2.5 if i in wide and lo<.002 else 0 if i in walk else cw[i] for i,lo,hi,t,g in links])
 for r in jj:
  good=[];r['tables']=[]
  for k,x,y,u,v0,d in r['crossings']:
   A=np.array([x,y]);B0=np.array([u,v0]);normal=(B0-A)/np.linalg.norm(B0-A);e=np.array([-normal[1],normal[0]])*(d/2)*.001
   land=np.vstack([a+b for a in [A-.0008*normal,B0+.0008*normal]for b in [e,-e,np.zeros(2)]])
   m0=sh.points(land);l0,l1=gtree.query(m0,predicate='dwithin',distance=.009)
   if np.any(sh.distance(m0[l0],gs[l1])*1e3<width[l1]-.002):
    wrong+=1;r['tables'].append(k);continue
   kept+=1;good.append([k,x,y,u,v0,d]);h.extend([A,B0])
  r['crossings']=good
  r['tables']+=sorted({a for a in r['arms']if links[a][0]not in walk}-set(r['tables'])-{q[0]for q in good})
  sets[r['control']]+=1
 write(out/'nodes.json',jj)
 print(sets,kept,wrong)
 write(out/'crossing-test.json',dict(controls=sets,marked=kept,conflictingReplaced=wrong,tableArms=sum(len(a['tables'])for a in jj),cornerSamples=kept*6))
 fixes(jj);junctions(jj)
if __name__=='__main__':clear()
