import { useEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { B, ENTRANCE as E } from '../config/building.js'
import { site } from '../config/site.js'
import { boxes, panes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { signTexture } from '../lib/textures.js'

const LEAF = E.width / 2 - 0.06
const Z = -0.3

/** Sliding double door with canopy and sign. Clicking it calls onEnter. */
export default function Entrance({ open, onEnter }) {
  const { mat, sign } = useLook()
  const { gl, invalidate } = useThree()
  const left = useRef(), right = useRef()
  const [hover, setHover] = useState(false)
  useCursor(hover && !open)

  const g = useMemo(() => {
    const w = E.width / 2, h = E.height, b = 0.09
    const l = LEAF / 2
    return {
      frame: boxes([span(-w, -w + 0.06, 0, h, Z - 0.1, 0), span(w - 0.06, w, 0, h, Z - 0.1, 0), span(-w, w, h - 0.08, h, Z - 0.1, 0)]),
      leaf: boxes([
        span(-l, l, 0.02, 0.2, -0.03, 0.03), span(-l, l, h - 0.2, h - 0.09, -0.03, 0.03),
        span(-l, -l + b, 0.02, h - 0.09, -0.03, 0.03), span(l - b, l, 0.02, h - 0.09, -0.03, 0.03),
      ]),
      pane: panes([[0, h / 2, 0, LEAF - 2 * b, h - 0.4]]),
      handle: boxes([span(-0.025, 0.025, 0.75, 1.75, 0.06, 0.11), span(-0.02, 0.02, 0.8, 0.84, 0, 0.08), span(-0.02, 0.02, 1.66, 1.7, 0, 0.08)]),
      canopy: boxes([span(-w - 0.7, w + 0.7, h + 0.06, h + 0.6, 0, 1.6)]),
      posts: boxes([span(-w - 0.55, -w - 0.43, 0, h + 0.06, 1.35, 1.47), span(w + 0.43, w + 0.55, 0, h + 0.06, 1.35, 1.47)]),
      cheeks: boxes([span(-w - 0.55, -w, 0, h + 0.06, 0, 0.12), span(w, w + 0.55, 0, h + 0.06, 0, 0.12)]),
      lamps: boxes([-1.1, 0, 1.1].map((x) => [x, h + 0.05, 0.8, 0.16, 0.03, 0.16])),
    }
  }, [])
  const text = useMemo(() => signTexture(site.sign, sign), [sign])

  useEffect(() => {
    const slide = open ? LEAF * 0.94 : 0
    const opts = { duration: 1.1, ease: 'power2.inOut', onUpdate: () => { gl.shadowMap.needsUpdate = true; invalidate() } }
    const a = gsap.to(left.current.position, { x: -LEAF / 2 - slide, ...opts })
    const b = gsap.to(right.current.position, { x: LEAF / 2 + slide, ...opts })
    return () => { a.kill(); b.kill() }
  }, [open, gl, invalidate])

  const leaf = (ref, side) => (
    <group ref={ref} position={[(side * LEAF) / 2, 0, Z - 0.16]}>
      <mesh geometry={g.leaf} material={mat.door} castShadow />
      <mesh geometry={g.pane} material={mat.glass} />
      <mesh geometry={g.handle} material={mat.metal} position-x={-side * (LEAF / 2 - 0.16)} />
    </group>
  )

  return (
    <group
      position={[E.x, 0, B.depth / 2]}
      onClick={(e) => { e.stopPropagation(); if (e.delta < 6 && !open) onEnter() }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
      onPointerOut={() => setHover(false)}
    >
      <mesh geometry={g.frame} material={mat.frame} castShadow />
      {leaf(left, -1)}
      {leaf(right, 1)}
      <mesh geometry={g.cheeks} material={mat.slats} castShadow receiveShadow />
      <mesh geometry={g.canopy} material={mat.door} castShadow receiveShadow />
      <mesh geometry={g.posts} material={mat.metal} castShadow />
      <mesh geometry={g.lamps} material={mat.lamp} />
      <mesh position={[0, E.height + 0.33, 1.61]}>
        <planeGeometry args={[3, 0.47]} />
        <meshBasicMaterial map={text} transparent toneMapped={false} />
      </mesh>
      {/* easy target for fingers */}
      <mesh position={[0, E.height / 2, 0.2]} visible={false}>
        <boxGeometry args={[E.width, E.height, 0.4]} />
      </mesh>
    </group>
  )
}
