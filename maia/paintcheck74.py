"""Check that T-178 changed only paint, using the two packed surfaces."""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
import shapely as sh


def unpack(path):
    with gzip.open(path) as stream:
        size = int.from_bytes(stream.read(4), 'little')
        header = json.loads(stream.read(size))
        stream.read(-size % 4)
        for name, nv, ni, parts in header['meshes']:
            p = np.frombuffer(stream.read(24 * nv), '<f4').reshape(-1, 6)
            ix = np.frombuffer(stream.read(4 * ni), '<u4').reshape(-1, 3)
            start = 0
            for key, count in parts:
                yield (name, key), p[ix[start:start + count]]
                start += count
            assert start * 3 == ni
        assert not stream.read(1)


def compare(old, new):
    # Compare all inserted corners with their enclosing old planes. Include
    # boundary points rounded to the adjacent float32 coordinate at map scale.
    xy = old[:, :, ::2]
    polygons = sh.polygons(xy)
    points = sh.points(new[:, ::2])
    i, j = sh.STRtree(polygons).query(points, predicate='dwithin', distance=.0005)
    a, b, c = old[j].transpose(1, 0, 2)
    normal = np.cross(b - a, c - a)
    ok = normal[:, 1] != 0
    err = np.full(len(new), np.inf)
    vertical = np.einsum('ij,ij->i', normal, new[i] - a)
    np.minimum.at(err, i[ok], np.abs(vertical[ok] / normal[ok, 1]))
    return err


def audit(before, after):
    unchanged, old, new = 0, [], []
    for (a, left), (b, right) in zip(unpack(before), unpack(after), strict=True):
        assert a == b, (a, b)
        if a[1] != 'asphalt':
            assert np.array_equal(left, right), a
            unchanged += len(left)
            continue
        assert np.isfinite(right).all() and (right[:, :, 3] == right[:, :1, 3]).all()
        old.append(left[:, :, :3])
        new.append(right[:, :, :3])
    roads = np.concatenate(old).astype(float)
    painted = np.concatenate(new).astype(float)
    def unique(t):
        return np.unique(t.reshape(-1, 3), axis=0)
    # A cut very close to a corner can leave only its rounded neighbour
    # once zero-area faces are dropped. Report every such case. Require
    # exactly the same height and at most one float32 step in plan.
    v, w = unique(roads), unique(painted)
    keys = lambda p: np.ascontiguousarray(p).view('V24').ravel()
    replacements = []
    for p in v[~np.isin(keys(v), keys(w))]:
        q = w[np.argmin(np.linalg.norm(w - p, axis=1))]
        step = np.abs(np.spacing(p.astype(np.float32)))
        assert p[1] == q[1] and np.all(np.abs(q - p) <= step), (p, q)
        replacements.append(dict(before=p.tolist(), after=q.tolist(),
                                 distanceM=float(np.linalg.norm(q-p))))
    extra = w[~np.isin(keys(w), keys(v))]
    err = compare(roads, extra)
    worst = int(np.argmax(err))
    k = len(extra) * 3 // 5
    bad = extra.copy()
    bad[k, 1] += .30
    caught = compare(roads, bad) > .001
    assert err[worst] <= .001 and caught[k] and caught.sum() == 1
    return dict(unchangedOtherTriangles=unchanged, oldFaces=len(roads), newFaces=len(painted),
                originalVertices=len(v), exactMatches=len(v)-len(replacements),
                roundedCorners=replacements, newCoordinates=len(extra),
                largestVerticalDeltaM=float(err[worst]), worstXYZ=extra[worst].tolist(),
                horizontalToleranceM=.0005, verticalToleranceM=.001,
                planted=dict(index=k, xyz=extra[k].tolist(), riseM=.30, caught=bool(caught[k])))


if __name__ == '__main__':
    result = audit(Path(sys.argv[1]) / 'woods.bin.gz', Path(__file__).with_name('world.bin.gz'))
    report = Path(__file__).resolve().parents[1] / 'capital/chunk/shots/maia/B74/paint-surface.json'
    report.write_text(json.dumps(result, indent=2, allow_nan=False) + '\n')
    print(result)
