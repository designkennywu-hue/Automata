# Build, places, drives, and what stopped a drive.
sh maia/preview80/run.sh maia/whole/mesh.py 2>&1 | tail -${1:-2}; sh maia/preview80/run.sh maia/whole/places.py | tail -1; node maia/whole/drive.mjs | head -3 | cut -c1-200; sh maia/preview80/run.sh maia/whole/blame.py | cut -c1-330
