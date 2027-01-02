shader_type spatial;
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
uniform sampler3D nt : filter_linear_mipmap, repeat_enable;
float sel(float a, float b, bool c) { return c ? b : a; }
vec2 sel(vec2 a, vec2 b, bool c) { return c ? b : a; }
vec3 sel(vec3 a, vec3 b, bool c) { return c ? b : a; }
vec4 sel(vec4 a, vec4 b, bool c) { return c ? b : a; }
int sel(int a, int b, bool c) { return c ? b : a; }
uint sel(uint a, uint b, bool c) { return c ? b : a; }
bool sel(bool a, bool b, bool c) { return c ? b : a; }
ivec2 sel(ivec2 a, ivec2 b, bool c) { return c ? b : a; }
ivec3 sel(ivec3 a, ivec3 b, bool c) { return c ? b : a; }
vec2 sel(vec2 a, vec2 b, bvec2 c) { return mix(a, b, vec2(c)); }
vec3 sel(vec3 a, vec3 b, bvec3 c) { return mix(a, b, vec3(c)); }
float rem(float a, float b) { return a - b * trunc(a / b); }
vec2 rem(vec2 a, vec2 b) { return a - b * trunc(a / b); }
vec3 rem(vec3 a, vec3 b) { return a - b * trunc(a / b); }
float cloudy(vec3 d) {
  vec2 u = (d.xz / (abs(d.y) + 0.119999997));
  vec3 v_8 = vec3(((u * vec2(0.170000002, 0.300000012)) + (g_eye.w * 0.000600000028)), 0.300000012);
  vec4 a = textureLod(nt, v_8, 0.0);
  vec3 v_9 = vec3(((u * vec2(0.620000005, 1.04999995)) + (g_eye.w * 0.00120000006)), 0.699999988);
  vec4 b = textureLod(nt, v_9, 0.0);
  float v_10 = clamp(((((((a.x * 0.400000006) + (a.y * 0.280000001)) + (b.x * 0.200000003)) + (b.y * 0.119999997)) - 0.400000006) / 0.219999999), 0.0, 1.0);
  return (v_10 * (v_10 * (3.0 - (2.0 * v_10))));
}

float day() {
  float v_11 = clamp(((g_sunc.w - 0.600000024) / 0.699999928), 0.0, 1.0);
  return (v_11 * (v_11 * (3.0 - (2.0 * v_11))));
}

vec3 skyV(vec3 d) {
  float y = max(d.y, 0.0);
  float v_12 = clamp(((y - 0.0) / 0.75), 0.0, 1.0);
  float up = pow((v_12 * (v_12 * (3.0 - (2.0 * v_12)))), 0.620000005);
  float v_13 = clamp(((y - 0.0299999993) / 0.189999998), 0.0, 1.0);
  float k = (cloudy(d) * (v_13 * (v_13 * (3.0 - (2.0 * v_13)))));
  float m = max(dot(d, g_sun.xyz), 0.0);
  float low = (1.0 - g_fwd.w);
  float side = pow(max(dot(normalize((d.xz + vec2(9.99999975e-05))), normalize(g_sun.xz)), 0.0), 3.0);
  vec3 D = mix(mix(vec3(0.252999991, 0.351000011, 0.462000012), vec3(0.224999994, 0.25, 0.389999986), low), mix(vec3(0.0399999991, 0.115999997, 0.241999999), vec3(0.0260000005, 0.0700000003, 0.200000003), low), up);
  D = (D + (((vec3(0.419999987, 0.200000003, 0.0700000003) * low) * side) * exp((-(y) * 6.0))));
  D = mix(D, (mix(vec3(0.5, 0.550000012, 0.620000005), vec3(0.560000002, 0.439999998, 0.419999987), low) * (0.720000029 + (0.5 * m))), (k * 0.800000012));
  float v_14 = clamp(((m - 0.999549985) / 0.000250041485), 0.0, 1.0);
  D = (D + (vec3(1.0, 0.839999974, 0.579999983) * (((pow(m, 10.0) * 0.100000001) + (pow(m, 160.0) * 0.550000012)) + ((v_14 * (v_14 * (3.0 - (2.0 * v_14)))) * 14.0))));
  vec3 N = mix(vec3(0.0540000014, 0.128000006, 0.261999995), vec3(0.0130000003, 0.0340000018, 0.0900000036), pow(y, 0.600000024));
  N = mix(N, ((N * 0.550000012) + vec3(0.00800000038, 0.0160000008, 0.0320000015)), (k * 0.600000024));
  vec3 v_15 = N;
  vec3 v_16 = D;
  vec3 v_17 = mix(v_15, v_16, day());
  return (v_17 * g_sunc.w);
}

vec3 cool(vec3 c) {
  if ((g_art.x > 0.5)) {
    return mix((c * vec3(0.200000003, 0.379999995, 0.720000029)), (c * vec3(1.04999995, 1.10000002, 1.32000005)), day());
  }
  vec3 v_19 = vec3(dot(c, vec3(0.300000012, 0.449999988, 0.25)));
  vec3 v_20 = (v_19 * mix(vec3(0.930000007, 1.0, 1.13), vec3(0.860000014, 1.0, 1.24000001), g_fwd.w));
  return mix(c, v_20, (day() * 0.720000029));
}

vec3 sky(vec3 d) {
  if ((g_art.x > 0.5)) {
    return skyV(d);
  }
  float y = max(d.y, 0.0);
  vec3 c = mix(vec3(0.0850000009, 0.150000006, 0.174999997), vec3(0.00999999978, 0.0260000005, 0.0379999988), pow(y, 0.360000014));
  float w = max(dot(normalize((d.xz + vec2(9.99999975e-05))), normalize(g_sun.xz)), 0.0);
  c = (c + ((vec3(0.200000003, 0.150000006, 0.104999997) * pow(w, 5.0)) * exp((-(y) * 7.0))));
  float k = cloudy(d);
  vec2 hit = (((g_eye.xz + (d.xz * (1500.0 / max(d.y, 0.0299999993)))) - vec2(0.0, -900.0)) / 4200.0);
  float lamp = exp(-(dot(hit, hit)));
  float v_21 = clamp(((y - 0.0) / 0.0700000003), 0.0, 1.0);
  vec3 v_22 = mix(c, (vec3(0.0120000001, 0.0199999996, 0.0250000004) + (c * 0.180000007)), ((k * 0.920000017) * (v_21 * (v_21 * (3.0 - (2.0 * v_21))))));
  float v_23 = clamp(((y - 0.0) / 0.100000001), 0.0, 1.0);
  c = (v_22 + ((((vec3(0.104999997, 0.162, 0.180000007) * lamp) * (1.0 - k)) * (v_23 * (v_23 * (3.0 - (2.0 * v_23))))) * (1.0 - (day() * 0.699999988))));
  float v_24 = clamp(((y - 0.0) / 0.75), 0.0, 1.0);
  vec3 D = (mix(vec3(0.165000007, 0.159999996, 0.165999994), vec3(0.0399999991, 0.0520000011, 0.0700000003), (v_24 * (v_24 * (3.0 - (2.0 * v_24))))) + ((vec3(0.200000003, 0.115000002, 0.061999999) * pow(w, 4.0)) * exp((-(y) * 5.0))));
  float v_25 = clamp(((y - 0.0399999991) / 0.310000002), 0.0, 1.0);
  D = (D * (1.0 - (((0.449999988 * k) * (v_25 * (v_25 * (3.0 - (2.0 * v_25))))) * (1.0 - g_fwd.w))));
  if ((g_fwd.w > 0.0)) {
    float v_26 = clamp(((k - 0.0) / 0.899999976), 0.0, 1.0);
    float v_27 = clamp(((y - 0.0199999996) / 0.230000004), 0.0, 1.0);
    float wisp = ((v_26 * (v_26 * (3.0 - (2.0 * v_26)))) * (v_27 * (v_27 * (3.0 - (2.0 * v_27)))));
    float v_28 = clamp(((y - 0.0) / 0.620000005), 0.0, 1.0);
    vec3 B = mix(vec3(0.234999999, 0.300000012, 0.36500001), vec3(0.0399999991, 0.0979999974, 0.215000004), (v_28 * (v_28 * (3.0 - (2.0 * v_28)))));
    B = (B + ((vec3(0.159999996, 0.119999997, 0.0700000003) * pow(w, 6.0)) * exp((-(y) * 4.0))));
    B = mix(B, vec3(0.400000006, 0.419999987, 0.439999998), (wisp * 0.620000005));
    D = mix(D, B, g_fwd.w);
  }
  vec3 v_29 = c;
  vec3 v_30 = D;
  vec3 v_31 = mix(v_29, v_30, day());
  return (v_31 * g_sunc.w);
}

float ggx(vec3 n, vec3 v, vec3 l, float r) {
  vec3 h = normalize((v + l));
  float a = max((r * r), 0.0120000001);
  float nh = max(dot(n, h), 0.0);
  float k = (((nh * nh) * ((a * a) - 1.0)) + 1.0);
  float nv = max(dot(n, v), 0.0500000007);
  float nl = max(dot(n, l), 0.0);
  return min((((((a * a) / ((3.14159989 * k) * k)) * 0.25) / max(((nl * (1.0 - (a * 0.5))) + (a * 0.5)), 0.0500000007)) / max(((nv * (1.0 - (a * 0.5))) + (a * 0.5)), 0.0500000007)), 60.0);
}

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
varying vec3 v_w; varying vec3 v_n;
void vertex() { v_w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz); }
struct F { vec4 a; vec4 n; vec4 e; };
void fragment() { F c = F(vec4(COLOR.rgb, 0.4375), vec4(normalize(v_n), UV.x), vec4(0.0));
  ALBEDO = c.a.rgb * (1.0 - c.e.w); ROUGHNESS = c.n.w; METALLIC = 0.0; SPECULAR = 0.0; NORMAL = normalize((VIEW_MATRIX * vec4(c.n.xyz, 0.0)).xyz); vec3 glow, amb, kf; vec4 keep; shade(v_w, c.a, normalize(c.n.xyz), c.n.w, c.e.rgb, c.e.w, glow, amb, keep, kf); v_f0 = kf; v_rough = keep.x; v_soft = keep.y; v_mat = keep.z; EMISSION = glow; IRRADIANCE = vec4(amb, 1.0); FOG = thin(v_w);
}

void light() {
  if (LIGHT_IS_DIRECTIONAL) { float nl = max(dot(NORMAL, LIGHT), 0.0), s = ATTENUATION; vec3 sun = g_sunc.rgb * g_sun.w;
  vec3 fr = v_f0 + (max(vec3(1.0 - v_rough), v_f0) - v_f0) * pow(1.0 - max(dot(NORMAL, VIEW), 0.0), 5.0); if (v_mat == 12.0) s *= smoothstep(0.03, 0.3, nl);
  DIFFUSE_LIGHT += (nl + v_soft) / 3.14159 * sun * s; SPECULAR_LIGHT += fr * ggx(NORMAL, VIEW, LIGHT, v_rough) * nl * sun * s;
  if (v_mat == 15.0) { float back = max(dot(-VIEW, LIGHT), 0.0); DIFFUSE_LIGHT += vec3(1.1, 1.0, 0.61) * max(-dot(NORMAL, LIGHT), 0.0) * (0.32 + 0.58 * back * back * back) * sun * s / 3.14159; } }
}
