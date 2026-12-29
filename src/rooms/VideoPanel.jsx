import { useEffect, useMemo, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { roomAt } from '../config/plan.js'
import { sources } from '../content/content.js'
import { useLook } from '../lib/looks.jsx'
import { me, nav, onMove } from '../lib/nav.js'

/** Screen that plays videos one after the other, without sound, while the visitor is in its room. */
export default function VideoPanel({ position, turn = 0, w, h, playlist, start = 0, room, detail, active }) {
  const { mat } = useLook()
  const invalidate = useThree((s) => s.invalidate)
  const [hover, setHover] = useState(false)
  const [near, setNear] = useState(false)
  const [scale, setScale] = useState([1, 1, 1])
  useCursor(hover && active)

  const [video, map] = useMemo(() => {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, crossOrigin: 'anonymous', preload: 'none' })
    const t = new THREE.VideoTexture(v)
    t.colorSpace = THREE.SRGBColorSpace
    return [v, t]
  }, [])

  useEffect(() => {
    if (!active) return setNear(false)
    const look = () => setNear(roomAt(me.level, me.x, me.z)?.id === room)
    look()
    return onMove(look)
  }, [active, room])

  // which video is on, and which of its addresses
  useEffect(() => {
    let clip = start % playlist.length, address = 0, failed = 0
    const load = () => { video.src = sources(playlist[clip])[address]; if (video.dataset.on) video.play().catch(() => {}) }
    const next = () => { clip = (clip + 1) % playlist.length; address = 0; load() }
    const error = () => {
      if (address + 1 < sources(playlist[clip]).length) { address += 1; load() } else if (++failed < playlist.length) next()
    }
    const ready = () => {
      failed = 0
      const a = video.videoWidth / video.videoHeight, b = w / h
      setScale([Math.min(1, a / b), Math.min(1, b / a), 1])
    }
    const on = { ended: next, error, loadedmetadata: ready }
    Object.entries(on).forEach(([n, f]) => video.addEventListener(n, f))
    load()
    return () => { Object.entries(on).forEach(([n, f]) => video.removeEventListener(n, f)); video.pause(); video.removeAttribute('src'); video.load() }
  }, [video, playlist, start, w, h])

  useEffect(() => {
    if (!near) return
    video.dataset.on = '1'
    video.play().catch(() => {})
    const timer = setInterval(() => { if (!video.paused) invalidate() }, 40) // the scene is only drawn when asked
    return () => { clearInterval(timer); delete video.dataset.on; video.pause() }
  }, [near, video, invalidate])
  useEffect(() => () => map.dispose(), [map])

  return (
    <group position={position} rotation-y={turn} onPointerOver={(e) => { e.stopPropagation(); setHover(true) }} onPointerOut={() => setHover(false)}
      onClick={(e) => { e.stopPropagation(); if (active && detail && e.delta < 6) nav.show?.(detail()) }}>
      <mesh material={mat.frame} position-z={0.02} castShadow><boxGeometry args={[w + 0.06, h + 0.06, 0.04]} /></mesh>
      <mesh position-z={0.043}><planeGeometry args={[w, h]} /><meshBasicMaterial color="#0b0c0e" /></mesh>
      <mesh position-z={0.046} scale={scale}><planeGeometry args={[w, h]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
    </group>
  )
}
