import { useMemo } from 'react'
import * as THREE from 'three'
import { HAZE, SKY } from '../config/light.js'
import { useAssets } from '../lib/assets.js'
import { NOISE } from '../lib/shaders.js'

/** Photographed sky, with thin clouds drawn on top so that it stays sharp on large screens. */
export default function Sky() {
  const { sky } = useAssets()
  const material = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: false,
    uniforms: { map: { value: sky }, k: { value: SKY }, haze: { value: new THREE.Color(HAZE) } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform float k; uniform vec3 haze; varying vec3 p; ${NOISE}
      vec3 look(vec2 uv) { return textureLod(map, uv, 0.).rgb; }
      void main() {
        vec3 d = normalize(p);
        // above the trees of the picture; our own trees stand in front
        float y = asin(clamp(max(d.y, .0) * .93 + .07, 0., 1.)) / 3.14159265 + .5;
        vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + .5, y), e = 1.2 / vec2(1024., 512.);
        vec3 c = (look(uv) * 2. + look(uv + vec2(e.x, 0.)) + look(uv - vec2(e.x, 0.)) + look(uv + vec2(0., e.y)) + look(uv - vec2(0., e.y))) / 6. * k;
        vec2 q = d.xz / (max(d.y, 0.) + .16) * vec2(.55, 1.1);
        float bend = fbm(q * .7 + 3.);
        float cloud = smoothstep(.44, .8, fbm(q * 1.15 + bend * 1.6) + .3 * fbm(q * 4.5 + bend * 2.) - .04) * smoothstep(.02, .22, d.y);
        c = mix(c, vec3(1.02, .97, .92) * k * .42, cloud * .62);
        c = mix(haze, c, smoothstep(-.02, .16, d.y));
        gl_FragColor = vec4(c, 1.);
      }`,
  }), [sky])
  return <mesh material={material} frustumCulled={false}><sphereGeometry args={[600, 48, 24]} /></mesh>
}
