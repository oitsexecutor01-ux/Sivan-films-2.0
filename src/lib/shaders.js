import * as THREE from 'three'

const NOISE = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return .5 * vnoise(p) + .25 * vnoise(p * 2.03 + 7.1) + .125 * vnoise(p * 4.1 + 3.7) + .0625 * vnoise(p * 8.3); }
`
export { NOISE }

/**
 * Large soft differences in tone, so that a surface never looks like one repeated picture.
 * streaks: marks that rain leaves on walls, below every ledge.
 */
export function weather(material, { size = 6, amount = 0.2, streaks = 0, tint = '#ffffff' } = {}) {
  material.onBeforeCompile = (s) => {
    s.uniforms.uTint = { value: new THREE.Color(tint) }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        vW = (modelMatrix * wp).xyz;`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform vec3 uTint;\n${NOISE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float up = step(.6, abs(normalize(cross(dFdx(vW), dFdy(vW))).y));
        vec2 q = mix(vec2(vW.x + vW.z, vW.y), vW.xz, up);
        float big = fbm(q / ${size.toFixed(2)}) / .94;
        diffuseColor.rgb *= mix(vec3(1.), mix(vec3(${(1 - amount).toFixed(3)}), uTint, smoothstep(.25, .75, big)), 1.);
        ${streaks ? `
        float below = fract((vW.y + .33) / 3.4);
        float run = smoothstep(.45, .95, fbm(vec2(q.x * 3.2, q.y * .22)) + .12) * smoothstep(.35, 1., below);
        diffuseColor.rgb *= 1. - ${streaks.toFixed(3)} * run * (1. - up);
        diffuseColor.rgb *= 1. - .16 * smoothstep(.55, .0, vW.y) * (1. - up) * (.6 + .4 * vnoise(q * 3.));` : ''}`)
  }
  material.customProgramCacheKey = () => `weather${size}${amount}${streaks}`
  return material
}

/** Window glass: you look through it from the front, it turns into a mirror at a slant. */
export function windowGlass({ tint = 0.34, warm = false, ...rest } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: '#0a0f10', roughness: 0.02, metalness: 0, ior: 1.95, // two panes reflect more than one
    transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, ...rest,
  })
  // warm: light from the rooms, brighter near the ceiling and different from window to window
  m.userData.warm = { value: 1 }
  m.onBeforeCompile = (s) => {
    if (warm) {
      s.uniforms.uWarm = m.userData.warm
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uWarm;')
    }
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float slant = pow(1. - saturate(abs(dot(normal, normalize(vViewPosition)))), 5.);
      gl_FragColor = vec4(outgoingLight, mix(${tint.toFixed(3)}, .97, slant));
      ${warm ? `float room = fract(sin(dot(floor(vec3((vW.x + 20.) / 3.34, vW.y / 3.4, (vW.z + 20.) / 3.4)), vec3(12.99, 78.23, 37.7))) * 4375.85);
        gl_FragColor.rgb += vec3(1., .6, .27) * uWarm * (.15 + .25 * room) * (.55 + .45 * smoothstep(.6, 2.9, mod(vW.y, 3.4))) * (1. - slant);` : ''}`)
  }
  m.customProgramCacheKey = () => `glass${tint}${warm}`
  return m
}
