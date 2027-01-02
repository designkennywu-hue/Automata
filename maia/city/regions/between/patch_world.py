"""Puts this region's two lines into a copy of the current maia/city/world.py:  python3 patch_world.py target"""
import sys
s=open('maia/city/world.py').read()
if 'B_IN=' not in s:
 a="H_+'regions.json'));CH=0\n";b="PLAIN=M.building\n";assert s.count(a)==1 and s.count(b)==1
 s=s.replace(a,a+"B_IN=H_+'regions/between/';NEW=None # what lies between the regions: its own pieces of ground come after the town's\nif all(os.path.exists(B_IN+f)for f in('sites.pkl','base.pkl','woods.npz','woods.pkl')):NEW=pickle.load(open(B_IN+'sites.pkl','rb'));REG['between']={'pieces':list(range(len(T_['pieces']),len(T_['pieces'])+len(NEW['pieces'])))};T_['pieces']=list(T_['pieces'])+NEW['pieces']\n")
 s=s.replace(b,"if NEW:sys.path[:0]=[B_IN];import world_part;world_part.setup(M,NEW,B_IN)\n"+b)
open(sys.argv[1],'w').write(s)
