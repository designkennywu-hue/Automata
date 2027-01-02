# Dressing a region

```python
# maia/city/regions/old/build.py      run: sh maia/preview80/run.sh maia/city/regions/old/build.py
import sys;sys.path[:0]=['maia/city/dress']
import region,check,fronts as F
R=region.Region('old')                                   # reads the region's part of the town
# ... your changes, see below ...
R.run({'*':dict(awning=.6),'old':dict(parked=.1)})       # builds everything and saves
check.check(R)                                           # lists faults
```
`run` writes `near.npz`, `base.pkl`, `uses.json` and, if the plan changed, `town.pkl` in `regions/<name>/`. Same input, same result. Try a corner first: `Region('try',of='old',area=box(300,-300,450,-150))`; this never rewrites the town. Plans are x east, y north.
To see it: `join.py <region>` for the pieces, `world.py` for the base world. Region files hold no old round trees; every tree is a kit piece.

## Rules
`rules.py` has every setting for every district (exch quay hotel old south mill garden estate works wharf sub village). Pass only what differs; `'*'` means all districts.
- `fams='stone:5 curt:2:hi clap:1:lo'`: wall families and weights. Limits: `lo` up to 5 floors, `hi` 6 or more, `big` wide buildings, `home`, `flats`, `stone`.
- `roofs='gable:4 flat:3'`: flat garden terrace gable hip hipany mansard saw lean. `tints={'rend':['e9dcc0']}`, `rooftints`, `slate`, `pitch`, `F` (storey), `gh` (street floor), `par`.
- Chances 0 to 1: `arcade balcony escape ac pipe climber window_box wallsign chimney dormer solar tank boards awning blade cafe parked vans taxis trees hedge`.
- Shops and uses: `mix=dict(shop=(main road, side street, corner), s='flats:5 home:2', m=..., l=...)`; `street` picks the kind of shops: high busy lane local work eat.
- Streets: `lamp lamp_avenue lamp_yard lamp_gap species tree_gap things things_gap wires wires_in fences fence_h park_trees`.

## Changing what is there
```python
b=R.find(868,-563)                       # also R.near(x,y,r), R.within(shape), R.buildings
R.style(b,fam='arch',tint='f6e6c8',roof='mansard',use='hotel',name='THE TALLY HOUSE',arcade=True,floors=5,shops=False)
R.drop(b);  R.move(b,dx,dy,turn);  R.add(shape,height,(x,y) it faces,'old',fam='stone',roof='flat')
R.skip_lot(shape);  R.skip_lot(use='parking');  R.lot('plaza',shape)
R.clear(shape,buildings=False)           # nothing automatic in here: room for your own square
R.replace(b,lambda out,b,G: ...)         # your own building instead
R.on_building(lambda out,b,boxes,G: ...) # add to every building
R.on_lot['court']=lambda out,yard,shape: yard.put('fountainTiered',[(x,y)])
R.also(lambda out,C,G,R: ...)            # last; C.ok(points,radius) says where there is room
```
Lot uses: gardenA gardenB gardenC patio parking well court plaza yard drive park path.

## Your own places
```python
R.put('statueBronze',x,y,h=None,a=yaw,sx=1,tint='c8643c')  # h=None: on the ground
R.solid(shape,low,high,style=F.PLAIN,tint='cfc8b8',top=F.ROOF,under=True)  # base world: seen from afar, stops drones
R.tris(array_n_3_3,'stone_t','e9dcc0')                     # special shape, near only
out.both(array_n_3_6)   out.base('near','fence',array)     # inside hooks
import signs;signs.word(R.out,'MARKET HALL',(x,y),(1,0),(0,-1),z,wide=6,high=.8,tint='2a2a2c')
```
Everything a drone can hit, drive on or enter must be in the base world. Ground changes: add records `R.out.base('near','ground2',array)`, or change the lots, and the ground follows when the world is built. Hooks run in helper processes: lists you fill inside them are not seen outside (only `also` runs in the main one).

## Wall families
| family | look | front style | u x v | bay width | kit colour = nearest wall tint |
|---|---|---|---|---|---|
| stone | carved stone | 0 | 3.2 x 3.7 | 3.2 | ffffff=2 f1dfc2=2 d9dde0=2 e8d2b4=1 cfc4b0=0 |
| arch | arched heavy stone | 17 | 4.2 x 3.6 | 4.2 | f6e6c8=2 ffffff=2 e2c9a2=0 d6d2c8=1 d8b596=10 |
| pier | slender office piers | 6 | 2.4 x 3.8 | 2.8 | f2ead8=2 ffffff=2 d9c8a8=0 c9d0d4=1 e6d6c6=1 |
| mill | brick warehouse | 7 | 4.6 x 4.4 | 3.6 | 8c5546=7 7a4a3e=7 9c6a54=8 6b473c=7 a98468=9 |
| walk | brick walk-up | 5 | 2.7 x 3.2 | 3.2 | 7f463a=7 94604c=8 68403a=7 a5785a=8 b89a78=14 |
| tile | small tiles | 4 | 3.6 x 3.1 | 3.2 | ffffff=2 e4ece6=2 f0e2d0=2 c9d9dc=2 d8b8a8=0 |
| rend | plaster with shutters | 18 | 3.2 x 3.6 | 3.2 | f0c27a=10 e9dcc0=1 d98f6c=9 b9c8b0=3 a8bfd0=3 e6b8a8=0 |
| grid | concrete grid | 3 | 3.2 x 3.6 | 3.2 | b9734e=8 4c8784=5 c9a656=10 7389a0=11 c9c4b4=0 |
| curt | glass and metal | 2 | 3.0 x 3.9 | 3.0 | 4a5a66=12 7c8c94=11 2f3a42=12 8a6a4c=8 c8d0d2=1 |
| clap | painted boards | 19 | 3.2 x 3.6 | 3.2 | b9cbd2=3 e8dcb8=1 a9bda0=13 d8a08a=10 f4f2ea=2 7f93a8=11 |
| bayw | bay windows | 20 | 3.6 x 3.6 | 3.6 | e9dfc4=2 a8c0b4=3 d9a48c=10 c3cfe0=2 f0eee4=2 b98f9c=9 |
| shed | metal sheet | 21 | 4.0 x 3.6 | 4.0 | 8fa3ad=11 c8cdc8=0 6b7f6a=5 b0593c=8 3f5a78=12 |

Code of a wall: `F.skin(style, F.tint_of('e9dcc0'), seed)`. Others: 8 shop, 9 roller doors, 10 entrance, 11 back wall, 12 and 13 plain, 14 flat roof, 15 louvres, 22 fence, 24 pitched roof (`front-styles.md`).

## Limits
Under 4,000 pieces a hectare, 25,000 pieces and 60,000 special triangles in any 128 m tile; `check` counts them. A piece the kit lacks is skipped and named once at the end. Pieces are found by purpose in `book.py` (`ROLE`), so new kit pieces join in when their names fit.
Letters are light kit pieces once `dress/letters.kit.mjs` is copied to `kit/` and the kit is rebuilt; until then they are special triangles.
Climb Street and its court are not in the town file: `Region('exchange',first=True)` includes them.
