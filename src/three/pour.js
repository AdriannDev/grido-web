import { Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'

const hexToRgb = (hex, out) => out.set(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255))

/**
 * The next flavour's colour running down the screen like melted ice cream.
 * Drawn at the far plane, so it covers the page but always stays behind the scoop.
 */
export function createPour() {
  const uniforms = { uProgress: { value: 0 }, uAspect: { value: 1.6 }, uColor: { value: new Vector3(1, 1, 1) }, uSeed: { value: 0 } }
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uProgress, uAspect, uSeed;
      uniform vec3 uColor;
      float hash(float n) { return fract(sin(n * 91.345 + uSeed) * 47453.5453); }
      float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
      void main() {
        vec2 p = vec2(vUv.x * uAspect, vUv.y);
        float reach = sin(uProgress * 3.14159);
        float front = mix(1.12, -0.72, uProgress) + 0.02 * sin(p.x * 3.0 + uSeed);
        float d = front - p.y;
        float n = max(4.0, floor(uAspect * 5.0));
        for (float i = 0.0; i < 16.0; i++) {
          if (i >= n) break;
          float cx = (i + 0.5 + (hash(i) - 0.5) * 0.5) / n * uAspect;
          float len = (0.12 + hash(i + 7.0) * 0.5) * (0.25 + reach);
          float w = 0.028 + hash(i + 3.0) * 0.034;
          vec2 q = vec2(p.x - cx, p.y - clamp(p.y, front - len, front + 0.3));
          float bulb = 1.0 + 0.35 * smoothstep(front - len + 0.12, front - len, p.y);
          d = smin(d, length(q) - w * bulb, 0.055);
        }
        float aa = fwidth(d) + 0.0006;
        float a = smoothstep(aa, -aa, d);
        if (a < 0.003) discard;
        float lip = smoothstep(-0.03, -0.004, d);
        vec3 c = mix(uColor, uColor * 0.86, lip * 0.55);
        c += vec3(0.32) * smoothstep(-0.021, -0.015, d) * smoothstep(-0.007, -0.013, d);
        gl_FragColor = vec4(c, a);
      }`,
  })
  const mesh = new Mesh(new PlaneGeometry(2, 2), material)
  mesh.frustumCulled = false
  mesh.visible = false
  return {
    mesh,
    progress: uniforms.uProgress,
    aim(hex) {
      hexToRgb(hex, uniforms.uColor.value)
      uniforms.uSeed.value = Math.random() * 20
      uniforms.uProgress.value = 0
      mesh.visible = true
    },
    clear() {
      mesh.visible = false
      uniforms.uProgress.value = 0
    },
    resize(aspect) {
      uniforms.uAspect.value = aspect
    },
  }
}
