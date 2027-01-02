shader_type spatial;
render_mode unshaded, depth_test_disabled, depth_draw_never, cull_disabled, fog_disabled, shadows_disabled;
global uniform vec4 g_eye;
global uniform vec4 g_right;
global uniform vec4 g_up;
global uniform vec4 g_fwd;
global uniform vec4 g_sun;
global uniform vec4 g_sunc;
global uniform vec4 g_fog;
global uniform vec4 g_look;
global uniform vec4 g_res;
global uniform vec4 g_jit;
global uniform vec4 g_ship;
global uniform vec4 g_misc;
global uniform vec4 g_pil;
global uniform vec4 g_art;
global uniform vec4 g_tex;
uniform sampler2D scr : hint_screen_texture, filter_linear_mipmap, repeat_disable;
void vertex() { POSITION = vec4(VERTEX.xy, 1.0, 1.0); }
vec3 aces(vec3 x) { mat3 m = mat3(vec3(.59719, .07600, .02840), vec3(.35458, .90834, .13383), vec3(.04823, .01566, .83777)), n = mat3(vec3(1.60475, -.10208, -.00327), vec3(-.53108, 1.10813, -.07276), vec3(-.07367, -.00605, 1.07602)); vec3 v = m * x, a = v * (v + .0245786) - .000090537, c = v * (.983729 * v + .4329510) + .238081; return clamp(n * (a / c), vec3(0.), vec3(1.)); }
void fragment() { vec2 u = SCREEN_UV, p = 1. / VIEWPORT_SIZE; vec3 c0 = textureLod(scr, u, 0.).rgb, nb = (textureLod(scr, u + vec2(p.x, 0.), 0.).rgb + textureLod(scr, u - vec2(p.x, 0.), 0.).rgb + textureLod(scr, u + vec2(0., p.y), 0.).rgb + textureLod(scr, u - vec2(0., p.y), 0.).rgb) * .25, c = max(c0 + clamp((c0 - nb) * .45, -c0 * .3, c0 * .3), vec3(0.));
  vec3 b = (textureLod(scr, u, 2.).rgb + textureLod(scr, u, 3.).rgb + textureLod(scr, u, 4.).rgb + textureLod(scr, u, 5.).rgb) * .25; c = mix(c, b, g_look.y); vec2 q = u - .5; c *= 1. - dot(q, q) * .75; c = aces(c * g_look.x * 1.8); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, .92); c = mix(c * vec3(.86, 1.02, 1.05), c * vec3(1.03, 1., .95), smoothstep(0., .65, l)); c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .38); c = clamp(c, vec3(0.), vec3(1.));
  ALBEDO = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(vec3(.04045), c)); }
