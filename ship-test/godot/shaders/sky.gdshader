shader_type sky;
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

vec3 heaven(vec3 d) {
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
void sky() { COLOR = heaven(EYEDIR); }
