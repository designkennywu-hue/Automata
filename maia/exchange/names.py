"""Street names and places for the minimap, from the Exchange plan. Writes minimap-names.json; only needed again when plan.py changes."""
import json,numpy as np
from plan import *
c=lambda g:[round(g.centroid.x,1),round(g.centroid.y,1)];seen=[];S_=[]
for n,w,r,k,l in ST:
 n=n.replace(' west','').replace(' east','')if n.startswith('Cross')else n
 S_.append(dict(name=n,w=w,line=np.round(l.simplify(.6).coords,1).tolist()))
P=[dict(name='Exchange Tower',at=c(SHAFT),kind='work'),dict(name='Old Trading Hall',at=c(HALL),kind='food'),dict(name='Exchange Court',at=np.round(A+ax*78-ay*6,1).tolist(),kind='place'),dict(name='Crest Garden',at=c(GARDEN),kind='park'),dict(name='Halfway Square',at=c(HALF),kind='place'),dict(name='Lane Yard',at=c(YARD),kind='place'),dict(name='Exchange Steps',at=c(STEPS),kind='place')]
import wide as W
for n,w,r,k,l in W.HAND[:2]:S_.append(dict(name=n.replace(' north',''),w=w,line=np.round(l.simplify(.6).coords,1).tolist()))
S_.append(dict(name='Long Bridge',w=9,line=np.round(W.BR,1).tolist()))
P+=[dict(name=n,at=c(g),kind=k)for n,g,k in(('Station Square',W.STATION,'place'),('Ledger Square',W.LEDGER,'place'),('River Quay',W.QUAY,'place'),('Scribes\' Yard',W.SCRIBES,'place'),('Corn Court',W.CORN,'food'),('Tinker\'s Yard',W.TINKER,'place'),('Porters\' Square',W.PORTERS,'place'),('Ridge Lookout',W.BELV,'park'),('Fair Green and Ring Market',W.FAIR,'food'))]
D=[dict(name='Central',at=[1180,-1720]),dict(name='Exchange',at=[1775,-560]),dict(name='North Steps',at=[1300,2330]),dict(name='Lantern Market',at=[1060,-1030])]
json.dump(dict(streets=S_,places=P,areas=D),open('maia/exchange/minimap-names.json','w'));print(len(S_),'streets',len(P),'places')
