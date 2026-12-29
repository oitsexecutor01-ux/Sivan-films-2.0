import { useMemo } from 'react'
import * as THREE from 'three'
import { B, ENTRANCE, LOGGIA } from '../config/building.js'
import { boxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'

const F = B.floorHeight, UPPER = [1, 2, 3], ALL = [0, 1, 2, 3], END = B.depth / 2 + 0.045, W = B.width / 2
const EDGE = 0.09 // dark frame around the windows

/**
 * What lies on the white walls of each side: [from, to, floors], in metres along the side.
 * dark: grey pillars, wood: panels of upright slats, lights: [place, floors] of the wall lights.
 */
const PLAN = {
  front: {
    dark: [[-W - 0.05, -9.42, ALL], [-6.95, LOGGIA.x - LOGGIA.width / 2, UPPER], [LOGGIA.x + LOGGIA.width / 2, -3.2, UPPER], [6.05, 7.28, [0]], [9.38, W + 0.05, ALL]],
    wood: [[6.05, 7.28, UPPER]],
    lights: [[0, UPPER], [3.33, UPPER], [6.665, UPPER]],
  },
  right: { dark: [[-END, -7.05, ALL], [6.4, END, ALL]], wood: [[-2.25, 0.7, ALL]], lights: [[0.12, ALL]] },
  back: { dark: [[-W - 0.05, -9.38, ALL], [9.38, W + 0.05, ALL]], wood: [[-0.62, 0.62, UPPER]], lights: [[0, UPPER], [-3.33, UPPER], [3.33, UPPER]] },
  left: { dark: [[-END, -6.25, ALL], [6.25, END, ALL]], wood: [[-3.4, -1.3, ALL]], lights: [[-2.35, ALL], [2.85, UPPER]] },
}

/** Upright slats on a dark board, with a gap where a window is. */
function slats(x0, x1, y0, y1, holes, slat, board) {
  const pieces = (a, b) => {
    const hole = holes.find((o) => b > o.u - o.w / 2 - EDGE && a < o.u + o.w / 2 + EDGE)
    return hole ? [[y0, hole.y - EDGE], [hole.y + hole.h + EDGE, y1]] : [[y0, y1]]
  }
  const n = Math.round((x1 - x0) / 0.095), p = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    const a = x0 + i * p
    for (const [c, d] of pieces(a, a + p)) {
      board.push(span(a, a + p, c, d, 0, 0.02))
      slat.push(span(a + 0.014, a + p - 0.014, c, d, 0.02, 0.065))
    }
  }
}

const glowMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  // light that leaves the lamp upwards and downwards, wider and weaker the further it goes
  fragmentShader: `varying vec2 u;
    void main() {
      float d = abs(u.y), wide = .16 + .62 * d;
      float beam = exp(-pow(u.x / wide, 2.) * 2.6) * pow(max(0., 1. - d), 1.7) * smoothstep(.02, .14, d);
      gl_FragColor = vec4(vec3(1., .56, .2) * beam * 1.5, 1.);
    }`,
})

/** Pillars, wood panels, window frames and wall lights of one side. */
export default function Cladding({ id, openings }) {
  const { mat } = useLook()
  const glow = useMemo(glowMaterial, [])
  const g = useMemo(() => {
    const plan = PLAN[id], trim = [], slat = [], board = [], frame = [], steel = [], lamp = [], beams = []
    const windows = openings.filter((o) => o.kind === 'window' || o.kind === 'shopfront')
    for (const [a, b, floors] of plan.dark) for (const f of floors) trim.push(span(a, b, f * F, (f + 1) * F - 0.2, 0, 0.05))
    for (const [a, b, floors] of plan.wood) for (const f of floors) {
      const y0 = f * F, y1 = (f + 1) * F - 0.2
      slats(a, b, y0, y1, windows.filter((o) => o.y > y0 && o.y < y1), slat, board)
    }
    for (const o of windows) {
      const x0 = o.u - o.w / 2, x1 = o.u + o.w / 2, y0 = o.y, y1 = o.y + o.h, e = EDGE
      frame.push(span(x0 - e, x0, y0 - e, y1 + e, 0, 0.075), span(x1, x1 + e, y0 - e, y1 + e, 0, 0.075), span(x0, x1, y1, y1 + e, 0, 0.075))
      if (y0 > 0.15) frame.push(span(x0, x1, y0 - e, y0 - 0.013, 0, 0.075))
    }
    for (const [x, floors] of plan.lights) for (const f of floors) {
      const y = f * F + 1.95
      steel.push(span(x - 0.05, x + 0.05, y - 0.13, y + 0.13, 0.1, 0.2), span(x - 0.03, x + 0.03, y - 0.05, y + 0.05, 0, 0.1))
      lamp.push(span(x - 0.038, x + 0.038, y - 0.136, y + 0.136, 0.112, 0.188))
      beams.push(new THREE.PlaneGeometry(1.5, 2.3).translate(x, y, 0.08))
    }
    return { solid: { trim: boxes(trim), slats: boxes(slat), door: boxes(board), frame: boxes(frame), steel: boxes(steel), lamp: boxes(lamp) }, beams }
  }, [id, openings])
  return (
    <>
      {Object.entries(g.solid).map(([k, geo]) => <mesh key={k} geometry={geo} material={mat[k]} castShadow={k !== 'lamp'} receiveShadow />)}
      {g.beams.map((geo, i) => <mesh key={i} geometry={geo} material={glow} renderOrder={2} />)}
    </>
  )
}

/** Warm lines of light under the ledges, and a lamp in the ceiling of each balcony. */
export function LedgeLights({ out }) {
  const { mat } = useLook()
  const geometry = useMemo(() => {
    const list = [], x = W + out - 0.05, z = B.depth / 2 + out - 0.05, t = 0.018
    const door = [ENTRANCE.x - ENTRANCE.width / 2 - 0.75, ENTRANCE.x + ENTRANCE.width / 2 + 0.75]
    for (const f of ALL) {
      const y = f === 3 ? B.height - 0.012 : (f + 1) * F - 0.332
      for (const [a, b] of f === 0 ? [[-x, door[0]], [door[1], x]] : [[-x, x]]) list.push(span(a, b, y - 0.012, y + 0.012, z - t, z + t))
      list.push(span(-x, x, y - 0.012, y + 0.012, -z - t, -z + t), span(x - t, x + t, y - 0.012, y + 0.012, -z, z), span(-x - t, -x + t, y - 0.012, y + 0.012, -z, z))
    }
    for (const f of UPPER) { const y = f * F + 0.02 + LOGGIA.height; list.push(span(LOGGIA.x - 0.09, LOGGIA.x + 0.09, y - 0.012, y, B.depth / 2 - 0.9, B.depth / 2 - 0.72)) }
    return boxes(list)
  }, [out])
  return <mesh geometry={geometry} material={mat.line} />
}
