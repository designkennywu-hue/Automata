"""A region with the automatic rules only.  run.sh maia/city/regions/auto.py <region>"""
import sys;sys.path[:0]=['maia/city/dress']
import region,check
R=region.Region(sys.argv[1]);R.run();check.check(R)
