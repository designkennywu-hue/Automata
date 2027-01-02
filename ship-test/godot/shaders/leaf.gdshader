shader_type spatial;
render_mode skip_vertex_transform, cull_disabled;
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
uniform sampler2DArray leaves : filter_linear_mipmap, repeat_disable;
struct Inst { vec4 a; vec4 b; vec4 c; };
struct O { vec4 p; vec3 w; vec3 n; vec3 l; vec3 ln; vec4 ia; vec4 ib; vec4 ic; };
struct F { vec4 a; vec4 n; vec4 e; };
struct Spray { vec4 pos; vec3 local; vec2 uv; vec3 norm; int layer; vec4 coverage; float sky; };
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
varying flat vec4 v_a; varying flat vec4 v_b; varying flat vec4 v_c; varying flat vec4 v_cov; varying flat int v_layer; varying vec3 v_w; varying vec3 v_n; varying vec3 v_l; varying vec3 v_uv;
float hash(float n) {
  return fract((sin((n * 12.9898005)) * 43758.5469));
}

vec3 rot(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(((p.x * c) + (p.z * s)), p.y, ((p.z * c) - (p.x * s)));
}

uint tint_f32_to_u32(float value) {
  return uint(clamp(value, 0.0, 4.29496704e+09));
}

vec3 lean(vec3 v, Inst I) {
  vec3 q = rot(v, I.b.z);
  if (((tint_f32_to_u32(I.b.w) & 512u) != 0u)) {
    q = vec3(v.xy, (v.z * I.b.z));
  }
  vec2 a = vec2(cos(I.b.x), sin(I.b.x));
  vec2 b = vec2(cos(I.b.y), sin(I.b.y));
  vec3 r = vec3(((q.x * b.x) - (q.y * b.y)), ((q.x * b.y) + (q.y * b.x)), q.z);
  return rot(vec3(r.x, ((r.y * a.x) - (r.z * a.y)), ((r.y * a.y) + (r.z * a.x))), I.a.w);
}

vec3 spin(vec3 v, Inst I) {
  uint k = tint_f32_to_u32(I.a.w);
  float T = 0.0245436933;
  bool fine = ((tint_f32_to_u32(I.b.w) & 2048u) != 0u);
  float S = sel(T, (T / 16.0), fine);
  float o = sel(0.0, 128.0, fine);
  float y = (float((k & 255u)) * T);
  float x = ((float(((k >> 8u) & 255u)) - o) * S);
  float z = ((float(((k >> 16u) & 255u)) - o) * S);
  vec3 a = vec3(((v.x * cos(z)) - (v.y * sin(z))), ((v.x * sin(z)) + (v.y * cos(z))), v.z);
  return rot(vec3(a.x, ((a.y * cos(x)) - (a.z * sin(x))), ((a.y * sin(x)) + (a.z * cos(x)))), y);
}

float treeYaw(Inst I) {
  return (float((tint_f32_to_u32(I.a.w) & 1023u)) * 0.00613592332);
}

vec3 turnN(vec3 n, Inst I) {
  if (((tint_f32_to_u32(I.b.w) & 1024u) != 0u)) {
    return spin(n, I);
  }
  if (((tint_f32_to_u32(I.b.w) & 4194304u) != 0u)) {
    return rot(n, treeYaw(I));
  }
  return rot(n, I.a.w);
}

vec3 breeze(vec3 v, Inst I) {
  vec3 relative = (I.a.xyz - g_eye.xyz);
  float distance2 = dot(relative, relative);
  if ((distance2 > 20736.0)) {
    return vec3(0.0);
  }
  bool small = ((tint_f32_to_u32(I.b.w) & 524288u) != 0u);
  float tip = clamp(v.y, 0.0, 1.0);
  float h = sel((tip * tip), (tip * (0.230000004 + (0.769999981 * tip))), small);
  vec2 p = I.a.xz;
  float t = g_eye.w;
  float wave = sin((dot(p, vec2(0.191, 0.0939999968)) - (t * 1.75999999)));
  float gust = sin((dot(p, vec2(0.050999999, -0.0869999975)) - (t * 0.790000021)));
  float flutter = sin(((dot((v * I.b.xyz), vec3(4.0999999, 2.70000005, 3.79999995)) + (I.c.w * 13.0)) + (t * 5.69999981)));
  float flex = sel(min(0.125, (I.b.y * 0.00899999961)), min(0.0850000009, (I.b.y * 0.181999996)), small);
  float v_1 = clamp(((distance2 - 4900.0) / 15836.0), 0.0, 1.0);
  float wind = (((h * flex) * (1.0 - (v_1 * (v_1 * (3.0 - (2.0 * v_1)))))) * (1.0 + (g_ship.w * 0.419999987)));
  float tilt = (wind * (((0.280000001 + (0.479999989 * wave)) + (0.419999987 * gust)) + (0.174999997 * flutter)));
  return vec3(tilt, (-(abs(tilt)) * 0.119999997), (((wind * 0.25) * gust) + (tilt * 0.460000008)));
}

vec3 place(vec3 v, Inst I) {
  if (((tint_f32_to_u32(I.b.w) & 256u) != 0u)) {
    return (lean(v, I) + I.a.xyz);
  }
  if (((tint_f32_to_u32(I.b.w) & 1024u) != 0u)) {
    return (spin((v * I.b.xyz), I) + I.a.xyz);
  }
  uint f = tint_f32_to_u32(I.b.w);
  uint m = (f & 15u);
  float t = g_eye.w;
  vec3 u = v;
  bool v_2 = false;
  if ((m == 6u)) {
    v_2 = (abs(v.x) > 0.405000001);
  } else {
    v_2 = false;
  }
  bool v_3 = false;
  if (v_2) {
    v_3 = (fract((I.c.w * (53.0 + (sign(v.x) * 9.0)))) < 0.340000004);
  } else {
    v_3 = false;
  }
  bool up = v_3;
  if (up) {
    u.y = ((1.60000002 - v.y) + (0.0299999993 * sin(((t * (3.0 + (I.c.w * 3.0))) + (I.c.w * 60.0)))));
    u.z = -(v.z);
    u.x = (v.x * (1.0 + ((0.100000001 * (u.y - 0.800000012)) / 0.360000014)));
  }
  vec3 p = (u * I.b.xyz);
  if ((m == 10u)) {
    p.x = (p.x + (sin(((t * 0.230000004) + (I.c.w * 90.0))) * 9.0));
    p.z = (p.z + (cos(((t * 0.189999998) + (I.c.w * 70.0))) * 9.0));
    p.y = (p.y - rem((t * (0.600000024 + I.c.w)), 30.0));
  }
  if ((m == 6u)) {
    p.x = (p.x + ((sin(((t * 1.29999995) + (I.c.w * 40.0))) * 0.0500000007) * v.y));
    float v_4 = p.y;
    p.y = (v_4 * (0.939999998 + (0.119999997 * hash((I.c.w * 7.0999999)))));
  }
  bool v_5 = false;
  if (((f & 8192u) == 0u)) {
    v_5 = ((f & 3072u) != 2048u);
  } else {
    v_5 = false;
  }
  bool v_6 = false;
  if (v_5) {
    bool v_7 = false;
    if ((m == 7u)) {
      v_7 = ((f & 64u) != 0u);
    } else {
      v_7 = false;
    }
    bool v_8 = false;
    if (v_7) {
      v_8 = (I.c.w >= 64.0);
    } else {
      v_8 = false;
    }
    bool v_9 = false;
    if (v_8) {
      v_9 = (I.c.w < 72.0);
    } else {
      v_9 = false;
    }
    v_6 = !(v_9);
  } else {
    v_6 = false;
  }
  bool v_10 = false;
  if (v_6) {
    v_10 = (m != 6u);
  } else {
    v_10 = false;
  }
  bool v_11 = false;
  if (v_10) {
    v_11 = (m != 8u);
  } else {
    v_11 = false;
  }
  bool v_12 = false;
  if (v_11) {
    v_12 = (m != 10u);
  } else {
    v_12 = false;
  }
  bool v_13 = false;
  if (v_12) {
    v_13 = (m != 14u);
  } else {
    v_13 = false;
  }
  bool v_14 = false;
  if (v_13) {
    bool v_15 = false;
    if ((I.b.x == 1.0)) {
      v_15 = (I.b.y == 1.0);
    } else {
      v_15 = false;
    }
    bool v_16 = false;
    if (v_15) {
      v_16 = (I.b.z == 1.0);
    } else {
      v_16 = false;
    }
    v_14 = !(v_16);
  } else {
    v_14 = false;
  }
  bool v_17 = false;
  if (v_14) {
    v_17 = (m != 13u);
  } else {
    v_17 = false;
  }
  bool v_18 = false;
  if (v_17) {
    v_18 = (m != 3u);
  } else {
    v_18 = false;
  }
  if (v_18) {
    float e = fract(((I.c.w * 7.3130002) + dot(I.b.xyz, vec3(0.616999984, 0.291000009, 0.47299999))));
    p = (p + ((u * vec3(0.0299999993, 0.00999999978, 0.0299999993)) * e));
  }
  if ((m == 8u)) {
    p.z = (p.z + (((((sin((((t * 1.10000002) + (v.y * 5.0)) + (I.c.w * 9.0))) * 0.899999976) + (sin((((t * 2.29999995) + (v.y * 11.0)) + (v.x * 3.0))) * 0.349999994)) * (1.0 - v.y)) * I.b.x) * 0.0900000036));
  }
  if (((f & 4194304u) != 0u)) {
    uint bits = tint_f32_to_u32(I.a.w);
    float v_19 = float(((bits >> 10u) & 127u));
    vec2 tip = ((vec2(v_19, float(((bits >> 17u) & 127u))) - 64.0) * 0.00079999998);
    float height = clamp(v.y, 0.0, 1.0);
    float flex = ((height * height) * (1.5 - (0.5 * height)));
    vec2 delta = ((tip * I.b.y) * flex);
    vec3 v_20 = p;
    vec3 v_21 = (rot(v_20, treeYaw(I)) + I.a.xyz);
    vec3 v_22 = (v_21 + vec3(delta.x, 0.0, delta.y));
    return (v_22 + breeze(v, I));
  }
  p = (rot(p, I.a.w) + I.a.xyz);
  if (((f & 8388608u) != 0u)) {
    vec3 v_23 = p;
    p = (v_23 + breeze(v, I));
  }
  if (((f & 32u) != 0u)) {
    p = (p + g_ship.xyz);
  }
  return p;
}

Spray turfVertex(vec3 v, vec3 root, Inst I, out vec3 at) {
  at = vec3(0.0); Spray o;
  o.layer = -3;
  o.coverage = vec4(0.0, 1.0, 0.0, 1.0);
  float phase = I.a.w;
  vec2 seed = fract((phase * vec2(2.71199989, 0.97299999)));
  vec2 uv = fract(((root.xy + 0.5) + seed));
  vec3 bottom = (I.a.xyz + vec3(((uv.x - 0.5) * I.b.x), 0.0, ((uv.y - 0.5) * I.b.z)));
  vec3 delta = (bottom - g_eye.xyz);
  float D = length(delta);
  float rank = fract(root.z);
  float reach = clamp((0.360000014 / length(g_up.xyz)), 0.600000024, 1.10000002);
  float limit = (sel(sel(32.0, 16.0, (root.z >= 1.0)), 7.0, (root.z >= 2.0)) * reach);
  float cutoff = (limit * mix(0.680000007, 1.0, rank));
  if ((D >= cutoff)) {
    o.pos = vec4(0.0, 0.0, -1.0, 1.0);
    return o;
  }
  float v_24 = (0.730000019 * cutoff);
  float v_25 = clamp(((D - v_24) / (cutoff - v_24)), 0.0, 1.0);
  float fade = (1.0 - (v_25 * (v_25 * (3.0 - (2.0 * v_25)))));
  float growth = mix(mix(I.c.x, I.c.y, uv.x), mix(I.c.z, I.c.w, uv.x), uv.y);
  float detail = fract(((rank * 63.3110008) + (phase * 1.39499998)));
  float height = ((0.0480000004 + (0.064000003 * growth)) * (0.819999993 + (0.360000014 * detail)));
  float tip = max(0.0, v.y);
  vec3 offset = (rot(vec3((v.x - root.x), 0.0, (v.z - root.y)), phase) * 2.0);
  float wind = sin((dot(bottom.xz, vec2(0.49000001, 0.230000004)) - (g_eye.w * 1.75)));
  vec2 gust = ((vec2(0.0120000001, 0.00499999989) * (wind + 0.340000004)) * (1.0 + (0.579999983 * g_ship.w)));
  vec2 xz = (offset.xz + (((gust * tip) * tip) * fade));
  vec3 w = (bottom + vec3(xz.x, ((v.y * height) * fade), xz.y));
  at = w; o.pos = vec4(0.0, 0.0, 0.0, 1.0);
  vec2 slope = (fract((vec2(rank, detail) * vec2(31.9099998, 17.7099991))) - 0.5);
  o.norm = normalize(vec3(slope.x, (0.709999979 + (0.25 * tip)), slope.y));
  vec3 tint = mix(vec3(0.115999997, 0.126000002, 0.0469999984), vec3(0.0450000018, 0.0970000029, 0.0329999998), (0.129999995 + (0.74000001 * growth)));
  float brightness = ((0.49000001 + (0.790000021 * min(1.0, tip))) * (0.75999999 + (0.439999998 * detail)));
  o.local = (tint * brightness);
  o.uv = vec2(0.0);
  o.sky = tip;
  return o;
}

int tint_mod_i32(int lhs, int rhs) {
  uint v_7 = uint((lhs == (-2147483647 - 1)));
  bool v_8 = bool((v_7 & uint((rhs == -1))));
  uint v_9 = uint((rhs == 0));
  int v_10 = sel(rhs, 1, bool((v_9 | uint(v_8))));
  return int((uint(lhs) - uint(int((uint((lhs / v_10)) * uint(v_10))))));
}

int tint_f32_to_i32(float value) {
  return int(clamp(value, -2.14748365e+09, 2.14748352e+09));
}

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
Spray grow(vec3 v_31, vec3 v_32, Inst I, out vec3 at) {
  at = vec3(0.0); Spray none;
  if (((tint_f32_to_u32(I.b.w) & 262144u) != 0u)) {
    return turfVertex(v_31, v_32, I, at);
  }
  vec3 w = place(v_31, I);
  bool intermediate = (v_32.z > 60.0);
  float nz = sel(v_32.z, (v_32.z - 64.0), intermediate);
  int layer = sel(-1, int((uint(tint_f32_to_i32(nz)) - 8u)), (nz >= 8.0));
  bool small = ((tint_f32_to_u32(I.b.w) & 524288u) != 0u);
  vec3 normal = vec3(v_32.xy, nz);
  float sky = 1.0;
  bool v_33 = false;
  if ((layer >= 0)) {
    v_33 = (layer < 6);
  } else {
    v_33 = false;
  }
  if (v_33) {
    if (small) {
      normal = vec3((v_31.x * 1.63), (0.270000011 + (v_31.y * 0.589999974)), (v_31.z * 1.63));
    } else {
      uint bits = tint_f32_to_u32((fract(nz) * 65536.0));
      float v_34 = float((bits & 31u));
      vec2 xy = ((vec2(v_34, float(((bits >> 5u) & 31u))) * 0.0645161271) - 1.0);
      float z = ((1.0 - abs(xy.x)) - abs(xy.y));
      normal = vec3((xy - (sign(xy) * max(0.0, -(z)))), z);
      sky = (float((bits >> 10u)) / 63.0);
    }
  } else {
    bool v_35 = false;
    if ((layer < 0)) {
      v_35 = !(small);
    } else {
      v_35 = false;
    }
    if (v_35) {
      layer = -2;
    }
  }
  bool buried = false;
  if (small) {
    float viewScale = max(0.600000024, (0.360000014 / length(g_up.xyz)));
    float radius = (41.0 * min(viewScale, 1.29999995));
    float v_36 = (radius * (0.620000005 + (fract((I.c.w * 3.71000004)) * 0.140000001)));
    float v_37 = clamp(((distance(g_eye.xyz, I.a.xyz) - v_36) / (radius - v_36)), 0.0, 1.0);
    float fade = (v_37 * (v_37 * (3.0 - (2.0 * v_37))));
    buried = (fade >= 1.0);
    w.y = (w.y - ((fade * max(0.0, (v_31.y + 0.0599999987))) * I.b.y));
  }
  Spray o;
  o.layer = layer;
  o.sky = sky;
  o.local = v_31;
  o.uv = v_32.xy;
  o.norm = turnN(normalize(normal), I);
  o.coverage = vec4(0.0, 1.0, 0.0, 1.0);
  if (buried) {
    o.pos = vec4(0.0, 0.0, -1.0, 1.0);
    return o;
  }
  if (!(small)) {
    float D = max(0.00100000005, distance(g_eye.xyz, I.a.xyz));
    float pixels = (((abs(I.b.y) * g_res.y) * 0.5) / (D * length(g_up.xyz)));
    float v_38 = clamp(((pixels - 164.0) / 54.0), 0.0, 1.0);
    float nearMix = (v_38 * (v_38 * (3.0 - (2.0 * v_38))));
    float v_39 = clamp(((pixels - 52.0) / 26.0), 0.0, 1.0);
    float farMix = (v_39 * (v_39 * (3.0 - (2.0 * v_39))));
    o.coverage.y = nearMix;
    if (intermediate) {
      o.coverage = vec4(nearMix, farMix, 0.0, 1.0);
    }
    if ((layer >= 6)) {
      o.coverage = vec4(farMix, 1.0, 0.0, 1.0);
      int axis = tint_mod_i32(int((uint(layer) - 6u)), 3);
      vec3 face = sel(vec3(0.0, 0.0, 1.0), vec3(1.0, 0.0, 0.0), (axis == 1));
      if ((axis == 2)) {
        face = vec3(0.0, 1.0, 0.0);
      }
      vec3 view = ((g_eye.xyz - I.a.xyz) / D);
      vec3 axisN = turnN(face, I);
      float side = dot(axisN, view);
      o.norm = sel(-(axisN), axisN, (side >= 0.0));
      vec3 front = turnN(vec3(0.0, 0.0, 1.0), I);
      vec3 top = turnN(vec3(0.0, 1.0, 0.0), I);
      vec3 right = cross(top, front);
      vec3 factors = vec3(dot(view, front), dot(view, right), dot(view, top));
      vec3 sq = max(vec3(0.0), ((factors * factors) - vec3(0.0450000018)));
      vec3 weight = ((sq * sq) / max(9.99999994e-09, dot(sq, sq)));
      if ((axis == 0)) {
        o.coverage.w = weight.x;
      }
      if ((axis == 1)) {
        o.coverage.z = weight.x;
        o.coverage.w = (weight.x + weight.y);
      }
      if ((axis == 2)) {
        o.coverage.z = (weight.x + weight.y);
      }
      if ((axis != 2)) {
        vec3 lateral = sel(right, front, (axis == 1));
        vec3 look = (view - (top * factors.z));
        vec3 horizontal = (look / max(9.99999975e-06, length(look)));
        vec3 tangent = ((cross(top, horizontal) * sel(1.0, -1.0, (axis == 1))) * sign(side));
        float width = sel((v_31.x * I.b.x), (v_31.z * I.b.z), (axis == 1));
        w = (w + ((tangent - lateral) * width));
      }
    }
    bool v_40 = false;
    if ((o.coverage.y <= o.coverage.x)) {
      v_40 = true;
    } else {
      v_40 = (o.coverage.w <= o.coverage.z);
    }
    if (v_40) {
      o.pos = vec4(0.0, 0.0, -1.0, 1.0);
      return o;
    }
  }
  at = w; o.pos = vec4(0.0, 0.0, 0.0, 1.0);
  return o;
}
vec4 sampleSpray(Spray o, inout bool gone) {
  vec2 dx = dFdx(o.uv);
  vec2 dy = dFdy(o.uv);
  bool v_1 = false;
  if ((o.coverage.x > 0.0)) {
    v_1 = true;
  } else {
    v_1 = (o.coverage.y < 1.0);
  }
  bool v_2 = false;
  if (v_1) {
    v_2 = true;
  } else {
    v_2 = (o.coverage.z > 0.0);
  }
  bool v_3 = false;
  if (v_2) {
    v_3 = true;
  } else {
    v_3 = (o.coverage.w < 1.0);
  }
  if (v_3) {
    float noise = fract((52.9819984 * fract(dot(floor(o.pos.xy), vec2(0.0671105608, 0.00583714992)))));
    float direction = fract((noise * 17.0));
    bool v_4 = false;
    if ((noise < o.coverage.x)) {
      v_4 = true;
    } else {
      v_4 = (noise >= o.coverage.y);
    }
    bool v_5 = false;
    if (v_4) {
      v_5 = true;
    } else {
      v_5 = (direction < o.coverage.z);
    }
    bool v_6 = false;
    if (v_5) {
      v_6 = true;
    } else {
      v_6 = (direction >= o.coverage.w);
    }
    if (v_6) {
      gone = true;
    }
  }
  if ((o.layer < 0)) {
    return vec4(0.620000005, 0.5, 0.5, 1.0);
  }
  vec4 s = textureGrad(leaves, vec3(o.uv, float(max(o.layer, 0))), dx, dy);
  if ((s.w < 0.405000001)) {
    gone = true;
  }
  return s;
}
F leaf(Spray o, Inst I, inout bool gone) {
  vec4 texel = sampleSpray(o, gone);
  if ((o.layer == -3)) {
    vec4 v_12 = vec4((o.local * (1.0 - (0.170000002 * g_ship.w))), 0.9375);
    return F(v_12, vec4(normalize(o.norm), (0.850000024 - (0.219999999 * g_ship.w))), vec4(0.0));
  }
  bool small = ((tint_f32_to_u32(I.b.w) & 524288u) != 0u);
  vec3 p = (o.local * I.b.xyz);
  float wet = g_ship.w;
  vec3 N = normalize(o.norm);
  vec3 col = I.c.xyz;
  float rough = 0.730000019;
  bool distant = (o.layer >= 6);
  if (distant) {
    int axis = tint_mod_i32(int((uint(o.layer) - 6u)), 3);
    vec2 xy = ((texel.xy - vec2(0.501960814)) * 2.02380943);
    vec3 tangent = vec3(xy, 0.0);
    if ((axis == 1)) {
      tangent = vec3(0.0, xy.y, xy.x);
    }
    if ((axis == 2)) {
      tangent = vec3(xy.x, 0.0, xy.y);
    }
    N = normalize((turnN(tangent, I) + (o.norm * sqrt(max(0.0149999997, (1.0 - dot(xy, xy)))))));
  }
  bool v_13 = false;
  if (distant) {
    v_13 = (texel.z < 0.0939999968);
  } else {
    v_13 = false;
  }
  if (v_13) {
    col = vec3(0.0850000009, 0.0590000004, 0.0379999988);
    rough = 0.910000026;
  } else {
    if ((o.layer == -2)) {
      vec4 cut = textureLod(nt, ((p / vec3(0.720000029, 3.20000005, 0.720000029)) + I.c.w), 0.0);
      vec4 chip = textureLod(nt, ((p / vec3(0.280000001, 0.610000014, 0.280000001)) + (cut.xyz * 0.0900000036)), 0.0);
      float v_14 = clamp(((((cut.x * 0.689999998) + (chip.y * 0.310000002)) - 0.239999995) / 0.370000005), 0.0, 1.0);
      float ridge = (v_14 * (v_14 * (3.0 - (2.0 * v_14))));
      float v_15 = clamp((((p.y + (0.170000002 * cut.z)) - -0.0299999993) / 0.569999993), 0.0, 1.0);
      float foot = (v_15 * (v_15 * (3.0 - (2.0 * v_15))));
      vec3 bark = mix(vec3(0.0350000001, 0.023, 0.0160000008), vec3(0.150999993, 0.116999999, 0.0850000009), ridge);
      col = ((bark * (0.610000014 + (0.550000012 * chip.x))) * (0.589999974 + (0.409999996 * foot)));
      N = normalize(((N + ((cut.xyz - 0.5) * 0.239999995)) + ((chip.xyz - 0.5) * 0.119999997)));
      rough = 0.910000026;
    } else {
      float v_16 = clamp(((o.local.y - 0.0) / 0.939999998), 0.0, 1.0);
      float height = (v_16 * (v_16 * (3.0 - (2.0 * v_16))));
      float openness = clamp(((0.730000019 * height) + (0.560000002 * length(o.local.xz))), 0.0, 1.0);
      float ao = sel((0.469999999 + (0.699999988 * openness)), (0.25999999 + (1.13 * height)), small);
      float warm = sel((texel.z - 0.5), 0.0, distant);
      float pigment = sel(texel.x, max(0.0, ((texel.z - 0.156862751) / 0.839999974)), distant);
      bool v_17 = false;
      if (distant) {
        v_17 = true;
      } else {
        v_17 = small;
      }
      float shelter = sel((0.529999971 + (0.529999971 * o.sky)), 1.0, v_17);
      vec3 v_18 = col;
      col = (v_18 * (((vec3((1.0 + (0.639999986 * warm)), (1.0 + (0.189999998 * warm)), (1.0 - (0.360000014 * warm))) * ao) * shelter) * (0.270000011 + (pigment * 1.37))));
      bool v_19 = false;
      if ((o.layer == 4)) {
        v_19 = (texel.z > 0.939999998);
      } else {
        v_19 = false;
      }
      if (v_19) {
        col = mix(col, vec3(0.389999986, 0.291999996, 0.115000002), (0.639999986 * height));
      }
      if (!(distant)) {
        float fold = ((texel.y - 0.5) * 0.939999998);
        vec3 edge = vec3(N.z, 0.150000006, -(N.x));
        vec3 v_20 = (N + (edge * fold));
        N = normalize((v_20 + vec3(0.0, (0.239999995 * (texel.x - 0.5)), 0.0)));
      }
      rough = ((0.769999981 - (0.159999996 * height)) + (0.0900000036 * warm));
    }
  }
  vec4 v_21 = vec4((col * (1.0 - (0.170000002 * wet))), 0.9375);
  return F(v_21, vec4(N, (rough - (0.239999995 * wet))), vec4(0.0));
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
void vertex() {
  Inst I = Inst(vec4(MODEL_MATRIX[0][0], MODEL_MATRIX[1][0], MODEL_MATRIX[2][0], MODEL_MATRIX[3][0]), vec4(MODEL_MATRIX[0][1], MODEL_MATRIX[1][1], MODEL_MATRIX[2][1], MODEL_MATRIX[3][1]), vec4(MODEL_MATRIX[0][2], MODEL_MATRIX[1][2], MODEL_MATRIX[2][2], MODEL_MATRIX[3][2]));
  vec3 w; Spray o = grow(VERTEX, CUSTOM0.xyz, I, w); v_a = I.a; v_b = I.b; v_c = I.c; v_cov = o.coverage; v_layer = o.layer; v_w = w; v_n = o.norm; v_l = o.local; v_uv = vec3(o.uv, o.sky);
  VERTEX = o.pos.z < -0.5 ? vec3(0.0, 0.0, 9.0) : (VIEW_MATRIX * vec4(w, 1.0)).xyz; NORMAL = normalize((VIEW_MATRIX * vec4(o.norm, 0.0)).xyz);
}
void fragment() {
  Spray o; o.pos = FRAGCOORD; o.local = v_l; o.uv = v_uv.xy; o.sky = v_uv.z; o.norm = v_n; o.layer = v_layer; o.coverage = v_cov; bool gone = false; F c = leaf(o, Inst(v_a, v_b, v_c), gone); if (gone) discard;
  ALBEDO = c.a.rgb * (1.0 - c.e.w); ROUGHNESS = c.n.w; METALLIC = 0.0; SPECULAR = 0.0; NORMAL = normalize((VIEW_MATRIX * vec4(c.n.xyz, 0.0)).xyz); vec3 glow, amb, kf; vec4 keep; shade(v_w, c.a, normalize(c.n.xyz), c.n.w, c.e.rgb, c.e.w, glow, amb, keep, kf); v_f0 = kf; v_rough = keep.x; v_soft = keep.y; v_mat = keep.z; EMISSION = glow; IRRADIANCE = vec4(amb, 1.0); FOG = thin(v_w);
}

void light() {
  if (LIGHT_IS_DIRECTIONAL) { float nl = max(dot(NORMAL, LIGHT), 0.0), s = ATTENUATION; vec3 sun = g_sunc.rgb * g_sun.w;
  vec3 fr = v_f0 + (max(vec3(1.0 - v_rough), v_f0) - v_f0) * pow(1.0 - max(dot(NORMAL, VIEW), 0.0), 5.0); if (v_mat == 12.0) s *= smoothstep(0.03, 0.3, nl);
  DIFFUSE_LIGHT += (nl + v_soft) / 3.14159 * sun * s; SPECULAR_LIGHT += fr * ggx(NORMAL, VIEW, LIGHT, v_rough) * nl * sun * s;
  if (v_mat == 15.0) { float back = max(dot(-VIEW, LIGHT), 0.0); DIFFUSE_LIGHT += vec3(1.1, 1.0, 0.61) * max(-dot(NORMAL, LIGHT), 0.0) * (0.32 + 0.58 * back * back * back) * sun * s / 3.14159; } }
}
