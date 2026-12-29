import { useEffect, useMemo, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { PX } from '../lib/draw.js'
import { imageUrl } from '../lib/images.js'
import { useLook } from '../lib/looks.jsx'
import { nav } from '../lib/nav.js'

/**
 * Framed screen or board on a wall. draw(ctx, width, height, picture) paints it.
 * tilt: how far it leans back.
 * detail: what the window shows when a visitor clicks it.
 */
export default function Panel({ position, turn = 0, tilt = 0, w, h, draw, image, detail, active, frame = 'door' }) {
  const { mat } = useLook()
  const invalidate = useThree((s) => s.invalidate)
  const [hover, setHover] = useState(false)
  const clickable = Boolean(detail && active)
  useCursor(hover && clickable)

  const [ctx, map] = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(w * PX)
    canvas.height = Math.round(h * PX)
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return [canvas.getContext('2d'), t]
  }, [w, h])

  useEffect(() => () => map.dispose(), [map])

  useEffect(() => {
    let live = true
    const paint = (img) => {
      if (!live) return
      draw(ctx, ctx.canvas.width, ctx.canvas.height, img)
      map.needsUpdate = true
      invalidate()
    }
    paint(null)
    const url = imageUrl(image)
    if (url) {
      const img = new Image()
      img.crossOrigin = 'anonymous' // a picture from another server may only be drawn with its permission
      img.onload = () => paint(img)
      img.src = url
    }
    return () => { live = false }
  }, [ctx, map, draw, image, invalidate])

  return (
    <group
      position={position}
      rotation-y={turn}
      onClick={(e) => { e.stopPropagation(); if (clickable && e.delta < 6) nav.show?.(detail()) }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true) }}
      onPointerOut={() => setHover(false)}
    >
      <group rotation-x={-tilt}>
      <mesh material={mat[frame]} position-z={0.02} castShadow>
        <boxGeometry args={[w + 0.06, h + 0.06, 0.04]} />
      </mesh>
      <mesh position-z={0.043}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} color={hover && clickable ? '#ffffff' : '#ececec'} />
      </mesh>
      </group>
    </group>
  )
}
