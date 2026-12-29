import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { fixed } from '../config/quality.js'

/** Tells when the first picture is drawn, and when this device is too slow for the current quality. */
export default function Watch({ onReady, onSlow }) {
  const invalidate = useThree((s) => s.invalidate)
  const n = useRef({ frames: 0, time: 0 }).current
  useEffect(() => invalidate(), [invalidate])
  useFrame((_, dt) => {
    n.frames++
    if (n.frames < 4) return invalidate()
    if (n.frames === 4) return onReady()
    // measure only frames that follow each other; the scene rests when nothing moves
    if (fixed || n.done || n.frames < 12 || dt > 0.5) return
    n.time += dt
    n.count = (n.count ?? 0) + 1
    if (n.count === 40) {
      if (n.time / n.count > 1 / 26) onSlow()
      n.count = n.time = 0
    }
  })
  return null
}
