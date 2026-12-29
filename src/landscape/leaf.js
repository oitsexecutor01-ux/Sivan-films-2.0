import * as THREE from 'three'
import { SUN } from '../config/light.js'

/** Leaves let some sunlight through: looking towards the sun they glow. */
export function leafMaterial(map, color) {
  const m = new THREE.MeshStandardMaterial({ map, color, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.72, envMapIntensity: 0.9 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uSun = { value: new THREE.Vector3(...SUN.direction) }
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSun;')
      // both faces use the soft normal of the crown
      .replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;')
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      // far away the gaps in the picture blur into the leaves; without this, distant crowns vanish
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 du = dFdx(vMapUv) * 512., dv = dFdy(vMapUv) * 512.;
        float far = max(0., .5 * log2(max(dot(du, du), dot(dv, dv))));
        diffuseColor.a *= 1. + far * .42 + far * far * .3;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 sunV = normalize((viewMatrix * vec4(uSun, 0.)).xyz);
        float through = pow(saturate(dot(-normalize(vViewPosition), sunV)), 3.) + .12;
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.25, 1.1, .45) * through * .55;`)
  }
  m.customProgramCacheKey = () => 'leaf'
  return m
}
