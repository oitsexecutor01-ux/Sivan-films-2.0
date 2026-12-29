import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { B, FACADES } from '../config/building.js'
import { useLook } from '../lib/looks.jsx'

const chance = (i) => { const s = Math.sin(i * 91.17 + 4.2) * 43758.55; return s - Math.floor(s) }

/** A curtain that hangs in folds. */
function curtain(x, y, z, w, h) {
  const g = new THREE.PlaneGeometry(w, h, 40, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.sin(p.getX(i) * 46 + x * 9) + 0.012 * Math.sin(p.getX(i) * 101))
  g.computeVertexNormals()
  return g.translate(x, y, z)
}

/** Curtains and blinds behind the windows of floors 1 to 3, and of the closed rooms on the ground floor. */
export default function UpperFloors() {
  const { mat } = useLook()
  const blinds = useMemo(() => FACADES.map((side, s) => {
    const parts = []
    side.openings.forEach((o, i) => {
      if (o.kind !== 'window') return
      if (o.y < B.floorHeight) {
        const closed = (side.id === 'left' && o.u < 2) || (side.id === 'right' && o.u > -2) || side.id === 'back'
        if (closed) parts.push(new THREE.PlaneGeometry(o.w + 0.1, o.h + 0.06).translate(o.u, o.y + o.h / 2, -B.wall - 0.05))
        return
      }
      const c = chance(i * 7 + s * 53), z = -B.wall - 0.08
      if (c < 0.3) parts.push(curtain(o.u - o.w * 0.4, o.y + o.h / 2 - 0.1, z, o.w * 0.34, o.h + 0.4), curtain(o.u + o.w * 0.4, o.y + o.h / 2 - 0.1, z, o.w * 0.34, o.h + 0.4))
      else if (c < 0.62) {
        const h = o.h * (0.2 + 0.45 * chance(i * 3 + s))
        parts.push(new THREE.PlaneGeometry(o.w + 0.1, h).translate(o.u, o.y + o.h - h / 2 + 0.03, z))
      }
    })
    return mergeGeometries(parts)
  }), [])

  return (
    <group>
      {FACADES.map((side, i) => (
        <group key={side.id} position={side.position} rotation-y={side.turn}>
          <mesh geometry={blinds[i]} material={mat.blind} receiveShadow />
        </group>
      ))}
    </group>
  )
}
