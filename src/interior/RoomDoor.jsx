import { useEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DOOR, levelY, WALL } from '../config/plan.js'
import { boxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { nav } from '../lib/nav.js'
import { signTexture } from '../lib/textures.js'

const W = DOOR.width, H = DOOR.height
const parts = () => ({
  leaf: boxes([span(0.02, W - 0.02, 0.01, H - 0.03, -0.025, 0.025)]),
  frame: boxes([-1, 1].flatMap((s) => [span(s * W / 2 - 0.04, s * W / 2 + 0.04, 0, H, -0.09, 0.09)]).concat([span(-W / 2 - 0.04, W / 2 + 0.04, H - 0.02, H + 0.05, -0.09, 0.09)])),
  handle: boxes([-1, 1].flatMap((s) => [span(W - 0.16, W - 0.13, 0.85, 1.35, s * 0.075 - 0.012, s * 0.075 + 0.012), span(W - 0.16, W - 0.13, 1.0, 1.03, Math.min(0, s * 0.075), Math.max(0, s * 0.075))])),
  // sign that sticks out into the corridor, so it can be read from far away
  blade: boxes([span(W / 2 + 0.17, W / 2 + 0.21, 2.3, 2.62, WALL / 2, WALL / 2 + 0.95), span(-0.55, 0.55, 2.36, 2.62, WALL / 2, WALL / 2 + 0.025)]),
})
let shared

/** Door of a room with its signs. Opens by itself when you come near; a click walks you in. */
export default function RoomDoor({ room, place, name, active }) {
  const { mat, id } = useLook()
  const hinge = useRef()
  const [hover, setHover] = useState(false)
  useCursor(hover && active)
  const g = (shared ??= parts())
  const text = useMemo(() => signTexture(name, id === 'model' ? '#777777' : '#ffffff'), [name, id])
  const { x, z } = place, y = levelY(room.level) + 1.62

  useEffect(() => () => text.dispose(), [text])

  useFrame(({ camera, invalidate }, dt) => {
    const near = active && Math.abs(camera.position.y - y) < 1 && Math.hypot(camera.position.x - x, camera.position.z - z) < 1.9
    const goal = near ? 1.65 : 0
    const now = hinge.current.rotation.y
    if (Math.abs(goal - now) < 0.002) return
    hinge.current.rotation.y = THREE.MathUtils.damp(now, goal, 5, Math.min(dt, 0.1))
    invalidate()
  })

  return (
    // local -z points into the room, +z into the corridor
    <group
      position={[x, 0, z]}
      rotation-y={room.door.side < 0 ? 0 : Math.PI}
      onClick={(e) => { e.stopPropagation(); if (active && e.delta < 6) nav.go?.(room.id) }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
      onPointerOut={() => setHover(false)}
    >
      <group ref={hinge} position-x={-W / 2}>
        <mesh geometry={g.leaf} material={mat.wood} receiveShadow />
        <mesh geometry={g.handle} material={mat.metal} />
      </group>
      <mesh geometry={g.frame} material={mat.frame} />
      {/* the opening stays clickable while the door stands open */}
      <mesh position={[0, H / 2, 0]} visible={false}>
        <boxGeometry args={[W, H, 0.06]} />
      </mesh>
      <mesh geometry={g.blade} material={mat.door} />
      <mesh position={[0, 2.485, WALL / 2 + 0.028]}>
        <planeGeometry args={[1.06, 0.166]} />
        <meshBasicMaterial map={text} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[W / 2 + 0.19 + s * 0.022, 2.46, WALL / 2 + 0.475]} rotation-y={(s * Math.PI) / 2}>
          <planeGeometry args={[0.92, 0.144]} />
          <meshBasicMaterial map={text} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
