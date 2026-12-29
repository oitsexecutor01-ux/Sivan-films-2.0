import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { B, LOGGIA } from '../config/building.js'
import { boxes, panes, span, wallWithHoles } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { solid } from '../lib/pointer.js'

const T = 0.07 // frame bar
const Z = -0.36 // how far the windows sit back in the wall

function windowParts(o, { frame, glass, coping }) {
  const x0 = o.u - o.w / 2, x1 = o.u + o.w / 2, y0 = o.y, y1 = o.y + o.h
  const bar = (a, b, c, d, depth = 0.05) => frame.push(span(a, b, c, d, Z - depth, Z + depth))
  bar(x0, x1, y0, y0 + T); bar(x0, x1, y1 - T, y1)
  bar(x0, x0 + T, y0, y1); bar(x1 - T, x1, y0, y1)
  for (let i = 1; i < o.cols; i++) {
    const x = x0 + (o.w * i) / o.cols
    bar(x - T / 2, x + T / 2, y0, y1, 0.045)
  }
  const mid = y0 + o.h * 0.68
  bar(x0, x1, mid - T / 2, mid + T / 2, 0.045)
  // thin inner sash around every pane
  const s = 0.028
  for (let i = 0; i < o.cols; i++) {
    const a = x0 + (o.w * i) / o.cols + T / 2, b = x0 + (o.w * (i + 1)) / o.cols - T / 2
    for (const [c, d] of [[y0 + T, mid - T / 2], [mid + T / 2, y1 - T]]) {
      for (const p of [[a, b, c, c + s], [a, b, d - s, d], [a, a + s, c, d], [b - s, b, c, d]]) bar(...p, 0.022)
      glass.push([(a + b) / 2, (c + d) / 2, Z, b - a, d - c])
    }
  }
  if (o.y > 0.3) coping.push(span(x0, x1, y0 - 0.012, y0 + 0.012, Z, 0.035)) // metal sill with a drip edge
}

function loggiaParts(o, out) {
  const { frame, glass, trim, slats, inner, metal } = out
  const x0 = o.u - o.w / 2, x1 = o.u + o.w / 2, y0 = o.y, y1 = o.y + o.h, back = -LOGGIA.depth
  const lap = -B.wall + 0.05, e = 0.004 // runs a little into the wall, so no light gets through the joint
  slats.push(span(x0 - 0.2, x0 + e, y0, y1, back, lap), span(x1 - e, x1 + 0.2, y0, y1, back, lap))
  trim.push(span(x0 - 0.2, x1 + 0.2, y0 - 0.2, y0, back, -B.wall), span(x0 - 0.2, x1 + 0.2, y1, y1 + 0.2, back, -B.wall))
  // the balcony is a box that stands in the room: plaster on the room side
  inner.push(span(x0 - 0.23, x0 - 0.2, y0 - 0.02, y1 + 0.3, back - 0.1, -B.wall), span(x1 + 0.2, x1 + 0.23, y0 - 0.02, y1 + 0.3, back - 0.1, -B.wall))
  inner.push(span(x0 - 0.23, x0, y0 - 0.02, y1 + 0.3, back - 0.13, back - 0.1), span(x1, x1 + 0.23, y0 - 0.02, y1 + 0.3, back - 0.13, back - 0.1), span(x0, x1, y1, y1 + 0.3, back - 0.13, back - 0.1))
  const d0 = o.u - 0.95, d1 = o.u + 0.95, top = y0 + 2.3
  slats.push(span(x0, d0, y0, y1, back - 0.1, back), span(d1, x1, y0, y1, back - 0.1, back), span(d0, d1, top, y1, back - 0.1, back))
  for (const x of [(d0 + o.u) / 2, (d1 + o.u) / 2]) glass.push([x, (y0 + top) / 2, back + 0.015, 0.95 - T, top - y0])
  for (const x of [d0, o.u, d1]) frame.push(span(x - T / 2, x + T / 2, y0, top, back, back + 0.08))
  frame.push(span(d0, d1, top - T, top, back, back + 0.08), span(d0, d1, y0, y0 + T, back, back + 0.08))
  // railing
  metal.push(span(x0, x1, y0 + 1, y0 + 1.06, -0.16, -0.1))
  for (let x = x0 + 0.1; x < x1; x += 0.13) metal.push(span(x - 0.012, x + 0.012, y0, y0 + 1, -0.142, -0.118))
}

/** One side of the building: a wall with holes, and the windows and balconies in them. */
export default function Facade({ length, position, turn, openings, butt, inside, children }) {
  const { mat } = useLook()
  const invalidate = useThree((s) => s.invalidate)
  const geo = useMemo(() => {
    const out = { frame: [], glass: [], trim: [], slats: [], inner: [], metal: [], coping: [] }
    for (const o of openings) {
      if (o.kind === 'loggia') loggiaParts(o, out)
      else if (o.kind !== 'entrance') windowParts(o, out)
    }
    const built = Object.entries(out).filter(([, l]) => l.length).map(([k, l]) => [k, k === 'glass' ? panes(l) : boxes(l)])
    // light lining of the rooms
    const lining = wallWithHoles(length, B.height, 0.02, openings).translate(0, 0, -B.wall)
    return [['inner', lining], ['shell', wallWithHoles(length, B.height, B.wall, openings, butt)], ...built]
  }, [length, openings, butt])

  // the rooms look lit from the street; from inside, the glass is clear
  useEffect(() => { if (mat.lit_glass) mat.lit_glass.userData.warm.value = inside ? 0 : 1; invalidate() }, [mat, inside, invalidate])

  return (
    <group position={position} rotation-y={turn}>
      {geo.map(([k, g]) => (
        <mesh key={k} geometry={g} material={k === 'shell' ? mat.facade : k === 'glass' ? mat.lit_glass ?? mat.glass : mat[k]} castShadow={k !== 'glass'} receiveShadow={k !== 'glass'} {...(k === 'shell' && solid)} />
      ))}
      {children}
    </group>
  )
}
