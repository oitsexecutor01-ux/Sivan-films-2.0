import { useRef } from 'react'
import { nav, stick } from '../lib/nav.js'

const R = 44

/** Walking on touch screens. */
export default function Joystick() {
  const knob = useRef()
  const set = (x, y) => {
    stick.x = x; stick.y = y
    knob.current.style.transform = `translate(${x * R}px, ${y * R}px)`
    nav.wake?.()
  }
  const move = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const b = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - b.x - b.width / 2) / R, y = (e.clientY - b.y - b.height / 2) / R
    const l = Math.max(1, Math.hypot(x, y))
    set(x / l, y / l)
  }
  const end = () => set(0, 0)
  return (
    <div aria-hidden="true" className="pointer-events-auto hidden size-32 touch-none select-none items-center justify-center rounded-full bg-white/45 shadow-lg pointer-coarse:flex"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <div ref={knob} className="size-14 rounded-full bg-white shadow" />
    </div>
  )
}
