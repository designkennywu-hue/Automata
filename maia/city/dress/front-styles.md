# Front styles the page still needs

Code on a wall: `128 + style + 32*tint + 512*(seed%64)`; u and v are metres-like numbers in vertex columns 4 and 5.
For each group of bays, u runs 0 to (number of bays x `u per bay`), so every drawn window stands exactly behind its kit bay. v runs 0 to (storeys x `v per storey`).
Styles 0 to 16 are drawn already. Until the new ones exist the page shows its default window, so nothing breaks.

| style | name | bay u x storey v | what it shows |
|---|---|---|---|
| 17 | arch | 4.2 x 3.6 | One wide window in the middle, 2.6 wide, round top, sill at .72, top at 3.1. Heavy stone courses every .45. Thin bed moulding under the sill. |
| 18 | rend | 3.2 x 3.6 | Smooth plaster. Window 1.2 x 1.9, sill at .85, two leaves and three panes up. A shutter .55 wide on each side: dark green, blue or brown by seed, a quarter of them shut. |
| 19 | clap | 3.2 x 3.6 | Boards every .2 with a thin shadow line. Window 1.15 x 1.7, sill at .85, white frame .14 wide, one bar across the middle. |
| 20 | bayw | 3.6 x 3.6 | Projecting bay 2.7 wide: middle part 1.5 as bright as the wall, sides lighter on the left and darker on the right. Windows in all three parts, sill .8, height 2.1. Panel below the sill. |
| 21 | shed | 4.0 x 3.6 | Upright ribs every .25. A window band 3 x 1, sill at 1.7, in about half the bays (by seed and bay number), plain sheet in the rest. |
| 22 | fence | any | Upright timber boards .14 wide with dark gaps, paler cap in the top .08. v is height above the ground. |
| 24 | pitched roof | u along the eaves, v up the slope, both in metres | Rows of tiles .33 high, tiles .25 wide, each row with a thin dark lower edge, colour varies a little from tile to tile. Fade to plain colour when far. The tint is the roof colour. |

Free: 23 and 25 to 31.

Two notes for the renderer:
- Flat roofs (14), caps (13) and pitched roofs (24) are not upright. In `look.mjs`, `let T=normalize(cross(vec3f(0.,1.,0.),n))` is a zero vector divided by zero when `n` points straight up, and the bloom then spreads it into a large black square. Adding `vec3f(1e-5,0.,0.)` inside the `normalize` cured it in a private copy.
- 14, 15, 9, 8, 10, 11, 12 and 13 are used as they are.
