# Turns the surface rules of our own engine (as Metal text) into Godot's shader language, function by function.
import re, sys
def args(s, i):
    # s[i] is '(' ; gives the arguments and where the bracket closes
    d = 0; out = []; a = i + 1
    for j in range(i, len(s)):
        c = s[j]
        if c in '([{': d += 1
        elif c in ')]}':
            d -= 1
            if d == 0: out.append(s[a:j].strip()); return out, j
        elif c == ',' and d == 1: out.append(s[a:j].strip()); a = j + 1
def calls(s, pat, f):
    while True:
        m = re.search(pat, s)
        if not m: return s
        a, j = args(s, m.end() - 1); s = s[:m.start()] + f(m, a) + s[j + 1:]
def sample(m, a):
    t = m.group(1); a = a[1:]; ex = [x for x in a if re.match(r'(level|gradient2d|bias)\(', x)]; a = [x for x in a if x not in ex]
    uv = a[0] if len(a) == 1 else f'vec3({a[0]}, float({a[1]}))'
    if not ex: return f'texture({t}, {uv})'
    b, _ = args(ex[0], ex[0].index('('))
    return f'textureLod({t}, {uv}, {b[0]})' if ex[0][0] == 'l' else f'textureGrad({t}, {uv}, {b[0]}, {b[1]})'
def convert(s):
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    s = re.sub(r',?\s*tint_module_vars_struct tint_module_vars', '', s)
    s = re.sub(r'\(\*tint_module_vars\.inst\)\[min\((\w+)\.i,.*?\]\s*;', r'Inst(\1.ia, \1.ib, \1.ic);', s)
    s = re.sub(r'\(\*tint_module_vars\.inst\)\[min\((?:i|I_id|\w+),.*?\]\s*;', r'Inst(IA, IB, IC);', s)
    s = re.sub(r'\(\*tint_module_vars\.g\)\.', 'g_', s)
    s = re.sub(r',\s*tint_module_vars\)', ')', s)
    s = s.replace('(tint_module_vars)', '()').replace('tint_module_vars.', '')
    for a, b in [('float4x4', 'mat4'), ('float3x3', 'mat3'), ('float2x2', 'mat2')]: s = s.replace(a, b)
    s = re.sub(r'\bfloat([234])\b', r'vec\1', s); s = re.sub(r'\bint([234])\b', r'ivec\1', s); s = re.sub(r'\buint([234])\b', r'uvec\1', s); s = re.sub(r'\bbool([234])\b', r'bvec\1', s)
    s = re.sub(r'\b(\w+) const (\w+) =', r'\1 \2 =', s); s = re.sub(r'\bthread (\w+)[&*] ?(\w+)', r'inout \1 \2', s)
    s = calls(s, r'\b(nt|signs|ta|tb|leaves|grain)\.sample\(', sample)
    s = calls(s, r'\bas_type<(\w+)>\(', lambda m, a: f'{m.group(1)}({a[0]})')
    s = calls(s, r'\bselect\(', lambda m, a: f'sel({", ".join(a)})')
    s = calls(s, r'\bfmod\(', lambda m, a: f'rem({", ".join(a)})')
    for a, b in [('dfdx', 'dFdx'), ('dfdy', 'dFdy'), ('rsqrt', 'inversesqrt'), ('powr', 'pow'), ('rint', 'roundEven'), ('atan2', 'atan')]: s = re.sub(r'\b%s\(' % a, b + '(', s)
    def cmp(m, a):
        e = a[0]; q = re.match(r'^\((.*) (<=|>=|<|>|==) (.*)\)$', e, re.S)
        return f'{m.group(1)}_({e})' if not q else f"{m.group(1)}_({ {'<':'lessThan','>':'greaterThan','<=':'lessThanEqual','>=':'greaterThanEqual','==':'equal'}[q.group(2)]}({q.group(1)}, {q.group(3)}))"
    s = calls(s, r'\b(any|all)\(', cmp); s = s.replace('any_(', 'any(').replace('all_(', 'all(')
    s = re.sub(r'(\w+)\.get_num_mip_levels\(\)', r'uint(textureQueryLevels(\1))', s); s = calls(s, r'\b(\w+)\.read\(', lambda m, a: f'texelFetch({m.group(1)}, ivec2({a[0]}), 0)')
    s = calls(s, r'\b(\w+)\.get_width\(', lambda m, a: f'uint(textureSize({m.group(1)}, 0).x)'); s = calls(s, r'\b(\w+)\.get_height\(', lambda m, a: f'uint(textureSize({m.group(1)}, 0).y)')
    def num(m): v = float(m.group(1)); t = f'{v:.9g}'; return t if ('.' in t or 'e' in t) else t + '.0'
    s = re.sub(r'\b(\d+\.\d+)f\b', num, s)
    s = calls(s, r'\b(F|O|Out|Spray)\{', lambda m, a: f'{m.group(1)}_(' + ', '.join(re.sub(r'^\.\w+=', '', x) for x in a) + ')') if re.search(r'\b(F|O)\{\.', s) else s
    s = re.sub(r'\b(F|O|Out|Spray)_\(', r'\1(', s)
    s = re.sub(r'\b(\w+) (\w+) = \{\};', r'\1 \2;', s); s = s.replace('discard_fragment()', 'discard')
    s = re.sub(r'^\s*tint_array_lengths_struct v_\w+ = .*\n', '', s, flags=re.M)
    return s
def functions(path, names=None, drop=()):
    t = open(path).read(); t = t[t.index('using namespace metal;'):]; out = {}
    for m in re.finditer(r'^(?!struct|vertex|fragment)([\w]+) (\w+)\(([^\n]*)\) \{\n(.*?)^\}\n', t, re.M | re.S): out[m.group(2)] = m.group(0)
    return {k: convert(v) for k, v in out.items() if (names is None or k in names) and k not in drop}
def structs(path, names):
    t = open(path).read(); return '\n'.join(convert(re.search(r'^struct %s \{.*?^\};' % n, t, re.M | re.S).group(0)) for n in names)
SEL = ''.join(f'{t} sel({t} a, {t} b, bool c) {{ return c ? b : a; }}\n' for t in ['float', 'vec2', 'vec3', 'vec4', 'int', 'uint', 'bool', 'ivec2', 'ivec3']) + ''.join(f'vec{n} sel(vec{n} a, vec{n} b, bvec{n} c) {{ return mix(a, b, vec{n}(c)); }}\n' for n in (2, 3)) + 'float rem(float a, float b) { return a - b * trunc(a / b); }\nvec2 rem(vec2 a, vec2 b) { return a - b * trunc(a / b); }\nvec3 rem(vec3 a, vec3 b) { return a - b * trunc(a / b); }\n'
if __name__ == '__main__':
    f = functions(sys.argv[1]); print('\n'.join(f.values()))
