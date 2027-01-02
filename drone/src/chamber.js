import * as T from 'three';

// Metres. The wall grid meets every seventh floor joint.
export const WIDTH = 1050, HEIGHT = 252;
const HALF = WIDTH / 2;
export const FAR = Math.ceil(Math.hypot(WIDTH, WIDTH, HEIGHT)) + 10;

export function chamberBounds() {
  // Extend past the corners so even a fast diagonal impact finds both normals.
  const outer = HALF + 16, roof = HEIGHT + 16;
  const boxes = [
    { x0: -outer, x1: -HALF, y0: -16, y1: roof, z0: -outer, z1: outer },
    { x0: HALF, x1: outer, y0: -16, y1: roof, z0: -outer, z1: outer },
    { x0: -outer, x1: outer, y0: -16, y1: roof, z0: -outer, z1: -HALF },
    { x0: -outer, x1: outer, y0: -16, y1: roof, z0: HALF, z1: outer },
    { x0: -outer, x1: outer, y0: HEIGHT, y1: roof, z0: -outer, z1: outer },
  ];
  boxes.top = HEIGHT;
  return boxes;
}

// The orbit can start outside a surface while the crawler is upside down.
// Also leave room for the corners of the near plane at wide FOV in first person.
export function keepCameraInside(camera) {
  const pad = camera.near * (1 + Math.hypot(camera.aspect, 1) * Math.tan(camera.fov * Math.PI / 360));
  const limit = HALF - pad, p = camera.position;
  p.x = T.MathUtils.clamp(p.x, -limit, limit);
  p.y = T.MathUtils.clamp(p.y, pad, HEIGHT - pad);
  p.z = T.MathUtils.clamp(p.z, -limit, limit);
}

// One inward-facing shell. Shade joints in metres and filter them in screen
// space so the distant walls stay legible without shimmering along the floor.
export function buildChamber() {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    lights: true,
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.lights),
      halfWidth: { value: HALF },
      height: { value: HEIGHT },
    },
    vertexShader: /* glsl */`
      #include <common>
      #include <shadowmap_pars_vertex>
      varying vec3 p;
      varying vec3 face;
      void main() {
        p = position;
        face = normal;
        vec3 transformedNormal = normalMatrix * -normal;
        vec4 worldPosition = modelMatrix * vec4(position, 1.);
        vec4 mvPosition = viewMatrix * worldPosition;
        gl_Position = projectionMatrix * mvPosition;
        #include <shadowmap_vertex>
      }
    `,
    fragmentShader: /* glsl */`
      #include <common>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      varying vec3 p;
      varying vec3 face;
      uniform float halfWidth;
      uniform float height;

      float joints(vec2 uv, float pitch, float width) {
        vec2 edge = abs(fract(uv / pitch + .5) - .5) * pitch;
        vec2 pixel = max(fwidth(uv), vec2(.00001));
        vec2 radius = max(vec2(width), .48 * pixel);
        vec2 line = 1. - smoothstep(radius - .5 * pixel, radius + .5 * pixel, edge);
        line *= mix(vec2(.32), vec2(1.), width / radius);
        line *= 1. - smoothstep(.06, .26, pixel / pitch);
        return max(line.x, line.y);
      }

      void main() {
        bool floorFace = face.y < -.5;
        bool wall = abs(face.y) < .5;
        float u = abs(face.x) > .5 ? p.z : p.x;
        vec2 uv = wall ? vec2(u + halfWidth, p.y) : p.xz + halfWidth;
        float pitch = floorFace ? 6. : 42.;
        float seam = joints(uv, pitch, floorFace ? .009 : .048);
        vec2 cell = floor(uv / pitch);
        float tone = fract(52.982 * fract(dot(cell, vec2(.06711, .00584)))) - .5;

        // Diffuse light from above, cool reflected light low on the walls,
        // and soft occlusion where two surfaces meet.
        float edge = halfWidth - (wall ? abs(u) : max(abs(p.x), abs(p.z)));
        float rim = wall ? min(edge, min(p.y, height - p.y)) : edge;
        vec3 white = vec3(.945, .958, .98);
        if (wall) {
          float glow = smoothstep(0., .84, p.y / height);
          white = mix(vec3(.70, .79, .90), vec3(.98, .988, 1.), glow);
          white -= .045 * abs(face.x) + .025 * face.z;
        } else if (!floorFace) {
          white = vec3(.99, .993, 1.);
        }
        white += tone * .013;
        white -= vec3(.13, .105, .065) * exp(-edge / 43.);
        white *= 1. - .12 * exp(-rim / 3.) - .27 * exp(-rim / .13);
        white *= 1. - seam * (floorFace ? .53 : .36);
        white *= mix(vec3(.54, .60, .70), vec3(1.), getShadowMask());
        gl_FragColor = vec4(white, 1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const shell = new T.Mesh(new T.BoxGeometry(WIDTH, HEIGHT, WIDTH).translate(0, HEIGHT / 2, 0), material);
  shell.name = 'White panel chamber';
  shell.receiveShadow = true;
  return shell;
}
