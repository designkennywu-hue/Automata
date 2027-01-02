"""Minimap pictures of the finished world."""
import sys;sys.path[:0]=['maia/exchange'];import json;from minimap import draw
job=sys.argv[1];box,px={'new':((-3900,-3900,4900,3700),2.4),'wide':((-8050,-8050,8050,8050),7)}[job];im,d=draw('maia/whole/world.bin.gz',box,px);json.dump(d,open(f'maia/whole/minimap-{job}.json','w'))
if len(sys.argv)>2:im.save(sys.argv[2])
