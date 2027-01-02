"""Audit all final grade seams, including the new cut at the gallery."""
from edges73 import *
import sys
m,_=pack.load(Path(sys.argv[1]))
for k in list(m):
 if k.split('_')[0]in ('retaining','shaft','landing','upper','tunnel'):m['bank_'+k]=m.pop(k)
result,bad,lab=scan(m)
(r.out/'edges-landscape.json').write_text(json.dumps(result,indent=1))
print(result['unclosedExamples'],result['worst'][:1])
assert not result['unclosed'] and not result['above5mm']
