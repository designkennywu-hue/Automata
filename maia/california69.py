"""Index Kenny's four California areas using the same OSM layers as B60."""
from index import *
areas['C']=(-122.2,37.6,-120.84,38.65,32610)
regions['norcal']='C'
samples['C']=[('Elk Grove',-121.39,38.435),('Concord',-122.045,37.986),('Pacheco',-122.075,37.983),('Jackson',-121.27,38.51),('Escalon',-121.0,37.82)]
if __name__=='__main__':
 sys.argv[1:]=['norcal']
 fetch()
 generate('C')
