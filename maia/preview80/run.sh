#!/bin/sh
# Run a Maia script with the right packages:  maia/run70.sh maia/check70.py
# The packages live in /private/tmp and may be cleared by a restart. Needed: numpy scipy shapely networkx
# pyproj requests osmium pyshp pillow contourpy rasterio (and rsvg-convert from Homebrew).
cd "$(dirname "$0")/../.." && PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=maia/preview80:/private/tmp/maia60/lib:/private/tmp/maia60/gis:maia exec /private/tmp/astra-b31/geo/bin/python3 "$@"
