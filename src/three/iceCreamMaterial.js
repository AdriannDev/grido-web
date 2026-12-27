import { Color, MeshStandardMaterial, Vector4 } from 'three'
import { noiseVolume } from './noise.js'

const VERTEX_HEAD = /* glsl */ `
attribute float aCav;
attribute float aTorn;
varying vec3 vObj;
varying float vCav;
varying float vTorn;
uniform float uMix;
`

const VERTEX_BODY = /* glsl */ `
vObj = position;
vCav = aCav;
vTorn = aTorn;
float hDown = 1.0 - (position.y + 0.74) / 1.78;
float wave = (uMix * 1.5 - 0.25 - hDown) / 0.085;
transformed += objectNormal * 0.075 * exp(-wave * wave) * step(0.001, uMix) * step(uMix, 0.999);
`

const FRAGMENT_HEAD = /* glsl */ `
precision highp sampler3D;
uniform sampler3D uVol;
uniform mat3 normalMatrix;
uniform vec3 uBase[2];
uniform vec3 uDeep[2];
uniform vec3 uSwirl[2];
uniform vec3 uSwirlB[2];
uniform vec3 uFleck[2];
uniform vec4 uAmount[2];
uniform float uMix;
uniform vec3 uKey;
varying vec3 vObj;
varying float vCav;
varying float vTorn;
float gGloss = 0.0;
vec3 gGlow = vec3(0.0);

float reliefAt(vec3 p) {
  vec4 n = texture(uVol, p * 2.35);
  return n.b * 0.6 + n.a * 0.4;
}

vec4 cream(int k, vec3 p, vec4 soft, vec4 fine, float pores) {
  vec3 base = uBase[k];
  vec3 deep = uDeep[k];
  vec4 amount = uAmount[k];
  float crease = clamp(vCav * 0.9 + pores * 0.55, 0.0, 1.0);
  vec3 tone = base * (0.965 + 0.07 * soft.g);
  tone = mix(tone, deep, crease);
  float veinA = 1.0 - smoothstep(amount.x * 0.055, amount.x * 0.11 + 0.012, abs(soft.r - 0.5));
  veinA *= step(0.001, amount.x) * smoothstep(0.32, 0.5, soft.g + amount.x * 0.22);
  float veinB = 1.0 - smoothstep(amount.y * 0.055, amount.y * 0.11 + 0.012, abs(soft.r - 0.62));
  veinB *= step(0.001, amount.y) * smoothstep(0.35, 0.5, 1.0 - soft.g + amount.y * 0.2);
  tone = mix(tone, uSwirl[k] * (0.82 + 0.3 * soft.g), veinA * 0.96);
  tone = mix(tone, uSwirlB[k] * (0.82 + 0.3 * soft.g), veinB * 0.96);
  float speck = smoothstep(0.86 - amount.z * 0.34, 0.9 - amount.z * 0.3, fine.a * 0.62 + fine.b * 0.5) * step(0.001, amount.z);
  tone = mix(tone, uFleck[k], speck);
  float gloss = amount.w + max(veinA, veinB) * 0.42;
  return vec4(tone, gloss);
}
`

const FRAGMENT_COLOR = /* glsl */ `
vec4 warp = texture(uVol, vObj * 0.31 + 0.17);
vec3 flow = vObj * vec3(0.24, 0.5, 0.24) + (warp.rgb - 0.5) * 0.34;
vec4 soft = texture(uVol, flow);
vec4 fine = texture(uVol, vObj * 1.05 + 0.4);
vec4 streaks = texture(uVol, vec3(vObj.x * 0.35, vObj.y * 1.9 - vObj.x * 0.6, vObj.z * 0.35));
vec4 porous = texture(uVol, vObj * vec3(2.1, 2.9, 2.1));
float poreMask = smoothstep(0.44, 0.66, streaks.r) * (1.0 - vTorn * 0.6);
float pores = smoothstep(0.6, 0.74, porous.b) * poreMask;
vec4 lookA = cream(0, vObj, soft, fine, pores);
vec4 look = lookA;
if (uMix > 0.001) {
  vec4 lookB = cream(1, vObj, soft, fine, pores);
  float down = 1.0 - (vObj.y + 0.74) / 1.78;
  float front = uMix * 1.5 - 0.25;
  look = mix(lookA, lookB, smoothstep(front + 0.035, front - 0.035, down + (soft.r - 0.5) * 0.42));
}
diffuseColor.rgb = look.rgb;
gGloss = look.a;
gGlow = look.rgb;
`

const FRAGMENT_ROUGHNESS = /* glsl */ `
float wet = smoothstep(0.5, 0.72, warp.b);
roughnessFactor = clamp(0.74 - gGloss * 0.62 - wet * 0.12 + pores * 0.2, 0.2, 1.0);
`

const FRAGMENT_NORMAL = /* glsl */ `
{
  vec2 e = vec2(0.008, 0.0);
  float h0 = reliefAt(vObj);
  vec3 g = vec3(reliefAt(vObj + e.xyy), reliefAt(vObj + e.yxy), reliefAt(vObj + e.yyx)) - h0;
  vec3 gv = normalMatrix * g / e.x;
  float strength = 0.017 * (1.0 - gGloss * 0.7) + 0.013 * vTorn + pores * 0.03;
  normal = normalize(normal - strength * (gv - dot(gv, normal) * normal));
}
`

const FRAGMENT_GLOW = /* glsl */ `
{
  float wrap = clamp(dot(normal, uKey) * 0.5 + 0.5, 0.0, 1.0);
  float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
  vec3 warm = gGlow * mix(vec3(1.0), gGlow, 0.5);
  reflectedLight.indirectDiffuse += warm * (0.17 * wrap * wrap + 0.13 * rim) * (1.0 - vCav * 0.6);
}
`

const color = (hex) => new Color(hex)

function writeLook(uniforms, slot, look) {
  uniforms.uBase.value[slot].set(look.base)
  uniforms.uDeep.value[slot].set(look.deep)
  uniforms.uSwirl.value[slot].set(look.swirl?.color ?? look.base)
  uniforms.uSwirlB.value[slot].set(look.swirl2?.color ?? look.base)
  uniforms.uFleck.value[slot].set(look.fleck?.color ?? look.base)
  uniforms.uAmount.value[slot].set(look.swirl?.amount ?? 0, look.swirl2?.amount ?? 0, look.fleck?.amount ?? 0, look.gloss ?? 0.1)
}

/** Ice cream surface that can pour from one flavour (slot 0) into the next (slot 1). */
export function createIceCreamMaterial(look, keyDirection) {
  const pair = () => [color('#fff'), color('#fff')]
  const uniforms = {
    uVol: { value: noiseVolume() },
    uBase: { value: pair() },
    uDeep: { value: pair() },
    uSwirl: { value: pair() },
    uSwirlB: { value: pair() },
    uFleck: { value: pair() },
    uAmount: { value: [new Vector4(), new Vector4()] },
    uMix: { value: 0 },
    uKey: { value: keyDirection },
  }
  const material = new MeshStandardMaterial({ roughness: 0.7, metalness: 0 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERTEX_BODY}`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_HEAD}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${FRAGMENT_COLOR}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${FRAGMENT_ROUGHNESS}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${FRAGMENT_NORMAL}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${FRAGMENT_GLOW}`)
  }
  material.customProgramCacheKey = () => 'ice-cream'
  material.userData.setLook = (next) => {
    writeLook(uniforms, 0, next)
    writeLook(uniforms, 1, next)
    uniforms.uMix.value = 0
  }
  material.userData.pourTo = (next) => {
    writeLook(uniforms, 1, next)
    uniforms.uMix.value = 0
  }
  material.userData.settle = () => {
    for (const key of ['uBase', 'uDeep', 'uSwirl', 'uSwirlB', 'uFleck', 'uAmount']) uniforms[key].value[0].copy(uniforms[key].value[1])
    uniforms.uMix.value = 0
  }
  material.userData.mix = uniforms.uMix
  material.userData.setLook(look)
  return material
}
