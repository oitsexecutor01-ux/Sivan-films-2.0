import { useMemo } from 'react'
import { B, ENTRANCE } from '../config/building.js'
import { CEILING, CORE, doorPlace, FEATURE, INNER, levelY, ROOMS, SHAFT, SLATS, WALLS } from '../config/plan.js'
import { nameOf, site } from '../config/site.js'
import { boxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { solid } from '../lib/pointer.js'
import Rooms from '../rooms/Rooms.jsx'
import Furniture from './Furniture.jsx'
import RoomDoor from './RoomDoor.jsx'
import WallText from './WallText.jsx'

const { x: X, z: Z } = INNER
const FINISH = ['stone', 'floor', 'concrete', 'carpet'] // what you walk on, floor by floor

/** A flat layer over the whole floor that leaves the core with its stairs and elevator open. */
const layer = (y0, y1) => [
  span(-X, X, y0, y1, CORE.z1, Z), span(-X, X, y0, y1, -Z, CORE.z0),
  span(-X, CORE.x0, y0, y1, CORE.z0, CORE.z1), span(CORE.x1, X, y0, y1, CORE.z0, CORE.z1),
]

function build(level) {
  const lamp = [], wood = [], frame = [], runner = []
  const strip = (x, z, w, d) => lamp.push([x, CEILING - 0.012, z, w, 0.025, d])
  if (level) for (let x = -8; x <= 8; x += 3.2) strip(x, 0.45, 1.8, 0.08)
  for (const r of ROOMS.filter((q) => q.level === level && !q.id.startsWith('elevator'))) {
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, w = r.x1 - r.x0
    for (const dz of [-1.5, 1.5]) strip(cx, cz + dz, Math.min(level ? 3 : 4, w - 1.2), 0.1)
  }
  if (level === 0) {
    strip(1.67, 1, 0.1, 2.2); strip(-0.4, 1, 0.1, 2.2)
    for (let z = SLATS.z0 + 0.05; z < SLATS.z1; z += 0.13) wood.push(span(SLATS.x - 0.06, SLATS.x + 0.06, 0, CEILING, z, z + 0.045))
    // a darker strip of stone leads from the door to the elevator
    const e = ENTRANCE.width / 2 - 0.35
    runner.push(span(ENTRANCE.x - e, ENTRANCE.x + e, 0.015, 0.02, CORE.z1, Z + 0.3))
  } else {
    const f = FEATURE
    wood.push(span(f.x0, f.x1, 0, f.height, f.z0, f.z1))
    frame.push(span(f.x0 - 0.03, f.x0, 0, f.height, f.z0 - 0.02, f.z1 + 0.02), span(f.x1, f.x1 + 0.03, 0, f.height, f.z0 - 0.02, f.z1 + 0.02))
  }
  if (level === 1) wood.push(span(CORE.x1, CORE.x1 + 0.03, 0, CEILING, -6.9, -1.3)) // the wall of the introduction
  const walls = WALLS[level]
  const lining = level === 3 ? [span(CORE.x1, CORE.x1 + 0.012, 0, CEILING, -Z, CORE.z1)] : [] // plaster over the elevator shaft
  for (const w of walls.filter((q) => q.y0 === 0)) {
    const e = 0.012 // skirting stands a little proud of the wall
    frame.push(span(w.x0 - e, w.x1 + e, 0, 0.1, w.z0 - e, w.z1 + e))
  }
  return {
    floor: boxes([...layer(level ? -0.28 : -0.01, 0.015), ...(level ? [] : [span(ENTRANCE.x - 1.5, ENTRANCE.x + 1.5, -0.01, 0.015, Z, Z + 0.45)])]),
    ceiling: boxes(layer(CEILING, CEILING + 0.1)),
    // edge of the ceiling towards the stairs
    inner: boxes([...lining, ...walls.map((w) => span(w.x0, w.x1, w.y0, w.y1, w.z0, w.z1)), span(CORE.x0, SHAFT.x0 - 0.2, CEILING - 0.04, B.floorHeight - (level < 3 ? 0.01 : 0.2), CORE.z1 - 0.02, CORE.z1 + 0.04)]),
    frame: boxes(frame), lamp: boxes(lamp), wood: boxes(wood),
    ...(runner.length && { cladding: boxes(runner) }),
  }
}
const built = []

/** One floor: walls, floor, ceiling, doors, furniture and boards. Its plan is in config/plan.js. */
export default function Floor({ level, active, boards }) {
  const { mat } = useLook()
  const g = useMemo(() => (built[level] ??= build(level)), [level])
  return (
    <group position-y={levelY(level)}>
      {Object.entries(g).map(([k, geo]) => (
        <mesh key={k} geometry={geo} material={mat[k === 'floor' ? FINISH[level] : k]} castShadow={k !== 'lamp' && k !== 'frame'} receiveShadow={k !== 'lamp' && k !== 'ceiling'} {...solid} />
      ))}
      <Furniture level={level} />
      {boards && <Rooms level={level} active={active} />}
      {level === 1 && <WallText text={site.welcome} position={[(FEATURE.x0 + FEATURE.x1) / 2, 2.55, FEATURE.z0 - 0.01]} turn={Math.PI} width={2.6} colour="#fbf3e6" />}
      {ROOMS.filter((r) => r.level === level).map((r) => (
        <group key={r.id}>
          {r.door && <RoomDoor room={r} place={doorPlace(r)} name={nameOf(r.id)} active={active} />}
          {r.title && <WallText text={nameOf(r.id)} position={r.title.slice(0, 3)} turn={r.title[3]} width={2.3} colour={r.id === 'about' ? '#fbf3e6' : undefined} />}
        </group>
      ))}
    </group>
  )
}
