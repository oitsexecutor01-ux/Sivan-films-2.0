import { useEffect, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { LEVELS, levelY } from '../config/plan.js'
import { me, onMove } from '../lib/nav.js'
import { getState, lift, watch } from '../elevator/lift.js'
import Elevator from './Elevator.jsx'
import Floor from './Floor.jsx'
import Stairs from './Stairs.jsx'
import { fetchPictures } from '../rooms/Rooms.jsx'

/** Floors you can see from height y. In the middle of the stairs that is two of them, behind closed elevator doors only the next one. */
const near = (y) => {
  const { phase, target } = getState()
  if (lift.riding && phase === 'moving') return String(target)
  return LEVELS.filter((l) => Math.abs(y - levelY(l)) < levelY(1) * 0.72).join('')
}

/** Inside of the building: four floors around one core of stairs and elevator. Inside, only the floor you are on is drawn. */
export default function Interior({ active }) {
  const { gl, invalidate } = useThree()
  const [shown, setShown] = useState('0')
  // Seen from outside, the floors are built one after the other, so the opening shot does not wait for them.
  const [count, setCount] = useState(1)
  useEffect(() => {
    if (active || count === LEVELS.length) return
    const t = setTimeout(() => setCount(count + 1), 250)
    return () => clearTimeout(t)
  }, [active, count])
  // Inside, the pictures of the other floors come in the background, the nearest floor first.
  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => [...LEVELS].sort((a, b) => Math.abs(a - me.level) - Math.abs(b - me.level)).forEach(fetchPictures), 1500)
    return () => clearTimeout(t)
  }, [active])
  useEffect(() => {
    if (!active) { setShown('0'); return } // you always come in on the ground floor
    const look = () => setShown(near(me.y))
    look() // a link can lead straight to another floor
    const off = [onMove(look), watch(look)]
    return () => off.forEach((f) => f())
  }, [active])
  useEffect(() => { gl.shadowMap.needsUpdate = true; invalidate() }, [shown, count, active, gl, invalidate])
  return (
    <group>
      <Stairs />
      <Elevator active={active} />
      {LEVELS.filter((l) => (active ? shown.includes(l) : l < count)).map((l) => <Floor key={l} level={l} active={active} boards={active || l === 0} />)}
    </group>
  )
}
