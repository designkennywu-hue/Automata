// The Garage's drone icons: flat, one ink, drawn by hand after the models, each from the angle that tells it apart. Flyers, the spider, the racer and the robot vacuum from above, nose up; the rest from the side, facing right.
// Drawn in order on a 128 by 96 sheet: fill and line leave ink, cut and score take it away again. Nothing thinner than 4, which is under 2 pixels on the screen.
const INK = '#12181c', el = (n, a) => `<${n} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
const shape = c => d => el('path', { d, fill: c }), stroke = c => (w, d, cap = 'butt') => el('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': cap, 'stroke-linejoin': cap === 'round' ? 'round' : 'miter' }), round = c => (x, y, r) => el('circle', { cx: x, cy: y, r, fill: c });
const fill = shape('#fff'), cut = shape('#000'), line = stroke('#fff'), score = stroke('#000'), dot = round('#fff'), hole = round('#000');
const both = s => s + `<g transform="translate(128) scale(-1 1)">${s}</g>`, four = s => both(s + `<g transform="translate(0 96) scale(1 -1)">${s}</g>`);
// a shape with a clear gap round it, so it reads in front of what is already there
const over = (d, gap = 8) => score(gap, d) + fill(d), wheel = (x, y, r, hub, gap = 4) => hole(x, y, r + gap) + dot(x, y, r) + hole(x, y, hub);
const ring = (x, y, r, w) => dot(x, y, r) + hole(x, y, r - w);
const leg = (hx, hy, kx, ky, fx, fy) => { const l = Math.hypot(fx - kx, fy - ky), a = (fy - ky) / l * 7, b = (kx - fx) / l * 7; return line(9, `M${hx} ${hy}L${kx} ${ky}`, 'round') + fill(`M${kx + a} ${ky + b}L${fx} ${fy}L${kx - a} ${ky - b}Z`) + dot(kx, ky, 7); };
const DRAW = {
  prowl: () => line(4, 'M40 26V5', 'round') + [[52, 0], [100, 0]].map(([x]) => line(6, `M${x} 44L${x - 9} 66L${x} 88`) + line(6, `M${x - 3} 89H${x + 7}`, 'round')).join('') + fill('M22 30L30 23H84L92 18H108L118 29V41L111 47H92L84 52H30L22 45Z') + [32, 80].map(x => hole(x, 46, 12) + line(18, `M${x} 46L${x - 11} 66L${x} 88`) .replace('#fff', '#000') + dot(x, 46, 8) + line(9, `M${x} 46L${x - 11} 66L${x} 88`) + line(7, `M${x - 3} 89H${x + 8}`, 'round')).join('') + hole(108, 32, 4),
  crawl: () => both(leg(72, 40, 92, 26, 101, 1) + leg(72, 50, 102, 45, 124, 64) + leg(72, 60, 92, 72, 103, 96)) + fill('M55 18H73L83 32V43H45V32Z') + fill('M47 43H81L83 60L73 82H55L45 60Z') + score(4.5, 'M40 46H88') + hole(57, 31, 3.6) + hole(71, 31, 3.6),
  scout: () => four(ring(92, 24, 22, 8) + dot(92, 24, 6)) + line(9, 'M50 36H78M50 60H78') + over('M57 6H71L79 15V81L71 90H57L49 81V15Z') + hole(64, 21, 6) + score(4.5, 'M56 72H72'),
  palm: () => four(ring(97, 21, 19, 5) + dot(97, 21, 5.5)) + line(8, 'M44 33L84 63M84 33L44 63') + fill('M64 24C82 24 88 31 88 48C88 65 82 72 64 72C46 72 40 65 40 48C40 31 46 24 64 24Z') + score(4.5, 'M54 36H74', 'round'),
  strike: () => fill('M64 2L122 60L108 74L87 58L76 70H52L41 58L20 74L6 60Z') + both(score(14, 'M72 44L95 90') + line(7, 'M72 44L95 90')) + over('M64 12L73 25V86H55V25Z') + score(4.5, 'M55 74H73'),
  valkyrie: () => both(fill('M68 34L120 57V67L68 62Z') + score(4, 'M107 46V72') + fill('M66 72L92 85V94L66 88Z')) + over('M64 1C71 13 74 25 74 38V78L70 94H58L54 78V38C54 25 57 13 64 1Z', 0) + cut('M64 20C67 25 68 30 68 36H60C60 30 61 25 64 20Z'),
  rover: () => line(4, 'M36 16V2', 'round') + fill('M28 21Q28 13 36 13H68L101 35V46H28Z') + cut('M66 20L87 35H66Z') + fill('M32 50H96V57H32Z') + line(8, 'M40 54L24 76M88 54L104 76') + wheel(23, 79, 14, 5, 0) + wheel(105, 79, 14, 5, 0) + line(5, 'M64 56V69M55 82V74L64 68L73 74V82'),
  dash: () => line(5, 'M36 22H92M30 74H98') + both(fill('M88 12H97Q100 12 100 15V31Q100 34 97 34H88Q85 34 85 31V15Q85 12 88 12Z') + fill('M93 58H105Q109 58 109 62V86Q109 90 105 90H93Q89 90 89 86V62Q89 58 93 58Z')) + over('M56 3H72L78 24L84 52V76L77 93H51L44 76V52L50 24Z') + cut('M58 30H70L75 52L70 60H58L53 52Z') + score(4, 'M55 76H73'),
  car: () => fill('M4 38L30 39L52 26H75L101 42L120 51L125 64L121 70H7L10 54Z') + cut('M45 41L55 33H69L66 41Z') + cut('M74 33H77L90 41H71Z') + wheel(30, 67, 13, 5) + wheel(98, 67, 13, 5),
  taxi: () => fill('M54 5H76L79 14H51Z') + fill('M24 25Q24 18 31 18H88Q93 18 95 23L100 38H113Q119 38 119 44V67H9V44Q9 38 15 37L24 35Z') + cut('M34 26H59V44H34Z') + cut('M65 26H87L92 44H65Z') + wheel(31, 71, 17, 6) + wheel(98, 71, 17, 6),
  delivery: () => fill('M34 13Q35 4 44 4H83Q92 4 93 13L101 73Q102 81 94 81H38Q30 81 30 73Z') + score(4, 'M28 23H100') + cut('M57 34H83V58H57Z') + fill('M61 38H67.500V46H72.500V38H79V54H61Z') + wheel(40, 73, 19, 6) + wheel(88, 84, 9, 0),
  vacuum: () => line(6, 'M90 24L120 14M90 24L106 2', 'round') + hole(62, 52, 46) + dot(62, 52, 42) + score(4.5, 'M30 50A32 32 0 0 1 94 50', 'round') + hole(62, 56, 15) + dot(62, 56, 9) + score(4.5, 'M55 81H69', 'round'),
};
const sheet = (k, s) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 96" width="256" height="192"><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="96">${s}</mask><rect width="128" height="96" fill="${INK}" mask="url(#m)"/></svg>`);
export default Object.fromEntries(Object.entries(DRAW).map(([k, f]) => [k, sheet(k, f())]));
