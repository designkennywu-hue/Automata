# Writes the Godot shaders from our own engine's surface, leaf, sky and colour rules. python3 tools/shaders.py
import re, os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + '/tools'); from convert import *
M = R + '/tools/shaders/'; OUT = R + '/godot/shaders/'
G = ['eye', 'right', 'up', 'fwd', 'sun', 'sunc', 'fog', 'look', 'res', 'jit', 'ship', 'misc', 'pil', 'art', 'tex']
glob = ''.join(f'global uniform vec4 g_{n};\n' for n in G)
inst = 'struct Inst { vec4 a; vec4 b; vec4 c; };\nstruct O { vec4 p; vec3 w; vec3 n; vec3 l; vec3 ln; vec4 ia; vec4 ib; vec4 ic; };\nstruct F { vec4 a; vec4 n; vec4 e; };\nstruct Spray { vec4 pos; vec3 local; vec2 uv; vec3 norm; int layer; vec4 coverage; float sky; };\n'
noise = 'uniform sampler3D nt : filter_linear_mipmap, repeat_enable;\n'
L = functions(M + 'light.msl', ['cloudy', 'day', 'cool', 'sky', 'skyV', 'ggx'])
def join(f, skip=()): return '\n'.join(v for k, v in f.items() if k not in skip)
light = '''
uniform vec3 BOUNCE = vec3(0.030, 0.027, 0.023);
uniform vec4 lamps[132];
varying vec3 v_f0; varying float v_rough; varying float v_soft; varying float v_mat;
void shade(vec3 w, vec4 A, vec3 n, float rough, vec3 em, float metal, out vec3 glow, out vec3 amb, out vec4 keep, out vec3 kf) {
  int m = int(A.w * 16.0 + 0.5); vec3 dir = normalize(w - g_eye.xyz), V = -dir, alb = A.rgb * (1.0 - metal), f0 = mix(vec3(0.04), A.rgb * 1.4, metal);
  float pane = (m == 2 || m == 9) && abs(n.y) < 0.35 ? 1.0 - smoothstep(0.125, 0.21, rough) : 0.0; f0 = mix(f0, vec3(0.064, 0.069, 0.076), pane);
  vec3 fr = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  kf = f0; keep = vec4(rough, m == 8 || m == 6 ? 0.12 : 0.0, float(m), 0.0);
  amb = cool(mix(vec3(0.055, 0.066, 0.070), vec3(0.115, 0.185, 0.215), n.y * 0.5 + 0.5) * g_sunc.w) * 1.7;
  // light thrown up from sunlit ground and walls: our engine works this out from the sun's own view, here it is a plain estimate
  amb += g_sunc.rgb * g_sun.w * g_tex.w * BOUNCE * (1.0 - 0.45 * n.y) * max(g_sun.y, 0.0);
  glow = em; int c = int(g_misc.x);
  for (int i = m == 16 ? max(c - 4, 0) : 0; i < c; i++) { vec4 P = lamps[i * 3]; vec3 q = P.xyz - w; float r2 = dot(q, q); if (r2 > P.w * P.w) continue; vec4 C = lamps[i * 3 + 1], D = lamps[i * 3 + 2]; vec3 u = q / sqrt(r2); float k = 1.0 - r2 / (P.w * P.w), cone = smoothstep(D.w, min(D.w + 0.35, 1.0), dot(-u, D.xyz)); glow += (alb / 3.14159 + fr * ggx(n, V, u, max(rough, 0.12))) * max(dot(n, u), 0.0) * C.rgb * cone * k * k / (r2 + C.w); }
  if (rough < 0.47 && m != 6) { vec3 rr = reflect(dir, n), e = sky(vec3(rr.x, abs(rr.y), rr.z)); if (m == 16) e = mix(e, vec3(0.13, 0.106, 0.075) * (0.56 + 0.36 * g_sunc.w), 0.86); else if (rr.y < 0.0) e = mix(e, mix(vec3(0.019, 0.024, 0.029), vec3(0.112, 0.104, 0.093), day()) * g_sunc.w, smoothstep(0.0, 0.39, -rr.y)); glow += e * fr * (1.0 - smoothstep(0.34, 0.47, rough)); }
}
vec4 thin(vec3 w) { vec3 d = w - g_eye.xyz; float t = length(d), H = g_fog.y, k = d.y / t / H, a = g_fog.x * exp(-max(g_eye.y, -20.0) / H); float od = abs(k * t) < 0.001 ? a * t : a * (1.0 - exp(clamp(-k * t, -40.0, 40.0))) / k; return vec4(sky(normalize(vec3(d.x, max(d.y, 0.02 * t), d.z))) * 0.8, 1.0 - exp(-od)); }
'''
sunlit = '''
void light() {
  if (LIGHT_IS_DIRECTIONAL) { float nl = max(dot(NORMAL, LIGHT), 0.0), s = ATTENUATION; vec3 sun = g_sunc.rgb * g_sun.w;
  vec3 fr = v_f0 + (max(vec3(1.0 - v_rough), v_f0) - v_f0) * pow(1.0 - max(dot(NORMAL, VIEW), 0.0), 5.0); if (v_mat == 12.0) s *= smoothstep(0.03, 0.3, nl);
  DIFFUSE_LIGHT += (nl + v_soft) / 3.14159 * sun * s; SPECULAR_LIGHT += fr * ggx(NORMAL, VIEW, LIGHT, v_rough) * nl * sun * s;
  if (v_mat == 15.0) { float back = max(dot(-VIEW, LIGHT), 0.0); DIFFUSE_LIGHT += vec3(1.1, 1.0, 0.61) * max(-dot(NORMAL, LIGHT), 0.0) * (0.32 + 0.58 * back * back * back) * sun * s / 3.14159; } }
}
'''
out = '''  ALBEDO = c.a.rgb * (1.0 - c.e.w); ROUGHNESS = c.n.w; METALLIC = 0.0; SPECULAR = 0.0; NORMAL = normalize((VIEW_MATRIX * vec4(c.n.xyz, 0.0)).xyz); vec3 glow, amb, kf; vec4 keep; shade(%s, c.a, normalize(c.n.xyz), c.n.w, c.e.rgb, c.e.w, glow, amb, keep, kf); v_f0 = kf; v_rough = keep.x; v_soft = keep.y; v_mat = keep.z; EMISSION = glow; IRRADIANCE = vec4(amb, 1.0); FOG = thin(%s);
'''
head = 'shader_type spatial;\nrender_mode skip_vertex_transform, %s, specular_disabled;\n'.replace(', specular_disabled', '')
read = '  Inst I = Inst(vec4(MODEL_MATRIX[0][0], MODEL_MATRIX[1][0], MODEL_MATRIX[2][0], MODEL_MATRIX[3][0]), vec4(MODEL_MATRIX[0][1], MODEL_MATRIX[1][1], MODEL_MATRIX[2][1], MODEL_MATRIX[3][1]), vec4(MODEL_MATRIX[0][2], MODEL_MATRIX[1][2], MODEL_MATRIX[2][2], MODEL_MATRIX[3][2]));\n'
SV, SF = functions(M + 'solid-vert.msl', drop=['vs_inner']), functions(M + 'solid-frag.msl')
SF['fs_inner'] = re.sub(r'  if \(gap9\) \{\n    discard;\n  \}\n', '', SF['fs_inner'])
both = {**SV, **SF, **L}
def solid(mover):
    s = head % 'cull_back' + glob + noise + 'uniform sampler2D signs : filter_linear_mipmap, repeat_enable;\nuniform sampler2DArray ta : source_color, filter_linear_mipmap_anisotropic, repeat_enable;\nuniform sampler2DArray tb : filter_linear_mipmap_anisotropic, repeat_enable;\n' + inst + SEL
    if mover: s += 'uniform sampler2D routes : filter_nearest, repeat_disable; uniform bool far_ones;\nvec4 way(int i) { return texelFetch(routes, ivec2(i % 1024, i / 1024), 0); }\n'
    s += 'varying flat vec4 v_a; varying flat vec4 v_b; varying flat vec4 v_c; varying vec3 v_w; varying vec3 v_n; varying vec3 v_l; varying vec3 v_ln;\n' + join(both) + light + 'void vertex() {\n' + read
    if mover: s += '''  int pn = int(floor(I.a.x / 16.0)); vec4 T = way(pn); float s = I.a.y + I.a.z * g_eye.w, n = T.z; s = mod(s, T.y); float f = s / T.y * (n - 1.0); int k = int(min(floor(f), n - 2.0)); vec3 p0 = way(int(T.x) + k).xyz, p1 = way(int(T.x) + k + 1).xyz; vec2 d = p1.xz - p0.xz; d /= max(length(d), 0.0001); vec3 at = mix(p0, p1, f - float(k)); float way1 = sign(I.a.z);
  I.a = vec4(at.x - d.y * I.a.w, at.y + I.a.x - float(pn) * 16.0 - 8.0, at.z + d.x * I.a.w, atan(-d.x * way1, -d.y * way1)); float away = distance(I.a.xyz, g_eye.xyz); bool skip = far_ones ? away < 320.0 || away > 3400.0 : away >= 320.0;
'''
    s += '''  vec3 v = VERTEX, vn = CUSTOM0.xyz, w = place(v, I); v_a = I.a; v_b = I.b; v_c = I.c; v_w = w; v_ln = vn; v_n = turnN(normalize(vn / max(I.b.xyz, vec3(0.001))), I); v_l = v * I.b.xyz; if ((uint(I.b.w) & 256u) != 0u) { v_n = lean(vn, I); v_l = v; }
  VERTEX = (VIEW_MATRIX * vec4(w, 1.0)).xyz; NORMAL = normalize((VIEW_MATRIX * vec4(v_n, 0.0)).xyz);''' + (' if (skip) VERTEX = vec3(0.0, 0.0, 9.0);' if mover else '') + '\n}\n'
    return s + 'void fragment() {\n  O o; o.p = FRAGCOORD; o.w = v_w; o.n = v_n; o.l = v_l; o.ln = v_ln; o.ia = v_a; o.ib = v_b; o.ic = v_c; F c = fs_inner(o);\n' + out % ('v_w', 'v_w') + (f'  EMISSION = {os.environ["DBG"]}; ALBEDO = vec3(0.0); IRRADIANCE = vec4(0.0,0.0,0.0,1.0);' if 'DBG' in os.environ else '') + '}\n' + sunlit
LV, LF = functions(M + 'leaf-vert.msl'), functions(M + 'leaf-frag.msl')
vs = LV.pop('vs_inner'); a = vs.index('  if (((tint_f32_to_u32(I.b.w) & 262144u)'); vs = 'Spray grow(vec3 v_31, vec3 v_32, Inst I, out vec3 at) {\n  at = vec3(0.0); Spray none;\n' + vs[a:]
def tidy(s): s = re.sub(r'^  o\.id = i;\n', '', s, flags=re.M); s = re.sub(r'  vec3 e = \(w - g_eye\.xyz\);\n.*?o\.pos\.y = [^\n]*\n', '  at = w; o.pos = vec4(0.0, 0.0, 0.0, 1.0);\n', s, flags=re.S); return s
vs = tidy(vs).replace('turfVertex(v_31, v_32, i, I)', 'turfVertex(v_31, v_32, I, at)'); LV['turfVertex'] = tidy(LV['turfVertex']).replace('uint i, Inst I)', 'Inst I, out vec3 at)').replace('Spray o;', 'at = vec3(0.0); Spray o;')
ls = LF.pop('fs_inner'); ls = ls.replace('Out fs_inner(Spray o)', 'F leaf(Spray o, Inst I)').replace('Out(', 'F('); ls = re.sub(r'  Inst I = [^\n]*\n', '', ls); ls = re.sub(r'Out\{(.*?)\};', lambda m: 'F(' + re.sub(r'\.\w+=', '', m.group(1)) + ');', ls)
sp = LF.pop('sampleSpray').replace('discard;', 'gone = true;').replace('vec4 sampleSpray(Spray o)', 'vec4 sampleSpray(Spray o, inout bool gone)'); ls = ls.replace('F leaf(Spray o, Inst I)', 'F leaf(Spray o, Inst I, inout bool gone)').replace('sampleSpray(o)', 'sampleSpray(o, gone)').replace('textureLod(grain,', 'textureLod(nt,')
allv = {**LV, **LF, **L}
leaf = head % 'cull_disabled' + glob + noise + 'uniform sampler2DArray leaves : filter_linear_mipmap, repeat_disable;\n' + inst + SEL + 'varying flat vec4 v_a; varying flat vec4 v_b; varying flat vec4 v_c; varying flat vec4 v_cov; varying flat int v_layer; varying vec3 v_w; varying vec3 v_n; varying vec3 v_l; varying vec3 v_uv;\n' + join(allv) + vs + sp + ls + light + 'void vertex() {\n' + read + '''  vec3 w; Spray o = grow(VERTEX, CUSTOM0.xyz, I, w); v_a = I.a; v_b = I.b; v_c = I.c; v_cov = o.coverage; v_layer = o.layer; v_w = w; v_n = o.norm; v_l = o.local; v_uv = vec3(o.uv, o.sky);
  VERTEX = o.pos.z < -0.5 ? vec3(0.0, 0.0, 9.0) : (VIEW_MATRIX * vec4(w, 1.0)).xyz; NORMAL = normalize((VIEW_MATRIX * vec4(o.norm, 0.0)).xyz);
}
void fragment() {
  Spray o; o.pos = FRAGCOORD; o.local = v_l; o.uv = v_uv.xy; o.sky = v_uv.z; o.norm = v_n; o.layer = v_layer; o.coverage = v_cov; bool gone = false; F c = leaf(o, Inst(v_a, v_b, v_c), gone); if (gone) discard;
''' + out % ('v_w', 'v_w') + '}\n' + sunlit
simple = 'shader_type spatial;\n' + glob + noise + SEL + join(L) + light + 'varying vec3 v_w; varying vec3 v_n;\nvoid vertex() { v_w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz); }\nstruct F { vec4 a; vec4 n; vec4 e; };\nvoid fragment() { F c = F(vec4(COLOR.rgb, 0.4375), vec4(normalize(v_n), UV.x), vec4(0.0));\n' + out % ('v_w', 'v_w') + '}\n' + sunlit
sky = 'shader_type sky;\n' + glob + noise + SEL + join(L, ['ggx']) + 'void sky_() {}\nvoid sky() {}\n'
sky = 'shader_type sky;\n' + glob + noise + SEL + join(L, ['ggx']).replace('vec3 sky(', 'vec3 heaven(') + 'void sky() { COLOR = heaven(EYEDIR); }\n'
film = '''shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, fog_disabled, shadows_disabled;
''' + glob + '''uniform sampler2D scr : hint_screen_texture, filter_linear_mipmap, repeat_disable;
void vertex() { POSITION = vec4(VERTEX.xy, 1.0, 1.0); }
vec3 aces(vec3 x) { mat3 m = mat3(vec3(.59719, .07600, .02840), vec3(.35458, .90834, .13383), vec3(.04823, .01566, .83777)), n = mat3(vec3(1.60475, -.10208, -.00327), vec3(-.53108, 1.10813, -.07276), vec3(-.07367, -.00605, 1.07602)); vec3 v = m * x, a = v * (v + .0245786) - .000090537, c = v * (.983729 * v + .4329510) + .238081; return clamp(n * (a / c), vec3(0.), vec3(1.)); }
void fragment() { vec2 u = SCREEN_UV, p = 1. / VIEWPORT_SIZE; vec3 c0 = textureLod(scr, u, 0.).rgb, nb = (textureLod(scr, u + vec2(p.x, 0.), 0.).rgb + textureLod(scr, u - vec2(p.x, 0.), 0.).rgb + textureLod(scr, u + vec2(0., p.y), 0.).rgb + textureLod(scr, u - vec2(0., p.y), 0.).rgb) * .25, c = max(c0 + clamp((c0 - nb) * .45, -c0 * .3, c0 * .3), vec3(0.));
  vec3 b = (textureLod(scr, u, 2.).rgb + textureLod(scr, u, 3.).rgb + textureLod(scr, u, 4.).rgb + textureLod(scr, u, 5.).rgb) * .25; c = mix(c, b, g_look.y); vec2 q = u - .5; c *= 1. - dot(q, q) * .75; c = aces(c * g_look.x * 1.8); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, .92); c = mix(c * vec3(.86, 1.02, 1.05), c * vec3(1.03, 1., .95), smoothstep(0., .65, l)); c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .38); c = clamp(c, vec3(0.), vec3(1.));
  ALBEDO = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(vec3(.04045), c)); }
'''
for n, s in dict(solid=solid(False), mover=solid(True), leaf=leaf, scout=simple, sky=sky, film=film).items(): open(OUT + n + '.gdshader', 'w').write(s); print(n, len(s.split('\n')))
