shader_type spatial;
render_mode skip_vertex_transform, cull_back;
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
uniform sampler2D signs : filter_linear_mipmap, repeat_enable;
uniform sampler2DArray ta : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray tb : filter_linear_mipmap_anisotropic, repeat_enable;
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
uniform sampler2D routes : filter_nearest, repeat_disable; uniform bool far_ones;
vec4 way(int i) { return texelFetch(routes, ivec2(i % 1024, i / 1024), 0); }
varying flat vec4 v_a; varying flat vec4 v_b; varying flat vec4 v_c; varying vec3 v_w; varying vec3 v_n; varying vec3 v_l; varying vec3 v_ln;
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

float hash2(vec2 p) {
  return fract((sin(dot(p, vec2(127.099998, 311.700012))) * 43758.5469));
}

float ln(float u, float per, float w, float fw) {
  float d = (abs((fract(((u / per) - 0.5)) - 0.5)) * per);
  float k = max(fw, 9.99999975e-05);
  float v_1 = (per * 0.349999994);
  float v_2 = clamp(((k - v_1) / ((per * 0.899999976) - v_1)), 0.0, 1.0);
  return ((clamp(((((w * 0.5) + (k * 0.5)) - d) / k), 0.0, 1.0) * min(1.0, ((w / k) + 0.150000006))) * (1.0 - (v_2 * (v_2 * (3.0 - (2.0 * v_2))))));
}

float roadStripe(float d, float r, float px) {
  float w = max(px, 0.00100000005);
  return (clamp(((r + (w * 0.5)) - abs(d)), 0.0, min((2.0 * r), w)) / w);
}

float roadDashes(float x, float period, float duty, float px) {
  float w = max((px / period), 0.00100000005);
  float phase = fract((x / period));
  vec2 ends = (phase + (vec2(-0.5, 0.5) * w));
  vec2 integral = ((floor(ends) * duty) + min(fract(ends), vec2(duty)));
  return clamp(((integral.y - integral.x) / w), 0.0, 1.0);
}

float small3(vec3 b) {
  return min(b.x, min(b.y, b.z));
}

float seam(float d, float w, float fw) {
  float k = max(fw, 0.000500000024);
  return (clamp((((w - d) / k) + 0.5), 0.0, 1.0) * min(1.0, (((2.0 * w) / k) + 0.0799999982)));
}

float glyph(vec2 q, float s, float k) {
  vec2 u = ((q - 0.5) * vec2(2.5, 2.29999995));
  float d = 9.0;
  {
    int i = 0;
    while(true) {
      if ((i < 3)) {
      } else {
        break;
      }
      float c = (float(i) - 1.0);
      float a = hash(((s * 7.0999999) + (c * 3.29999995)));
      float b = hash((((s * 3.9000001) + (c * 5.69999981)) + 2.0));
      if ((a > 0.280000001)) {
        float v_3 = sel(0.860000014, 0.449999988, (a > 0.75));
        d = min(d, max(abs((u.y - (c * 0.800000012))), (abs((u.x - sel(0.0, (0.419999987 * sign((b - 0.5))), (a > 0.75)))) - v_3)));
      }
      if ((b > 0.419999987)) {
        float v_4 = sel(0.920000017, 0.479999989, (b > 0.779999971));
        d = min(d, max(abs((u.x - (c * 0.75999999))), (abs((u.y - sel(0.0, (0.439999998 * sign((a - 0.5))), (b > 0.779999971)))) - v_4)));
      }
      {
        i = int((uint(i) + 1u));
      }
    }
  }
  return clamp((((0.150000006 - d) / max((k * 2.4000001), 0.00999999978)) + 0.5), 0.0, 1.0);
}

float lines(vec2 p, vec2 size, float s, float k) {
  bool v_5 = false;
  if (any(lessThan(p, vec2(0.0)))) {
    v_5 = true;
  } else {
    v_5 = any(greaterThan(p, size));
  }
  if (v_5) {
    return 0.0;
  }
  float y = floor(p.y);
  float len = (size.x * (0.550000012 + (0.449999988 * hash(((y * 1.70000005) + (s * 31.0))))));
  vec2 g = vec2((p.x / 0.779999971), (fract(p.y) / 0.74000001));
  float x = floor(g.x);
  bool v_6 = false;
  if ((g.y > 1.0)) {
    v_6 = true;
  } else {
    v_6 = (((x + 1.0) * 0.779999971) > len);
  }
  bool v_7 = false;
  if (v_6) {
    v_7 = true;
  } else {
    v_7 = (hash2((vec2(x, y) + (s * 17.0))) < 0.150000006);
  }
  if (v_7) {
    return 0.0;
  }
  vec2 v_8 = vec2(((fract(g.x) * 1.12) - 0.0599999987), (1.0 - g.y));
  float v_9 = clamp(((k - 0.159999996) / 0.25999999), 0.0, 1.0);
  return mix(glyph(v_8, hash2((vec2((x * 1.29999995), (y * 2.0999999)) + (s * 53.0))), k), 0.400000006, (v_9 * (v_9 * (3.0 - (2.0 * v_9)))));
}

vec4 paint(vec2 p, float z) {
  vec3 v_10 = vec3(p, z);
  return textureLod(nt, v_10, 0.0);
}

vec3 advert(vec2 P, vec2 A, float s, float t, float px) {
  float pick = floor((hash(((s * 3.71000004) + 0.200000003)) * 7.0));
  float kind = hash(((s * 8.13000011) + 0.699999988));
  float r1 = hash(((s * 5.30000019) + 1.10000002));
  float r2 = hash(((s * 9.69999981) + 3.29999995));
  float r3 = hash(((s * 2.9000001) + 6.0999999));
  vec3 a = vec3(0.100000001, 0.0250000004, 0.419999987);
  vec3 b = vec3(0.800000012, 0.0900000036, 0.779999971);
  vec3 c = vec3(0.0599999987, 0.600000024, 1.0);
  vec3 w = vec3(1.0, 0.860000014, 1.0);
  if ((pick == 1.0)) {
    a = vec3(0.699999988, 0.100000001, 0.0149999997);
    b = vec3(1.0, 0.360000014, 0.0299999993);
    c = vec3(1.0, 0.74000001, 0.100000001);
    w = vec3(1.0, 0.949999988, 0.779999971);
  }
  if ((pick == 2.0)) {
    a = vec3(0.00999999978, 0.119999997, 0.25999999);
    b = vec3(0.0199999996, 0.5, 0.620000005);
    c = vec3(1.0, 0.200000003, 0.419999987);
    w = vec3(0.800000012, 1.0, 0.980000019);
  }
  if ((pick == 3.0)) {
    a = vec3(1.0, 0.620000005, 0.0199999996);
    b = vec3(1.0, 0.800000012, 0.119999997);
    c = vec3(0.0450000018, 0.0299999993, 0.0599999987);
    w = vec3(0.0500000007, 0.0350000001, 0.0500000007);
  }
  if ((pick == 4.0)) {
    a = vec3(0.949999988, 0.219999999, 0.200000003);
    b = vec3(1.0, 0.550000012, 0.360000014);
    c = vec3(0.159999996, 0.119999997, 0.620000005);
    w = vec3(1.0, 0.920000017, 0.839999974);
  }
  if ((pick == 5.0)) {
    a = vec3(0.800000012, 0.860000014, 0.920000017);
    b = vec3(0.620000005, 0.779999971, 0.949999988);
    c = vec3(0.899999976, 0.0700000003, 0.119999997);
    w = vec3(0.0599999987, 0.0500000007, 0.119999997);
  }
  if ((pick == 6.0)) {
    a = vec3(0.0299999993, 0.0199999996, 0.100000001);
    b = vec3(0.419999987, 0.0399999991, 0.5);
    c = vec3(1.0, 0.419999987, 0.0599999987);
    w = vec3(1.0, 0.800000012, 0.920000017);
  }
  float an = ((r1 - 0.5) * 2.4000001);
  vec2 q = vec2(((P.x * cos(an)) - (P.y * sin(an))), ((P.x * sin(an)) + (P.y * cos(an))));
  vec4 W = paint(((q * 0.109999999) + vec2((t * 0.00159999996), 0.0)), ((s * 7.30000019) + (t * 0.00209999993)));
  float v_11 = clamp(((px - 0.00600000005) / 0.0240000002), 0.0, 1.0);
  float fine = (1.0 - (v_11 * (v_11 * (3.0 - (2.0 * v_11)))));
  float f1 = paint(vec2(((q.x * 0.100000001) + (W.x * 0.119999997)), ((q.y * 0.219999999) + (W.y * 0.100000001))), (((s * 3.0999999) + 0.300000012) + (t * 0.00139999995))).x;
  vec4 br = paint(vec2(((q.x * 0.319999993) + (W.z * 0.0500000007)), ((q.y * 1.89999998) + (W.x * 0.159999996))), ((s * 5.69999981) + (t * 0.000899999985)));
  float f2 = (((f1 * 0.600000024) + (W.y * 0.400000006)) + ((br.x - 0.5) * 0.340000004));
  float go = ((P.y / A.y) + ((r2 - 0.5) * 0.400000006));
  float v_12 = clamp((((f2 + ((go - 0.5) * 0.5)) - 0.300000012) / 0.360000014), 0.0, 1.0);
  vec3 col = mix(a, b, (v_12 * (v_12 * (3.0 - (2.0 * v_12)))));
  float v_13 = clamp((((((W.z * 0.550000012) + (br.y * 0.449999988)) + ((((P.x / A.x) - 0.5) * (r3 - 0.5)) * 0.5)) - 0.550000012) / 0.0500000119), 0.0, 1.0);
  col = mix(col, c, ((v_13 * (v_13 * (3.0 - (2.0 * v_13)))) * 0.899999976));
  float v_14 = clamp(((((f1 * 0.449999988) + (br.z * 0.550000012)) - 0.600000024) / 0.0399999619), 0.0, 1.0);
  col = mix(col, mix(w, b, 0.25), ((v_14 * (v_14 * (3.0 - (2.0 * v_14)))) * 0.800000012));
  col = (col * (1.0 + (((br.w - 0.5) * 0.550000012) * fine)));
  {
    int i = 0;
    while(true) {
      if ((i < 2)) {
      } else {
        break;
      }
      float wild = sel(0.0, 1.0, (kind >= 0.839999974));
      float z = (1.0 - (0.449999988 * float(i)));
      vec2 ds = (vec2(0.170000002, 0.0340000018) * z);
      vec2 qd = ((q + (float(i) * 3.70000005)) + (((br.xy - 0.5) * 0.0199999996) * wild));
      vec2 dg = vec2(((qd.x / ds.x) + (floor((qd.y / ds.y)) * 0.370000005)), (qd.y / ds.y));
      vec2 di = floor(dg);
      float dh = hash2(((di + (s * 61.0)) + (float(i) * 9.0)));
      vec2 df = (fract(dg) - 0.5);
      float v_15 = clamp((((abs(df.x) + (0.100000001 * (br.x - 0.5))) - 0.5) / -0.099999994), 0.0, 1.0);
      float v_16 = clamp(((abs(df.y) - 0.5) / -0.159999996), 0.0, 1.0);
      float v_17 = clamp(((px - 0.00800000038) / 0.0139999995), 0.0, 1.0);
      float dab = (((step(((0.860000014 + (0.0599999987 * float(i))) - (0.200000003 * wild)), ((dh + (0.349999994 * (f1 - 0.5))) + (0.25 * (W.y - 0.5)))) * (v_15 * (v_15 * (3.0 - (2.0 * v_15))))) * (v_16 * (v_16 * (3.0 - (2.0 * v_16))))) * (1.0 - (v_17 * (v_17 * (3.0 - (2.0 * v_17))))));
      float d3 = fract((dh * 37.0));
      col = mix(col, sel(sel(b, c, (d3 > 0.349999994)), w, (d3 > 0.699999988)), (dab * 0.800000012));
      {
        i = int((uint(i) + 1u));
      }
    }
  }
  float sw = ((fract(((t * 0.0450000018) + r3)) * 2.4000001) - 0.699999988);
  float v_18 = clamp(((abs((((P.x / A.x) + ((P.y / A.y) * 0.349999994)) - sw)) - 0.219999999) / -0.219999999), 0.0, 1.0);
  col = (col + ((mix(c, vec3(1.0), 0.5) * 0.300000012) * (v_18 * (v_18 * (3.0 - (2.0 * v_18))))));
  bool tall = (A.y > (A.x * 1.25));
  bool v_19 = false;
  if ((A.y > (A.x * 3.4000001))) {
    v_19 = true;
  } else {
    v_19 = (A.x > (A.y * 3.4000001));
  }
  bool slim = v_19;
  float k = px;
  if (slim) {
    float along = sel(P.x, (A.y - P.y), (A.y > A.x));
    float across = sel(P.y, P.x, (A.y > A.x));
    float n = max((max(A.x, A.y) - 0.5), 1.0);
    vec2 cell = vec2((sel((along - 0.25), (across - 0.119999997), (A.y > A.x)) / sel(0.860000014, 0.75999999, (A.y > A.x))), (sel((across - 0.140000001), (along - 0.25), (A.y > A.x)) / sel(0.720000029, 0.939999998, (A.y > A.x))));
    float id = floor(sel(cell.x, cell.y, (A.y > A.x)));
    float inb = ((step(0.0, (along - 0.25)) * step(along, (n + 0.100000001))) * step(hash(((id * 1.89999998) + (s * 41.0))), 0.839999974));
    vec2 v_20 = vec2(((fract(cell.x) * 1.14999998) - 0.0700000003), cell.y);
    vec2 lp = sel(v_20, vec2(cell.x, ((1.0 - (fract(cell.y) * 1.14999998)) + 0.0700000003)), (A.y > A.x));
    float v_21 = glyph(lp, hash(((id * 2.29999995) + (s * 19.0))), (k * 1.29999995));
    bool v_22 = false;
    if (all(greaterThan(lp, vec2(-0.0500000007)))) {
      v_22 = all(lessThan(lp, vec2(1.04999995)));
    } else {
      v_22 = false;
    }
    float g = sel(0.0, v_21, v_22);
    bool v_23 = false;
    if ((r2 > 0.699999988)) {
      v_23 = (pick != 3.0);
    } else {
      v_23 = false;
    }
    float v_24 = clamp(((k - 0.100000001) / 0.200000018), 0.0, 1.0);
    col = mix(mix(col, a, 0.550000012), sel(w, c, v_23), (mix(g, 0.360000014, (v_24 * (v_24 * (3.0 - (2.0 * v_24))))) * inb));
    return col;
  }
  vec2 mid = vec2(sel((A.x * (0.300000012 + (0.400000006 * step(0.5, r1)))), (A.x * (0.419999987 + (0.159999996 * r1))), tall), sel(0.0, (A.y * 0.100000001), tall));
  float big = sel(1.0, min(A.x, (A.y * 0.620000005)), tall);
  vec2 u = ((P - mid) / big);
  float aa = (max((k / big), 0.00400000019) * 1.20000005);
  float body = 9.0;
  float lit = u.x;
  vec2 marks = vec2(0.0);
  if ((kind < 0.400000006)) {
    float way = sign((r2 - 0.5));
    vec2 wob = ((paint((u * 0.349999994), ((s * 4.0) + (t * 0.00100000005))).xy - 0.5) * 0.0700000003);
    vec2 v = ((u + wob) - vec2(0.0, (0.0199999996 * sin(((t * 0.349999994) + (s * 9.0))))));
    vec2 f = (v - vec2(0.0, 0.560000002));
    float face = (length(((f * vec2(1.27999997, 1.0)) - vec2(0.0, -0.0199999996))) - 0.224999994);
    float jaw = (length(((f - vec2((way * 0.0199999996), -0.129999995)) * vec2(1.5, 1.0))) - 0.150000006);
    float head = min(face, jaw);
    float neck = max((abs((v.x + (way * 0.0199999996))) - 0.0949999988), (abs((v.y - 0.25999999)) - 0.140000001));
    float sh = (length(vec2(max((abs(v.x) - 0.25999999), 0.0), max((v.y - 0.0199999996), 0.0))) - 0.150000006);
    float curl = ((paint(((u * vec2(0.899999976, 0.5)) + s), ((s * 2.0) + (t * 0.00200000009))).x - 0.5) * 0.219999999);
    float hair = (min((length(((f - vec2((-(way) * 0.0599999987), 0.0700000003)) * vec2(1.04999995, 1.0))) - 0.289999992), sel(9.0, max((abs((f.x + (way * 0.100000001))) - 0.239999995), (abs((f.y + 0.159999996)) - 0.25999999)), (r3 > 0.449999988))) + curl);
    float v_25 = clamp(((((f.y + (f.x * way)) + (curl * 2.0)) - 0.0) / 0.5), 0.0, 1.0);
    float v_26 = clamp(((hair - aa) / (-(aa) - aa)), 0.0, 1.0);
    col = mix(col, mix((a * 0.219999999), (c * 0.449999988), (v_25 * (v_25 * (3.0 - (2.0 * v_25))))), ((v_26 * (v_26 * (3.0 - (2.0 * v_26)))) * 0.959999979));
    float fringe = (((f.y - 0.100000001) - ((way * f.x) * 0.550000012)) + (curl * 0.800000012));
    body = min(max(head, (fringe - 0.0199999996)), min(neck, sh));
    lit = (((f.x * way) + 0.0199999996) + (0.100000001 * step(v.y, 0.219999999)));
    vec2 ey = ((f - vec2((way * 0.0350000001), 0.0)) * vec2(1.0));
    float eyes = max((abs((abs(ey.x) - 0.0920000002)) - 0.0450000018), (abs((ey.y + (0.0120000001 * cos((ey.x * 30.0))))) - 0.0120000001));
    float brow = max((abs((abs(ey.x) - 0.0949999988)) - 0.0579999983), (abs((ey.y - 0.0520000011)) - 0.00899999961));
    float lips = (length(((f - vec2((way * 0.0350000001), -0.165000007)) * vec2(1.0, 2.70000005))) - 0.0520000011);
    float nose = max((abs((f.x - (way * (0.0450000018 - (0.119999997 * (f.y + 0.0500000007)))))) - 0.00600000005), (abs((f.y + 0.0549999997)) - 0.0399999991));
    float v_27 = clamp(((min(min(eyes, brow), nose) - aa) / (-(aa) - aa)), 0.0, 1.0);
    float v_28 = clamp(((lips - aa) / (-(aa) - aa)), 0.0, 1.0);
    marks = vec2((v_27 * (v_27 * (3.0 - (2.0 * v_27)))), (v_28 * (v_28 * (3.0 - (2.0 * v_28)))));
  } else {
    if ((kind < 0.540000021)) {
      vec2 v = vec2((u.x - 0.0), (u.y - 0.0500000007));
      float base = (length(max((abs((v - vec2(0.0, 0.280000001))) - vec2(0.129999995, 0.239999995)), vec2(0.0))) - 0.0500000007);
      float nk = max((abs(v.x) - 0.0549999997), (abs((v.y - 0.620000005)) - 0.100000001));
      float cap = max((abs(v.x) - 0.075000003), (abs((v.y - 0.75)) - 0.0500000007));
      body = min(min(base, nk), cap);
      lit = (v.x + (0.0500000007 * sin((t * 0.300000012))));
      float label = step(abs((v.y - 0.270000011)), 0.119999997);
      body = min(body, 9.0);
      float v_29 = clamp(((length((v - vec2(0.0, 0.400000006))) - 0.550000012) / -0.550000012), 0.0, 1.0);
      col = mix(col, w, ((v_29 * (v_29 * (3.0 - (2.0 * v_29)))) * 0.449999988));
      lit = (lit + (label * 0.0));
    } else {
      if ((kind < 0.699999988)) {
        vec2 v = (u - vec2(0.0, 0.479999989));
        float r = length(v);
        float R = (0.300000012 + (0.0199999996 * sin(((t * 0.25) + (s * 7.0)))));
        body = (r - R);
        float v_30 = clamp((((abs((r - (R * 1.27999997))) - 0.0120000001) - aa) / (-(aa) - aa)), 0.0, 1.0);
        float v_31 = clamp((((abs((r - (R * 1.5))) - 0.00600000005) - aa) / (-(aa) - aa)), 0.0, 1.0);
        col = mix(col, w, ((v_30 * (v_30 * (3.0 - (2.0 * v_30)))) + (0.699999988 * (v_31 * (v_31 * (3.0 - (2.0 * v_31)))))));
        lit = ((v.x * 0.699999988) + (v.y * 0.699999988));
      } else {
        if ((kind < 0.839999974)) {
          vec2 v = vec2(P.x, (P.y - (A.y * 0.0199999996)));
          float so = (length((P - vec2((A.x * (0.300000012 + (0.400000006 * r1))), (A.y * 0.460000008)))) - 0.239999995);
          float v_32 = clamp(((so - aa) / (-(aa) - aa)), 0.0, 1.0);
          col = mix(col, mix(w, c, 0.25), (v_32 * (v_32 * (3.0 - (2.0 * v_32)))));
          {
            int i = 0;
            while(true) {
              if ((i < 3)) {
              } else {
                break;
              }
              float z = float(i);
              float bw = (0.170000002 - (0.0350000001 * z));
              float x = ((((v.x / bw) + (z * 7.30000019)) + (s * 31.0)) + ((t * 0.00600000005) * (z + 1.0)));
              float hh = hash((((floor(x) * 2.70000005) + (z * 5.0)) + (s * 3.0)));
              float top = (((A.y * (0.5 - (0.119999997 * z))) * (0.449999988 + (0.75 * hh))) + (0.0500000007 * step(abs((fract(x) - 0.5)), 0.180000007)));
              float v_33 = clamp((((v.y - top) - aa) / (-(aa) - aa)), 0.0, 1.0);
              float ins = (v_33 * (v_33 * (3.0 - (2.0 * v_33))));
              float v_34 = clamp(((px - 0.00400000019) / 0.00999999978), 0.0, 1.0);
              float wi = ((step(0.800000012, hash2((floor(vec2((x * 6.0), (v.y / 0.0219999999))) + (z * 9.0)))) * step(0.349999994, fract((v.y / 0.0219999999)))) * (1.0 - (v_34 * (v_34 * (3.0 - (2.0 * v_34))))));
              col = mix(col, mix(mix(b, (a * 0.300000012), (0.349999994 + (0.300000012 * z))), sel(w, c, (hh > 0.5)), (wi * 0.600000024)), (ins * 0.959999979));
              {
                i = int((uint(i) + 1u));
              }
            }
          }
        }
      }
    }
  }
  float v_35 = clamp(((body - aa) / (-(aa) - aa)), 0.0, 1.0);
  float inside = (v_35 * (v_35 * (3.0 - (2.0 * v_35))));
  if ((inside > 0.0)) {
    vec4 g = paint(((u * vec2(0.349999994, 0.5)) + (W.xy * 0.100000001)), ((s * 11.0) + (t * 0.00200000009)));
    float v_36 = clamp((((lit + ((g.x - 0.5) * 0.600000024)) - -0.180000007) / 0.379999995), 0.0, 1.0);
    vec3 bc = mix(c, b, (v_36 * (v_36 * (3.0 - (2.0 * v_36)))));
    float v_37 = clamp((((lit + ((g.y - 0.5) * 0.349999994)) - 0.100000001) / 0.0599999949), 0.0, 1.0);
    bc = mix(bc, w, (v_37 * (v_37 * (3.0 - (2.0 * v_37)))));
    float v_38 = clamp((((lit + ((g.z - 0.5) * 0.400000006)) - -0.0599999987) / -0.140000001), 0.0, 1.0);
    bc = mix(bc, (a * 0.349999994), (v_38 * (v_38 * (3.0 - (2.0 * v_38)))));
    bc = mix(bc, (a * 0.180000007), (marks.x * 0.920000017));
    bc = mix(bc, mix(c, vec3(0.800000012, 0.0299999993, 0.0799999982), 0.5), (marks.y * 0.899999976));
    col = mix(col, bc, (inside * 0.949999988));
  }
  float hl = sel((A.y * 0.170000002), (A.x * (0.170000002 + (0.100000001 * r3))), tall);
  float tw = sel((A.x * 0.460000008), (A.x * 0.879999995), tall);
  vec2 at = vec2(sel(sel((A.x * 0.0500000007), (A.x * 0.5), (r1 < 0.5)), (A.x * 0.0700000003), tall), sel((A.y * 0.899999976), (A.y * 0.954999983), tall));
  vec2 hp = (vec2((P.x - at.x), (at.y - P.y)) / hl);
  vec3 ink = sel(w, mix(w, c, 0.850000024), (r2 > 0.720000029));
  vec2 ce = vec2((tw * 0.419999987), (hl * 0.899999976));
  vec2 away = (max((abs((vec2((P.x - at.x), (at.y - P.y)) - ce)) - (ce * 0.699999988)), vec2(0.0)) / hl);
  float v_39 = clamp(((length(away) - 1.10000002) / -1.10000002), 0.0, 1.0);
  col = mix(col, (a * 0.75), (0.550000012 * (v_39 * (v_39 * (3.0 - (2.0 * v_39))))));
  float tx = lines(hp, vec2((tw / hl), sel(2.0, (1.0 + step(0.5, r2)), tall)), s, ((k / hl) * 1.39999998));
  if ((kind >= 0.839999974)) {
    float v_40 = tx;
    vec2 v_41 = (vec2((P.x - at.x), ((at.y - (hl * 2.29999995)) - P.y)) / (hl * 1.25));
    tx = max(v_40, lines(v_41, vec2(((tw / hl) / 1.25), sel(2.0, floor((((A.y * 0.600000024) / hl) / 1.25)), tall)), (s + 4.0), (k / hl)));
  }
  bool v_42 = false;
  if ((kind >= 0.699999988)) {
    v_42 = (kind < 0.839999974);
  } else {
    v_42 = false;
  }
  bool quiet = v_42;
  float sl = (hl * 0.239999995);
  vec2 sp = (vec2((P.x - at.x), (sel((A.y * 0.319999993), ((A.y * 0.0850000009) + (sl * 1.20000005)), tall) - P.y)) / sl);
  float v_43 = tx;
  tx = max(v_43, (lines(sp, vec2(((tw / sl) * 0.800000012), sel(5.0, 3.0, tall)), (s + 9.0), ((k / sl) * 1.39999998)) * sel(0.899999976, 0.0, quiet)));
  bool v_44 = false;
  if ((r3 > 0.550000012)) {
    v_44 = !(quiet);
  } else {
    v_44 = false;
  }
  float plate = ((((sel(0.0, 1.0, v_44) * step(sp.x, ((tw / sl) * 0.850000024))) * step(-0.400000006, sp.x)) * step(-0.400000006, sp.y)) * step(sp.y, sel(5.19999981, 3.20000005, tall)));
  col = mix(col, (a * 0.449999988), (plate * 0.699999988));
  return mix(col, ink, clamp(tx, 0.0, 1.0));
}

vec3 bump(vec3 n, vec3 w, float h, float k) {
  vec3 dx = dFdx(w);
  vec3 dy = dFdy(w);
  vec3 r1 = cross(dy, n);
  vec3 r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 v_45 = (dFdx(h) * r1);
  vec3 gr = (sign(det) * (v_45 + (dFdy(h) * r2)));
  gr = (gr * (k * min(1.0, ((abs(det) * 0.319999993) / max(length(gr), 9.99999972e-10)))));
  return normalize(((max(abs(det), 9.99999997e-07) * n) - gr));
}

ivec2 tint_v2f32_to_v2i32(vec2 value) {
  return ivec2(clamp(value, vec2(-2.14748365e+09), vec2(2.14748352e+09)));
}

float turfNoise(vec2 p) {
  uvec2 c = uvec2(tint_v2f32_to_v2i32(floor(p)));
  vec2 f = fract(p);
  vec2 k = ((f * f) * (3.0 - (2.0 * f)));
  uvec4 x = (uvec4(c.x) + uvec4(0u, 1u, 0u, 1u));
  uvec4 z = (uvec4(c.y) + uvec4(0u, 0u, 1u, 1u));
  uvec4 h = (((x * 2376512323u) ^ (z * 3625334849u)) ^ uvec4(1652119245u));
  h = ((h ^ (h >> uvec4(16u))) * 2146121005u);
  h = ((h ^ (h >> uvec4(15u))) * 2221713035u);
  vec4 q = (vec4(((h ^ (h >> uvec4(16u))) >> uvec4(8u))) * 5.96046448e-08);
  return mix(mix(q.x, q.y, k.x), mix(q.z, q.w, k.x), k.y);
}

float turfWeight(vec2 p) {
  vec2 perp = vec2(-(p.y), p.x);
  float wet = turfNoise(((0.0520000011 * p) + (0.0170000009 * perp)));
  float growth = turfNoise(((0.138999999 * p) - (0.143000007 * perp)));
  float broken = turfNoise(((0.586000025 * p) + (0.393999994 * perp)));
  return clamp(((((0.460000008 * wet) + (0.699999988 * growth)) + (0.430000007 * broken)) - 0.294999987), 0.0, 1.0);
}

vec2 bayRay(O o, Inst I, bool side) {
  vec3 r = rot((o.w - g_eye.xyz), -(I.a.w));
  return (sel(r.xy, r.zy, side) / max(abs(sel(r.z, r.x, side)), ((0.100000001 * length(r)) + 9.99999975e-06)));
}

float insetMask(vec2 p, vec2 b, float k) {
  vec2 d = (abs(p) - b);
  float v_46 = -(k);
  float v_47 = clamp(((max(d.x, d.y) - v_46) / (k - v_46)), 0.0, 1.0);
  return (1.0 - (v_47 * (v_47 * (3.0 - (2.0 * v_47)))));
}

vec3 bayRoom(vec2 uv, vec2 size, vec2 slope, float r, bool home, float px) {
  float z = (2.4000001 + (2.5 * fract((r * 31.0))));
  vec2 halfSize = max((size * 0.5), vec2(0.270000011));
  vec2 start = clamp(uv, -(halfSize), halfSize);
  vec2 span = (halfSize + vec2(0.200000003, 0.170000002));
  vec2 edge = ((span - (sign(slope) * start)) / max(abs(slope), vec2(9.99999975e-05)));
  float t = min(z, min(edge.x, edge.y));
  vec2 hit = ((start + (slope * t)) / span);
  vec2 v_48 = vec2((((t / z) * 2.0) - 1.0), hit.y);
  bool v_49 = false;
  if ((edge.x < z)) {
    v_49 = (edge.x < edge.y);
  } else {
    v_49 = false;
  }
  vec2 wall = sel(hit, v_48, v_49);
  float k = clamp(((px * (1.0 + (0.400000006 * length(slope)))) / min(span.x, span.y)), 0.00800000038, 0.25);
  bool v_50 = false;
  if (home) {
    v_50 = true;
  } else {
    v_50 = (r > 0.730000019);
  }
  vec3 tint = sel(vec3(0.730000019, 0.879999995, 1.03999996), vec3(1.09000003, 0.970000029, 0.839999974), v_50);
  vec3 light = ((tint * (0.870000005 + (0.310000002 * hit.y))) * mix(1.12, 0.699999988, (t / z)));
  if ((edge.y < min(edge.x, z))) {
    if ((slope.y > 0.0)) {
      float strip = insetMask(vec2((abs(hit.x) - 0.519999981), (fract((t / 1.45000005)) - 0.5)), sel(vec2(0.0799999982, 0.349999994), vec2(0.0649999976), home), k);
      light = (tint * (0.899999976 + (2.3499999 * strip)));
    } else {
      float floorLine = ln((start.x + (slope.x * t)), 0.230000004, 0.00700000022, px);
      light = (vec3(0.430000007, 0.360000014, 0.300000012) * (0.949999988 - (0.219999999 * floorLine)));
    }
  } else {
    vec2 p = (wall - vec2(((fract((r * 13.0)) - 0.5) * 0.479999989), 0.0599999987));
    float recess = insetMask(p, vec2(0.629999995, 0.600000024), k);
    if ((r < 0.360000014)) {
      vec2 grid = ((p + vec2(1.20000005, 1.0)) * vec2(11.0, 3.4000001));
      float a = hash2((floor(grid) + (r * 8.0)));
      float books = step(fract(grid.y), (0.379999995 + (0.529999971 * a)));
      float shelf = insetMask(vec2(0.0, (fract(grid.y) - 0.0500000007)), vec2(0.800000012, 0.0450000018), k);
      light = (light * (1.0 - (recess * ((0.150000006 + (0.400000006 * books)) + (0.25999999 * shelf)))));
    } else {
      if ((r < 0.779999971)) {
        float mount = insetMask(p, vec2(0.540000021, 0.389999986), k);
        float printArea = insetMask(p, vec2(0.49000001, 0.340000004), k);
        light = (light * (1.0 - (0.74000001 * mount)));
        float v_51 = clamp((((p.y + (0.239999995 * p.x)) - 0.0) / 0.100000001), 0.0, 1.0);
        light = (light + (mix(vec3(0.119999997, 0.170000002, 0.219999999), vec3(0.5, 0.360000014, 0.189999998), (v_51 * (v_51 * (3.0 - (2.0 * v_51))))) * printArea));
      }
    }
    float v_52 = clamp(((hit.y - -0.980000019) / 0.379999995), 0.0, 1.0);
    light = (light * (0.699999988 + (0.300000012 * (v_52 * (v_52 * (3.0 - (2.0 * v_52)))))));
  }
  float midZ = (z * (0.310000002 + (0.280000001 * fract((r * 7.0)))));
  if ((midZ < t)) {
    vec2 p = (((start + (slope * midZ)) / span) - vec2(((fract((r * 29.0)) - 0.5) * 0.560000002), 0.0));
    float top = sel(-0.469999999, -0.340000004, home);
    float body = insetMask((p - vec2(0.0, (top - 0.360000014))), vec2(0.74000001, 0.360000014), k);
    float detail = insetMask((p - vec2(0.129999995, (top + 0.219999999))), sel(vec2(0.25, 0.170000002), vec2(0.219999999, 0.109999999), home), k);
    light = (light * ((1.0 - (0.730000019 * body)) - (0.560000002 * detail)));
    if (!(home)) {
      light = (light + (vec3(0.0500000007, 0.119999997, 0.180000007) * detail));
    }
  }
  float lampZ = (z * 0.360000014);
  bool v_53 = false;
  if (home) {
    v_53 = (r > 0.419999987);
  } else {
    v_53 = false;
  }
  bool v_54 = false;
  if (v_53) {
    v_54 = (lampZ < t);
  } else {
    v_54 = false;
  }
  if (v_54) {
    vec2 u = (((start + (slope * lampZ)) / span) - vec2(((fract((r * 17.0)) - 0.5) * 0.790000021), 0.479999989));
    float wire = insetMask((u - vec2(0.0, 0.270000011)), vec2(0.00999999978, 0.270000011), k);
    float shade = insetMask(u, vec2(max(0.0500000007, (0.140000001 - (u.y * 0.319999993))), 0.0949999988), k);
    light = ((light * (1.0 - (0.680000007 * wire))) + (vec3(2.0, 1.42999995, 0.839999974) * shade));
  }
  bool v_55 = false;
  if (home) {
    v_55 = (r < 0.670000017);
  } else {
    v_55 = false;
  }
  if (v_55) {
    float cloth = ((start.x + (slope.x * 0.0900000036)) / halfSize.x);
    float v_56 = (0.550000012 + (r * 0.519999981));
    float v_57 = clamp(((abs(cloth) - v_56) / ((0.610000014 + (r * 0.519999981)) - v_56)), 0.0, 1.0);
    float lace = (v_57 * (v_57 * (3.0 - (2.0 * v_57))));
    float v_58 = clamp(((px - 0.0250000004) / 0.0850000009), 0.0, 1.0);
    float pleat = (cos(((cloth * 37.0) + (r * 5.0))) * (1.0 - (v_58 * (v_58 * (3.0 - (2.0 * v_58))))));
    light = mix(light, (vec3(0.889999986, 0.779999971, 0.660000026) * (0.879999995 + (0.189999998 * pleat))), (0.730000019 * lace));
  }
  float v_59 = clamp(((t - 0.00999999978) / 0.409999996), 0.0, 1.0);
  return (light * (0.680000007 + (0.319999993 * (v_59 * (v_59 * (3.0 - (2.0 * v_59)))))));
}

int tint_f32_to_i32(float value) {
  return int(clamp(value, -2.14748365e+09, 2.14748352e+09));
}

F fs_inner(O o) {
  Inst I = Inst(o.ia, o.ib, o.ic);
  uint f = tint_f32_to_u32(I.b.w);
  uint m = sel((f & 15u), 0u, ((f & 8192u) != 0u));
  float seed = I.c.w;
  bool onShip = ((f & 32u) != 0u);
  bool meadowMask = ((f & 1048576u) != 0u);
  vec3 q = sel(o.w, (o.l + (seed * 50.0)), onShip);
  vec4 far2 = texture(nt, (vec3(((q.z * 0.899999976) - (q.x * 0.400000006)), 9.0, ((q.x * 0.899999976) + (q.z * 0.400000006))) / 4300.0));
  vec4 r1 = texture(nt, vec3((o.w.x / 31.0), (g_eye.w * 0.0299999993), (o.w.z / 31.0)));
  vec4 far0 = texture(nt, (vec3(((q.x * 0.800000012) + (q.z * 0.600000024)), 3.0, ((q.z * 0.800000012) - (q.x * 0.600000024))) / 613.0));
  vec4 n0 = texture(nt, (q / 170.0));
  vec4 n1 = texture(nt, (q / 23.0));
  vec4 n2 = texture(nt, (q / 3.0999999));
  vec4 st = texture(nt, vec3((q.x / 131.0), ((q.y / 900.0) + 0.370000005), (q.z / 131.0)));
  float big = (((n0.x * 0.5) + (n0.y * 0.300000012)) + (n0.z * 0.200000003));
  float mid = (((n1.x * 0.449999988) + (n1.y * 0.349999994)) + (n1.z * 0.200000003));
  float fine = (((n2.x * 0.400000006) + (n2.y * 0.300000012)) + (n2.z * 0.300000012));
  vec3 n = normalize(o.n);
  vec3 gn = n;
  vec3 v_60 = dFdy(o.w);
  vec3 fl = cross(v_60, dFdx(o.w));
  if ((m == 13u)) {
    gn = (fl / max(length(fl), 1e-12));
    if ((gn.y < 0.0)) {
      gn = -(gn);
    }
    n = gn;
  }
  vec3 an = sel(abs(o.ln), vec3(0.0, 1.0, 0.0), (m == 13u));
  bool rawc = ((f & 64u) != 0u);
  bool ribc = ((f & 128u) != 0u);
  vec2 uv = o.l.xy;
  if ((an.x > 0.600000024)) {
    uv = o.l.zy;
  }
  if ((an.y > 0.600000024)) {
    uv = o.l.xz;
  }
  if ((m == 13u)) {
    uv = o.ln.xz;
    if ((I.c.z == 8.0)) {
      uv = o.w.xz;
    }
  }
  vec2 fw = fwidth(uv);
  vec3 f3w = fwidth(o.w);
  float far = sel(max(fw.x, fw.y), max(f3w.x, max(f3w.y, f3w.z)), (m == 12u));
  bool up = (an.y > 0.600000024);
  bool v_61 = false;
  if ((m == 2u)) {
    v_61 = rawc;
  } else {
    v_61 = false;
  }
  bool v_62 = false;
  if (v_61) {
    v_62 = ribc;
  } else {
    v_62 = false;
  }
  bool mech = v_62;
  bool v_63 = false;
  if ((m == 7u)) {
    v_63 = ribc;
  } else {
    v_63 = false;
  }
  bool v_64 = false;
  if (v_63) {
    v_64 = !(rawc);
  } else {
    v_64 = false;
  }
  bool scrn = v_64;
  vec2 pn = normalize(((o.ln.xz / max(I.b.xz, vec2(0.00100000005))) + vec2(9.99999997e-07, 0.0)));
  float mu = (((o.l.x * pn.y) - (o.l.z * pn.x)) + sel(0.0, ((atan(pn.x, pn.y) * (I.b.x + I.b.z)) * 0.25), ((f & 16u) != 0u)));
  float v_65 = fwidth(mu);
  float v_66 = fwidth(o.l.x);
  float v_67 = min(v_65, (v_66 + fwidth(o.l.z)));
  vec2 mfw = vec2(v_67, max(fwidth(o.l.y), 9.99999975e-05));
  vec3 fwL = fwidth(o.l);
  float lamp = max(g_misc.z, 0.219999999);
  if (((f & 16u) == 0u)) {
    vec3 hs = (I.b.xyz * 0.5);
    vec3 c = vec3(o.l.x, (o.l.y - hs.y), o.l.z);
    vec3 e = (hs - abs(c));
    float join9 = min(hs.x, min(hs.y, hs.z));
    float box9 = min(clamp((far * 1.35000002), 0.00899999961, 0.159999996), max(0.000600000028, (join9 * 0.25)));
    float bw = sel(min(box9, (min(hs.x, hs.z) * 0.300000012)), max(0.000600000028, min(0.0109999999, (join9 * 0.25999999))), ((f & 8192u) != 0u));
    vec3 bn = vec3(0.0);
    if ((an.x < 0.600000024)) {
      float v_68 = clamp(((e.x - bw) / (0.0 - bw)), 0.0, 1.0);
      bn.x = (sign(c.x) * (v_68 * (v_68 * (3.0 - (2.0 * v_68)))));
    }
    if ((an.y < 0.600000024)) {
      float v_69 = clamp(((e.y - bw) / (0.0 - bw)), 0.0, 1.0);
      bn.y = (sign(c.y) * (v_69 * (v_69 * (3.0 - (2.0 * v_69)))));
    }
    if ((an.z < 0.600000024)) {
      float v_70 = clamp(((e.z - bw) / (0.0 - bw)), 0.0, 1.0);
      bn.z = (sign(c.z) * (v_70 * (v_70 * (3.0 - (2.0 * v_70)))));
    }
    vec3 v_71 = n;
    n = normalize((v_71 + (rot(bn, I.a.w) * 0.899999976)));
  }
  vec3 col = I.c.xyz;
  float rough = 0.800000012;
  float pane9 = 0.0;
  float v_72 = 0.0;
  vec3 em = vec3(0.0);
  float h = (fine * 0.0500000007);
  bool v_73 = false;
  if ((I.b.x == 1.0)) {
    v_73 = (I.b.y == 1.0);
  } else {
    v_73 = false;
  }
  bool v_74 = false;
  if (v_73) {
    v_74 = (I.b.z == 1.0);
  } else {
    v_74 = false;
  }
  bool unit = v_74;
  int tl = -1;
  float tm = 4.0;
  float hue = 0.200000003;
  bool v_75 = false;
  if ((m == 1u)) {
    v_75 = true;
  } else {
    v_75 = (m == 2u);
  }
  if (v_75) {
    tl = 0;
    tm = 5.4000001;
  }
  if ((m == 9u)) {
    bool v_76 = false;
    if (rawc) {
      v_76 = !(up);
    } else {
      v_76 = false;
    }
    if (v_76) {
      tl = 1;
      tm = 3.0;
      hue = 0.449999988;
    } else {
      tl = 2;
      tm = 3.20000005;
    }
  }
  if ((m == 5u)) {
    tl = 3;
    tm = 2.5;
    hue = 0.400000006;
  }
  bool v_77 = false;
  if ((m == 13u)) {
    bool v_78 = false;
    if ((I.c.z < 2.5)) {
      v_78 = true;
    } else {
      v_78 = (I.c.z > 3.5);
    }
    v_77 = v_78;
  } else {
    v_77 = false;
  }
  if (v_77) {
    tl = 4;
  }
  if ((m == 3u)) {
    tl = 5;
    tm = 6.0;
  }
  if ((m == 12u)) {
    bool v_79 = false;
    if (((gn.y + ((mid - 0.5) * 0.25)) > 0.819999993)) {
      v_79 = (o.w.y < 700.0);
    } else {
      v_79 = false;
    }
    if (v_79) {
      tl = 7;
      tm = 3.0;
    } else {
      tl = 6;
      tm = 9.0;
    }
  }
  bool v_80 = false;
  if ((m == 15u)) {
    v_80 = unit;
  } else {
    v_80 = false;
  }
  if (v_80) {
    tl = 7;
    tm = 3.0;
  }
  if (meadowMask) {
    tl = 7;
    tm = 3.0;
  }
  bool v_81 = false;
  if (((f & 8192u) != 0u)) {
    v_81 = ((f & 15u) == 12u);
  } else {
    v_81 = false;
  }
  if (v_81) {
    tl = 7;
    tm = 3.0;
  }
  bool street9 = ((f & 8207u) == 8205u);
  bool v_82 = false;
  if (street9) {
    v_82 = ((f & 192u) != 64u);
  } else {
    v_82 = false;
  }
  if (v_82) {
    bool stone9 = ((f & 192u) == 192u);
    tl = sel(4, 0, stone9);
    tm = sel(2.73000002, 1.88, stone9);
    hue = 0.129999995;
  }
  bool v_83 = false;
  if ((g_tex.x < 0.5)) {
    v_83 = true;
  } else {
    v_83 = onShip;
  }
  if (v_83) {
    tl = -1;
  }
  vec2 tu = uv;
  if ((m == 13u)) {
    tu = o.w.xz;
  }
  if ((m == 12u)) {
    tu = sel(sel(o.l.xy, o.l.zy, (an.x > an.z)), o.l.xz, (an.y > max(an.x, an.z)));
  }
  bool v_84 = false;
  if (street9) {
    v_84 = up;
  } else {
    v_84 = false;
  }
  if (v_84) {
    tu = o.w.xz;
  } else {
    bool v_85 = false;
    if (!(unit)) {
      v_85 = (m != 13u);
    } else {
      v_85 = false;
    }
    if (v_85) {
      tu = (tu + (vec2(13.6999998, 7.0999999) * seed));
    }
  }
  if (meadowMask) {
    tu = ((o.w.xz + (0.230000004 * (n1.xz - 0.5))) + (1.13999999 * (n0.wy - 0.5)));
  }
  vec2 tX = dFdx(tu);
  vec2 tY = dFdy(tu);
  float tw = (max(length(tX), length(tY)) / tm);
  float v_86 = clamp(((tw - 0.119999997) / 0.329999983), 0.0, 1.0);
  float tk = (1.0 - (v_86 * (v_86 * (3.0 - (2.0 * v_86)))));
  vec3 tc = vec3(1.0);
  vec2 tn = vec2(0.0);
  float tg = 0.0;
  vec2 flip = vec2(1.0, -1.0);
  vec2 tp = (tu / tm);
  if ((tl == 5)) {
    vec2 s = (tp * 3.0);
    vec2 id = floor(s);
    float v_87 = hash2((id + 3.70000005));
    tp = (((floor((vec2(v_87, hash2(((id * 1.29999995) + 9.10000038))) * 2.99900007)) + s) - id) / 3.0);
  }
  bool v_88 = false;
  if (!(meadowMask)) {
    v_88 = (tl >= 0);
  } else {
    v_88 = false;
  }
  bool v_89 = false;
  if (v_88) {
    v_89 = (tk > 0.0);
  } else {
    v_89 = false;
  }
  if (v_89) {
    vec2 v_90 = (tp * flip);
    int v_91 = tl;
    vec4 a = textureGrad(ta, vec3(v_90, float(max(v_91, 0))), ((tX / tm) * flip), ((tY / tm) * flip));
    int v_92 = tl;
    vec4 avg = textureLod(ta, vec3(vec2(0.5), float(max(v_92, 0))), 9.0);
    vec3 lw = vec3(0.25, 0.600000024, 0.150000006);
    float l = (dot(a.xyz, lw) / dot(avg.xyz, lw));
    vec2 v_93 = vec2(((tu.x * 0.800000012) + (tu.y * 0.600000024)), ((tu.y * 0.800000012) - (tu.x * 0.600000024)));
    vec2 r = (v_93 / (tm * 5.30000019));
    int v_94 = tl;
    vec2 v_95 = vec2(((0.800000012 * tX.x) + (0.600000024 * tX.y)), ((0.800000012 * tX.y) - (0.600000024 * tX.x)));
    vec2 v_96 = (v_95 / (tm * 5.30000019));
    vec2 v_97 = vec2(((0.800000012 * tY.x) + (0.600000024 * tY.y)), ((0.800000012 * tY.y) - (0.600000024 * tY.x)));
    vec4 b = textureGrad(ta, vec3(r, float(max(v_94, 0))), v_96, (v_97 / (tm * 5.30000019)));
    vec3 v_98 = vec3(l);
    tc = (mix(v_98, (a.xyz / avg.xyz), hue) * mix(1.0, (dot(b.xyz, lw) / dot(avg.xyz, lw)), sel(0.400000006, 0.0, (tl == 5))));
    tc = mix(vec3(1.0), tc, (tk * g_tex.y));
    vec2 v_99 = (tp * flip);
    int v_100 = tl;
    vec2 v_101 = (((textureGrad(tb, vec3(v_99, float(max(v_100, 0))), ((tX / tm) * flip), ((tY / tm) * flip)).xy * 2.0) - 1.0) * tk);
    tn = (v_101 * g_tex.z);
    tg = ((a.w - avg.w) * tk);
    float v_102 = clamp((((tw * tm) - 0.00200000009) / 0.00999999978), 0.0, 1.0);
    float tooth9 = (1.0 - (v_102 * (v_102 * (3.0 - (2.0 * v_102)))));
    bool v_103 = false;
    if (!(up)) {
      v_103 = (tl <= 2);
    } else {
      v_103 = false;
    }
    bool v_104 = false;
    if (v_103) {
      v_104 = (tooth9 > 0.0);
    } else {
      v_104 = false;
    }
    if (v_104) {
      vec2 v_105 = ((tu * flip) * 2.4000001);
      vec2 grain9 = ((textureGrad(tb, vec3(v_105, float(2)), ((tX * flip) * 2.4000001), ((tY * flip) * 2.4000001)).xy * 2.0) - 1.0);
      tn = (tn + (grain9 * ((0.379999995 * tooth9) * g_tex.z)));
      float grit9 = (clamp((grain9.x + grain9.y), -0.449999988, 0.449999988) * tooth9);
      tc = (tc * (1.0 + ((0.129999995 * grit9) * g_tex.y)));
      tg = (tg + ((0.0700000003 * grit9) * g_tex.y));
    }
  }
  bool v_106 = false;
  if ((m == 1u)) {
    v_106 = true;
  } else {
    v_106 = (m == 2u);
  }
  bool v_107 = false;
  if (v_106) {
    v_107 = true;
  } else {
    v_107 = (m == 3u);
  }
  bool v_108 = false;
  if (v_107) {
    v_108 = true;
  } else {
    v_108 = (m == 5u);
  }
  bool v_109 = false;
  if (v_108) {
    v_109 = true;
  } else {
    v_109 = (m == 9u);
  }
  bool early = v_109;
  if (early) {
    col = (col * tc);
  }
  bool v_110 = false;
  if ((m == 1u)) {
    v_110 = rawc;
  } else {
    v_110 = false;
  }
  bool v_111 = false;
  if (v_110) {
    v_111 = ribc;
  } else {
    v_111 = false;
  }
  if (v_111) {
    float H = sel(I.b.y, I.b.z, up);
    float W = sel(sel(sel(I.b.x, I.b.z, (an.x > 0.600000024)), (1.57079995 * (I.b.x + I.b.z)), ((f & 16u) != 0u)), I.b.x, up);
    vec2 q_1 = sel(vec2((mu + (W * 0.5)), o.l.y), (o.l.xz + (I.b.xz * 0.5)), up);
    vec2 pw = sel(mfw, vec2(fwL.x, fwL.z), up);
    float px = max(pw.x, pw.y);
    float hs = ((((seed * 97.0) + (floor(((pn.x * 2.20000005) + 0.5)) * 3.70000005)) + (floor(((pn.y * 2.20000005) + 0.5)) * 11.3000002)) + sel(0.0, 29.0, up));
    float c0 = clamp(min((W * 0.600000024), (H * 0.360000014)), 0.5, 13.0);
    float nr = max(roundEven((H / c0)), 1.0);
    float ch = (H / nr);
    float row = clamp(floor((q_1.y / ch)), 0.0, (nr - 1.0));
    float r1_1 = hash(((row * 3.70000005) + hs));
    float np = max(roundEven((W / (ch * (1.5 + (2.4000001 * r1_1))))), 1.0);
    float cw = (W / np);
    float shift = sel(0.0, (r1_1 * cw), (np > 1.5));
    float qx = (q_1.x + shift);
    float ix = floor((qx / cw));
    float id = hash2((vec2(((ix * 1.89999998) + 3.0), (row * 2.70000005)) + hs));
    vec2 lp = vec2((qx - (ix * cw)), (q_1.y - (row * ch)));
    vec2 sz = vec2(cw, ch);
    vec2 d = min(lp, (sz - lp));
    float e = min(d.x, d.y);
    float above = (ch - lp.y);
    float t2 = hash(((id * 31.0) + 2.0));
    float t3 = hash(((id * 17.0) + 5.0));
    float v_112 = clamp((((px / ch) - 0.25) / 0.649999976), 0.0, 1.0);
    float k = (1.0 - (v_112 * (v_112 * (3.0 - (2.0 * v_112)))));
    float v_113 = clamp(((px - 0.0149999997) / 0.0649999976), 0.0, 1.0);
    float near = (1.0 - (v_113 * (v_113 * (3.0 - (2.0 * v_113)))));
    vec3 base = (I.c.xyz * mix(vec3(1.0), tc, 0.400000006));
    float jw = clamp((ch * 0.0120000001), 0.0120000001, 0.0900000036);
    col = (((base * ((0.620000005 + (0.620000005 * big)) + (0.340000004 * (mid - 0.5)))) * mix(1.0, (0.779999971 + (0.439999998 * t2)), k)) * mix(vec3(1.0), mix(vec3(1.09000003, 1.0, 0.899999976), vec3(0.920000017, 1.0, 1.09000003), t3), (0.699999988 * k)));
    rough = ((0.519999981 + (0.200000003 * t2)) + (0.140000001 * (mid - 0.5)));
    v_72 = 0.219999999;
    float v_114 = clamp((((e - jw) - 0.0) / (((jw * 3.0) + px) - 0.0)), 0.0, 1.0);
    h = (((fine * 0.0140000004) + (mid * 0.0299999993)) + (((v_114 * (v_114 * (3.0 - (2.0 * v_114)))) * (0.0299999993 + (0.0500000007 * t2))) * min((ch * 0.400000006), 1.0)));
    float inn = (e - clamp((ch * 0.129999995), 0.0599999987, 0.699999988));
    float in1 = clamp(((inn / max(px, 0.000500000024)) + 0.5), 0.0, 1.0);
    float kind = hash(((id * 53.0) + 9.0));
    float il = (seam(abs(inn), (jw * 0.699999988), px) * k);
    if ((kind < 0.200000003)) {
      col = (col * mix(1.0, 1.15999997, (in1 * k)));
      h = (h + (in1 * 0.0900000036));
      col = (col * (1.0 - (0.5 * il)));
    } else {
      bool v_115 = false;
      if ((kind < 0.340000004)) {
        v_115 = !(up);
      } else {
        v_115 = false;
      }
      if (v_115) {
        float v_116 = (ch * 0.5);
        float v_117 = clamp(((lp.y - v_116) / (0.0 - v_116)), 0.0, 1.0);
        col = (col * (1.0 - (((0.419999987 * in1) * k) * (1.0 - (0.349999994 * (v_117 * (v_117 * (3.0 - (2.0 * v_117)))))))));
        float v_118 = (ch * 0.280000001);
        float v_119 = clamp((((above - clamp((ch * 0.129999995), 0.0599999987, 0.699999988)) - v_118) / (0.0 - v_118)), 0.0, 1.0);
        col = (col * (1.0 - (((0.400000006 * in1) * k) * (v_119 * (v_119 * (3.0 - (2.0 * v_119)))))));
        h = (h - (in1 * 0.159999996));
      } else {
        bool v_120 = false;
        if ((kind < 0.5)) {
          v_120 = !(up);
        } else {
          v_120 = false;
        }
        if (v_120) {
          float per = (cw / max(roundEven((cw / (ch * 0.419999987))), 1.0));
          float x = (abs((fract((lp.x / per)) - 0.5)) * per);
          float rib = (clamp(((((ch * 0.0500000007) - x) / max(pw.x, 0.000500000024)) + 0.5), 0.0, 1.0) * k);
          float v_121 = (ch * 0.170000002);
          float v_122 = clamp((((x - (ch * 0.0500000007)) - v_121) / (0.0 - v_121)), 0.0, 1.0);
          float sh = ((v_122 * (v_122 * (3.0 - (2.0 * v_122)))) * k);
          col = (col * (1.0 - ((0.340000004 * sh) * (1.0 - rib))));
          col = (col * (1.0 + (0.159999996 * rib)));
          h = (h + (rib * 0.119999997));
        } else {
          if ((kind > 0.930000007)) {
            float sy = fract((lp.y / clamp((ch * 0.0700000003), 0.119999997, 0.5)));
            float v_123 = clamp((((px / clamp((ch * 0.0700000003), 0.119999997, 0.5)) - 0.200000003) / 0.5), 0.0, 1.0);
            float vk = (1.0 - (v_123 * (v_123 * (3.0 - (2.0 * v_123)))));
            float v_124 = clamp(((sy - 0.150000006) / 0.700000048), 0.0, 1.0);
            col = (col * (1.0 - (in1 * (1.0 - mix(0.5, mix(0.180000007, 0.899999976, (v_124 * (v_124 * (3.0 - (2.0 * v_124))))), vk)))));
            h = (h + (((in1 * sy) * 0.0599999987) * vk));
          }
        }
      }
    }
    float j = (seam(e, jw, px) * k);
    col = (col * (1.0 - (0.699999988 * j)));
    h = (h - (j * 0.0700000003));
    float bp = clamp((ch * 0.100000001), 0.280000001, 1.10000002);
    vec2 bo = vec2((abs((fract((q_1.x / bp)) - 0.5)) * bp), (abs((fract((q_1.y / bp)) - 0.5)) * bp));
    float v_125 = length(vec2(bo.x, ((d.y - jw) - (bp * 0.219999999))));
    float bd = min(v_125, length(vec2(bo.y, ((d.x - jw) - (bp * 0.219999999)))));
    float br = (bp * 0.0850000009);
    float v_126 = clamp((((px / br) - 0.25) / 0.649999976), 0.0, 1.0);
    float bk = (1.0 - (v_126 * (v_126 * (3.0 - (2.0 * v_126)))));
    float v_127 = (br * 1.14999998);
    float v_128 = clamp(((bd - v_127) / ((br * 0.850000024) - v_127)), 0.0, 1.0);
    float bolt = ((v_128 * (v_128 * (3.0 - (2.0 * v_128)))) * bk);
    col = mix(col, ((col * 1.35000002) + 0.0120000001), (bolt * 0.800000012));
    float v_129 = (br * 1.89999998);
    float v_130 = clamp(((bd - v_129) / ((br * 1.10000002) - v_129)), 0.0, 1.0);
    col = (col * (1.0 - (((0.400000006 * bk) * (v_130 * (v_130 * (3.0 - (2.0 * v_130))))) * (1.0 - bolt))));
    h = (h + (bolt * 0.0299999993));
    float v_131 = clamp(((((n2.x * 0.449999988) + (n1.y * 0.550000012)) - 0.400000006) / 0.26000002), 0.0, 1.0);
    float wear = ((v_131 * (v_131 * (3.0 - (2.0 * v_131)))) * k);
    float v_132 = ((jw * 3.20000005) + px);
    float v_133 = clamp(((abs((e - (jw * 2.0))) - v_132) / (0.0 - v_132)), 0.0, 1.0);
    float lip = (v_133 * (v_133 * (3.0 - (2.0 * v_133))));
    col = mix(col, ((col * 1.70000005) + vec3(0.0450000018, 0.0469999984, 0.0500000007)), ((lip * wear) * 0.75));
    float end = min(min(q_1.x, (W - q_1.x)), min(q_1.y, (H - q_1.y)));
    float ew = clamp((small3(I.b.xyz) * 0.0120000001), 0.0199999996, 0.349999994);
    float v_134 = ((ew * 1.60000002) + px);
    float v_135 = clamp(((end - v_134) / (0.0 - v_134)), 0.0, 1.0);
    float v_136 = clamp(((((n1.x * 0.5) + (n2.y * 0.5)) - 0.340000004) / 0.280000001), 0.0, 1.0);
    col = mix(col, ((col * 1.89999998) + vec3(0.0599999987, 0.061999999, 0.064000003)), (((v_135 * (v_135 * (3.0 - (2.0 * v_135)))) * mix(0.449999988, (v_136 * (v_136 * (3.0 - (2.0 * v_136)))), near)) * 0.75));
    vec3 v_137 = vec3((((q_1.x / 3.0999999) + (q_1.y / 1.89999998)) + hs), ((q_1.y / 27.0) + (q_1.x / 19.0)), 0.699999988);
    vec4 scr = textureLod(nt, v_137, 0.0);
    float v_138 = clamp(((scr.x - 0.620000005) / 0.180000007), 0.0, 1.0);
    float v_139 = clamp(((scr.y - 0.620000005) / 0.180000007), 0.0, 1.0);
    col = (col * (1.0 + ((0.239999995 * near) * ((v_138 * (v_138 * (3.0 - (2.0 * v_138)))) - (v_139 * (v_139 * (3.0 - (2.0 * v_139))))))));
    if (!(up)) {
      vec3 v_140 = vec3(((q_1.x / clamp((ch * 0.550000012), 0.800000012, 7.0)) + hs), (q_1.y / (ch * 9.0)), 0.400000006);
      vec4 dr = textureLod(nt, v_140, 0.0);
      float v_141 = clamp((((((st.x * 0.449999988) + (st.z * 0.349999994)) + (n1.z * 0.200000003)) - 0.400000006) / 0.26000002), 0.0, 1.0);
      float gate = (v_141 * (v_141 * (3.0 - (2.0 * v_141))));
      float v_142 = clamp(((((dr.x * 0.600000024) + (dr.y * 0.400000006)) - 0.5) / 0.24000001), 0.0, 1.0);
      float drip = ((v_142 * (v_142 * (3.0 - (2.0 * v_142)))) * exp((-(above) / (ch * (0.25 + (0.899999976 * t3))))));
      float v_143 = clamp(((((dr.z * 0.600000024) + (n2.y * 0.400000006)) - 0.600000024) / 0.179999948), 0.0, 1.0);
      float v_144 = clamp(((min(W, H) - 1.0) / 6.0), 0.0, 1.0);
      float ru = ((clamp(((drip * (0.349999994 + (0.899999976 * gate))) + ((0.550000012 * gate) * (v_143 * (v_143 * (3.0 - (2.0 * v_143)))))), 0.0, 1.0) * mix(0.5, 1.0, k)) * mix(0.25, 1.0, (v_144 * (v_144 * (3.0 - (2.0 * v_144))))));
      vec3 hue_1 = mix(vec3(0.300000012, 0.0949999988, 0.0280000009), vec3(0.129999995, 0.0520000011, 0.0260000005), n1.x);
      col = mix(col, (hue_1 * (0.349999994 + (((1.10000002 * dot(base, vec3(0.330000013))) / 0.119999997) * 0.5))), (ru * 0.620000005));
      rough = mix(rough, 0.899999976, (ru * 0.699999988));
      v_72 = (v_72 * (1.0 - ru));
      float v_145 = clamp((((((st.x * 0.400000006) + (st.z * 0.349999994)) + (st.w * 0.25)) - 0.460000008) / 0.319999963), 0.0, 1.0);
      float run = (v_145 * (v_145 * (3.0 - (2.0 * v_145))));
      col = (col * (1.0 - (0.419999987 * run)));
      float v_146 = min((H * 0.25), 14.0);
      float v_147 = clamp((((H - q_1.y) - v_146) / (0.0 - v_146)), 0.0, 1.0);
      float v_148 = clamp(((n0.y - 0.300000012) / 0.300000012), 0.0, 1.0);
      col = (col * (1.0 - ((0.300000012 * (v_147 * (v_147 * (3.0 - (2.0 * v_147))))) * (v_148 * (v_148 * (3.0 - (2.0 * v_148)))))));
      float v_149 = min((H * 0.200000003), 9.0);
      float v_150 = clamp(((q_1.y - v_149) / (0.0 - v_149)), 0.0, 1.0);
      col = (col * (1.0 - (0.280000001 * (v_150 * (v_150 * (3.0 - (2.0 * v_150)))))));
      bool v_151 = false;
      if ((kind >= 0.5)) {
        v_151 = (kind < 0.600000024);
      } else {
        v_151 = false;
      }
      bool v_152 = false;
      if (v_151) {
        v_152 = (cw > (ch * 1.39999998));
      } else {
        v_152 = false;
      }
      bool v_153 = false;
      if (v_152) {
        v_153 = (ch > 1.20000005);
      } else {
        v_153 = false;
      }
      if (v_153) {
        float th = (ch * 0.300000012);
        float tx = lines((vec2((lp.x - (ch * 0.349999994)), ((ch * 0.660000026) - lp.y)) / th), vec2(3.9000001, 1.0), (id * 91.0), (px / th));
        float v_154 = clamp(((((n2.x * 0.5) + (n1.y * 0.5)) - 0.419999987) / 0.200000018), 0.0, 1.0);
        col = mix(col, vec3(0.400000006, 0.389999986, 0.360000014), (((tx * k) * 0.550000012) * (1.0 - (0.699999988 * (v_154 * (v_154 * (3.0 - (2.0 * v_154))))))));
      }
    } else {
      vec3 v_155 = col;
      col = mix(v_155, ((vec3(dot(col, vec3(0.330000013))) * vec3(1.05999994, 1.0, 0.930000007)) * 1.08000004), 0.300000012);
      rough = max(rough, 0.620000005);
      float v_156 = clamp(((((n0.w * 0.5) + (n1.w * 0.5)) - 0.5) / 0.25), 0.0, 1.0);
      col = (col * (1.0 - (0.280000001 * (v_156 * (v_156 * (3.0 - (2.0 * v_156)))))));
    }
    rough = clamp(rough, 0.300000012, 0.920000017);
  } else {
    if (mech) {
      float H = sel(I.b.y, I.b.z, up);
      float W = sel(sel(sel(I.b.x, I.b.z, (an.x > 0.600000024)), (1.57079995 * (I.b.x + I.b.z)), ((f & 16u) != 0u)), I.b.x, up);
      vec2 q_2 = sel(vec2((mu + (W * 0.5)), o.l.y), (o.l.xz + (I.b.xz * 0.5)), up);
      vec2 pw = sel(mfw, vec2(fwL.x, fwL.z), up);
      float px = max(pw.x, pw.y);
      float hs = ((((seed * 97.0) + (floor(((pn.x * 2.20000005) + 0.5)) * 3.70000005)) + (floor(((pn.y * 2.20000005) + 0.5)) * 11.3000002)) + sel(0.0, 29.0, up));
      float small = min(W, H);
      float pm = clamp((small / 9.0), 0.319999993, 1.70000005);
      float rw = (sel(clamp((H / 9.0), 4.0, 30.0), clamp((small / 3.0), 3.0, 16.0), up) * (0.800000012 + (0.449999988 * hash(hs))));
      float A = (W / max(roundEven((W / rw)), 1.0));
      float nA = max(roundEven((W / rw)), 1.0);
      float cx = clamp(floor((q_2.x / A)), 0.0, (nA - 1.0));
      float v_157 = (((hash(((cx * 3.29999995) + hs)) - 0.5) * 0.620000005) * A);
      float bl = sel(0.0, v_157, (cx > 0.0));
      float v_158 = (((hash((((cx * 3.29999995) + 3.29999995) + hs)) - 0.5) * 0.620000005) * A);
      float br = sel(0.0, v_158, (cx < (nA - 1.0)));
      if ((q_2.x < ((cx * A) + bl))) {
        cx = (cx - 1.0);
      } else {
        if ((q_2.x >= (((cx + 1.0) * A) + br))) {
          cx = (cx + 1.0);
        }
      }
      float v_159 = (cx * A);
      float v_160 = (((hash(((cx * 3.29999995) + hs)) - 0.5) * 0.620000005) * A);
      float x0 = (v_159 + sel(0.0, v_160, (cx > 0.0)));
      float v_161 = ((cx + 1.0) * A);
      float v_162 = (((hash((((cx * 3.29999995) + 3.29999995) + hs)) - 0.5) * 0.620000005) * A);
      float x1 = (v_161 + sel(0.0, v_162, (cx < (nA - 1.0))));
      float hc = hash2(vec2(cx, hs));
      float B = (H / max(roundEven((H / (A * (1.10000002 + (1.5 * hc))))), 1.0));
      float cy = floor((min(q_2.y, (H - 0.00100000005)) / B));
      vec2 c0 = vec2(x0, (cy * B));
      vec2 s0 = vec2((x1 - x0), B);
      float hid = hash2((vec2(((cx * 1.70000005) + 3.0), (cy * 2.29999995)) + hs));
      bool v_163 = false;
      if (!(up)) {
        v_163 = (nA > 2.0);
      } else {
        v_163 = false;
      }
      bool v_164 = false;
      if (v_163) {
        v_164 = (s0.x < (A * 1.04999995));
      } else {
        v_164 = false;
      }
      bool v_165 = false;
      if (v_164) {
        v_165 = (hash(((hc * 91.0) + 1.0)) < 0.340000004);
      } else {
        v_165 = false;
      }
      bool slot = v_165;
      bool v_166 = false;
      if (!(slot)) {
        v_166 = (hash(((hid * 47.0) + 3.0)) < 0.360000014);
      } else {
        v_166 = false;
      }
      bool calm = v_166;
      bool v_167 = false;
      if (slot) {
        v_167 = true;
      } else {
        bool v_168 = false;
        if (!(calm)) {
          v_168 = (hash(((hid * 29.0) + 5.0)) < 0.379999995);
        } else {
          v_168 = false;
        }
        v_167 = v_168;
      }
      bool homes = v_167;
      vec2 lo = c0;
      vec2 sz = s0;
      float id = hid;
      {
        int i = 0;
        while(true) {
          if ((i < 6)) {
          } else {
            break;
          }
          bool v_169 = false;
          if ((max(sz.x, sz.y) < (pm * 2.5999999))) {
            v_169 = true;
          } else {
            bool v_170 = false;
            if ((i > 1)) {
              float v_171 = (id * 71.3000031);
              v_170 = (hash((v_171 + float(i))) < sel(0.159999996, 0.550000012, calm));
            } else {
              v_170 = false;
            }
            v_169 = v_170;
          }
          if (v_169) {
            break;
          }
          float r = mix(0.25999999, 0.74000001, hash(((id * 43.7000008) + 1.0)));
          float side = 0.0;
          bool v_172 = false;
          if (((sz.x * 2.0999999) > sz.y)) {
            v_172 = (sz.x > (pm * 1.5));
          } else {
            v_172 = false;
          }
          if (v_172) {
            side = step((r * sz.x), (q_2.x - lo.x));
            lo.x = (lo.x + ((side * r) * sz.x));
            sz.x = (sz.x * mix(r, (1.0 - r), side));
          } else {
            side = step((r * sz.y), (q_2.y - lo.y));
            lo.y = (lo.y + ((side * r) * sz.y));
            sz.y = (sz.y * mix(r, (1.0 - r), side));
          }
          float v_173 = ((id * 57.0999985) + (side * 3.70000005));
          id = hash((v_173 + (float(i) * 0.899999976)));
          {
            i = int((uint(i) + 1u));
          }
        }
      }
      vec2 lp = (q_2 - lo);
      vec2 d = min(lp, (sz - lp));
      float e = min(d.x, d.y);
      vec2 dm = min((q_2 - c0), ((c0 + s0) - q_2));
      float em0 = min(dm.x, dm.y);
      float ms = min(sz.x, sz.y);
      float v_174 = clamp((((px / ms) - 0.219999999) / 0.629999995), 0.0, 1.0);
      float k = (1.0 - (v_174 * (v_174 * (3.0 - (2.0 * v_174)))));
      float v_175 = clamp((((px / A) - 0.300000012) / 0.699999988), 0.0, 1.0);
      float k0 = (1.0 - (v_175 * (v_175 * (3.0 - (2.0 * v_175)))));
      float v_176 = clamp(((px - 0.0149999997) / 0.0549999997), 0.0, 1.0);
      float near = (1.0 - (v_176 * (v_176 * (3.0 - (2.0 * v_176)))));
      float t1 = hash(((id * 31.7000008) + 2.0));
      float t2 = hash(((id * 17.2999992) + 5.0));
      float t3 = hash(((id * 23.8999996) + 8.0));
      float above = (sz.y - lp.y);
      vec3 base = (I.c.xyz * mix(vec3(1.0), tc, 0.449999988));
      bool orange = (base.x > (base.z * 2.4000001));
      vec3 accent = sel(vec3(0.620000005, 0.189999998, 0.0250000004), vec3(0.100000001, 0.109999999, 0.125), orange);
      col = ((((base * ((0.699999988 + (0.419999987 * big)) + (0.219999999 * (mid - 0.5)))) * mix(1.0, (0.800000012 + (0.400000006 * hid)), k0)) * mix(1.0, (0.800000012 + (0.419999987 * t2)), k)) * mix(vec3(1.0), mix(vec3(1.07000005, 1.0, 0.899999976), vec3(0.920000017, 1.0, 1.10000002), t3), (0.699999988 * k)));
      if ((t3 > 0.939999998)) {
        col = mix(col, (vec3(0.400000006, 0.38499999, 0.349999994) * (0.800000012 + (0.400000006 * mid))), (0.600000024 * k));
      }
      if ((t3 < 0.0700000003)) {
        col = (col * (1.0 - (0.5 * k)));
      }
      bool v_177 = false;
      if (slot) {
        v_177 = true;
      } else {
        bool v_178 = false;
        if ((hash(((hid * 61.0) + 4.0)) < 0.140000001)) {
          v_178 = !(up);
        } else {
          v_178 = false;
        }
        v_177 = v_178;
      }
      float sunk = sel(0.0, 1.0, v_177);
      col = (col * (1.0 - ((0.379999995 * sunk) * k0)));
      float v_179 = ((B * 0.159999996) + 0.5);
      float v_180 = clamp(((((c0.y + B) - q_2.y) - v_179) / (0.0 - v_179)), 0.0, 1.0);
      float v_181 = (s0.x * 0.219999999);
      float v_182 = clamp(((dm.x - v_181) / (0.0 - v_181)), 0.0, 1.0);
      col = (col * (1.0 - (((sunk * k0) * 0.449999988) * max(((v_180 * (v_180 * (3.0 - (2.0 * v_180)))) * sel(1.0, 0.0, slot)), (v_182 * (v_182 * (3.0 - (2.0 * v_182))))))));
      rough = ((0.560000002 + (0.159999996 * t2)) + (0.100000001 * (mid - 0.5)));
      v_72 = 0.119999997;
      float jw = clamp((pm * 0.0450000018), 0.0160000008, 0.0700000003);
      float jM = clamp((A * 0.0160000008), 0.0299999993, 0.300000012);
      float v_183 = clamp((((e - jw) - 0.0) / (((jw * 2.5999999) + px) - 0.0)), 0.0, 1.0);
      float bev = (v_183 * (v_183 * (3.0 - (2.0 * v_183))));
      h = ((((bev * (0.0250000004 + (0.0599999987 * t2))) * min(1.0, pm)) + (fine * 0.0120000001)) + (mid * 0.0299999993));
      float inn = (e - clamp((ms * 0.100000001), 0.0500000007, 0.5));
      float in1 = clamp(((inn / max(px, 0.000500000024)) + 0.5), 0.0, 1.0);
      float ty = sel(t1, (t1 * 0.550000012), (ms < (pm * 0.800000012)));
      bool v_184 = false;
      if (calm) {
        v_184 = (ty > 0.400000006);
      } else {
        v_184 = false;
      }
      if (v_184) {
        ty = (ty * 0.419999987);
      }
      bool v_185 = false;
      if ((ty > 0.75999999)) {
        v_185 = !(homes);
      } else {
        v_185 = false;
      }
      if (v_185) {
        ty = ((ty - 0.75999999) * 2.5999999);
      }
      bool v_186 = false;
      if (slot) {
        v_186 = (ty < 0.300000012);
      } else {
        v_186 = false;
      }
      bool v_187 = false;
      if (v_186) {
        v_187 = (ms > pm);
      } else {
        v_187 = false;
      }
      if (v_187) {
        ty = 0.899999976;
      }
      bool v_188 = false;
      if (homes) {
        v_188 = !(slot);
      } else {
        v_188 = false;
      }
      bool v_189 = false;
      if (v_188) {
        v_189 = (ty > 0.529999971);
      } else {
        v_189 = false;
      }
      bool v_190 = false;
      if (v_189) {
        v_190 = (ty < 0.620000005);
      } else {
        v_190 = false;
      }
      if (v_190) {
        ty = 0.899999976;
      }
      bool v_191 = false;
      if ((ty > 0.400000006)) {
        v_191 = (ty <= 0.529999971);
      } else {
        v_191 = false;
      }
      if (v_191) {
        vec2 g = (lp / vec2((pm * 0.620000005), (pm * 0.400000006)));
        vec2 gi = floor(g);
        float gh = hash2((gi + (id * 77.0)));
        vec2 gf = abs((fract(g) - 0.5));
        float v_192 = clamp((((px / (pm * 0.400000006)) - 0.150000006) / 0.450000018), 0.0, 1.0);
        float gk = (1.0 - (v_192 * (v_192 * (3.0 - (2.0 * v_192)))));
        float v_193 = clamp(((max(gf.x, gf.y) - 0.469999999) / -0.0900000036), 0.0, 1.0);
        float block = ((v_193 * (v_193 * (3.0 - (2.0 * v_193)))) * step(0.349999994, gh));
        col = (col * (1.0 - (in1 * mix(0.560000002, mix(0.720000029, (0.300000012 + (0.300000012 * gh)), block), gk))));
        float v_194 = clamp((sz.y * 0.300000012), 0.200000003, 2.20000005);
        float v_195 = clamp((((above - clamp((ms * 0.100000001), 0.0500000007, 0.5)) - v_194) / (0.0 - v_194)), 0.0, 1.0);
        col = (col * (1.0 - ((0.550000012 * in1) * (v_195 * (v_195 * (3.0 - (2.0 * v_195)))))));
        h = (h - (in1 * (0.219999999 - ((block * 0.119999997) * gk))));
      } else {
        bool v_196 = false;
        if ((ty > 0.529999971)) {
          v_196 = (ty <= 0.660000026);
        } else {
          v_196 = false;
        }
        if (v_196) {
          float per = (sz.x / max(roundEven((sz.x / (pm * 0.620000005))), 1.0));
          float x = (abs((fract((lp.x / per)) - 0.5)) * 2.0);
          float v_197 = clamp((((px / per) - 0.200000003) / 0.5), 0.0, 1.0);
          float rk = (1.0 - (v_197 * (v_197 * (3.0 - (2.0 * v_197)))));
          float tube = sqrt(max((1.0 - (x * x)), 0.0));
          float band = ln(lp.y, (pm * 2.70000005), (0.119999997 * pm), pw.y);
          col = (col * (mix(0.800000012, (0.379999995 + (0.660000026 * tube)), rk) * (1.0 + (0.25 * band))));
          h = (h + ((((tube * per) * 0.360000014) * rk) + (band * 0.0299999993)));
        } else {
          bool v_198 = false;
          if ((ty > 0.660000026)) {
            v_198 = (ty <= 0.75999999);
          } else {
            v_198 = false;
          }
          if (v_198) {
            float per = clamp((pm * 0.239999995), 0.100000001, 0.360000014);
            float y = fract((lp.y / per));
            float v_199 = clamp((((px / per) - 0.200000003) / 0.5), 0.0, 1.0);
            float vk = (1.0 - (v_199 * (v_199 * (3.0 - (2.0 * v_199)))));
            float v_200 = clamp(((y - 0.150000006) / 0.700000048), 0.0, 1.0);
            col = (col * (1.0 - (in1 * (1.0 - mix(0.519999981, mix(0.219999999, 0.860000014, (v_200 * (v_200 * (3.0 - (2.0 * v_200))))), vk)))));
            h = (h + (in1 * ((((y * per) * 0.5) * vk) - 0.0799999982)));
          } else {
            bool v_201 = false;
            if ((ty > 0.75999999)) {
              v_201 = !(up);
            } else {
              v_201 = false;
            }
            if (v_201) {
              vec2 g = vec2((sz.x / max(roundEven((sz.x / (pm * 0.800000012))), 1.0)), (sz.y / max(roundEven((sz.y / (pm * 1.25))), 1.0)));
              vec2 u = (lp / g);
              vec2 gi = floor(u);
              vec2 fr = abs((fract(u) - 0.5));
              vec2 hw = vec2(0.400000006, 0.25);
              vec2 a = max((pw / g), vec2(0.00200000009));
              vec2 cc = clamp((((hw - fr) / a) + 0.5), vec2(0.0), vec2(1.0));
              float v_202 = clamp(((max(a.x, a.y) - 0.349999994) / 0.850000024), 0.0, 1.0);
              float soft = (v_202 * (v_202 * (3.0 - (2.0 * v_202))));
              float win = mix((cc.x * cc.y), ((hw.x * hw.y) * 4.0), soft);
              float r = hash2((gi + (id * 91.0)));
              float row = hash(((gi.y * 3.0999999) + (id * 37.0)));
              float lit = mix((step(0.860000014, r) + (step(0.920000017, row) * step(0.300000012, r))), 0.129999995, soft);
              float v_203 = clamp(((fract(u.y) - 0.200000003) / 0.75), 0.0, 1.0);
              float v_204 = clamp(((max(a.x, a.y) - 0.100000001) / 0.300000012), 0.0, 1.0);
              float room = mix(((mix(0.349999994, 1.25, (v_203 * (v_203 * (3.0 - (2.0 * v_203))))) * (1.0 - ((0.600000024 * step(0.5, hash((r * 61.0)))) * step(fract(u.y), 0.519999981)))) * (1.0 - ((0.699999988 * near) * step(abs((fract((u.x * 2.0)) - 0.5)), 0.0299999993)))), 0.800000012, (v_204 * (v_204 * (3.0 - (2.0 * v_204)))));
              vec3 wc = mix(mix(vec3(1.0, 0.439999998, 0.119999997), vec3(1.0, 0.74000001, 0.419999987), hash((r * 9.0))), vec3(1.0, 0.560000002, 0.239999995), soft);
              col = (col * (1.0 - (0.159999996 * in1)));
              col = mix(col, vec3(0.0260000005, 0.0340000018, 0.0419999994), win);
              rough = mix(rough, 0.159999996, (win * (1.0 - soft)));
              h = (h - ((win * 0.100000001) * (1.0 - soft)));
              vec3 v_205 = em;
              em = (v_205 + (((((wc * win) * min(lit, 1.0)) * room) * (0.600000024 + (1.29999995 * hash(((r * 5.0) + 1.0))))) * lamp));
            } else {
              if ((ty < 0.159999996)) {
                float hd = (e - (ms * 0.219999999));
                float hl = (seam(abs(hd), (jw * 0.600000024), px) * k);
                col = (col * (1.0 - (0.449999988 * hl)));
                h = (h - (hl * 0.0299999993));
                if ((near > 0.0)) {
                  float bo = length(((d - (ms * 0.219999999)) - (0.159999996 * pm)));
                  float v_206 = (0.0500000007 * pm);
                  float v_207 = clamp(((bo - v_206) / ((0.0299999993 * pm) - v_206)), 0.0, 1.0);
                  col = (col * (1.0 - ((0.349999994 * near) * (v_207 * (v_207 * (3.0 - (2.0 * v_207)))))));
                }
              }
            }
          }
        }
      }
      float j = (seam(e, jw, px) * k);
      float J = seam(em0, jM, px);
      col = (col * (1.0 - (0.620000005 * max(j, (J * 0.899999976)))));
      h = (h - max((j * 0.0500000007), (J * 0.219999999)));
      float v_208 = (jw * 1.79999995);
      float v_209 = clamp(((abs((e - (jw * 2.4000001))) - v_208) / (0.0 - v_208)), 0.0, 1.0);
      float v_210 = clamp(((((n2.x * 0.5) + (n1.y * 0.5)) - 0.449999988) / 0.25), 0.0, 1.0);
      float worn = ((near * (v_209 * (v_209 * (3.0 - (2.0 * v_209))))) * (v_210 * (v_210 * (3.0 - (2.0 * v_210)))));
      col = mix(col, ((col * 1.5) + 0.0299999993), (worn * 0.600000024));
      vec3 v_211 = col;
      float v_212 = clamp(((length((d - vec2((jw + 0.0900000036)))) - 0.0299999993) / -0.0120000001), 0.0, 1.0);
      col = (v_211 * (1.0 - (((0.400000006 * near) * (v_212 * (v_212 * (3.0 - (2.0 * v_212))))) * step(0.800000012, ms))));
      if (!(up)) {
        bool v_213 = false;
        if ((W > 3.0)) {
          v_213 = (hash(((hc * 39.0) + 1.0)) < 0.620000005);
        } else {
          v_213 = false;
        }
        if (v_213) {
          float rr = (clamp((A * 0.0160000008), 0.0500000007, 0.340000004) * (0.699999988 + (0.699999988 * hash((hc * 13.0)))));
          float n_1 = (1.0 + floor((hash((hc * 7.0)) * 3.0)));
          float px0 = ((q_2.x - x0) - ((0.119999997 + (0.5 * hash((hc * 51.0)))) * s0.x));
          float i = clamp(floor(((px0 / (rr * 2.5)) + 0.5)), 0.0, (n_1 - 1.0));
          float x = ((px0 - ((i * rr) * 2.5)) / rr);
          float on = (clamp(((((1.0 - abs(x)) * rr) / max(pw.x, 0.000500000024)) + 0.5), 0.0, 1.0) * min(1.0, ((rr * 2.0) / max(pw.x, 0.000500000024))));
          float v_214 = (rr * 2.5999999);
          float v_215 = clamp(((((abs((px0 - (((n_1 - 1.0) * rr) * 1.25))) - (((n_1 - 1.0) * rr) * 1.25)) - rr) - v_214) / (0.0 - v_214)), 0.0, 1.0);
          float shade = (v_215 * (v_215 * (3.0 - (2.0 * v_215))));
          col = (col * (1.0 - (0.419999987 * shade)));
          float tube = sqrt(max((1.0 - (x * x)), 0.0));
          float col2 = ln((q_2.y + (hc * 7.0)), max((rr * 17.0), 2.0), (rr * 1.10000002), pw.y);
          vec3 v_216 = (base * (0.75 + (0.5 * hash(((hc * 3.0) + i)))));
          vec3 pc = sel(v_216, (accent * 0.899999976), (hash(((hc * 21.0) + i)) < 0.300000012));
          col = mix(col, ((pc * (0.449999988 + (0.680000007 * tube))) * (1.0 - (0.349999994 * col2))), on);
          h = mix(h, ((0.100000001 + ((tube * rr) * 0.800000012)) + (col2 * 0.0500000007)), on);
          em = (em * (1.0 - on));
          rough = mix(rough, 0.5, on);
        }
        if ((hash(((hid * 19.0) + 7.0)) < 0.300000012)) {
          float o1 = (jM + (A * 0.0350000001));
          float sw = clamp((A * 0.00800000038), 0.0250000004, 0.140000001);
          float dx = sel((q_2.x - c0.x), ((c0.x + s0.x) - q_2.x), (hid > 0.5));
          float v_217 = seam(abs((dx - o1)), sw, px);
          float v_218 = seam(abs(((q_2.y - c0.y) - (o1 * 2.0))), (sw * 1.29999995), px);
          float st1 = sel(v_217, v_218, (hash((hid * 83.0)) < 0.349999994));
          col = mix(col, (accent * (0.699999988 + (0.5 * mid))), (st1 * 0.879999995));
        }
        vec2 g = (vec2(3.9000001, 3.0999999) * clamp((small / 14.0), 0.5, 1.29999995));
        vec2 u = (q_2 / g);
        vec2 gi = floor(u);
        float r = hash2(((gi * 1.37) + hs));
        if ((r < 0.100000001)) {
          float r2 = hash((r * 311.0));
          vec2 c = ((vec2((0.200000003 + (0.600000024 * r2)), (0.200000003 + (0.600000024 * hash((r * 97.0))))) - fract(u)) * g);
          vec2 hw = ((vec2(0.129999995, 0.0549999997) * sel(vec2(1.0), vec2(0.5, 3.0), (r2 > 0.600000024))) + (px * 0.449999988));
          float on = (clamp((((hw.x - abs(c.x)) / px) + 0.5), 0.0, 1.0) * clamp((((hw.y - abs(c.y)) / px) + 0.5), 0.0, 1.0));
          float v_219 = clamp(((px - 0.349999994) / 0.75), 0.0, 1.0);
          em = (em + ((((mix(vec3(1.0, 0.360000014, 0.0700000003), vec3(1.0, 0.800000012, 0.519999981), step(0.699999988, r2)) * on) * 2.5999999) * lamp) * (1.0 - ((v_219 * (v_219 * (3.0 - (2.0 * v_219)))) * 0.800000012))));
        }
        float v_220 = clamp((((((st.x * 0.400000006) + (st.z * 0.349999994)) + (st.w * 0.25)) - 0.439999998) / 0.319999993), 0.0, 1.0);
        float v_221 = clamp(((((n0.y * 0.600000024) + (n1.x * 0.400000006)) - 0.25) / 0.449999988), 0.0, 1.0);
        float run = ((v_220 * (v_220 * (3.0 - (2.0 * v_220)))) * (v_221 * (v_221 * (3.0 - (2.0 * v_221)))));
        vec3 v_222 = vec3(((mu / 2.29999995) + hs), (o.l.y / 61.0), 0.400000006);
        vec4 dr = textureLod(nt, v_222, 0.0);
        float v_223 = clamp(((((dr.x * 0.600000024) + (dr.y * 0.400000006)) - 0.519999981) / 0.220000029), 0.0, 1.0);
        float drip = (((v_223 * (v_223 * (3.0 - (2.0 * v_223)))) * exp((-(above) / (1.0 + (sz.y * 0.349999994))))) * k);
        col = (col * ((1.0 - (0.340000004 * run)) - (0.300000012 * drip)));
        float v_224 = clamp(((((dr.z * 0.5) + (n1.z * 0.5)) - 0.560000002) / 0.199999988), 0.0, 1.0);
        col = mix(col, (col * vec3(1.29999995, 0.860000014, 0.550000012)), (((v_224 * (v_224 * (3.0 - (2.0 * v_224)))) * 0.5) * k));
        float v_225 = min((H * 0.300000012), 5.0);
        float v_226 = clamp(((o.l.y - v_225) / (0.0 - v_225)), 0.0, 1.0);
        col = (col * (1.0 - ((0.300000012 * (v_226 * (v_226 * (3.0 - (2.0 * v_226))))) * mid)));
        rough = (rough + (0.119999997 * run));
      } else {
        vec3 v_227 = (col * 0.879999995);
        float v_228 = clamp(((n1.y - 0.400000006) / 0.299999982), 0.0, 1.0);
        col = mix(v_227, (vec3(dot(col, vec3(0.330000013))) * vec3(1.03999996, 1.0, 0.939999998)), (0.25 + (0.300000012 * (v_228 * (v_228 * (3.0 - (2.0 * v_228)))))));
        float v_229 = clamp(((((n0.w * 0.5) + (n1.w * 0.5)) - 0.5) / 0.25), 0.0, 1.0);
        col = (col * (1.0 - (0.300000012 * (v_229 * (v_229 * (3.0 - (2.0 * v_229)))))));
        rough = max(rough, 0.699999988);
        v_72 = 0.0;
      }
      rough = clamp(rough, 0.140000001, 0.899999976);
    } else {
      if (meadowMask) {
        float footprintG = max(length(tX), length(tY));
        float v_230 = clamp(((footprintG - 0.0250000004) / 0.164999992), 0.0, 1.0);
        float detailG = (1.0 - (v_230 * (v_230 * (3.0 - (2.0 * v_230)))));
        float v_231 = clamp(((footprintG - 0.140000001) / 0.400000036), 0.0, 1.0);
        float photoG = (1.0 - (v_231 * (v_231 * (3.0 - (2.0 * v_231)))));
        float lushG = 0.5;
        if ((footprintG < 1.60000002)) {
          float v_232 = clamp(((footprintG - 0.270000011) / 1.33000004), 0.0, 1.0);
          lushG = mix(0.5, turfWeight(o.w.xz), (1.0 - (v_232 * (v_232 * (3.0 - (2.0 * v_232))))));
        }
        float growthG = clamp((((0.129999995 + (0.74000001 * lushG)) + (0.319999993 * (big - 0.5))) + (0.209999993 * (mid - 0.5))), 0.0, 1.0);
        vec3 meadowG = mix(vec3(0.118000001, 0.128000006, 0.0480000004), vec3(0.0460000001, 0.0979999974, 0.0340000018), growthG);
        float v_233 = clamp(((((((0.289999992 * (1.0 - lushG)) + (0.289999992 * n1.w)) + (0.189999998 * n0.z)) + (0.230000004 * n2.z)) - 0.629999995) / 0.230000019), 0.0, 1.0);
        float soilG = (v_233 * (v_233 * (3.0 - (2.0 * v_233))));
        float v_234 = clamp((((((0.479999989 * n2.w) + (0.300000012 * n1.z)) + (0.219999999 * (1.0 - lushG))) - 0.649999976) / 0.200000048), 0.0, 1.0);
        float strawG = (detailG * (v_234 * (v_234 * (3.0 - (2.0 * v_234)))));
        vec3 rootG = (vec3(0.0879999995, 0.0610000007, 0.0350000001) * (0.829999983 + (0.340000004 * mid)));
        vec3 grainG = vec3(1.0);
        bool v_235 = false;
        if ((tl == 7)) {
          v_235 = (photoG > 0.00100000005);
        } else {
          v_235 = false;
        }
        if (v_235) {
          mat2 axisG = mat2(vec2(0.857492983, 0.514496028), vec2(-0.514496028, 0.857492983));
          vec2 uvA = ((tu * flip) / 2.82999992);
          vec2 uvB = ((((axisG * tu) / 1.90999997) + vec2(0.136999995, 0.395999998)) * flip);
          vec2 dxA = ((tX * flip) / 2.82999992);
          vec2 dyA = ((tY * flip) / 2.82999992);
          vec2 dxB = (((axisG * tX) * flip) / 1.90999997);
          vec2 dyB = (((axisG * tY) * flip) / 1.90999997);
          vec4 aG = textureGrad(ta, vec3(uvA, float(7)), dxA, dyA);
          vec4 bG = textureGrad(ta, vec3(uvB, float(7)), dxB, dyB);
          vec4 avgG = textureLod(ta, vec3(vec2(0.5), float(7)), 9.0);
          float v_236 = clamp((((((0.5 * n1.z) + (0.319999993 * n0.w)) + (0.180000007 * n2.x)) - 0.200000003) / 0.600000024), 0.0, 1.0);
          float wG = (v_236 * (v_236 * (3.0 - (2.0 * v_236))));
          vec4 texG = mix(aG, bG, wG);
          vec3 weightsG = vec3(0.25, 0.600000024, 0.150000006);
          float lG = (dot(texG.xyz, weightsG) / max(0.00400000019, dot(avgG.xyz, weightsG)));
          vec3 dyeG = mix(vec3(lG), (texG.xyz / max(vec3(0.00400000019), avgG.xyz)), 0.159999996);
          float gainG = (1.0 + ((1.20000005 * wG) * (1.0 - wG)));
          grainG = clamp((1.0 + ((dyeG - 1.0) * ((gainG * photoG) * g_tex.y))), vec3(0.25999999), vec3(2.0999999));
          bool v_237 = false;
          if ((detailG > 0.00100000005)) {
            v_237 = (g_tex.z > 0.0);
          } else {
            v_237 = false;
          }
          if (v_237) {
            vec2 naG = ((textureGrad(tb, vec3(uvA, float(7)), dxA, dyA).xy * 2.0) - 1.0);
            vec2 nbG = ((textureGrad(tb, vec3(uvB, float(7)), dxB, dyB).xy * 2.0) - 1.0);
            tn = (mix(naG, (transpose(axisG) * nbG), wG) * ((detailG * g_tex.z) * gainG));
          }
          tg = (((texG.w - avgG.w) * detailG) * 0.680000007);
        }
        float clumpG = (((0.560000002 * n1.y) + (0.270000011 * n1.z)) + (0.170000002 * n2.x));
        float v_238 = clamp(((clumpG - 0.25999999) / 0.480000019), 0.0, 1.0);
        float reliefG = (v_238 * (v_238 * (3.0 - (2.0 * v_238))));
        float v_239 = clamp(((footprintG - 0.100000001) / 0.340000004), 0.0, 1.0);
        float tuftG = ((1.0 - (v_239 * (v_239 * (3.0 - (2.0 * v_239))))) * (0.5 + (0.5 * growthG)));
        float seamG = ((1.0 - reliefG) * (1.0 - reliefG));
        vec3 thatchG = mix(meadowG, vec3(0.213, 0.173999995, 0.0729999989), (strawG * 0.550000012));
        col = ((mix(thatchG, rootG, soilG) * grainG) * ((0.870000005 + (0.159999996 * mid)) + (0.100000001 * fine)));
        col = (col * (1.0 + (tuftG * ((0.135000005 * reliefG) - (0.370000005 * seamG)))));
        rough = ((0.819999993 + (0.100000001 * mid)) + (0.0460000001 * seamG));
        h = ((((0.00899999961 * mid) + ((0.057 * tuftG) * reliefG)) + (detailG * ((0.00999999978 * fine) + (0.00700000022 * strawG)))) - (0.0120000001 * soilG));
      } else {
        bool v_240 = false;
        if ((m == 1u)) {
          bool v_241 = false;
          if (rawc) {
            v_241 = true;
          } else {
            v_241 = ribc;
          }
          v_240 = v_241;
        } else {
          v_240 = false;
        }
        if (v_240) {
          float v_242 = uv.y;
          float gy = (v_242 + (hash((seed * 7.0)) * 3.0));
          float bd = (ln(uv.y, 0.319999993, 0.0500000007, fw.y) * sel(1.0, 0.0, up));
          float lift = ln(gy, 3.4000001, 0.100000001, fw.y);
          float ps = hash2((floor(vec2((uv.x / 2.5999999), (gy / 3.4000001))) + (seed * 13.0)));
          float pj = ln(uv.x, 2.5999999, 0.0500000007, fw.x);
          float v_243 = clamp(((far - 0.0199999996) / 0.140000001), 0.0, 1.0);
          float near = (1.0 - (v_243 * (v_243 * (3.0 - (2.0 * v_243)))));
          float v_244 = clamp((((((st.x * 0.400000006) + (st.z * 0.300000012)) + (st.w * 0.300000012)) - 0.400000006) / 0.340000004), 0.0, 1.0);
          float v_245 = clamp(((((n0.y * 0.600000024) + (n1.x * 0.400000006)) - 0.200000003) / 0.460000038), 0.0, 1.0);
          float run = (((v_244 * (v_244 * (3.0 - (2.0 * v_244)))) * (v_245 * (v_245 * (3.0 - (2.0 * v_245))))) * sel(1.0, 0.300000012, up));
          float v_246 = clamp((((((st.w * 0.5) + (n0.z * 0.300000012)) + (n1.y * 0.200000003)) - 0.600000024) / 0.199999988), 0.0, 1.0);
          float rust = ((v_246 * (v_246 * (3.0 - (2.0 * v_246)))) * sel(1.0, 0.0, up));
          float v_247 = clamp(((length(((fract(vec2((uv.x / 1.29999995), (gy / 1.70000005))) - 0.5) * vec2(1.29999995, 1.70000005))) - 0.0500000007) / 0.0250000022), 0.0, 1.0);
          float hole = (near * (1.0 - (v_247 * (v_247 * (3.0 - (2.0 * v_247))))));
          float v_248 = ln(uv.x, 1.10000002, 0.419999987, fw.x);
          bool v_249 = false;
          if (ribc) {
            v_249 = !(up);
          } else {
            v_249 = false;
          }
          float cor = sel(0.0, v_248, v_249);
          float v_250 = clamp(((((n2.z * 0.5) + (n2.w * 0.5)) - 0.680000007) / 0.120000005), 0.0, 1.0);
          float pit = ((v_250 * (v_250 * (3.0 - (2.0 * v_250)))) * near);
          col = (col * (((((((((0.579999983 + (0.5 * big)) + (0.419999987 * (mid - 0.5))) * (1.0 - (0.129999995 * ps))) * (1.0 - (0.449999988 * run))) * (1.0 - (0.219999999 * max(lift, (pj * sel(1.0, 0.0, ribc)))))) * (1.0 - (0.100000001 * bd))) * (1.0 - (0.5 * cor))) * (1.0 - (0.550000012 * hole))) * (1.0 - (0.219999999 * pit))));
          col = mix(col, (col * vec3(1.32000005, 0.920000017, 0.660000026)), (rust * 0.600000024));
          vec3 v_251 = col;
          float v_252 = clamp(((o.l.y - 6.0) / -6.0), 0.0, 1.0);
          col = mix(v_251, (vec3(dot(col, vec3(0.330000013))) * vec3(0.860000014, 1.0, 0.800000012)), (((v_252 * (v_252 * (3.0 - (2.0 * v_252)))) * 0.349999994) * run));
          float v_253 = clamp(((o.l.y - 5.0) / -5.0), 0.0, 1.0);
          float foot = (((v_253 * (v_253 * (3.0 - (2.0 * v_253)))) * mid) * sel(1.0, 0.0, up));
          col = (col * (1.0 - (0.319999993 * foot)));
          rough = (0.860000014 - (0.100000001 * run));
          h = (((((((fine * 0.0700000003) + (mid * 0.100000001)) - (bd * 0.0199999996)) - (lift * 0.0500000007)) - (cor * 0.239999995)) - (hole * 0.0599999987)) - (pit * 0.0500000007));
        } else {
          if ((m == 1u)) {
            float pw = sel(14.0, 9.0, (I.b.y < 60.0));
            float ph = sel(7.0, 4.5, (I.b.y < 60.0));
            float v_254 = uv.x;
            float v_255 = ln((v_254 + sel(0.0, (pw * 0.5), ((tint_f32_to_i32(floor((uv.y / ph))) & 1) == 1))), pw, 0.140000001, fw.x);
            float j = max(v_255, ln(uv.y, ph, 0.140000001, fw.y));
            float cell = hash2((floor(vec2((uv.x / pw), (uv.y / ph))) + seed));
            float v_256 = clamp((((((st.x * 0.349999994) + (st.z * 0.349999994)) + (st.w * 0.300000012)) - 0.419999987) / 0.359999985), 0.0, 1.0);
            float v_257 = clamp(((n0.y - 0.25) / 0.449999988), 0.0, 1.0);
            float streak = (((v_256 * (v_256 * (3.0 - (2.0 * v_256)))) * (v_257 * (v_257 * (3.0 - (2.0 * v_257))))) * sel(1.0, 0.0, up));
            col = (col * (((((0.620000005 + (0.5 * big)) + (0.319999993 * (mid - 0.5))) * (1.0 - (0.0799999982 * cell))) * (1.0 - (0.379999995 * streak))) * (1.0 - (0.449999988 * j))));
            rough = ((0.800000012 + (0.150000006 * mid)) - (0.119999997 * streak));
            vec3 v_258 = col;
            col = mix(v_258, (vec3(dot(col, vec3(0.330000013))) * vec3(1.05999994, 1.0, 0.949999988)), 0.5);
            h = (((fine * 0.0599999987) + (mid * 0.100000001)) - (j * 0.100000001));
          } else {
            bool v_259 = false;
            if ((m == 2u)) {
              v_259 = true;
            } else {
              v_259 = (m == 9u);
            }
            if (v_259) {
              bool old = (m == 9u);
              bool v_260 = false;
              if ((m == 2u)) {
                v_260 = rawc;
              } else {
                v_260 = false;
              }
              bool band = v_260;
              bool v_261 = false;
              if ((m == 2u)) {
                v_261 = ribc;
              } else {
                v_261 = false;
              }
              bool slot = v_261;
              float cw = sel(4.5999999, 3.0999999, old);
              float ch = sel(4.4000001, 3.29999995, old);
              if (band) {
                cw = 3.0;
                ch = 3.5;
              }
              if (slot) {
                cw = 2.0999999;
                ch = 3.9000001;
              }
              if (old) {
                float pv = hash((seed * 41.2999992));
                cw = sel((2.5 + (1.5 * pv)), (2.625 + (float(((f >> 16u) & 7u)) * 0.1875)), ((f & 32768u) != 0u));
              }
              bool v_262 = false;
              if (old) {
                v_262 = rawc;
              } else {
                v_262 = false;
              }
              bool v_263 = false;
              if (v_262) {
                v_263 = !(up);
              } else {
                v_263 = false;
              }
              bool v_264 = false;
              if (v_263) {
                v_264 = (tl < 0);
              } else {
                v_264 = false;
              }
              if (v_264) {
                float v_265 = ln(uv.y, 0.239999995, 0.0350000001, fw.y);
                float v_266 = uv.x;
                float br = max(v_265, ln((v_266 + sel(0.0, 0.25, ((tint_f32_to_i32(floor((uv.y / 0.239999995))) & 1) == 1))), 0.5, 0.0299999993, fw.x));
                col = (col * (1.0 - (0.280000001 * br)));
                h = (-(br) * 0.0199999996);
              }
              bool v_267 = false;
              if (old) {
                v_267 = !(rawc);
              } else {
                v_267 = false;
              }
              bool v_268 = false;
              if (v_267) {
                v_268 = !(up);
              } else {
                v_268 = false;
              }
              bool lime9 = v_268;
              col = (col * sel(((0.680000007 + (0.449999988 * big)) + (0.300000012 * (mid - 0.5))), ((0.764999986 + (0.219999999 * big)) + (0.159999996 * (mid - 0.5))), lime9));
              float v_269 = clamp(((st.x - 0.5) / 0.25), 0.0, 1.0);
              col = (col * (1.0 - ((sel(0.349999994, 0.140000001, lime9) * (v_269 * (v_269 * (3.0 - (2.0 * v_269))))) * sel(1.0, 0.0, up))));
              rough = 0.819999993;
              h = (fine * 0.0500000007);
              if (!(up)) {
                bool flatw = ((f & 16u) == 0u);
                float wide = sel(I.b.x, I.b.z, (an.x > 0.600000024));
                float cols = max(floor(((wide - 0.5) / cw)), 1.0);
                float rows = floor(((I.b.y + 0.25) / ch));
                float shiftx = sel(0.0, (cols * 0.5), flatw);
                vec2 u = vec2(((uv.x / cw) + shiftx), (uv.y / ch));
                vec2 id = floor(u);
                vec2 fr = (fract(u) - 0.5);
                float v_270 = (0.170000002 + (0.0900000036 * hash((seed * 17.7000008))));
                vec2 hw = sel(vec2(0.25, 0.360000014), vec2(v_270, (0.239999995 + (0.0799999982 * hash((seed * 5.9000001))))), old);
                if (band) {
                  hw = vec2(0.485000014, 0.25999999);
                }
                if (slot) {
                  hw = vec2(0.270000011, 0.460000008);
                }
                vec2 aa = max((fw / vec2(cw, ch)), vec2(0.00200000009));
                vec2 c = clamp((((hw - abs(fr)) / aa) + 0.5), vec2(0.0), vec2(1.0));
                float v_271 = clamp(((max(aa.x, aa.y) - 0.349999994) / 0.949999928), 0.0, 1.0);
                float soft = (v_271 * (v_271 * (3.0 - (2.0 * v_271))));
                float whole = ((step((id.y + 1.0), (rows + 0.00999999978)) * step(0.0, uv.y)) * sel(1.0, (step(0.0, id.x) * step((id.x + 1.0), (cols + 0.00999999978))), flatw));
                float w = (mix((c.x * c.y), ((hw.x * hw.y) * 4.0), soft) * whole);
                float r = hash2((id + (seed * 91.0)));
                float run = step(0.870000005, hash2((vec2(floor((id.x / 9.0)), id.y) + (seed * 57.0))));
                bool v_272 = false;
                if (band) {
                  v_272 = true;
                } else {
                  v_272 = slot;
                }
                float lit = sel(max((run * step(0.200000003, r)), step(sel(0.987999976, 0.899999976, v_272), r)), step(0.860000014, r), old);
                float lk = mix(lit, sel(0.100000001, 0.0549999997, old), soft);
                vec3 warm = mix(vec3(1.0, 0.720000029, 0.439999998), vec3(1.0, (0.519999981 + (0.140000001 * hash2(((id * 1.70000005) + (seed * 13.0))))), 0.239999995), sel(0.0, 1.0, old));
                float v_273 = clamp(((far - 0.0199999996) / 0.0700000077), 0.0, 1.0);
                float near = (1.0 - (v_273 * (v_273 * (3.0 - (2.0 * v_273)))));
                vec2 d2 = (hw - abs(fr));
                float frame = (near * (1.0 - step(sel(0.0219999999, 0.0350000001, old), (min(((d2.x * cw) / 3.0), ((d2.y * ch) / 3.0)) * 1.0))));
                float bars = ((near * max((1.0 - step(0.0350000001, (abs(fr.x) * cw))), sel(0.0, (1.0 - step(0.0350000001, (abs((fr.y - (hw.y * 0.349999994))) * ch))), old))) * sel(1.0, 0.0, slot));
                float v_274 = (hw.y - 0.100000001);
                float v_275 = clamp(((fr.y - v_274) / (hw.y - v_274)), 0.0, 1.0);
                float reveal = (near * (v_275 * (v_275 * (3.0 - (2.0 * v_275)))));
                float sill = ((((near * step(abs(fr.x), (hw.x + 0.0299999993))) * step((-(hw.y) - 0.0500000007), fr.y)) * step(fr.y, -(hw.y))) * whole);
                float v_276 = hash2(((id * 1.30999994) + (seed * 7.0)));
                float v_277 = step(0.620000005, mix(v_276, hash2((vec2(floor((id.x / 3.0)), id.y) + (seed * 23.0))), sel(0.439999998, 0.0, old)));
                float v_278 = -(aa.y);
                float v_279 = (bayRay(o, I, (an.x > 0.600000024)).y * 0.104999997);
                float v_280 = (fr.y + (v_279 / ch));
                float v_281 = hw.y;
                float v_282 = (hw.y * 2.0);
                float v_283 = clamp((((v_280 - (v_281 - (v_282 * hash2(((id * 2.70000005) + seed))))) - v_278) / (aa.y - v_278)), 0.0, 1.0);
                float blind = (v_277 * (v_283 * (v_283 * (3.0 - (2.0 * v_283)))));
                vec3 glass = mix(vec3(0.0299999993, 0.0379999988, 0.0460000001), (vec3(0.170000002, 0.159999996, 0.140000001) * (0.600000024 + (0.5 * hash2((id + 9.0))))), ((blind * 0.800000012) * (1.0 - soft)));
                col = mix(col, (mix(glass, vec3(0.129999995, 0.125, 0.115000002), max(frame, bars)) * (1.0 - (0.600000024 * reveal))), w);
                col = mix(col, ((col * 1.35000002) + 0.0299999993), sill);
                rough = mix(rough, mix(0.119999997, 0.5, max(max(frame, bars), (blind * 0.600000024))), w);
                vec3 v_284 = (((mix(warm, vec3(0.949999988, 0.660000026, 0.379999995), soft) * w) * lk) * (1.20000005 + (2.20000005 * hash2((id + 3.0)))));
                em = (((v_284 * g_misc.z) * (1.0 - (0.699999988 * max(frame, bars)))) * (1.0 - (0.449999988 * blind)));
                h = (h - ((w * 0.180000007) * (1.0 - soft)));
                pane9 = ((w * (1.0 - max(frame, bars))) * (1.0 - soft));
                bool v_285 = false;
                if (flatw) {
                  v_285 = (whole > 0.5);
                } else {
                  v_285 = false;
                }
                bool v_286 = false;
                if (v_285) {
                  v_286 = (far < 0.0900000036);
                } else {
                  v_286 = false;
                }
                if (v_286) {
                  float lip9 = min((d2.x * cw), (d2.y * ch));
                  float v_287 = clamp(((far - 0.0120000001) / 0.0780000016), 0.0, 1.0);
                  float fade9 = (1.0 - (v_287 * (v_287 * (3.0 - (2.0 * v_287)))));
                  float v_288 = clamp(((abs((lip9 - 0.0379999988)) - 0.0160000008) / ((0.0280000009 + far) - 0.0160000008)), 0.0, 1.0);
                  float edge9 = (1.0 - (v_288 * (v_288 * (3.0 - (2.0 * v_288)))));
                  bool v_289 = false;
                  if ((fr.y < 0.0)) {
                    v_289 = ((d2.y * ch) <= (d2.x * cw));
                  } else {
                    v_289 = false;
                  }
                  float rebate9 = sel(0.0350000001, 0.0949999988, v_289);
                  col = (col + ((((vec3(1.0, 0.959999979, 0.879999995) * rebate9) * edge9) * fade9) * w));
                  float v_290 = clamp(((((-(fr.y) - hw.y) * ch) - 0.0649999976) / 0.0549999997), 0.0, 1.0);
                  col = (col * (1.0 - (((0.189999998 * sill) * fade9) * (v_290 * (v_290 * (3.0 - (2.0 * v_290)))))));
                }
                bool v_291 = false;
                if (old) {
                  v_291 = !(rawc);
                } else {
                  v_291 = false;
                }
                bool v_292 = false;
                if (v_291) {
                  v_292 = flatw;
                } else {
                  v_292 = false;
                }
                bool v_293 = false;
                if (v_292) {
                  v_293 = (whole > 0.5);
                } else {
                  v_293 = false;
                }
                bool v_294 = false;
                if (v_293) {
                  v_294 = (far < 0.0949999988);
                } else {
                  v_294 = false;
                }
                if (v_294) {
                  float below9 = (((-(fr.y) - hw.y) * ch) - 0.129999995);
                  float length9 = (0.180000007 + (0.460000008 * r));
                  float trail9 = abs(((((abs(fr.x) - hw.x) * cw) - 0.0359999985) + (0.0350000001 * (mid - 0.5))));
                  float v_295 = clamp(((trail9 - 0.0120000001) / ((0.0670000017 + far) - 0.0120000001)), 0.0, 1.0);
                  float v_296 = clamp(((below9 - 0.0) / (length9 - 0.0)), 0.0, 1.0);
                  float v_297 = clamp(((far - 0.0250000004) / 0.0700000003), 0.0, 1.0);
                  float run9 = ((((1.0 - (v_295 * (v_295 * (3.0 - (2.0 * v_295))))) * step(0.0, below9)) * (1.0 - (v_296 * (v_296 * (3.0 - (2.0 * v_296)))))) * (1.0 - (v_297 * (v_297 * (3.0 - (2.0 * v_297))))));
                  col = (col * (1.0 - (run9 * (0.0700000003 + (0.119999997 * st.x)))));
                }
                bool v_298 = false;
                if (flatw) {
                  v_298 = (w > 0.00100000005);
                } else {
                  v_298 = false;
                }
                bool v_299 = false;
                if (v_298) {
                  v_299 = (far < 0.140000001);
                } else {
                  v_299 = false;
                }
                if (v_299) {
                  vec2 size = vec2(cw, ch);
                  float faceSeed = hash2((((id * vec2(1.15999997, 2.71000004)) + (o.ln.xz * 31.0)) + (seed * 59.0)));
                  vec2 slopeB = bayRay(o, I, (an.x > 0.600000024));
                  bool v_300 = false;
                  if (band) {
                    v_300 = true;
                  } else {
                    v_300 = slot;
                  }
                  float depthB = sel(sel(0.158000007, 0.0689999983, v_300), 0.213, old);
                  vec2 glassB = ((fr * size) + (slopeB * depthB));
                  vec2 roomB = (hw * size);
                  float pxB = max(far, 0.00300000003);
                  float backB = insetMask(glassB, roomB, pxB);
                  float clearB = insetMask(glassB, (roomB - vec2(0.0520000011, 0.0610000007)), pxB);
                  float borderB = max(frame, bars);
                  float v_301 = clamp(((pxB - 0.0430000015) / 0.0970000029), 0.0, 1.0);
                  float fadeB = ((1.0 - (v_301 * (v_301 * (3.0 - (2.0 * v_301))))) * w);
                  float jambB = ((1.0 - backB) * fadeB);
                  float trimB = ((backB - clearB) * fadeB);
                  float v_302 = clamp(((-(glassB.y) - -0.200000003) / 0.400000006), 0.0, 1.0);
                  vec3 revealB = ((I.c.xyz * mix(0.449999988, 0.720000029, (v_302 * (v_302 * (3.0 - (2.0 * v_302)))))) * (0.920000017 + (0.159999996 * mid)));
                  col = mix(col, revealB, jambB);
                  col = mix(col, vec3(0.0680000037, 0.0729999989, 0.075000003), trimB);
                  rough = mix(rough, 0.730000019, jambB);
                  rough = mix(rough, 0.330000013, trimB);
                  em = (em * (1.0 - (0.939999998 * (jambB + trimB))));
                  float through = (((fadeB * clearB) * (1.0 - borderB)) * (1.0 - (0.829999983 * blind)));
                  vec3 inside = bayRoom(glassB, (roomB * 2.0), slopeB, faceSeed, old, far);
                  col = (col * mix(vec3(1.0), inside, (through * 0.860000014)));
                  em = (em * mix(vec3(1.0), inside, through));
                  em = (em + (((inside * through) * 0.0120000001) * clamp((g_sunc.w - 0.579999983), 0.0, 1.0)));
                  em = (em + ((max((inside - vec3(0.349999994)), vec3(0.0)) * through) * 0.00899999961));
                  float v_303 = -(hw.y);
                  float v_304 = clamp(((fr.y - v_303) / (hw.y - v_303)), 0.0, 1.0);
                  float upper9 = (v_304 * (v_304 * (3.0 - (2.0 * v_304))));
                  float v_305 = clamp(((far - 0.0399999991) / 0.100000001), 0.0, 1.0);
                  float shade9 = (pane9 * (1.0 - (v_305 * (v_305 * (3.0 - (2.0 * v_305))))));
                  em = (em + (((vec3(0.00400000019, 0.00600000005, 0.00899999961) * shade9) * (0.319999993 + upper9)) * clamp(g_sunc.w, 0.180000007, 1.0)));
                  float v_306 = (fr.y * ch);
                  float cloth9 = (v_306 + (0.104999997 * bayRay(o, I, (an.x > 0.600000024)).y));
                  float v_307 = clamp(((far - 0.00800000038) / 0.0190000013), 0.0, 1.0);
                  float slat9 = ((0.5 + (0.5 * cos((cloth9 * 117.449997)))) * (1.0 - (v_307 * (v_307 * (3.0 - (2.0 * v_307))))));
                  col = (col * (1.0 - ((blind * shade9) * ((0.119999997 + (0.159999996 * upper9)) + (0.129999995 * slat9)))));
                  float v_308 = clamp(((min((d2.x * cw), (d2.y * ch)) - 0.0) / ((0.0649999976 + far) - 0.0)), 0.0, 1.0);
                  float border9 = (1.0 - (v_308 * (v_308 * (3.0 - (2.0 * v_308)))));
                  em = (em + ((((vec3(0.00499999989, 0.00700000022, 0.00899999961) * border9) * w) * near) * (1.0 - soft)));
                  rough = mix(rough, ((0.104999997 + (0.104999997 * faceSeed)) + (0.0599999987 * mid)), through);
                }
              }
            } else {
              if ((m == 13u)) {
                float hf = I.c.x;
                float ln2 = I.c.y;
                float kind = I.c.z;
                float ax = abs(uv.x);
                float v_309 = clamp(((far - 0.300000012) / 1.70000005), 0.0, 1.0);
                float near = (1.0 - (v_309 * (v_309 * (3.0 - (2.0 * v_309)))));
                float v_310 = hash2(floor(vec2(((o.w.x / 3.4000001) + 7.0), (o.w.z / 11.0))));
                float patchy = (v_310 * step(0.720000029, hash2(floor(vec2(((o.w.x / 3.4000001) + 3.0), (o.w.z / 11.0))))));
                vec3 tar = ((vec3(0.0579999983, 0.0579999983, 0.0599999987) * ((0.75 + (0.349999994 * mid)) + ((0.349999994 * (fine - 0.5)) * near))) * (1.0 - (0.0900000036 * patchy)));
                rough = (0.620000005 + (0.200000003 * fine));
                h = ((fine * 0.0299999993) * near);
                float paint_1 = 0.0;
                float aa = max(fw.x, 0.00999999978);
                float dash = roadDashes(uv.y, 9.0, 0.360000014, fw.y);
                if ((kind > 7.5)) {
                  tar = (vec3(0.0549999997, 0.0549999997, 0.057) * ((0.720000029 + (0.419999987 * mid)) + ((0.349999994 * (fine - 0.5)) * near)));
                  float side = (o.ln.y - ax);
                  float s = uv.y;
                  if ((kind > 11.5)) {
                    float edgeDist = (o.ln.y - max(ax, abs(s)));
                    float v_311 = ln((uv.x + s), 4.4000001, 0.189999998, (fw.x + fw.y));
                    float hatch = max(v_311, ln((uv.x - s), 4.4000001, 0.189999998, (fw.x + fw.y)));
                    float border = roadStripe((edgeDist - 0.150000006), 0.0700000003, max(aa, fw.y));
                    tar = mix(tar, vec3(0.620000005, 0.370000005, 0.0439999998), (max(hatch, border) * (0.569999993 + (0.25999999 * fine))));
                  } else {
                    if ((kind > 10.5)) {
                      float hatch = (abs((fract(((s + (ax * 0.579999983)) / 1.38)) - 0.5)) * 1.38);
                      float lines_1 = ((roadStripe(hatch, 0.0780000016, (fw.y + (0.579999983 * aa))) * step(0.400000006, s)) * step(s, 2.5));
                      paint_1 = (max(lines_1, roadStripe((s - 2.6500001), 0.104999997, fw.y)) * step(0.300000012, side));
                    } else {
                      if ((kind > 8.5)) {
                        bool wide = (kind < 9.5);
                        float period = 1.03999996;
                        float bar = (abs((fract(((uv.x / period) + 0.5)) - 0.5)) * period);
                        bool v_312 = false;
                        if (wide) {
                          v_312 = (s > 0.479999989);
                        } else {
                          v_312 = false;
                        }
                        bool v_313 = false;
                        if (v_312) {
                          v_313 = (s < 4.11999989);
                        } else {
                          v_313 = false;
                        }
                        bool v_314 = false;
                        if (v_313) {
                          v_314 = (side > 0.379999995);
                        } else {
                          v_314 = false;
                        }
                        if (v_314) {
                          paint_1 = roadDashes((uv.x + 0.215000004), period, (0.430000007 / period), aa);
                        }
                        float stop = sel(1.54999995, 4.9000001, wide);
                        bool v_315 = false;
                        if ((uv.x < -0.159999996)) {
                          v_315 = (side > 0.319999993);
                        } else {
                          v_315 = false;
                        }
                        if (v_315) {
                          float v_316 = paint_1;
                          paint_1 = max(v_316, roadStripe((s - stop), 0.180000007, fw.y));
                          bool v_317 = false;
                          if (!(wide)) {
                            v_317 = (s > 0.219999999);
                          } else {
                            v_317 = false;
                          }
                          bool v_318 = false;
                          if (v_317) {
                            v_318 = (s < 1.02999997);
                          } else {
                            v_318 = false;
                          }
                          bool v_319 = false;
                          if (v_318) {
                            v_319 = (bar < (0.379999995 * (s - 0.219999999)));
                          } else {
                            v_319 = false;
                          }
                          if (v_319) {
                            paint_1 = 1.0;
                          }
                        }
                      }
                    }
                  }
                  float v_320 = clamp(((fine - 0.540000021) / 0.180000007), 0.0, 1.0);
                  paint_1 = (paint_1 * (0.959999979 - (0.219999999 * (v_320 * (v_320 * (3.0 - (2.0 * v_320)))))));
                } else {
                  if ((kind < 0.5)) {
                    float v_321 = clamp((((abs((fract((ax / 3.0999999)) - 0.5)) * 2.0) - 0.899999976) / -0.699999988), 0.0, 1.0);
                    float wear = (v_321 * (v_321 * (3.0 - (2.0 * v_321))));
                    tar = (tar * (1.0 - (0.159999996 * wear)));
                    if ((hf > 4.0)) {
                      paint_1 = (roadStripe(abs((ax - 0.159999996)), 0.0700000003, aa) * 0.899999976);
                      if ((hf > 7.0)) {
                        float v_322 = paint_1;
                        paint_1 = max(v_322, (roadStripe(abs((ax - 3.5)), 0.0700000003, aa) * dash));
                      }
                    }
                    float v_323 = (hf - 0.550000012);
                    float v_324 = clamp(((ax - v_323) / ((hf - 0.349999994) - v_323)), 0.0, 1.0);
                    float gut = (v_324 * (v_324 * (3.0 - (2.0 * v_324))));
                    tar = mix(tar, vec3(0.150000006, 0.148000002, 0.140000001), gut);
                  } else {
                    if ((kind < 1.5)) {
                      float sh = sel(1.60000002, 0.400000006, (ln2 < 2.5));
                      float k = ((ax - sh) / 3.5999999);
                      float v_325 = roadStripe(abs(((ax - sh) + 0.200000003)), 0.0799999982, aa);
                      paint_1 = max(v_325, roadStripe(abs(((ax - (sh + (3.5999999 * ln2))) - 0.100000001)), 0.0900000036, aa));
                      bool v_326 = false;
                      if ((k > 0.5)) {
                        v_326 = (k < (ln2 - 0.5));
                      } else {
                        v_326 = false;
                      }
                      if (v_326) {
                        float v_327 = paint_1;
                        paint_1 = max(v_327, (roadStripe((abs((fract((k - 0.5)) - 0.5)) * 3.5999999), 0.0700000003, aa) * dash));
                      }
                      float jt = ln(uv.y, 40.0, 0.300000012, fw.y);
                      tar = (tar * (1.0 - (0.600000024 * jt)));
                    } else {
                      if ((kind < 2.5)) {
                        paint_1 = (roadDashes((ax + 0.550000012), 1.10000002, 0.5, aa) * 0.899999976);
                      } else {
                        bool v_328 = false;
                        if ((kind > 6.5)) {
                          v_328 = (kind < 7.5);
                        } else {
                          v_328 = false;
                        }
                        if (v_328) {
                          float edge = (o.ln.y - ax);
                          float v_329 = clamp(((edge - 0.180000007) / 0.139999986), 0.0, 1.0);
                          tar = mix((tar * 0.879999995), vec3(0.159999996, 0.150000006, 0.140000001), (1.0 - (v_329 * (v_329 * (3.0 - (2.0 * v_329))))));
                          paint_1 = (roadStripe(abs((edge - 0.400000006)), 0.0599999987, aa) * 0.699999988);
                          if ((o.ln.y > 4.0)) {
                            float v_330 = paint_1;
                            paint_1 = max(v_330, ((roadStripe(ax, 0.0649999976, aa) * dash) * 0.779999971));
                          }
                        } else {
                          if ((kind > 5.5)) {
                            float nl = floor((((hf - 0.699999988) - ln2) / 3.29999995));
                            float k = ((ax - ln2) / 3.29999995);
                            bool v_331 = false;
                            if ((k > 0.5)) {
                              v_331 = (k < (nl - 0.5));
                            } else {
                              v_331 = false;
                            }
                            if (v_331) {
                              paint_1 = (roadStripe((abs((fract((k - 0.5)) - 0.5)) * 3.29999995), 0.0700000003, aa) * dash);
                            }
                            float v_332 = paint_1;
                            paint_1 = max(v_332, roadStripe(abs(((ax - ln2) - 0.180000007)), 0.0799999982, aa));
                            float v_333 = paint_1;
                            paint_1 = max(v_333, roadStripe(abs(((ax - ln2) - (nl * 3.29999995))), 0.0799999982, aa));
                            bool v_334 = false;
                            if ((hf > 12.0)) {
                              v_334 = (k > (nl - 1.0));
                            } else {
                              v_334 = false;
                            }
                            bool v_335 = false;
                            if (v_334) {
                              v_335 = (k < nl);
                            } else {
                              v_335 = false;
                            }
                            if (v_335) {
                              tar = mix(tar, (vec3(0.170000002, 0.0520000011, 0.0419999994) * (0.75 + (0.349999994 * mid))), 0.800000012);
                            }
                            float v_336 = (hf - 0.550000012);
                            float v_337 = clamp(((ax - v_336) / ((hf - 0.349999994) - v_336)), 0.0, 1.0);
                            float gut = (v_337 * (v_337 * (3.0 - (2.0 * v_337))));
                            tar = mix(tar, vec3(0.150000006, 0.148000002, 0.140000001), gut);
                          } else {
                            if ((kind > 4.5)) {
                              float span = o.ln.y;
                              float nose = abs((uv.x - (span * 0.5)));
                              float outline = roadStripe(min(ax, abs((span - uv.x))), 0.104999997, aa);
                              paint_1 = (max(ln((uv.y + (nose * 1.25)), 2.5999999, 0.550000012, (fw.y + aa)), outline) * 0.959999979);
                            } else {
                              if ((kind > 3.5)) {
                                float v_338 = clamp(((o.ln.y - 0.550000012) / 0.370000005), 0.0, 1.0);
                                paint_1 = ((roadStripe(abs(((ax - hf) + 0.620000005)), 0.0799999982, aa) * 0.949999988) * (v_338 * (v_338 * (3.0 - (2.0 * v_338)))));
                                if ((ln2 > 1.5)) {
                                  float v_339 = paint_1;
                                  paint_1 = max(v_339, (roadStripe(ax, 0.0700000003, aa) * dash));
                                }
                              } else {
                                float tr = abs((ax - 2.3499999));
                                float rail = roadStripe(abs((tr - 0.720000029)), 0.0500000007, aa);
                                float sl = ((roadDashes(uv.y, 0.649999976, 0.379999995, fw.y) * step(tr, 1.29999995)) * near);
                                tar = (vec3(0.119999997, 0.112000003, 0.100000001) * (0.699999988 + (0.5 * fine)));
                                tar = mix(tar, vec3(0.0549999997, 0.0450000018, 0.0379999988), sl);
                                tar = mix(tar, vec3(0.419999987, 0.409999996, 0.400000006), rail);
                                rough = mix(0.899999976, 0.300000012, rail);
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
                bool v_340 = false;
                if ((kind > 5.5)) {
                  v_340 = (kind < 6.5);
                } else {
                  v_340 = false;
                }
                bool mainRd = v_340;
                bool v_341 = false;
                if ((kind > 0.5)) {
                  v_341 = (kind < 1.5);
                } else {
                  v_341 = false;
                }
                bool fastRd = v_341;
                bool v_342 = false;
                if (mainRd) {
                  v_342 = true;
                } else {
                  v_342 = fastRd;
                }
                bool v_343 = false;
                if (v_342) {
                  v_343 = (far < 0.540000021);
                } else {
                  v_343 = false;
                }
                if (v_343) {
                  float laneRd = sel(3.5999999, 3.29999995, mainRd);
                  float dividerRd = sel(sel(1.60000002, 0.400000006, (ln2 < 2.5)), ln2, mainRd);
                  float countRd = sel(ln2, floor((((hf - 0.699999988) - ln2) / 3.29999995)), mainRd);
                  float dRd = (ax - dividerRd);
                  float spanRd = (laneRd * countRd);
                  float laneMaskRd = (step(0.0, dRd) * step(dRd, spanRd));
                  float alongRd = (uv.y + (0.25 * (mid - 0.5)));
                  float tRd = (fract((dRd / laneRd)) - 0.5);
                  float trackRd = abs((((abs((tRd * laneRd)) - 0.764999986) + (0.0820000023 * (big - 0.5))) + (0.0450000018 * (mid - 0.5))));
                  float v_344 = clamp(((far - 0.0900000036) / 0.450000018), 0.0, 1.0);
                  float resolveRd = (1.0 - (v_344 * (v_344 * (3.0 - (2.0 * v_344)))));
                  float v_345 = clamp(((trackRd - 0.0520000011) / ((0.264999986 + aa) - 0.0520000011)), 0.0, 1.0);
                  float useRd = (((1.0 - (v_345 * (v_345 * (3.0 - (2.0 * v_345))))) * laneMaskRd) * resolveRd);
                  float v_346 = (spanRd - 0.189999998);
                  float v_347 = clamp(((dRd - v_346) / ((spanRd + 0.5) - v_346)), 0.0, 1.0);
                  float dustRd = ((v_347 * (v_347 * (3.0 - (2.0 * v_347)))) * resolveRd);
                  float v_348 = clamp((((((n1.y * 0.370000005) + (n2.z * 0.479999989)) + (mid * 0.150000006)) - 0.479999989) / 0.330000013), 0.0, 1.0);
                  float chipRd = (v_348 * (v_348 * (3.0 - (2.0 * v_348))));
                  float jointRd = (abs((fract(((alongRd / 18.0) + 0.5)) - 0.5)) * 18.0);
                  float v_349 = clamp(((jointRd - 0.00600000005) / ((0.0299999993 + fw.y) - 0.00600000005)), 0.0, 1.0);
                  float v_350 = clamp(((far - 0.0160000008) / 0.0779999942), 0.0, 1.0);
                  float sealRd = ((1.0 - (v_349 * (v_349 * (3.0 - (2.0 * v_349))))) * (1.0 - (v_350 * (v_350 * (3.0 - (2.0 * v_350))))));
                  float v_351 = clamp((((big + (0.109999999 * mid)) - 0.319999993) / 0.310000002), 0.0, 1.0);
                  float repairRd = ((sealRd * (v_351 * (v_351 * (3.0 - (2.0 * v_351))))) * laneMaskRd);
                  tar = (tar * ((1.0 - (useRd * (0.064000003 + (0.155000001 * mid)))) - (0.360000014 * repairRd)));
                  tar = mix(tar, vec3(0.175999999, 0.147, 0.103), (dustRd * (0.119999997 + (0.180000007 * mid))));
                  paint_1 = (paint_1 * (1.0 - (resolveRd * min(0.779999971, ((chipRd * (0.449999988 + (0.300000012 * useRd))) + (0.180000007 * repairRd))))));
                  rough = max(0.493000001, (((rough - (0.0949999988 * useRd)) - (0.140000001 * repairRd)) + (0.0410000011 * dustRd)));
                  h = ((((h * 0.360000014) + (0.00200000009 * paint_1)) - (0.00300000003 * useRd)) - (0.00300000003 * repairRd));
                }
                col = mix(tar, (vec3(0.5, 0.49000001, 0.449999988) * (0.600000024 + (0.400000006 * mid))), (clamp(paint_1, 0.0, 1.0) * (0.550000012 + (0.300000012 * fine))));
                float v_352 = clamp(((((((far0.x * 0.300000012) + (big * 0.400000006)) + (mid * 0.300000012)) + ((g_look.w - 0.5) * 0.300000012)) - 0.560000002) / 0.100000024), 0.0, 1.0);
                bool v_353 = false;
                if ((kind < 2.5)) {
                  v_353 = true;
                } else {
                  v_353 = (kind > 7.5);
                }
                float pud = ((v_352 * (v_352 * (3.0 - (2.0 * v_352)))) * sel(0.0, 1.0, v_353));
                float v_354 = clamp(((g_look.w - 0.5) / 0.439999998), 0.0, 1.0);
                float dampRd = (pud * (v_354 * (v_354 * (3.0 - (2.0 * v_354)))));
                col = (col * mix(1.0, 0.600000024, dampRd));
                rough = mix(rough, 0.0900000036, dampRd);
                h = (h * (1.0 - dampRd));
              } else {
                if ((m == 14u)) {
                  vec3 q_3 = (o.l / I.b.xyz);
                  bool tall = (I.b.y > 2.20000005);
                  float y0 = sel(0.620000005, 0.439999998, tall);
                  float y1 = sel(0.939999998, 0.839999974, tall);
                  float side = (step(0.5, an.x) + step(0.5, an.z));
                  float glass = (((step(y0, q_3.y) * step(q_3.y, y1)) * sel(((step(0.300000012, (an.y + (an.x * 0.600000024))) * step(-0.219999999, q_3.z)) * step(q_3.z, 0.439999998)), 1.0, tall)) * sel(1.0, step(0.119999997, fract((o.l.z / 2.4000001))), tall));
                  float tyre = step(q_3.y, sel(0.209999993, 0.100000001, tall));
                  col = mix((col * (0.800000012 + (0.300000012 * mid))), vec3(0.0199999996, 0.0260000005, 0.0299999993), glass);
                  col = mix(col, vec3(0.0120000001), tyre);
                  rough = mix(0.340000004, 0.100000001, glass);
                  rough = mix(rough, 0.899999976, tyre);
                  v_72 = (0.25 * (1.0 - tyre));
                  h = 0.0;
                  float ly = (step(0.300000012, (q_3.y * sel(1.0, 1.79999995, tall))) * step((q_3.y * sel(1.0, 1.79999995, tall)), 0.5));
                  float lx = (step(0.239999995, abs(q_3.x)) * step(abs(q_3.x), 0.449999988));
                  float px = (((length((o.w - g_eye.xyz)) * length(g_up.xyz)) * 2.0) / g_res.y);
                  float bo = (1.0 + (min(px, 2.0) * 2.0));
                  em = (((((((((vec3(1.0, 0.879999995, 0.660000026) * step(q_3.z, -0.485000014)) * ly) * lx) * 9.0) * bo) * g_fwd.w) * 0.0) + (((((vec3(1.0, 0.879999995, 0.660000026) * step(q_3.z, -0.485000014)) * ly) * lx) * mix(9.0, 2.0, g_fwd.w)) * bo)) + (((((vec3(1.0, 0.0500000007, 0.0250000004) * step(0.485000014, q_3.z)) * ly) * lx) * mix(5.0, 1.60000002, g_fwd.w)) * bo));
                  bool v_355 = false;
                  if (tall) {
                    v_355 = (I.b.z > 18.0);
                  } else {
                    v_355 = false;
                  }
                  em = (em + sel(vec3(0.0), (((((vec3(1.0, 0.74000001, 0.419999987) * glass) * step(0.600000024, an.x)) * 0.550000012) * g_misc.z) * (1.0 - (0.699999988 * g_fwd.w))), v_355));
                  int part = tint_f32_to_i32(roundEven(length(o.ln)));
                  bool v_356 = false;
                  if (!(tall)) {
                    v_356 = (part >= 2);
                  } else {
                    v_356 = false;
                  }
                  if (v_356) {
                    float sx = abs(q_3.x);
                    bool v_357 = false;
                    if ((abs(gn.y) < 0.730000019)) {
                      v_357 = (sx > 0.319999993);
                    } else {
                      v_357 = false;
                    }
                    bool sideOn = v_357;
                    float edgeY = (0.63499999 + (0.0590000004 * (q_3.z + 0.219999999)));
                    float roofY = sel(0.944999993, 0.971000016, !(sideOn));
                    bool v_358 = false;
                    if ((q_3.z > -0.209000006)) {
                      v_358 = (q_3.z < 0.352999985);
                    } else {
                      v_358 = false;
                    }
                    bool v_359 = false;
                    if (v_358) {
                      v_359 = (q_3.y > edgeY);
                    } else {
                      v_359 = false;
                    }
                    bool v_360 = false;
                    if (v_359) {
                      v_360 = (q_3.y < roofY);
                    } else {
                      v_360 = false;
                    }
                    bool cabin = v_360;
                    bool v_361 = false;
                    if (sideOn) {
                      bool v_362 = false;
                      if ((abs((q_3.z - 0.0649999976)) < 0.0140000004)) {
                        v_362 = true;
                      } else {
                        v_362 = (q_3.z < -0.172999993);
                      }
                      bool v_363 = false;
                      if (v_362) {
                        v_363 = true;
                      } else {
                        v_363 = (q_3.z > 0.286000013);
                      }
                      v_361 = v_363;
                    } else {
                      v_361 = false;
                    }
                    bool pillar = v_361;
                    bool v_364 = false;
                    if ((part == 6)) {
                      v_364 = true;
                    } else {
                      v_364 = (part == 7);
                    }
                    bool lights = v_364;
                    vec2 uvWheel = vec2(((abs(q_3.z) - 0.307500005) / 0.074000001), ((q_3.y - 0.217999995) / 0.217999995));
                    float radius = length(uvWheel);
                    float clearcoat = pow((1.0 - clamp(abs(dot(n, normalize((g_eye.xyz - o.w)))), 0.0, 1.0)), 4.0);
                    col = ((I.c.xyz * ((0.74000001 + (0.270000011 * q_3.y)) + (0.119999997 * mid))) + (vec3(0.0250000004, 0.0309999995, 0.0390000008) * clearcoat));
                    rough = (0.230000004 + (0.0700000003 * mid));
                    v_72 = 0.460000008;
                    em = vec3(0.0);
                    h = 0.0;
                    bool v_365 = false;
                    if ((part == 3)) {
                      v_365 = true;
                    } else {
                      v_365 = (part == 5);
                    }
                    bool v_366 = false;
                    if (v_365) {
                      v_366 = true;
                    } else {
                      bool v_367 = false;
                      if ((part == 2)) {
                        v_367 = cabin;
                      } else {
                        v_367 = false;
                      }
                      bool v_368 = false;
                      if (v_367) {
                        v_368 = pillar;
                      } else {
                        v_368 = false;
                      }
                      v_366 = v_368;
                    }
                    if (v_366) {
                      col = vec3(0.0120000001, 0.0140000004, 0.0170000009);
                      rough = 0.75999999;
                      v_72 = 0.0;
                      bool v_369 = false;
                      if ((part == 3)) {
                        v_369 = (sx > 0.479999989);
                      } else {
                        v_369 = false;
                      }
                      bool v_370 = false;
                      if (v_369) {
                        v_370 = (radius < 0.680000007);
                      } else {
                        v_370 = false;
                      }
                      if (v_370) {
                        bool v_371 = false;
                        if ((radius > 0.569999993)) {
                          v_371 = true;
                        } else {
                          v_371 = (radius < 0.219999999);
                        }
                        bool v_372 = false;
                        if (v_371) {
                          v_372 = true;
                        } else {
                          v_372 = (sx < 0.493999988);
                        }
                        bool metalRim = v_372;
                        if (metalRim) {
                          col = vec3(0.263000011, 0.264999986, 0.268000007);
                          rough = 0.330000013;
                          v_72 = 0.790000021;
                        }
                      }
                    } else {
                      if ((part == 4)) {
                        col = vec3(0.395000011, 0.419, 0.430000007);
                        rough = 0.209999993;
                        v_72 = 0.819999993;
                      } else {
                        if (lights) {
                          vec3 colour = sel(vec3(0.850000024, 0.939999998, 1.0), vec3(0.879999995, 0.0439999998, 0.0130000003), (part == 7));
                          col = (colour * 0.519999981);
                          rough = 0.129999995;
                          v_72 = 0.180000007;
                          em = (colour * mix(0.209999993, sel(7.0, 3.0, (part == 7)), g_misc.z));
                        } else {
                          if ((part == 8)) {
                            col = vec3(0.629999995, 0.620999992, 0.550000012);
                            rough = 0.460000008;
                            v_72 = 0.0700000003;
                            bool v_373 = false;
                            if ((abs((q_3.y - 0.275999993)) < 0.0170000009)) {
                              v_373 = (abs(q_3.x) < 0.0970000029);
                            } else {
                              v_373 = false;
                            }
                            bool v_374 = false;
                            if (v_373) {
                              v_374 = (fract(((q_3.x * 34.0) + seed)) > 0.419999987);
                            } else {
                              v_374 = false;
                            }
                            if (v_374) {
                              col = (col * 0.129999995);
                            }
                          } else {
                            bool v_375 = false;
                            if ((part == 9)) {
                              v_375 = true;
                            } else {
                              v_375 = cabin;
                            }
                            if (v_375) {
                              col = mix(vec3(0.0120000001, 0.023, 0.0320000015), vec3(0.0860000029, 0.128999993, 0.178000003), clamp((clearcoat + (0.280000001 * n.y)), 0.0, 1.0));
                              rough = 0.0949999988;
                              v_72 = 0.239999995;
                            } else {
                              bool v_376 = false;
                              if (sideOn) {
                                v_376 = (q_3.y < edgeY);
                              } else {
                                v_376 = false;
                              }
                              if (v_376) {
                                float seam_1 = min(abs((q_3.z - 0.061999999)), min(abs((q_3.z + 0.201000005)), abs((q_3.z - 0.216999993))));
                                float v_377 = clamp(((seam_1 - 0.00100000005) / 0.00219999999), 0.0, 1.0);
                                float v_378 = clamp(((far - 0.0140000004) / 0.0299999993), 0.0, 1.0);
                                col = (col * (1.0 - ((0.439999998 * (1.0 - (v_377 * (v_377 * (3.0 - (2.0 * v_377)))))) * (1.0 - (v_378 * (v_378 * (3.0 - (2.0 * v_378))))))));
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                } else {
                  if ((m == 15u)) {
                    vec3 q_4 = (o.l / I.b.xyz);
                    float bark = (step(length(q_4.xz), 0.0520000011) * step(q_4.y, 0.419999987));
                    bool v_379 = false;
                    if ((I.b.x == 1.0)) {
                      v_379 = (I.b.y == 1.0);
                    } else {
                      v_379 = false;
                    }
                    bool v_380 = false;
                    if (v_379) {
                      v_380 = (I.b.z == 1.0);
                    } else {
                      v_380 = false;
                    }
                    float k = sel((((0.340000004 * n1.z) + (0.230000004 * n2.w)) + (0.430000007 * n2.y)), (((big * 0.699999988) + (mid * 0.5)) - 0.100000001), v_380);
                    float v_381 = clamp(((q_4.y - 0.200000003) / 0.800000012), 0.0, 1.0);
                    col = (col * (((0.550000012 + (0.899999976 * fine)) * (0.699999988 + (0.600000024 * k))) * (0.550000012 + (0.600000024 * (v_381 * (v_381 * (3.0 - (2.0 * v_381))))))));
                    col = mix(col, vec3(0.0649999976, 0.0520000011, 0.0419999994), bark);
                    rough = 0.949999988;
                    h = (fine * 0.119999997);
                  } else {
                    if ((m == 3u)) {
                      vec2 P = vec2(6.0);
                      float v_382 = ln(uv.x, P.x, 0.0900000036, fw.x);
                      float j = max(v_382, ln(uv.y, P.y, 0.0900000036, fw.y));
                      float v_383 = ln(uv.x, 42.0, 0.899999976, fw.x);
                      float j2 = max(v_383, ln(uv.y, 42.0, 0.899999976, fw.y));
                      float cell = hash2(floor((uv / P)));
                      float v_384 = clamp(((far - 1.20000005) / 3.79999995), 0.0, 1.0);
                      float near = (1.0 - (v_384 * (v_384 * (3.0 - (2.0 * v_384)))));
                      float v_385 = clamp((((((((big * 0.25) + (far0.x * 0.200000003)) + (far0.y * 0.200000003)) + (mid * 0.349999994)) + ((g_look.w - 0.5) * 0.349999994)) - 0.5) / 0.120000005), 0.0, 1.0);
                      float pud = (v_385 * (v_385 * (3.0 - (2.0 * v_385))));
                      col = (col * ((((0.699999988 + (0.349999994 * mid)) + ((0.200000003 * (cell - 0.5)) * near)) * (1.0 - (0.449999988 * j))) * (1.0 + (0.5 * j2))));
                      col = (col * mix(1.0, 0.5, pud));
                      rough = mix(((0.400000006 + (0.200000003 * fine)) + ((0.100000001 * cell) * near)), 0.0450000018, pud);
                      h = (((((fine * 0.0350000001) - (j * 0.0500000007)) + ((cell * 0.0120000001) * near)) * (1.0 - pud)) * near);
                    } else {
                      if ((m == 4u)) {
                        float v_386 = uv.x;
                        float v_387 = ln((v_386 + (hash((floor((uv.y / 6.0)) + seed)) * 17.0)), 17.0, 0.159999996, fw.x);
                        float j = max(v_387, ln(uv.y, 6.0, 0.159999996, fw.y));
                        float cell = hash2((floor(vec2((uv.x / 17.0), (uv.y / 6.0))) + seed));
                        col = (col * (((0.699999988 + ((0.600000024 * cell) * 0.600000024)) * (0.75 + (0.5 * mid))) * (1.0 - (0.5 * j))));
                        v_72 = 0.649999976;
                        rough = ((0.340000004 + (0.300000012 * mid)) + (0.150000006 * cell));
                        h = ((-(j) * 0.0799999982) + (cell * 0.0199999996));
                        float v_388 = ln((uv.y + 3.0), 24.0, 0.699999988, fw.y);
                        float s = (v_388 * step(0.720000029, hash2((floor(vec2((uv.x / 5.0), (uv.y / 24.0))) + (seed * 3.0)))));
                        em = (((vec3(0.75, 0.920000017, 1.0) * s) * 2.4000001) * sel(1.0, 0.0, up));
                      } else {
                        if ((m == 5u)) {
                          float v_389 = ln(uv.y, 0.419999987, 0.129999995, fw.y);
                          float r = (v_389 * sel(1.0, 0.0, (tl >= 0)));
                          vec3 v_390 = col;
                          col = (v_390 * ((((0.600000024 + (0.550000012 * big)) + (0.400000006 * (mid - 0.5))) * (1.0 - (0.400000006 * r))) * (0.850000024 + (0.300000012 * hash((seed * 31.0))))));
                          vec3 v_391 = col;
                          col = mix(v_391, (vec3(dot(col, vec3(0.330000013))) * vec3(1.10000002, 0.980000019, 0.899999976)), 0.340000004);
                          float v_392 = clamp(((((n1.y * 0.600000024) + (n0.x * 0.400000006)) - 0.519999981) / 0.200000048), 0.0, 1.0);
                          float moss = (v_392 * (v_392 * (3.0 - (2.0 * v_392))));
                          col = mix(col, vec3(0.075000003, 0.0799999982, 0.0549999997), (moss * 0.349999994));
                          rough = 0.620000005;
                          h = (-(r) * 0.0399999991);
                        } else {
                          if ((m == 6u)) {
                            vec3 q_5 = (o.l / I.b.xyz);
                            float v_393 = clamp(((q_5.y - 0.861999989) / 0.00999999046), 0.0, 1.0);
                            float hd = ((v_393 * (v_393 * (3.0 - (2.0 * v_393)))) * step(abs(q_5.x), 0.300000012));
                            float hand = (step(0.405000001, abs(q_5.x)) * step(q_5.y, 0.529999971));
                            vec3 skin = mix(vec3(0.400000006, 0.25, 0.170000002), vec3(0.200000003, 0.115000002, 0.075000003), hash((seed * 5.0999999)));
                            float v_394 = step(0.720000029, hash((seed * 8.30000019)));
                            vec3 hair = mix(vec3(0.0179999992, 0.0140000004, 0.0120000001), vec3(0.25999999, 0.189999998, 0.129999995), (v_394 * hash((seed * 2.9000001))));
                            float v_395 = clamp(((q_5.z - -0.0199999996) / 0.0799999982), 0.0, 1.0);
                            float v_396 = clamp(((q_5.y - 0.954999983) / 0.00999999046), 0.0, 1.0);
                            float face = ((v_395 * (v_395 * (3.0 - (2.0 * v_395)))) * (1.0 - (v_396 * (v_396 * (3.0 - (2.0 * v_396))))));
                            vec3 v_397 = col;
                            col = (v_397 * (0.75 + (0.5 * hash((seed * 3.29999995)))));
                            vec3 v_398 = col;
                            col = mix(v_398, mix(hair, skin, max(face, step(0.899999976, hash((seed * 6.69999981))))), hd);
                            col = mix(col, skin, hand);
                            rough = 0.800000012;
                            h = 0.0;
                            bool v_399 = false;
                            if ((seed < 1.0)) {
                              float v_400 = hash((seed * 17.2999992));
                              v_399 = (v_400 < g_pil.w);
                            } else {
                              v_399 = false;
                            }
                            if (v_399) {
                              vec3 tint = mix(vec3(1.0, 0.600000024, 0.25999999), vec3(0.800000012, 0.920000017, 1.0), step(0.449999988, hash((seed * 23.1000004))));
                              float px = (((length((o.w - g_eye.xyz)) * length(g_up.xyz)) * 2.0) / g_res.y);
                              float v_401 = clamp(((q_5.y - 0.860000014) / 0.0699999928), 0.0, 1.0);
                              float head = (v_401 * (v_401 * (3.0 - (2.0 * v_401))));
                              float v_402 = clamp(((px - 0.0500000007) / 0.109999999), 0.0, 1.0);
                              vec3 v_403 = ((tint * mix((hand * 14.0), ((head * 12.0) * (0.400000006 + hash((seed * 41.0)))), (v_402 * (v_402 * (3.0 - (2.0 * v_402)))))) * (1.0 + (min(px, 1.20000005) * 5.0)));
                              em = (v_403 * (0.75 + (0.25 * sin(((g_eye.w * (3.0 + (seed * 9.0))) + (seed * 80.0))))));
                            }
                          } else {
                            if ((m == 10u)) {
                              em = (I.c.xyz * (0.150000006 + ((1.5 * seed) * seed)));
                              col = vec3(0.300000012);
                            } else {
                              bool v_404 = false;
                              if ((m == 7u)) {
                                v_404 = rawc;
                              } else {
                                v_404 = false;
                              }
                              if (v_404) {
                                bool blade = (I.b.x < I.b.z);
                                float wide = max(I.b.x, I.b.z);
                                float u = sel((o.l.x * o.ln.z), (-(o.l.z) * o.ln.x), blade);
                                vec2 st_1 = clamp(vec2((0.5 + (u / wide)), (1.0 - (o.l.y / I.b.y))), vec2(0.00999999978), vec2(0.99000001));
                                vec2 texel = sel(vec2(256.0, 64.0), vec2(64.0, 256.0), blade);
                                vec2 v_405 = vec2(rem(seed, 4.0), floor((seed / 4.0)));
                                vec2 tile = sel(v_405, vec2(seed, 1.0), blade);
                                float lod = clamp(log2(max(0.00999999978, max(((fw.x * texel.x) / wide), ((fw.y * texel.y) / I.b.y)))), 0.0, 4.0);
                                bool v_406 = false;
                                if ((seed >= 64.0)) {
                                  v_406 = (seed < 74.0);
                                } else {
                                  v_406 = false;
                                }
                                bool panel9 = v_406;
                                float py9 = sel((4.0 + floor(((seed - 64.0) * 0.5))), ((float(uvec2(uint(textureSize(signs, 0).x), uint(textureSize(signs, 0).y)).y) / 256.0) - 1.0), (seed >= 72.0));
                                vec2 addr9 = vec2(rem(seed, 2.0), py9);
                                vec2 panelSize9 = vec2(512.0, 256.0);
                                float panelLod9 = clamp(log2(max(0.00999999978, max(((fw.x * panelSize9.x) / wide), ((fw.y * panelSize9.y) / I.b.y)))), 0.0, 4.0);
                                vec2 edge9 = (vec2((0.5 * exp2(ceil(panelLod9)))) / panelSize9);
                                vec2 panelUV9 = clamp(st_1, edge9, (vec2(1.0) - edge9));
                                vec2 pixel9 = sel(((tile + st_1) * texel), ((addr9 + panelUV9) * panelSize9), panel9);
                                uint v_407 = min(0u, (uint(textureQueryLevels(signs)) - 1u));
                                vec2 v_408 = (pixel9 / vec2(uvec2(uint(textureSize(signs, 0).x), uint(textureSize(signs, 0).y))));
                                float glyph_1 = textureLod(signs, v_408, sel(lod, panelLod9, panel9)).x;
                                bool face = (sel(an.z, an.x, blade) > 0.600000024);
                                vec3 letters = sel(vec3(0.980000019, 0.910000026, 0.74000001), vec3(0.0280000009, 0.0350000001, 0.0450000018), (I.c.y > 0.419999987));
                                col = sel(vec3(0.075000003, 0.0820000023, 0.0850000009), mix(I.c.xyz, letters, glyph_1), face);
                                em = (col * sel(0.0, mix(1.54999995, 0.209999993, g_fwd.w), face));
                                rough = 0.360000014;
                                bool v_409 = false;
                                if (panel9) {
                                  v_409 = face;
                                } else {
                                  v_409 = false;
                                }
                                if (v_409) {
                                  float v_410 = clamp(((glyph_1 - 0.600000024) / 0.349999964), 0.0, 1.0);
                                  vec3 phosphor9 = mix(I.c.xyz, vec3(0.829999983, 0.943000019, 1.0), (v_410 * (v_410 * (3.0 - (2.0 * v_410)))));
                                  col = vec3(0.0120000001, 0.0170000009, 0.0209999997);
                                  em = (phosphor9 * (0.0450000018 + (glyph_1 * 1.95000005)));
                                  rough = 0.289999992;
                                }
                              } else {
                                if (scrn) {
                                  bool drum = ((f & 16u) != 0u);
                                  bool blade = (I.b.x < I.b.z);
                                  float wide = sel(max(I.b.x, I.b.z), (1.57079995 * (I.b.x + I.b.z)), drum);
                                  float tall = I.b.y;
                                  bool face = sel((sel(an.z, an.x, blade) > 0.600000024), !(up), drum);
                                  vec2 T = vec2((mu + (wide * 0.5)), o.l.y);
                                  float lo = min(wide, tall);
                                  float px = max(mfw.x, mfw.y);
                                  float bz = clamp((lo * 0.0219999999), 0.0299999993, 0.319999993);
                                  float e = min(sel(min(T.x, (wide - T.x)), 9.0, drum), min(T.y, (tall - T.y)));
                                  float on = clamp((((e - bz) / max(px, 0.000500000024)) + 0.5), 0.0, 1.0);
                                  float v_411 = (bz * 0.449999988);
                                  float v_412 = clamp(((e - v_411) / (0.0 - v_411)), 0.0, 1.0);
                                  col = (vec3(0.0299999993, 0.0320000015, 0.0359999985) * (1.0 + (0.800000012 * (v_412 * (v_412 * (3.0 - (2.0 * v_412)))))));
                                  rough = 0.5;
                                  h = 0.0;
                                  bool v_413 = false;
                                  if (face) {
                                    v_413 = (on > 0.0);
                                  } else {
                                    v_413 = false;
                                  }
                                  if (v_413) {
                                    float day = g_fwd.w;
                                    float t = g_eye.w;
                                    float pit = clamp((lo / 110.0), 0.0219999999, 0.109999999);
                                    float v_414 = clamp((((px / pit) - 0.219999999) / 0.280000001), 0.0, 1.0);
                                    float near = (1.0 - (v_414 * (v_414 * (3.0 - (2.0 * v_414)))));
                                    vec2 Q = mix(T, ((floor((T / pit)) + 0.5) * pit), near);
                                    float beat = ((t / (9.0 + (9.0 * hash((seed * 77.0))))) + (seed * 13.0));
                                    float turn = floor(beat);
                                    float ph = fract(beat);
                                    float edge = (ph * 26.0);
                                    float row = hash2(vec2(floor(((T.y / lo) * 14.0)), turn));
                                    bool v_415 = ((tint_f32_to_i32(turn) & 1) == 1);
                                    bool v_416 = false;
                                    if ((edge < 1.0)) {
                                      v_416 = (row > edge);
                                    } else {
                                      v_416 = false;
                                    }
                                    bool other = (v_415 != v_416);
                                    float s = fract(((seed * 0.731000006) + sel(0.136999995, 0.658999979, other)));
                                    vec3 c = advert(((Q - bz) / (lo - (2.0 * bz))), (vec2((wide - (2.0 * bz)), (tall - (2.0 * bz))) / (lo - (2.0 * bz))), s, t, (px / lo));
                                    float hi = max(I.c.x, max(I.c.y, I.c.z));
                                    float sat = ((hi - min(I.c.x, min(I.c.y, I.c.z))) / max(hi, 0.00100000005));
                                    float lum = dot(c, vec3(0.25, 0.600000024, 0.150000006));
                                    c = mix(c, (((((lum * 0.800000012) + 0.119999997) * I.c.xyz) / max(hi, 0.00100000005)) * 1.5), (sat * 0.449999988));
                                    vec2 tileN = floor((T / clamp((lo / 6.0), 0.5, 2.4000001)));
                                    float ms = clamp((lo / 6.0), 0.5, 2.4000001);
                                    float v_417 = ln(T.x, ms, 0.0199999996, mfw.x);
                                    float v_418 = clamp(((px - 0.0199999996) / 0.099999994), 0.0, 1.0);
                                    float cut = (max(v_417, ln(T.y, ms, 0.0199999996, mfw.y)) * (1.0 - (v_418 * (v_418 * (3.0 - (2.0 * v_418))))));
                                    float v_419 = clamp(((length((fract((T / pit)) - 0.5)) - 0.519999981) / -0.319999993), 0.0, 1.0);
                                    float led = mix(1.0, (1.75 * (v_419 * (v_419 * (3.0 - (2.0 * v_419))))), (near * 0.75));
                                    vec3 v_420 = c;
                                    c = (v_420 * (((led * (1.0 - (0.550000012 * cut))) * (0.949999988 + (0.100000001 * hash2((tileN + (seed * 9.0)))))) * (0.970000029 + (0.0299999993 * sin((((T.y / lo) * 9.0) - (t * 1.70000005)))))));
                                    em = ((c * mix(1.45000005, 1.14999998, day)) * on);
                                    col = mix(col, vec3(0.0160000008), on);
                                    rough = 0.419999987;
                                  }
                                } else {
                                  if ((m == 7u)) {
                                    em = ((I.c.xyz * seed) * mix(1.0, 0.219999999, g_fwd.w));
                                    col = vec3(0.0199999996);
                                    rough = 0.400000006;
                                    bool v_421 = false;
                                    if ((f == 7u)) {
                                      v_421 = (an.z > 0.800000012);
                                    } else {
                                      v_421 = false;
                                    }
                                    bool v_422 = false;
                                    if (v_421) {
                                      v_422 = (I.b.z <= 0.159999996);
                                    } else {
                                      v_422 = false;
                                    }
                                    bool v_423 = false;
                                    if (v_422) {
                                      v_423 = (I.b.x >= 1.20000005);
                                    } else {
                                      v_423 = false;
                                    }
                                    bool v_424 = false;
                                    if (v_423) {
                                      v_424 = (I.b.y >= 1.10000002);
                                    } else {
                                      v_424 = false;
                                    }
                                    bool v_425 = false;
                                    if (v_424) {
                                      v_425 = (I.b.y <= 3.04999995);
                                    } else {
                                      v_425 = false;
                                    }
                                    bool v_426 = false;
                                    if (v_425) {
                                      v_426 = (I.c.x > 0.839999974);
                                    } else {
                                      v_426 = false;
                                    }
                                    bool v_427 = false;
                                    if (v_426) {
                                      v_427 = (I.c.y > 0.479999989);
                                    } else {
                                      v_427 = false;
                                    }
                                    bool v_428 = false;
                                    if (v_427) {
                                      v_428 = (I.c.z > 0.230000004);
                                    } else {
                                      v_428 = false;
                                    }
                                    bool v_429 = false;
                                    if (v_428) {
                                      v_429 = (far < 0.230000004);
                                    } else {
                                      v_429 = false;
                                    }
                                    if (v_429) {
                                      float v_430 = clamp(((far - 0.0599999987) / 0.170000002), 0.0, 1.0);
                                      float nk = (1.0 - (v_430 * (v_430 * (3.0 - (2.0 * v_430)))));
                                      float count = max(roundEven((I.b.x / 3.5)), 1.0);
                                      float width = (I.b.x / count);
                                      float u = ((o.l.x + (I.b.x * 0.5)) / width);
                                      vec2 pix = vec2(((fract(u) - 0.5) * width), (o.l.y - (I.b.y * 0.5)));
                                      vec2 size = vec2(width, I.b.y);
                                      vec2 edge = ((size * 0.5) - abs(pix));
                                      float v_431 = (0.0379999988 - far);
                                      float v_432 = clamp(((min(edge.x, edge.y) - v_431) / ((0.064000003 + far) - v_431)), 0.0, 1.0);
                                      float seam9 = (1.0 - (v_432 * (v_432 * (3.0 - (2.0 * v_432)))));
                                      float r = hash2(((floor((I.a.xz * 0.239999995)) + (floor(u) * 1.70000005)) + (seed * 87.0)));
                                      vec3 inside = bayRoom(pix, size, bayRay(o, I, false), r, (I.b.y < 1.88), far);
                                      col = mix(col, (vec3(0.0419999994, 0.0500000007, 0.0560000017) * inside), nk);
                                      em = (em * mix(vec3(1.0), (inside * (1.0 - (0.899999976 * seam9))), nk));
                                      rough = mix(rough, mix(0.170000002, 0.589999974, seam9), nk);
                                      h = mix(h, (0.0140000004 * seam9), nk);
                                    }
                                  } else {
                                    if ((m == 8u)) {
                                      vec2 u = vec2((o.l.x / I.b.x), ((o.l.y - (I.b.y * 0.699999988)) / I.b.x));
                                      float r = length(u);
                                      float aa = max((fw.y / I.b.x), 0.00200000009);
                                      float v_433 = clamp(((abs((r - 0.270000011)) - 0.0350000001) / ((0.0350000001 + aa) - 0.0350000001)), 0.0, 1.0);
                                      float ring = (1.0 - (v_433 * (v_433 * (3.0 - (2.0 * v_433)))));
                                      float v_434 = clamp(((abs(u.y) - -0.100000001) / 0.720000029), 0.0, 1.0);
                                      float taper = (0.0549999997 * (1.0 - (v_434 * (v_434 * (3.0 - (2.0 * v_434))))));
                                      float v_435 = clamp(((abs(u.x) - taper) / ((taper + aa) - taper)), 0.0, 1.0);
                                      float sp = ((1.0 - (v_435 * (v_435 * (3.0 - (2.0 * v_435))))) * step(abs(u.y), 0.620000005));
                                      col = mix((col * (0.75 + (0.400000006 * mid))), vec3(0.0179999992), max(ring, sp));
                                      float hem = step(0.469999999, abs(u.x));
                                      col = (col * (1.0 - (0.5 * hem)));
                                      rough = 0.899999976;
                                    } else {
                                      if ((m == 11u)) {
                                        float v_436 = clamp(((o.w.x - -50.0) / 100.0), 0.0, 1.0);
                                        float v_437 = clamp(((o.w.z - 2890.0) / 250.0), 0.0, 1.0);
                                        float v_438 = clamp(((o.w.y - -300.0) / 76.0), 0.0, 1.0);
                                        float harbour = (((1.0 - (v_436 * (v_436 * (3.0 - (2.0 * v_436))))) * (1.0 - (v_437 * (v_437 * (3.0 - (2.0 * v_437)))))) * (1.0 - (v_438 * (v_438 * (3.0 - (2.0 * v_438))))));
                                        rough = (0.0700000003 + (harbour * (0.104999997 + (0.135000005 * r1.z))));
                                        float v_439 = clamp(((far - 0.5) / 3.5), 0.0, 1.0);
                                        h = ((((r1.x * 0.300000012) + (r1.y * 0.25)) * (0.699999988 + (0.800000012 * harbour))) * (1.0 - (v_439 * (v_439 * (3.0 - (2.0 * v_439))))));
                                        col = (col + ((vec3(0.00800000038, 0.0329999998, 0.023) * harbour) * r1.w));
                                      } else {
                                        if ((m == 12u)) {
                                          float v_440 = clamp(((far - 0.119999997) / 0.779999971), 0.0, 1.0);
                                          float nr = (1.0 - (v_440 * (v_440 * (3.0 - (2.0 * v_440)))));
                                          float mid2 = mix(0.5, mid, nr);
                                          float fin2 = mix(0.5, fine, nr);
                                          vec4 a1 = mix(vec4(0.5), n1, nr);
                                          vec4 a2 = mix(vec4(0.5), n2, nr);
                                          float bed = ((o.w.y + ((n0.x - 0.5) * 70.0)) + (o.w.x * 0.0500000007));
                                          vec3 v_441 = vec3(0.5, (bed / 210.0), 0.200000003);
                                          vec4 b1 = textureLod(nt, v_441, 0.0);
                                          float v_442 = clamp(((o.n.y - 0.550000012) / 0.349999964), 0.0, 1.0);
                                          float steep = (1.0 - (v_442 * (v_442 * (3.0 - (2.0 * v_442)))));
                                          vec3 v_443 = ((vec3(((q.x * 0.769999981) + (q.z * 0.639999986)), (o.w.y * 2.20000005), ((q.z * 0.769999981) - (q.x * 0.639999986))) / 1730.0) + (far2.xyz * 0.349999994));
                                          vec4 f3 = textureLod(nt, v_443, 0.0);
                                          vec3 v_444 = vec3(((q.x / 977.0) + (far2.y * 0.300000012)), (q.y / 5200.0), (q.z / 977.0));
                                          vec4 gul = textureLod(nt, v_444, 0.0);
                                          col = (mix(vec3(0.300000012, 0.289999992, 0.275000006), vec3(0.469999999, 0.449999988, 0.419999987), ((b1.y * 0.600000024) + (b1.z * 0.400000006))) * ((((0.300000012 + (0.449999988 * f3.y)) + (0.400000006 * far2.w)) + (0.25 * (big - 0.5))) + (0.400000006 * (mid2 - 0.5))));
                                          float v_445 = clamp(((((gul.x * 0.5) + (gul.z * 0.5)) - 0.419999987) / 0.240000039), 0.0, 1.0);
                                          col = (col * (1.0 - ((0.550000012 * steep) * (v_445 * (v_445 * (3.0 - (2.0 * v_445)))))));
                                          float v_446 = clamp((((o.w.y + ((n0.y - 0.5) * 160.0)) - 240.0) / 580.0), 0.0, 1.0);
                                          float low = (1.0 - (v_446 * (v_446 * (3.0 - (2.0 * v_446)))));
                                          float v_447 = clamp((((o.n.y + ((a1.x - 0.5) * 0.159999996)) - 0.660000026) / 0.219999969), 0.0, 1.0);
                                          float gentle = (v_447 * (v_447 * (3.0 - (2.0 * v_447))));
                                          float v_448 = clamp((((((((far2.x * 0.340000004) + (far0.y * 0.140000001)) + (n0.z * 0.180000007)) + (a1.y * 0.180000007)) + (a2.x * 0.159999996)) - 0.360000014) / 0.279999971), 0.0, 1.0);
                                          float scrub = (v_448 * (v_448 * (3.0 - (2.0 * v_448))));
                                          vec3 meadow = (mix(vec3(0.118000001, 0.112000003, 0.0659999996), vec3(0.0560000017, 0.0700000003, 0.0379999988), scrub) * ((0.550000012 + (0.550000012 * mid2)) + (0.449999988 * fin2)));
                                          col = mix((col * mix(vec3(1.0), vec3(1.10000002, 1.0, 0.860000014), g_fwd.w)), meadow, (((gentle * low) * (0.720000029 + (0.280000001 * scrub))) * step(-300.0, o.w.y)));
                                          float v_449 = clamp(((((a1.y * 0.5) + (a2.x * 0.5)) - 0.550000012) / 0.110000014), 0.0, 1.0);
                                          float v_450 = clamp(((o.n.y - 0.419999987) / 0.180000037), 0.0, 1.0);
                                          float tuft = ((((v_449 * (v_449 * (3.0 - (2.0 * v_449)))) * (v_450 * (v_450 * (3.0 - (2.0 * v_450))))) * low) * (1.0 - gentle));
                                          col = mix(col, vec3(0.0520000011, 0.061999999, 0.0320000015), (tuft * 0.75));
                                          rough = 0.899999976;
                                          h = ((((gul.w * 60.0) + (f3.w * 40.0)) + ((n0.w * 4.0) * f3.x)) + (n1.w * 1.60000002));
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  bool v_451 = false;
  if (!(early)) {
    v_451 = !(meadowMask);
  } else {
    v_451 = false;
  }
  if (v_451) {
    col = (col * tc);
  }
  bool v_452 = false;
  if (((f & 512u) != 0u)) {
    v_452 = (m == 0u);
  } else {
    v_452 = false;
  }
  if (v_452) {
    rough = fract(seed);
    v_72 = (floor(seed) * 0.100000001);
    h = 0.0;
    float rub = (length(o.ln) - 1.0);
    if ((rub > 0.0299999993)) {
      vec3 v_453 = vec3(((o.l.x * 1.89999998) + (o.l.y * 1.29999995)), (o.l.y * 2.29999995), (o.l.z * 0.109999999));
      vec4 s1 = textureLod(nt, v_453, 0.0);
      vec4 s2 = textureLod(nt, (o.l * vec3(0.899999976, 0.899999976, 0.699999988)), 0.0);
      float v_454 = (0.699999988 - (0.319999993 * rub));
      float v_455 = clamp((((((s1.z * 0.550000012) + (s1.w * 0.25)) + (s2.x * 0.200000003)) - v_454) / ((0.839999974 - (0.300000012 * rub)) - v_454)), 0.0, 1.0);
      float line = (v_455 * (v_455 * (3.0 - (2.0 * v_455))));
      float v_456 = clamp((((rub + (0.300000012 * (s2.y - 0.5))) - 0.300000012) / 0.5), 0.0, 1.0);
      float bare = (line * (v_456 * (v_456 * (3.0 - (2.0 * v_456)))));
      float l0 = dot(col, vec3(0.330000013));
      vec3 v_457 = col;
      vec3 v_458 = col;
      col = mix(v_457, mix(v_458, vec3(((l0 * 0.699999988) + 0.200000003)), 0.5), (line * min(1.0, (rub * 2.0))));
      col = mix(col, vec3(0.330000013, 0.330000013, 0.340000004), (bare * 0.850000024));
      rough = mix(rough, 0.550000012, (line * 0.699999988));
      v_72 = mix(v_72, 0.75, bare);
    }
  }
  bool gap9 = false;
  bool v_459 = false;
  if ((m == 15u)) {
    v_459 = ((f & 4096u) != 0u);
  } else {
    v_459 = false;
  }
  bool v_460 = false;
  if (v_459) {
    v_460 = !(unit);
  } else {
    v_460 = false;
  }
  if (v_460) {
    float v_461 = clamp((((o.l.y / max(0.00999999978, I.b.y)) - 0.0) / 0.870000005), 0.0, 1.0);
    float tipG = (v_461 * (v_461 * (3.0 - (2.0 * v_461))));
    col = ((I.c.xyz * mix(vec3(0.449999988, 0.419999987, 0.379999995), vec3(1.38999999, 1.25999999, 0.939999998), tipG)) * (0.810000002 + (0.400000006 * fine)));
    rough = 0.779999971;
    h = (0.000600000028 * fine);
  }
  bool v_462 = false;
  if ((m == 15u)) {
    v_462 = !(unit);
  } else {
    v_462 = false;
  }
  bool v_463 = false;
  if (v_462) {
    v_463 = !(ribc);
  } else {
    v_463 = false;
  }
  bool v_464 = false;
  if (v_463) {
    v_464 = !(rawc);
  } else {
    v_464 = false;
  }
  bool v_465 = false;
  if (v_464) {
    v_465 = ((f & 4096u) == 0u);
  } else {
    v_465 = false;
  }
  if (v_465) {
    vec3 local9 = (o.l / max(I.b.xyz, vec3(0.00999999978)));
    bool branch9 = (dot(o.ln, o.ln) > 3.0);
    bool v_466 = false;
    if (branch9) {
      v_466 = true;
    } else {
      bool v_467 = false;
      if ((length(local9.xz) < 0.0520000011)) {
        v_467 = (local9.y < 0.419999987);
      } else {
        v_467 = false;
      }
      v_466 = v_467;
    }
    bool trunk9 = v_466;
    float v_468 = clamp(((far - 0.0160000008) / 0.113999993), 0.0, 1.0);
    float close9 = (1.0 - (v_468 * (v_468 * (3.0 - (2.0 * v_468)))));
    if (trunk9) {
      vec4 split9 = textureLod(nt, ((o.l / vec3(0.879999995, 4.19999981, 0.879999995)) + seed), log2(max(1.0, (far * 73.0))));
      vec4 chip9 = textureLod(nt, ((o.l + (0.0160000008 * split9.xyz)) / vec3(0.319999993, 0.660000026, 0.319999993)), log2(max(1.0, (far * 200.0))));
      float v_469 = clamp(((((split9.w * 0.680000007) + (chip9.z * 0.319999993)) - 0.200000003) / 0.350000024), 0.0, 1.0);
      float ridge9 = (v_469 * (v_469 * (3.0 - (2.0 * v_469))));
      float v_470 = clamp(((((split9.x * 0.50999999) + (chip9.w * 0.49000001)) - 0.49000001) / 0.279999971), 0.0, 1.0);
      float pale9 = (v_470 * (v_470 * (3.0 - (2.0 * v_470))));
      float v_471 = clamp((((o.l.y + (0.189999998 * (n2.w - 0.5))) - 0.0599999987) / 0.629999995), 0.0, 1.0);
      float damp9 = (1.0 - (v_471 * (v_471 * (3.0 - (2.0 * v_471)))));
      vec3 wood9 = mix(vec3(0.0680000037, 0.0469999984, 0.0289999992), vec3(0.188999996, 0.158000007, 0.112999998), pale9);
      col = (mix(vec3(0.0790000036, 0.0610000007, 0.0419999994), (wood9 * (0.49000001 + (0.709999979 * ridge9))), close9) * (1.0 - (0.360000014 * damp9)));
      h = (close9 * ((0.00359999994 * ridge9) + (0.00150000001 * chip9.x)));
      rough = (0.819999993 + (0.100000001 * split9.x));
    } else {
      float cluster = ((((0.280000001 * n1.y) + (0.340000004 * n2.x)) + (0.230000004 * n2.z)) + (0.150000006 * n2.w));
      float v_472 = clamp(((cluster - 0.270000011) / 0.409999996), 0.0, 1.0);
      float spray = (v_472 * (v_472 * (3.0 - (2.0 * v_472))));
      float young = clamp(((0.25 * local9.y) + (0.680000007 * spray)), 0.0, 1.0);
      vec3 warm = mix(vec3(0.810000002, 0.939999998, 1.07000005), vec3(1.21000004, 1.02999997, 0.75), young);
      bool v_473 = false;
      if ((I.c.y > I.c.x)) {
        v_473 = (I.c.y > I.c.z);
      } else {
        v_473 = false;
      }
      bool green = v_473;
      col = (col * (sel(vec3(1.0), warm, green) * (0.649999976 + (0.699999988 * spray))));
      bool v_474 = false;
      if ((close9 > 0.100000001)) {
        v_474 = (((0.649999976 * n2.w) + (0.349999994 * n2.z)) < (0.239999995 * close9));
      } else {
        v_474 = false;
      }
      gap9 = v_474;
      float v_475 = clamp(((((n2.w * 0.649999976) + (n2.z * 0.349999994)) - 0.25) / 0.430000007), 0.0, 1.0);
      float leaf9 = (v_475 * (v_475 * (3.0 - (2.0 * v_475))));
      col = (col * (1.0 + ((close9 * 0.479999989) * (leaf9 - 0.5))));
      h = mix(h, ((0.0280000009 * leaf9) + (0.0549999997 * spray)), close9);
      rough = (0.75999999 + (0.140000001 * (1.0 - leaf9)));
    }
  }
  bool v_476 = false;
  if ((f == 0u)) {
    v_476 = (far < 0.200000003);
  } else {
    v_476 = false;
  }
  if (v_476) {
    float v_477 = clamp(((far - 0.0399999991) / 0.159999996), 0.0, 1.0);
    float detail = (1.0 - (v_477 * (v_477 * (3.0 - (2.0 * v_477)))));
    bool v_478 = false;
    if ((I.c.x > (I.c.y * 1.24000001))) {
      v_478 = (I.c.y > (I.c.z * 1.09000003));
    } else {
      v_478 = false;
    }
    bool v_479 = false;
    if (v_478) {
      v_479 = (I.c.z < 0.200000003);
    } else {
      v_479 = false;
    }
    bool timber = v_479;
    float across = sel(I.b.x, I.b.z, (an.x > 0.600000024));
    float along = sel(I.b.y, I.b.z, up);
    vec2 plank = sel(uv, uv.yx, (across > along));
    vec3 v_480 = vec3((plank.x / 0.529999971), (plank.y / 6.0), seed);
    vec4 grain = textureLod(nt, v_480, max(0.0, log2(max((far * 54.0), 1.0))));
    float marks = sel((0.349999994 * (fine - 0.5)), ((0.519999981 * (grain.w - 0.5)) + (0.219999999 * (grain.y - 0.5))), timber);
    col = (col * (1.0 + (detail * (marks + (0.159999996 * (mid - 0.5))))));
    rough = mix(rough, clamp(((0.639999986 + (0.300000012 * marks)) + (0.100000001 * mid)), 0.5, 0.899999976), detail);
    h = mix(h, ((0.00300000003 * grain.w) + (0.00400000019 * fine)), detail);
  }
  bool v_481 = false;
  if ((m == 1u)) {
    v_481 = true;
  } else {
    v_481 = (m == 2u);
  }
  bool v_482 = false;
  if (v_481) {
    v_482 = true;
  } else {
    v_482 = (m == 9u);
  }
  bool v_483 = false;
  if (v_482) {
    v_483 = !(up);
  } else {
    v_483 = false;
  }
  bool v_484 = false;
  if (v_483) {
    v_484 = ((f & 16u) == 0u);
  } else {
    v_484 = false;
  }
  bool v_485 = false;
  if (v_484) {
    v_485 = (I.b.y > 2.5);
  } else {
    v_485 = false;
  }
  bool v_486 = false;
  if (v_485) {
    bool v_487 = false;
    if (rawc) {
      v_487 = ribc;
    } else {
      v_487 = false;
    }
    v_486 = !(v_487);
  } else {
    v_486 = false;
  }
  if (v_486) {
    float v_488 = clamp(((rough - 0.5) / 0.24000001), 0.0, 1.0);
    float matt = (v_488 * (v_488 * (3.0 - (2.0 * v_488))));
    float head = max((I.b.y - o.l.y), 0.0);
    float v_489 = clamp((((o.l.y + ((mid - 0.5) * 0.360000014)) - 0.0350000001) / 0.504999995), 0.0, 1.0);
    float foot = (1.0 - (v_489 * (v_489 * (3.0 - (2.0 * v_489)))));
    float v_490 = clamp((((((st.x * 0.540000021) + (n1.y * 0.289999992)) + (n2.y * 0.170000002)) - 0.439999998) / 0.280000031), 0.0, 1.0);
    float drip = (v_490 * (v_490 * (3.0 - (2.0 * v_490))));
    float v_491 = clamp(((head - 0.0) / ((0.189999998 + (0.389999986 * drip)) - 0.0)), 0.0, 1.0);
    float eave = (1.0 - (v_491 * (v_491 * (3.0 - (2.0 * v_491)))));
    float v_492 = clamp(((far - 0.119999997) / 0.439999998), 0.0, 1.0);
    float patina = (matt * (1.0 - (v_492 * (v_492 * (3.0 - (2.0 * v_492))))));
    col = (col * (1.0 - (patina * (((0.25 * eave) + (foot * (0.189999998 + (0.170000002 * drip)))) + (0.0700000003 * drip)))));
    rough = mix(rough, 0.579999983, ((patina * foot) * drip));
  }
  bool v_493 = false;
  if ((g_fog.w > 0.0)) {
    v_493 = ((f & 512u) == 0u);
  } else {
    v_493 = false;
  }
  bool v_494 = false;
  if (v_493) {
    bool v_495 = false;
    if ((m <= 3u)) {
      v_495 = true;
    } else {
      v_495 = (m == 5u);
    }
    bool v_496 = false;
    if (v_495) {
      v_496 = true;
    } else {
      v_496 = (m == 9u);
    }
    bool v_497 = false;
    if (v_496) {
      v_497 = true;
    } else {
      v_497 = (m == 12u);
    }
    v_494 = v_497;
  } else {
    v_494 = false;
  }
  if (v_494) {
    float inSq = ((step(abs(o.w.x), 345.0) * step(-440.0, o.w.z)) * step(o.w.z, 600.0));
    float v_498 = clamp(((gn.y - 0.620000005) / 0.300000012), 0.0, 1.0);
    float base = (v_498 * (v_498 * (3.0 - (2.0 * v_498))));
    float v_499 = clamp(((((((((far2.y * 0.25) + (far2.z * 0.200000003)) + (far0.x * 0.200000003)) + (far0.z * 0.150000006)) + (mid * 0.200000003)) + ((g_fog.w - 0.5) * 0.300000012)) - 0.400000006) / 0.200000018), 0.0, 1.0);
    float lie = (v_499 * (v_499 * (3.0 - (2.0 * v_499))));
    float road = (step(abs(o.w.x), 33.0) * step(630.0, o.w.z));
    float v_500 = clamp((((((st.y * 0.5) + (st.x * 0.5)) + 0.119999997) - 0.419999987) / 0.180000037), 0.0, 1.0);
    bool v_501 = false;
    if ((m == 3u)) {
      v_501 = true;
    } else {
      v_501 = (m == 12u);
    }
    float track = sel(1.0, (v_500 * (v_500 * (3.0 - (2.0 * v_500)))), v_501);
    float v_502 = clamp((((o.w.y + ((mid - 0.5) * 200.0)) - 480.0) / 420.0), 0.0, 1.0);
    float k = ((((((base * lie) * track) * (1.0 - inSq)) * (1.0 - (road * 0.930000007))) * 0.920000017) * (v_502 * (v_502 * (3.0 - (2.0 * v_502)))));
    col = mix(col, vec3(0.419999987, 0.449999988, 0.485000014), k);
    rough = mix(rough, 0.860000014, k);
  }
  bool v_503 = false;
  if (((f & 8192u) != 0u)) {
    v_503 = !(meadowMask);
  } else {
    v_503 = false;
  }
  if (v_503) {
    uint kind9 = (f & 15u);
    vec3 mat9 = I.c.xyz;
    float pix9 = max(far, 9.99999975e-05);
    float v_504 = clamp(((pix9 - 0.00100000005) / 0.00799999945), 0.0, 1.0);
    float mill9 = (1.0 - (v_504 * (v_504 * (3.0 - (2.0 * v_504)))));
    float v_505 = clamp(((pix9 - 0.00600000005) / 0.0589999966), 0.0, 1.0);
    float detail9 = (1.0 - (v_505 * (v_505 * (3.0 - (2.0 * v_505)))));
    float v_506 = clamp(((pix9 - 0.0399999991) / 0.199999988), 0.0, 1.0);
    float coarse9 = (1.0 - (v_506 * (v_506 * (3.0 - (2.0 * v_506)))));
    vec2 v_507 = uv;
    vec2 base9 = (v_507 + vec2((seed * 7.0999999), (seed * 9.30000019)));
    vec2 fw9 = max(fw, vec2(9.99999975e-05));
    float across9 = sel(I.b.x, I.b.z, (an.x > 0.600000024));
    float along9 = sel(I.b.y, I.b.z, up);
    vec2 grain9 = sel(base9, base9.yx, (across9 > along9));
    col = mat9;
    h = 0.0;
    rough = 0.680000007;
    v_72 = 0.0;
    em = vec3(0.0);
    if (((f & 2097152u) != 0u)) {
      vec2 extentC = max(vec2(0.0199999996), vec2(across9, along9));
      vec2 countsC = max(vec2(1.0), roundEven((extentC / vec2(0.414999992, sel(0.342000008, 0.414999992, up)))));
      vec2 v_508 = (uv / extentC);
      vec2 gridC = ((v_508 + vec2(0.5, sel(0.0, 0.5, up))) * countsC);
      vec2 texelC = ((fw9 * countsC) / extentC);
      vec2 packC = fract(gridC);
      float tintC = hash2((floor(gridC) + (seed * 137.0)));
      float widthC = max(texelC.x, texelC.y);
      float v_509 = clamp(((widthC - 0.0549999997) / 0.234999985), 0.0, 1.0);
      float readC = (1.0 - (v_509 * (v_509 * (3.0 - (2.0 * v_509)))));
      vec2 distC = min(packC, (1.0 - packC));
      float v_510 = clamp(((min(distC.x, distC.y) - 0.00300000003) / ((0.0219999999 + widthC) - 0.00300000003)), 0.0, 1.0);
      float seamC = ((1.0 - (v_510 * (v_510 * (3.0 - (2.0 * v_510))))) * readC);
      float bandC = abs(((packC.y - 0.159999996) - (0.550000012 * step(0.579999983, seed))));
      float v_511 = clamp(((bandC - 0.0520000011) / ((0.0689999983 + widthC) - 0.0520000011)), 0.0, 1.0);
      float printC = ((1.0 - (v_511 * (v_511 * (3.0 - (2.0 * v_511))))) * readC);
      float v_512 = clamp(((abs((packC.x - 0.5)) - 0.0480000004) / ((0.064000003 + widthC) - 0.0480000004)), 0.0, 1.0);
      float tapeC = ((1.0 - (v_512 * (v_512 * (3.0 - (2.0 * v_512))))) * readC);
      vec2 labelC = abs((packC - vec2(0.289999992, 0.409999996)));
      float v_513 = clamp(((max((labelC.x * 5.30000019), (labelC.y * 8.19999981)) - 1.0) / ((1.09000003 + (widthC * 6.0)) - 1.0)), 0.0, 1.0);
      float paperC = ((1.0 - (v_513 * (v_513 * (3.0 - (2.0 * v_513))))) * readC);
      float v_514 = clamp(((widthC - 0.00400000019) / 0.0139999986), 0.0, 1.0);
      float barsC = (step(0.550000012, fract(((packC.x * 29.0) + seed))) * (1.0 - (v_514 * (v_514 * (3.0 - (2.0 * v_514))))));
      col = (mat9 * ((0.839999974 + (0.280000001 * tintC)) + (0.0659999996 * mid)));
      col = mix(col, vec3(0.860000014, 0.754999995, 0.550000012), sel((0.560000002 * printC), (0.680000007 * tapeC), up));
      col = mix(col, (vec3(0.810000002, 0.786000013, 0.703000009) * (1.0 - (0.810000002 * barsC))), paperC);
      col = (col * (1.0 - (0.529999971 * seamC)));
      h = (((0.000600000028 * fine) + (0.000390000001 * paperC)) - (0.00400000019 * seamC));
      rough = ((0.74000001 - sel((0.180000007 * printC), (0.409999996 * tapeC), up)) - (0.170000002 * paperC));
    } else {
      if ((kind9 <= 1u)) {
        vec2 b9 = grain9;
        float key9 = seed;
        float seam9 = 0.0;
        float value9 = 1.0;
        vec2 v_515 = uv;
        vec2 floor9 = (v_515 + vec2(0.0, min(0.0, seed)));
        bool v_516 = false;
        if ((kind9 == 1u)) {
          v_516 = ((f & 192u) != 0u);
        } else {
          v_516 = false;
        }
        if (v_516) {
          bool broad9 = ((f & 128u) != 0u);
          vec2 sizeP = sel(vec2(0.140000001, 2.70000005), vec2(0.185000002, 3.0), broad9);
          float rowP = floor((floor9.x / sizeP.x));
          float startP = (0.25 * floor((hash((rowP * 8.71100044)) * 4.0)));
          vec2 pP = ((floor9 / sizeP) + vec2(0.0, startP));
          vec2 localP = fract(pP);
          vec2 gapP = (min(localP, (vec2(1.0) - localP)) * sizeP);
          float darkP = min(gapP.x, gapP.y);
          float v_517 = clamp(((darkP - 0.000500000024) / ((0.00240000011 + pix9) - 0.000500000024)), 0.0, 1.0);
          seam9 = (((1.0 - (v_517 * (v_517 * (3.0 - (2.0 * v_517))))) * detail9) * min(1.0, (0.00400000019 / pix9)));
          key9 = hash2((floor(pP) + 41.0));
          b9 = ((localP * sizeP) + (vec2(19.2000008, 5.73000002) * key9));
          value9 = (1.0 + (coarse9 * ((0.284000009 * (key9 - 0.5)) - (0.0829999968 * seam9))));
        } else {
          if ((kind9 == 1u)) {
            vec2 grid9 = (vec2((floor9.x + floor9.y), (floor9.y - floor9.x)) * 4.87659836);
            vec2 cell9 = floor(grid9);
            bool row9 = (fract(((cell9.x - cell9.y) / 10.0)) < 0.5);
            vec2 v_518 = (grid9.yx - vec2((cell9.x + 1.0), 0.0));
            vec2 axes9 = sel(v_518, (grid9 - vec2(cell9.y, 0.0)), row9);
            vec2 pl9 = vec2((fract((axes9.x / 10.0)) * 10.0), fract(axes9.y));
            vec2 d9 = (min(pl9, (vec2(5.0, 1.0) - pl9)) * 0.144999996);
            float v_519 = clamp(((min(d9.x, d9.y) - 0.000500000024) / ((0.00200000009 + pix9) - 0.000500000024)), 0.0, 1.0);
            seam9 = (((1.0 - (v_519 * (v_519 * (3.0 - (2.0 * v_519))))) * detail9) * min(1.0, (0.00400000019 / pix9)));
            key9 = hash2((floor((axes9 / vec2(10.0, 1.0))) + sel(17.0, 41.0, row9)));
            b9 = ((pl9.yx * 0.144999996) + vec2((key9 * 9.0), (key9 * 4.0)));
            value9 = (1.0 + (coarse9 * ((0.270000011 * (key9 - 0.5)) + sel(-0.0419999994, 0.0419999994, row9))));
          }
        }
        vec3 v_520 = vec3((b9 / vec2(0.280000001, 2.96000004)), key9);
        vec4 rings9 = textureLod(nt, v_520, max(0.0, log2((96.0 * pix9))));
        float stria9 = (sin((((b9.x * 420.0) + (rings9.x * 16.0)) + (rings9.z * 5.0))) * mill9);
        float grainV9 = ((((0.340000004 * (rings9.z - 0.5)) + (0.25 * (rings9.w - 0.5))) * detail9) + (0.0579999983 * stria9));
        col = ((mat9 * ((value9 + (0.109999999 * (mid - 0.5))) + grainV9)) * (1.0 - (0.540000021 * seam9)));
        rough = clamp((((0.540000021 + (0.0599999987 * key9)) - (0.239999995 * grainV9)) + (0.159999996 * seam9)), 0.479999989, 0.74000001);
        h = ((0.00179999997 * grainV9) - (0.00190000003 * seam9));
      } else {
        bool v_521 = false;
        if ((kind9 == 2u)) {
          v_521 = ((f & 192u) == 192u);
        } else {
          v_521 = false;
        }
        if (v_521) {
          vec2 faceA = vec2(sel(o.w.x, o.w.z, (an.x > 0.600000024)), sel(o.w.y, o.w.z, up));
          vec2 unitA = (faceA / 0.148000002);
          vec2 cellA = floor(unitA);
          vec2 qA = (fract(unitA) - 0.5);
          float edgeA = (0.5 - max(abs(qA.x), abs(qA.y)));
          float v_522 = clamp(((pix9 - 0.00800000038) / 0.0399999991), 0.0, 1.0);
          float resA = (1.0 - (v_522 * (v_522 * (3.0 - (2.0 * v_522)))));
          float aaA = clamp((pix9 / 0.148000002), 0.00800000038, 0.140000001);
          float hueA = (hash2((cellA + 0.389999986)) - 0.5);
          float v_523 = clamp(((edgeA - 0.00700000022) / ((0.0179999992 + min(aaA, 0.0439999998)) - 0.00700000022)), 0.0, 1.0);
          float jointA = mix(0.0529999994, (1.0 - (v_523 * (v_523 * (3.0 - (2.0 * v_523))))), resA);
          vec2 lobeA = vec2(max(abs(qA.x), abs(qA.y)), min(abs(qA.x), abs(qA.y)));
          float leafA = length(((lobeA - vec2(0.241999999, 0.0)) * vec2(0.579999983, 1.0)));
          float v_524 = clamp(((min(leafA, (abs((length(qA) - 0.437000006)) * 2.5999999)) - 0.063000001) / ((0.074000001 + aaA) - 0.063000001)), 0.0, 1.0);
          float paintA = (1.0 - (v_524 * (v_524 * (3.0 - (2.0 * v_524)))));
          vec3 glazeA = (vec3(0.720000029, 0.703000009, 0.601000011) * (0.963999987 + (0.0920000002 * hueA)));
          vec3 dyeA = mix(vec3(0.0179999992, 0.0790000036, 0.184), mat9, (0.180000007 + (0.075000003 * hueA)));
          vec3 patternA = mix(glazeA, dyeA, mix(0.340000004, paintA, resA));
          float v_525 = clamp(((hash2((cellA + vec2(63.0, 7.0))) - 0.836000025) / 0.136999965), 0.0, 1.0);
          float wearA = ((v_525 * (v_525 * (3.0 - (2.0 * v_525)))) * resA);
          col = mix((patternA * ((0.949999988 + (0.0900000036 * mid)) - (0.0489999987 * wearA))), vec3(0.333999991, 0.30399999, 0.273999989), jointA);
          rough = mix(((0.261999995 + (0.0590000004 * hueA)) + (0.128000006 * wearA)), 0.791999996, jointA);
          h = (((0.000469999999 * mid) - (0.00249999994 * jointA)) + ((0.000319999992 * hueA) * resA));
        } else {
          bool v_526 = false;
          if ((kind9 == 2u)) {
            v_526 = ((f & 192u) != 0u);
          } else {
            v_526 = false;
          }
          if (v_526) {
            vec2 gridP = sel(vec2(0.600000024, 1.20000005), vec2(0.600000024), ((f & 128u) != 0u));
            vec2 v_527 = uv;
            vec2 unitsP = ((v_527 + vec2(0.0, min(0.0, seed))) / gridP);
            vec2 blockP = floor(unitsP);
            float faceP = hash2((blockP + 17.0));
            vec2 pP = ((fract(unitsP) - 0.5) * gridP);
            vec2 seamP = ((gridP * 0.5) - abs(pP));
            float lineP = min(seamP.x, seamP.y);
            float v_528 = clamp(((lineP - 0.00039999999) / ((0.00240000011 + pix9) - 0.00039999999)), 0.0, 1.0);
            float jointP = (((1.0 - (v_528 * (v_528 * (3.0 - (2.0 * v_528))))) * min(1.0, (0.00359999994 / pix9))) * coarse9);
            float v_529 = clamp(((lineP - 0.00100000005) / ((0.00600000005 + pix9) - 0.00100000005)), 0.0, 1.0);
            float rimP = ((1.0 - (v_529 * (v_529 * (3.0 - (2.0 * v_529))))) * detail9);
            vec3 v_530 = vec3(((pP + faceP) / vec2(0.851000011, 0.277999997)), faceP);
            vec4 poolP = textureLod(nt, v_530, max(0.0, log2((142.0 * pix9))));
            float v_531 = clamp(((((0.5 * poolP.y) + (0.5 * poolP.w)) - 0.64200002) / 0.117999971), 0.0, 1.0);
            float shellP = ((v_531 * (v_531 * (3.0 - (2.0 * v_531)))) * detail9);
            col = (mat9 * ((((0.944999993 + (0.109999999 * faceP)) + ((0.164000005 * (poolP.z - 0.5)) * coarse9)) - (0.128000006 * shellP)) - (0.289999992 * jointP)));
            rough = (((0.432000011 + (0.0610000007 * mid)) + (0.123000003 * shellP)) + (0.238000005 * jointP));
            h = (((0.000620000006 * poolP.z) - (0.0013 * rimP)) - (0.00179999997 * jointP));
          } else {
            if ((kind9 == 2u)) {
              vec2 tile9 = sel(vec2(0.239999995, 0.119999997), vec2(0.239999995), up);
              vec2 v_532 = uv;
              vec2 run9 = ((v_532 + vec2(0.0, min(0.0, seed))) / tile9);
              vec2 p9 = (run9 + vec2(sel(fract((floor(run9.y) * 0.5)), 0.0, up), 0.0));
              vec2 d9 = ((0.5 - abs((fract(p9) - 0.5))) * tile9);
              float v_533 = clamp(((min(d9.x, d9.y) - 0.00100000005) / ((0.00300000003 + pix9) - 0.00100000005)), 0.0, 1.0);
              float a9 = (1.0 - (v_533 * (v_533 * (3.0 - (2.0 * v_533)))));
              float joint9 = ((a9 * min(1.0, (0.00600000005 / pix9))) * coarse9);
              float v_534 = clamp(((min(d9.x, d9.y) - 0.0) / ((0.00999999978 + pix9) - 0.0)), 0.0, 1.0);
              float rim9 = ((1.0 - (v_534 * (v_534 * (3.0 - (2.0 * v_534))))) * detail9);
              float dye9 = hash2((floor(p9) + (max(0.0, seed) * 16.0)));
              col = mix((mat9 * (1.0 + (((0.170000002 * (dye9 - 0.5)) - (0.119999997 * rim9)) * coarse9))), vec3(0.239999995, 0.230000004, 0.200000003), joint9);
              rough = mix((0.185000002 + (0.075000003 * dye9)), 0.860000014, joint9);
              h = ((((0.000509999983 * mid) - (0.00260000001 * joint9)) - (0.00109999999 * rim9)) + ((0.000500000024 * dye9) * detail9));
            } else {
              bool v_535 = false;
              if ((kind9 == 3u)) {
                v_535 = ((f & 192u) == 192u);
              } else {
                v_535 = false;
              }
              if (v_535) {
                vec2 v_536 = vec2(((-(o.l.z) / I.b.z) + 0.5), (o.l.y / I.b.y));
                vec2 qJ = sel(v_536, vec2(((-(o.l.z) / I.b.z) + 0.5), (0.5 - (o.l.x / I.b.x))), up);
                float pxJ = clamp((pix9 / max(0.0799999982, I.b.z)), 0.00200000009, 0.200000003);
                float keyJ = hash((seed * 251.699997));
                vec3 hazeJ = vec3(0.735000014, 0.737999976, 0.649999976);
                vec3 darkJ = vec3(0.074000001, 0.0939999968, 0.101999998);
                vec3 jacketJ = (mat9 * (0.939999998 + (0.119999997 * mid)));
                bool lightJ = (dot(mat9, vec3(0.300000012, 0.589999974, 0.109999999)) > 0.354000002);
                vec3 inkJ = sel(hazeJ, darkJ, lightJ);
                bool v_537 = false;
                if ((an.x > 0.600000024)) {
                  v_537 = (I.b.y > 0.100000001);
                } else {
                  v_537 = false;
                }
                bool v_538 = false;
                if (v_537) {
                  v_538 = true;
                } else {
                  bool v_539 = false;
                  if (up) {
                    v_539 = (I.b.y < 0.100000001);
                  } else {
                    v_539 = false;
                  }
                  v_538 = v_539;
                }
                if (v_538) {
                  float marginJ = sel(0.0780000016, 0.0109999999, (keyJ > 0.680000007));
                  float coverJ = insetMask((qJ - vec2(0.5, 0.42899999)), vec2((0.5 - marginJ), (0.411000013 - marginJ)), pxJ);
                  vec2 pJ = (qJ + (seed * 13.0));
                  float heightJ = (((0.409999996 + (0.135000005 * sin((pJ.x * 5.0)))) + (0.0410000011 * sin((pJ.x * 18.0)))) + (0.0520000011 * (mid - 0.5)));
                  float v_540 = (heightJ - pxJ);
                  float v_541 = clamp(((qJ.y - v_540) / ((heightJ + pxJ) - v_540)), 0.0, 1.0);
                  float bankJ = (v_541 * (v_541 * (3.0 - (2.0 * v_541))));
                  vec3 skyJ = mix(vec3(0.451000005, 0.586000025, 0.662999988), hazeJ, qJ.y);
                  vec3 groveJ = mix(vec3(0.0810000002, 0.135000005, 0.0799999982), vec3(0.522000015, 0.508000016, 0.261999995), mid);
                  vec3 imageJ = mix((groveJ * (0.319999993 + (1.23000002 * fine))), skyJ, bankJ);
                  if ((keyJ < 0.379999995)) {
                    float blockJ = floor((qJ.x * 7.0));
                    float v_542 = clamp(((((qJ.y - 0.232999995) - (0.483999997 * hash((seed + blockJ)))) - 0.0) / (pxJ - 0.0)), 0.0, 1.0);
                    float faceJ = (1.0 - (v_542 * (v_542 * (3.0 - (2.0 * v_542)))));
                    float windowJ = insetMask((fract((qJ * vec2(14.0, 12.0))) - 0.5), vec2(0.287, 0.310000002), (pxJ * 8.0));
                    imageJ = mix(skyJ, mix(mix(mat9, hazeJ, 0.219999999), darkJ, windowJ), faceJ);
                  } else {
                    if ((keyJ > 0.675999999)) {
                      vec3 printInkJ = mix(darkJ, vec3(0.748000026, 0.155000001, 0.061999999), fract((seed * 76.0)));
                      vec2 pointJ = ((qJ - vec2((0.273000002 + (0.419 * seed)), 0.428000003)) * vec2(1.0, 1.29999995));
                      float silhouetteJ = sel(length(pointJ), (abs(pointJ.x) + abs(pointJ.y)), (keyJ > 0.838));
                      float radiusJ = (0.159999996 + (0.213 * fract((seed * 53.0))));
                      float v_543 = (radiusJ - pxJ);
                      float v_544 = clamp(((silhouetteJ - v_543) / ((radiusJ + pxJ) - v_543)), 0.0, 1.0);
                      float fillJ = (1.0 - (v_544 * (v_544 * (3.0 - (2.0 * v_544)))));
                      float hatchJ = (0.5 + (0.5 * cos((51.0 * (pointJ.x + pointJ.y)))));
                      imageJ = mix(mix(hazeJ, mat9, qJ.x), printInkJ, (fillJ * mix(1.0, (0.425999999 + (0.574000001 * hatchJ)), (step(0.907999992, keyJ) * detail9))));
                    }
                  }
                  jacketJ = mix(jacketJ, imageJ, coverJ);
                  float rowJ = floor((qJ.x * 17.0));
                  float v_545 = insetMask((qJ - vec2(0.414999992, 0.88499999)), vec2(0.326000005, 0.0419999994), pxJ);
                  float v_546 = clamp(((pxJ - 0.00899999961) / 0.0370000005), 0.0, 1.0);
                  float printJ = (v_545 * mix(0.600000024, step(0.263999999, hash((rowJ + seed))), (1.0 - (v_546 * (v_546 * (3.0 - (2.0 * v_546)))))));
                  float ruleJ = insetMask((qJ - vec2(0.240999997, 0.80400002)), vec2(0.152999997, 0.00899999961), pxJ);
                  jacketJ = mix(jacketJ, inkJ, clamp((printJ + ruleJ), 0.0, 1.0));
                } else {
                  float edgeJ = sel(((o.l.x / I.b.x) + 0.5), (o.l.y / I.b.y), (I.b.y < 0.100000001));
                  vec3 v_547 = jacketJ;
                  jacketJ = mix(v_547, hazeJ, (0.829999983 * insetMask(vec2((edgeJ - 0.5), 0.0), vec2(0.393000007, 0.5), pxJ)));
                }
                col = jacketJ;
                rough = (0.536000013 + (0.0960000008 * mid));
                h = (0.000220000002 * fine);
              } else {
                bool v_548 = false;
                if ((kind9 == 9u)) {
                  v_548 = ((f & 192u) == 192u);
                } else {
                  v_548 = false;
                }
                if (v_548) {
                  float tooth9 = ((fine - 0.5) * detail9);
                  col = (mat9 * (((1.0 + (0.0780000016 * (mid - 0.5))) + (0.0460000001 * (big - 0.5))) + (0.064000003 * tooth9)));
                  rough = (0.864000022 + (0.0540000014 * tooth9));
                  h = ((0.000319999992 * tooth9) + (0.000590000011 * (mid - 0.5)));
                } else {
                  bool v_549 = false;
                  if ((kind9 == 3u)) {
                    v_549 = ((f & 64u) != 0u);
                  } else {
                    v_549 = false;
                  }
                  if (v_549) {
                    vec2 blockT = floor((uv * 2.0));
                    bool flipT = (fract(((blockT.x + blockT.y) * 0.5)) > 0.25);
                    vec2 napT = sel(uv, uv.yx, flipT);
                    float hueT = hash2(blockT);
                    vec3 v_550 = vec3((napT / vec2(0.0869999975, 0.51700002)), hueT);
                    vec4 loopT = textureLod(nt, v_550, max(0.0, log2((307.0 * pix9))));
                    float ribT = (cos(((napT.x * 1256.64001) + (2.20000005 * loopT.z))) * mill9);
                    float v_551 = ln(uv.x, 0.5, 0.00200000009, fw9.x);
                    float jointT = max(v_551, ln(uv.y, 0.5, 0.00200000009, fw9.y));
                    col = (mat9 * ((((1.0 + ((0.172999993 * (hueT - 0.5)) * coarse9)) + ((0.270000011 * (loopT.z - 0.5)) * detail9)) + (0.0529999994 * ribT)) - (0.25 * jointT)));
                    rough = (0.887000024 + (0.0659999996 * loopT.y));
                    h = (((0.00139999995 * loopT.w) + (0.000479999988 * ribT)) - (0.00200000009 * jointT));
                  } else {
                    if ((kind9 == 3u)) {
                      float v_552 = clamp(((pix9 - 0.000600000028) / 0.00159999996), 0.0, 1.0);
                      float weave9 = ((cos((base9.x * 1680.0)) * cos((base9.y * 1970.0))) * (1.0 - (v_552 * (v_552 * (3.0 - (2.0 * v_552))))));
                      float graze9 = (1.0 - clamp(abs(dot(gn, normalize((g_eye.xyz - o.w)))), 0.0, 1.0));
                      vec3 v_553 = vec3((base9 / 0.219999999), seed);
                      vec4 nap9 = textureLod(nt, v_553, max(0.0, log2((126.0 * pix9))));
                      col = ((mat9 * (((0.930000007 + (0.140000001 * mid)) + ((0.230000004 * (nap9.z - 0.5)) * detail9)) + (0.0879999995 * weave9))) + ((vec3(0.0379999988) * graze9) * graze9));
                      rough = (0.860000014 + (0.0850000009 * nap9.w));
                      h = ((0.00026999999 * weave9) + ((0.00159999996 * nap9.w) * detail9));
                      if (((f & 128u) != 0u)) {
                        float vol9 = (((o.l.z / I.b.z) + 0.5) * 5.0);
                        float dye9 = hash((floor(vol9) + (seed * 19.0)));
                        float cut9 = ((abs((fract(vol9) - 0.5)) * I.b.z) * 0.200000003);
                        float v_554 = clamp(((((I.b.z * 0.0909999982) - cut9) - 0.00100000005) / ((0.00400000019 + pix9) - 0.00100000005)), 0.0, 1.0);
                        float page9 = (v_554 * (v_554 * (3.0 - (2.0 * v_554))));
                        vec3 edge9 = (vec3(0.811999977, 0.741999984, 0.577000022) * ((0.860000014 + (0.140000001 * dye9)) + (0.064000003 * (nap9.w - 0.5))));
                        float band9 = min(abs((o.l.y - 0.0340000018)), abs((o.l.y - (I.b.y * (0.629999995 + (0.0799999982 * dye9))))));
                        float v_555 = clamp(((band9 - 0.00300000003) / ((0.00499999989 + pix9) - 0.00300000003)), 0.0, 1.0);
                        float foil9 = (((1.0 - (v_555 * (v_555 * (3.0 - (2.0 * v_555))))) * page9) * mill9);
                        col = mix(col, sel(vec3(0.0410000011, 0.0469999984, 0.0379999988), edge9, (dye9 > 0.349999994)), (0.270000011 + (0.600000024 * dye9)));
                        float line9 = abs((o.l.y - (I.b.y * (0.460000008 + (0.219999999 * dye9)))));
                        float v_556 = clamp(((line9 - 0.0160000008) / ((0.0179999992 + pix9) - 0.0160000008)), 0.0, 1.0);
                        float stamp9 = (((1.0 - (v_556 * (v_556 * (3.0 - (2.0 * v_556))))) * page9) * detail9);
                        col = mix(col, sel(edge9, vec3(0.0890000015, 0.0759999976, 0.0520000011), (dye9 > 0.5)), (0.779999971 * stamp9));
                        if (up) {
                          col = mix(col, edge9, page9);
                          rough = 0.903999984;
                        } else {
                          if ((an.x > 0.600000024)) {
                            col = mix(col, vec3(0.681999981, 0.409000009, 0.136999995), foil9);
                            rough = mix(rough, 0.389999986, foil9);
                            v_72 = (0.560000002 * foil9);
                          }
                        }
                      }
                    } else {
                      bool v_557 = false;
                      if ((kind9 == 9u)) {
                        v_557 = ((f & 192u) == 64u);
                      } else {
                        v_557 = false;
                      }
                      if (v_557) {
                        float ageP = clamp((0.140000001 + (0.639999986 * fract((seed * 9.13000011)))), 0.0, 1.0);
                        float runoffP = (0.5 + (0.5 * sin(((((uv.x * 43.2999992) + (seed * 117.0)) + (0.899999976 * big)) + (0.219999999 * o.w.y)))));
                        float v_558 = clamp((((((runoffP * 0.409999996) + (0.360000014 * big)) + (0.230000004 * mid)) - 0.469999999) / 0.419999987), 0.0, 1.0);
                        float washP = (coarse9 * (v_558 * (v_558 * (3.0 - (2.0 * v_558)))));
                        float endP = sel(uv.y, min(((I.b.z * 0.5) - abs(uv.y)), ((I.b.x * 0.5) - abs(uv.x))), up);
                        float v_559 = clamp(((abs(endP) - 0.00300000003) / ((0.0209999997 + pix9) - 0.00300000003)), 0.0, 1.0);
                        float lipP = (1.0 - (v_559 * (v_559 * (3.0 - (2.0 * v_559)))));
                        float v_560 = clamp((((((0.600000024 * mid) + (0.400000006 * fine)) + (0.103 * lipP)) - 0.638999999) / 0.151000023), 0.0, 1.0);
                        float pitP = (detail9 * (v_560 * (v_560 * (3.0 - (2.0 * v_560)))));
                        float oxideP = ((ageP * pitP) * ((0.119999997 + (0.730000019 * lipP)) + (0.25 * washP)));
                        vec3 enamelP = (mat9 * (((1.0 + (0.115000002 * (mid - 0.5))) + (0.0419999994 * (fine - 0.5))) - ((0.270000011 * ageP) * washP)));
                        col = mix(enamelP, (vec3(0.229000002, 0.0920000002, 0.0350000001) * (0.699999988 + (0.560000002 * mid))), oxideP);
                        rough = (((0.36500001 + (0.104000002 * ageP)) + (0.170000002 * oxideP)) + (0.0839999989 * washP));
                        v_72 = (0.0920000002 + (0.166999996 * oxideP));
                        h = ((0.000209999998 * fine) - (0.00079999998 * oxideP));
                      } else {
                        bool v_561 = false;
                        if ((kind9 == 4u)) {
                          v_561 = true;
                        } else {
                          v_561 = (kind9 == 9u);
                        }
                        if (v_561) {
                          bool brass9 = (kind9 == 4u);
                          vec2 uv9 = sel((base9 / 0.219999999), (grain9 / vec2(0.0920000002, 1.44000006)), brass9);
                          vec3 v_562 = vec3(uv9, seed);
                          vec4 grainM9 = textureLod(nt, v_562, max(0.0, log2((205.0 * pix9))));
                          float brush9 = ((grainM9.w - 0.5) * mill9);
                          float v_563 = clamp(((((n1.y * 0.550000012) + (n2.z * 0.449999988)) - 0.519999981) / 0.220000029), 0.0, 1.0);
                          float dull9 = (v_563 * (v_563 * (3.0 - (2.0 * v_563))));
                          float edges9 = (1.0 - min(1.0, dot(n, gn)));
                          if (brass9) {
                            float tarnish9 = (dull9 * detail9);
                            col = min(vec3(0.680000007), ((mat9 * (1.0 + (0.129999995 * brush9))) * mix(vec3(1.0), vec3(0.680000007, 0.769999981, 0.730000019), tarnish9)));
                            rough = ((0.25999999 + (0.100000001 * tarnish9)) + (0.119999997 * brush9));
                            v_72 = (0.860000014 - (0.159999996 * tarnish9));
                          } else {
                            col = (mat9 * ((1.0 + (0.0900000036 * brush9)) + (0.200000003 * edges9)));
                            rough = ((0.540000021 + (0.0799999982 * brush9)) - (0.0599999987 * edges9));
                            v_72 = 0.0799999982;
                          }
                          h = (0.000449999992 * brush9);
                        } else {
                          bool v_564 = false;
                          if ((kind9 == 5u)) {
                            v_564 = ((f & 192u) == 192u);
                          } else {
                            v_564 = false;
                          }
                          if (v_564) {
                            vec2 cellT = (vec2(uv.x, sel(o.w.y, uv.y, up)) * 20.0);
                            vec2 gapT = ((0.5 - abs((fract(cellT) - 0.5))) * 0.0500000007);
                            float v_565 = clamp(((pix9 - 0.00400000019) / 0.0199999996), 0.0, 1.0);
                            float fineT = (1.0 - (v_565 * (v_565 * (3.0 - (2.0 * v_565)))));
                            float v_566 = clamp(((min(gapT.x, gapT.y) - 0.00100000005) / ((0.00249999994 + min(pix9, 0.00350000011)) - 0.00100000005)), 0.0, 1.0);
                            float bondT = mix(0.153600007, (1.0 - (v_566 * (v_566 * (3.0 - (2.0 * v_566))))), fineT);
                            vec2 blockT = floor(cellT);
                            float tintT = (hash2((blockT + vec2(22.6700001, 3.67000008))) - 0.5);
                            float v_567 = clamp(((hash2((floor((blockT / vec2(5.0, 7.0))) + vec2(91.0, 17.0))) - 0.925000012) / 0.0640000105), 0.0, 1.0);
                            float repairedT = (v_567 * (v_567 * (3.0 - (2.0 * v_567))));
                            vec2 runT = vec2(((uv.x * 8.19999981) + (seed * 0.600000024)), (o.w.y * 0.280000001));
                            vec3 v_568 = vec3(runT, seed);
                            float rainT = textureLod(nt, v_568, clamp(log2(max(0.00999999978, (174.0 * pix9))), 0.0, 5.0)).x;
                            float v_569 = clamp((((((rainT * 0.649999976) + (big * 0.209999993)) + (mid * 0.140000001)) - 0.495999992) / 0.327000022), 0.0, 1.0);
                            float stainT = (((v_569 * (v_569 * (3.0 - (2.0 * v_569)))) * sel(1.0, 0.140000001, up)) * coarse9);
                            vec3 layerT = mix(mat9, (mat9 * vec3(0.810000002, 0.910000026, 0.930000007)), (repairedT * coarse9));
                            vec3 glazeT = (layerT * (((1.0 + ((0.209999993 * tintT) * fineT)) + (0.0689999983 * (fine - 0.5))) - (0.280000001 * stainT)));
                            col = mix(glazeT, (vec3(0.210999995, 0.201000005, 0.181999996) * ((0.720000029 + (0.460000008 * mid)) - (0.159999996 * stainT))), bondT);
                            rough = (((0.289000005 + (0.388999999 * bondT)) + (0.134000003 * stainT)) + ((0.0900000036 * tintT) * fineT));
                            h = (((0.00046000001 * fine) - (0.00167999999 * bondT)) + ((0.000639999984 * tintT) * fineT));
                          } else {
                            bool v_570 = false;
                            if ((kind9 == 5u)) {
                              v_570 = ((f & 64u) != 0u);
                            } else {
                              v_570 = false;
                            }
                            if (v_570) {
                              float courseB = (sel(o.w.y, uv.y, up) / 0.0762000009);
                              vec2 unitB = vec2(((uv.x / 0.203199998) + fract((floor(courseB) * 0.5))), courseB);
                              float cellB = hash2((floor(unitB) + (seed * 91.0)));
                              vec2 arrisB = ((0.5 - abs((fract(unitB) - 0.5))) * vec2(0.203199998, 0.0762000009));
                              float edgeB = (min(arrisB.x, arrisB.y) + (0.00219999999 * (fine - 0.5)));
                              float v_571 = clamp(((edgeB - 0.00300000003) / ((0.00600000005 + pix9) - 0.00300000003)), 0.0, 1.0);
                              float mortarB = mix(0.159999996, (1.0 - (v_571 * (v_571 * (3.0 - (2.0 * v_571))))), detail9);
                              vec3 firedB = (mat9 * (((1.0 + ((0.479999989 * (cellB - 0.5)) * coarse9)) + (0.246000007 * (mid - 0.5))) + (0.215000004 * (fine - 0.5))));
                              float v_572 = clamp(((((0.5 * mid) + (0.5 * big)) - 0.685000002) / 0.157000005), 0.0, 1.0);
                              float saltB = (v_572 * (v_572 * (3.0 - (2.0 * v_572))));
                              col = mix((firedB + (vec3(0.0759999976, 0.0670000017, 0.0500000007) * saltB)), (vec3(0.247999996, 0.215000004, 0.172999993) * (0.800000012 + (0.349999994 * mid))), mortarB);
                              rough = ((0.774999976 + (0.109999999 * mortarB)) + (0.075000003 * mid));
                              h = (((0.00185 * fine) - (0.00469999993 * mortarB)) + ((0.00209999993 * cellB) * detail9));
                            } else {
                              bool v_573 = false;
                              if ((kind9 == 5u)) {
                                v_573 = ((f & 128u) != 0u);
                              } else {
                                v_573 = false;
                              }
                              if (v_573) {
                                float plane9 = sel(o.w.y, uv.y, up);
                                float course9 = floor((plane9 / 0.384000003));
                                float shift9 = sel(0.0, 0.407000005, ((tint_f32_to_i32(course9) & 1) == 1));
                                vec2 stone9 = vec2((uv.x + shift9), plane9);
                                vec2 cell9 = floor((stone9 / vec2(0.81400001, 0.384000003)));
                                float tint9 = hash2((cell9 + 0.397000015));
                                float v_574 = ln(stone9.x, 0.81400001, 0.0120000001, fw9.x);
                                float bond9 = max(v_574, ln(plane9, 0.384000003, 0.0140000004, fw9.y));
                                vec3 v_575 = vec3((stone9 / vec2(0.720000029, 0.209999993)), seed);
                                vec4 chisel9 = textureLod(nt, v_575, max(0.0, log2((124.0 * pix9))));
                                float pore9 = ((chisel9.x - 0.5) * detail9);
                                float v_576 = clamp(((((0.50999999 * mid) + (0.49000001 * big)) - 0.569999993) / 0.230000019), 0.0, 1.0);
                                float wear9 = (v_576 * (v_576 * (3.0 - (2.0 * v_576))));
                                col = (mat9 * (((((0.935000002 + (0.109999999 * (mid - 0.5))) + (0.140000001 * tint9)) + (0.119999997 * pore9)) - (0.360000014 * bond9)) - (0.170000002 * wear9)));
                                rough = ((0.75999999 + (0.0960000008 * mid)) + (0.0649999976 * bond9));
                                h = (((0.00179999997 * fine) + (0.00109999999 * pore9)) - (0.00499999989 * bond9));
                              } else {
                                if ((kind9 == 5u)) {
                                  vec3 v_577 = vec3((base9 / 0.330000013), seed);
                                  vec4 chips9 = textureLod(nt, v_577, max(0.0, log2((84.0 * pix9))));
                                  float v_578 = clamp(((((chips9.z * 0.600000024) + (chips9.w * 0.400000006)) - 0.540000021) / 0.139999986), 0.0, 1.0);
                                  float speck9 = ((v_578 * (v_578 * (3.0 - (2.0 * v_578)))) * detail9);
                                  float v_579 = clamp(((chips9.w - 0.280000001) / 0.139999986), 0.0, 1.0);
                                  float dark9 = ((1.0 - (v_579 * (v_579 * (3.0 - (2.0 * v_579))))) * detail9);
                                  float v_580 = ln(uv.x, 1.22000003, 0.00300000003, fw9.x);
                                  float joint9 = (max(v_580, ln(uv.y, 1.22000003, 0.00300000003, fw9.y)) * coarse9);
                                  col = (mat9 * ((((1.0 + (0.170000002 * (mid - 0.5))) + (0.119999997 * (fine - 0.5))) - (0.330000013 * dark9)) - (0.460000008 * joint9)));
                                  col = (col + (vec3(0.0780000016, 0.0719999969, 0.063000001) * speck9));
                                  rough = (((0.519999981 + (0.0799999982 * mid)) - (0.0399999991 * speck9)) + (0.129999995 * joint9));
                                  h = (((0.00139999995 * fine) + (0.000490000006 * speck9)) - (0.00249999994 * joint9));
                                } else {
                                  bool v_581 = false;
                                  if ((kind9 == 11u)) {
                                    v_581 = ((f & 192u) == 128u);
                                  } else {
                                    v_581 = false;
                                  }
                                  if (v_581) {
                                    vec3 v_582 = vec3((base9 * vec2(0.75999999, 1.52999997)), seed);
                                    vec4 cloudM = textureLod(nt, v_582, max(0.0, log2((151.0 * pix9))));
                                    float warpM = ((((cloudM.w - 0.5) * 0.670000017) + ((mid - 0.5) * 0.119000003)) + ((fine - 0.5) * 0.0370000005));
                                    float lineM = abs((fract((dot(base9, vec2(1.14999998, -1.92999995)) + warpM)) - 0.5));
                                    float v_583 = clamp(((lineM - 0.00400000019) / ((0.0209999997 + (pix9 * 6.0)) - 0.00400000019)), 0.0, 1.0);
                                    float strandM = ((1.0 - (v_583 * (v_583 * (3.0 - (2.0 * v_583))))) * mill9);
                                    float v_584 = clamp(((lineM - 0.0209999997) / 0.112000003), 0.0, 1.0);
                                    float veinM = ((1.0 - (v_584 * (v_584 * (3.0 - (2.0 * v_584))))) * detail9);
                                    col = (mat9 * ((((1.0 + (0.178000003 * (cloudM.z - 0.5))) + (0.0500000007 * (fine - 0.5))) - (0.0820000023 * veinM)) - (0.127000004 * strandM)));
                                    rough = ((0.307000011 + (0.0810000002 * cloudM.x)) + (0.0280000009 * veinM));
                                    h = ((9.00000014e-05 * fine) - (5.50000004e-05 * strandM));
                                  } else {
                                    if ((kind9 == 11u)) {
                                      float v_585 = clamp(((fine - 0.300000012) / 0.409999967), 0.0, 1.0);
                                      float pool9 = (v_585 * (v_585 * (3.0 - (2.0 * v_585))));
                                      col = (mat9 * mix(vec3(0.939999998, 0.959999979, 0.980000019), vec3(1.03999996, 1.01999998, 0.99000001), pool9));
                                      rough = (0.147 + (0.064000003 * pool9));
                                      h = (0.000699999975 * fine);
                                    } else {
                                      if ((kind9 == 12u)) {
                                        float v_586 = clamp((((((0.50999999 * big) + (0.289999992 * mid)) + (0.200000003 * far0.y)) - 0.360000014) / 0.319999993), 0.0, 1.0);
                                        float patch9 = (v_586 * (v_586 * (3.0 - (2.0 * v_586))));
                                        float v_587 = clamp(((((n1.w * 0.639999986) + (n2.x * 0.360000014)) - 0.569999993) / 0.189999998), 0.0, 1.0);
                                        float straw9 = (v_587 * (v_587 * (3.0 - (2.0 * v_587))));
                                        vec3 root9 = (vec3(0.119999997, 0.0850000009, 0.0390000008) * (0.800000012 + (0.449999988 * mid)));
                                        vec3 meadow9 = (mat9 * mix(vec3(0.779999971, 0.920000017, 0.860000014), vec3(1.26999998, 1.04999995, 0.769999981), patch9));
                                        col = (mix(meadow9, root9, (0.400000006 * straw9)) * mix(vec3(1.0), tc, 0.850000024));
                                        rough = (0.879999995 + (0.0599999987 * mid));
                                        h = ((0.0179999992 * fine) + (0.023 * mid));
                                      } else {
                                        if ((kind9 == 13u)) {
                                          uint coat9 = (f & 192u);
                                          if ((coat9 == 64u)) {
                                            float glaze9 = (((fine - 0.5) * coarse9) + ((0.180000007 * (n2.w - 0.5)) * detail9));
                                            col = (mat9 * (1.0 + (0.0579999983 * glaze9)));
                                            rough = ((0.266000003 + (0.061999999 * glaze9)) + (0.0430000015 * seed));
                                            h = (0.000209999998 * glaze9);
                                          } else {
                                            bool stripe9 = (coat9 == 128u);
                                            bool cement9 = (coat9 == 192u);
                                            float strength9 = sel(sel(0.810000002, 0.319999993, stripe9), 0.579999983, cement9);
                                            vec3 grain9_1 = clamp(tc, vec3(0.540000021), vec3(1.53999996));
                                            float tide9 = (((fine - 0.5) * 0.119999997) + ((mid - 0.5) * 0.140000001));
                                            float v_588 = clamp(((n2.w - 0.529999971) / 0.24000001), 0.0, 1.0);
                                            float wear9 = (((v_588 * (v_588 * (3.0 - (2.0 * v_588)))) * detail9) * sel(0.0, 0.170000002, stripe9));
                                            col = ((mat9 * mix(vec3(1.0), grain9_1, strength9)) * ((1.0 + (tide9 * coarse9)) - wear9));
                                            rough = (sel(sel(0.773999989, 0.513000011, stripe9), 0.683000028, cement9) + (0.0549999997 * (mid - 0.5)));
                                            tn = (tn * strength9);
                                            tg = (tg * (0.529999971 * strength9));
                                            h = (((0.000530000019 * fine) * detail9) - (0.000669999979 * wear9));
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  float v_589 = clamp(((far - 0.119999997) / 0.430000007), 0.0, 1.0);
  bool v_590 = false;
  if ((m == 7u)) {
    v_590 = true;
  } else {
    bool v_591 = false;
    if ((m == 3u)) {
      v_591 = (far > 3.0);
    } else {
      v_591 = false;
    }
    v_590 = v_591;
  }
  n = bump(n, o.w, h, ((1.0 - (v_589 * (v_589 * (3.0 - (2.0 * v_589))))) * sel(1.0, 0.0, v_590)));
  vec3 p1 = dFdx(o.w);
  vec3 p2 = dFdy(o.w);
  if ((tl >= 0)) {
    float v_592 = clamp(((rough - 0.159999996) / 0.25999999), 0.0, 1.0);
    float dry = (v_592 * (v_592 * (3.0 - (2.0 * v_592))));
    vec3 c2 = cross(p2, n);
    vec3 c1 = cross(n, p1);
    float sg = sign(dot(p1, c2));
    vec3 U = (((c2 * tX.x) + (c1 * tY.x)) * sg);
    vec3 W = (((c2 * tX.y) + (c1 * tY.y)) * sg);
    n = normalize((n + ((((U * tn.x) + (W * tn.y)) * inversesqrt(max(max(dot(U, U), dot(W, W)), 1e-20))) * dry)));
    rough = clamp((rough + ((tg * 0.800000012) * dry)), 0.0500000007, 1.0);
  }
  if ((pane9 > 0.0)) {
    n = normalize(mix(n, gn, pane9));
    rough = mix(rough, (0.0949999988 + (0.0250000004 * fract(seed))), pane9);
    float v_593 = clamp(((dot((col + em), vec3(0.25, 0.600000024, 0.150000006)) - 0.0250000004) / 0.115000002), 0.0, 1.0);
    float darkPane9 = (1.0 - (v_593 * (v_593 * (3.0 - (2.0 * v_593)))));
    em = (em + ((vec3(0.00150000001, 0.00300000003, 0.00499999989) * darkPane9) * pane9));
  }
  float id = sel((float(m) / 16.0), 1.0, ((f & 16384u) != 0u));
  vec4 v_594 = vec4(col, id);
  vec4 v_595 = vec4(n, rough);
  return F(v_594, v_595, vec4(em, v_72));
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
  int pn = int(floor(I.a.x / 16.0)); vec4 T = way(pn); float s = I.a.y + I.a.z * g_eye.w, n = T.z; s = mod(s, T.y); float f = s / T.y * (n - 1.0); int k = int(min(floor(f), n - 2.0)); vec3 p0 = way(int(T.x) + k).xyz, p1 = way(int(T.x) + k + 1).xyz; vec2 d = p1.xz - p0.xz; d /= max(length(d), 0.0001); vec3 at = mix(p0, p1, f - float(k)); float way1 = sign(I.a.z);
  I.a = vec4(at.x - d.y * I.a.w, at.y + I.a.x - float(pn) * 16.0 - 8.0, at.z + d.x * I.a.w, atan(-d.x * way1, -d.y * way1)); float away = distance(I.a.xyz, g_eye.xyz); bool skip = far_ones ? away < 320.0 || away > 3400.0 : away >= 320.0;
  vec3 v = VERTEX, vn = CUSTOM0.xyz, w = place(v, I); v_a = I.a; v_b = I.b; v_c = I.c; v_w = w; v_ln = vn; v_n = turnN(normalize(vn / max(I.b.xyz, vec3(0.001))), I); v_l = v * I.b.xyz; if ((uint(I.b.w) & 256u) != 0u) { v_n = lean(vn, I); v_l = v; }
  VERTEX = (VIEW_MATRIX * vec4(w, 1.0)).xyz; NORMAL = normalize((VIEW_MATRIX * vec4(v_n, 0.0)).xyz); if (skip) VERTEX = vec3(0.0, 0.0, 9.0);
}
void fragment() {
  O o; o.p = FRAGCOORD; o.w = v_w; o.n = v_n; o.l = v_l; o.ln = v_ln; o.ia = v_a; o.ib = v_b; o.ic = v_c; F c = fs_inner(o);
  ALBEDO = c.a.rgb * (1.0 - c.e.w); ROUGHNESS = c.n.w; METALLIC = 0.0; SPECULAR = 0.0; NORMAL = normalize((VIEW_MATRIX * vec4(c.n.xyz, 0.0)).xyz); vec3 glow, amb, kf; vec4 keep; shade(v_w, c.a, normalize(c.n.xyz), c.n.w, c.e.rgb, c.e.w, glow, amb, keep, kf); v_f0 = kf; v_rough = keep.x; v_soft = keep.y; v_mat = keep.z; EMISSION = glow; IRRADIANCE = vec4(amb, 1.0); FOG = thin(v_w);
}

void light() {
  if (LIGHT_IS_DIRECTIONAL) { float nl = max(dot(NORMAL, LIGHT), 0.0), s = ATTENUATION; vec3 sun = g_sunc.rgb * g_sun.w;
  vec3 fr = v_f0 + (max(vec3(1.0 - v_rough), v_f0) - v_f0) * pow(1.0 - max(dot(NORMAL, VIEW), 0.0), 5.0); if (v_mat == 12.0) s *= smoothstep(0.03, 0.3, nl);
  DIFFUSE_LIGHT += (nl + v_soft) / 3.14159 * sun * s; SPECULAR_LIGHT += fr * ggx(NORMAL, VIEW, LIGHT, v_rough) * nl * sun * s;
  if (v_mat == 15.0) { float back = max(dot(-VIEW, LIGHT), 0.0); DIFFUSE_LIGHT += vec3(1.1, 1.0, 0.61) * max(-dot(NORMAL, LIGHT), 0.0) * (0.32 + 0.58 * back * back * back) * sun * s / 3.14159; } }
}
