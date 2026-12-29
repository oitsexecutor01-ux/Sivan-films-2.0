import { useMemo } from 'react'
import { B } from '../config/building.js'
import { CEILING, CORE, LEVELS, levelY, STAIR } from '../config/plan.js'
import { boxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { solid } from '../lib/pointer.js'
import WallText from './WallText.jsx'
import { site } from '../config/site.js'

const RISERS = 10, TREAD = STAIR.run / (RISERS - 1), RISE = B.floorHeight / 2 / RISERS
const [S0, S1] = STAIR.spine, END = STAIR.z1 - STAIR.run // where the landing begins
const TOP = levelY(LEVELS.length - 1)

/** A bar that runs along a flight, from (z0, y0) to (z1, y1). */
function slope(x, z0, y0, z1, y1, w, h) {
  const len = Math.hypot(z1 - z0, y1 - y0)
  return { x, y: (y0 + y1) / 2, z: (z0 + z1) / 2, turn: -Math.atan2(y1 - y0, z1 - z0), size: [w, h, len] }
}

/** Staircase through all floors: two flights and a landing between each two floors, around a wall in the middle. */
export default function Stairs() {
  const { mat } = useLook()
  const { g, rails } = useMemo(() => {
    const stone = [], inner = [], lamp = [], metal = [], glass = [], rails = []
    for (const f of LEVELS.slice(0, -1)) {
      const y = levelY(f), half = y + B.floorHeight / 2
      for (let i = 1; i < RISERS; i++) {
        const z1 = STAIR.z1 - (i - 1) * TREAD, z0 = z1 - TREAD
        stone.push(span(S1, STAIR.x1, y + i * RISE - 0.26, y + i * RISE, z0 - 0.02, z1))
        metal.push(span(S1, STAIR.x1, y + i * RISE - 0.03, y + i * RISE + 0.003, z1 - 0.035, z1 + 0.003)) // dark edge, so that every step is easy to see
        const w1 = END + i * TREAD, w0 = w1 - TREAD
        stone.push(span(STAIR.x0, S0, half + i * RISE - 0.26, half + i * RISE, w0, w1 + 0.02))
        metal.push(span(STAIR.x0, S0, half + i * RISE - 0.03, half + i * RISE + 0.003, w0 - 0.003, w0 + 0.035))
      }
      stone.push(span(STAIR.x0, STAIR.x1, half - 0.2, half, STAIR.z0, END))
      lamp.push(span(-0.76, -0.7, half + 0.5, half + 2.3, STAIR.z0, STAIR.z0 + 0.03))
      rails.push(slope(S1 + 0.06, STAIR.z1 - 0.1, y + 0.95, END, half + 0.95, 0.045, 0.045), slope(S0 - 0.06, END, half + 0.95, STAIR.z1 - 0.1, y + B.floorHeight + 0.95, 0.045, 0.045))
    }
    // walls of the staircase
    const roof = TOP + CEILING
    inner.push(span(CORE.x0, STAIR.x0, 0, roof, CORE.z0, CORE.z1), span(CORE.x0, CORE.x1, 0, roof, CORE.z0, STAIR.z0))
    inner.push(span(S0, S1, 0, TOP + 1, END, CORE.z1))
    inner.push(span(CORE.x0, S1, 0, B.floorHeight - 0.02, CORE.z1 - 0.08, CORE.z1)) // closet under the first flight
    inner.push(span(CORE.x0, CORE.x1, roof, roof + 0.1, CORE.z0, CORE.z1))
    // floors end in a stone edge at the stairs
    for (const f of LEVELS.slice(1)) stone.push(span(STAIR.x0, STAIR.x1, levelY(f) - 0.26, levelY(f) + 0.015, CORE.z1 - 0.02, CORE.z1 + 0.02))
    // railing on the top floor, where the stairs end
    metal.push(span(S1, STAIR.x1, TOP + 1, TOP + 1.05, CORE.z1 - 0.06, CORE.z1 - 0.01), span(S0 - 0.02, S1 + 0.02, TOP + 1, TOP + 1.03, END, CORE.z1))
    for (const x of [S1 + 0.02, STAIR.x1 - 0.04]) metal.push(span(x, x + 0.04, TOP, TOP + 1, CORE.z1 - 0.06, CORE.z1 - 0.02))
    glass.push(span(S1 + 0.08, STAIR.x1 - 0.06, TOP + 0.08, TOP + 0.96, CORE.z1 - 0.045, CORE.z1 - 0.035))
    return { rails, g: { stair: boxes(stone), inner: boxes(inner), lamp: boxes(lamp), metal: boxes(metal), glass: boxes(glass) } }
  }, [])
  return (
    <group>
      {Object.entries(g).map(([k, geo]) => <mesh key={k} geometry={geo} material={mat[k]} receiveShadow={k !== 'glass'} castShadow={k === 'stair' || k === 'inner'} {...(k !== 'glass' && solid)} />)}
      {rails.map((r, i) => (
        <mesh key={i} position={[r.x, r.y, r.z]} rotation-x={r.turn} material={mat.metal}><boxGeometry args={r.size} /></mesh>
      ))}
      {/* number of the floor on each landing: the one below and the one above */}
      {LEVELS.slice(0, -1).map((f) => (
        <group key={f}>
          <WallText text={`${site.floors[f].short} – ${site.floors[f + 1].short}`} position={[-1.4, levelY(f) + 3.25, STAIR.z0 + 0.01]} width={1.1} />
        </group>
      ))}
    </group>
  )
}
