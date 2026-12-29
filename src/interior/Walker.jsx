import { useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { isExit, levelY, nearestLevel, ROOMS } from '../config/plan.js'
import { inCar, inGate, LOOK_IN, LOOK_OUT, stand, WAY_IN, WAY_OUT } from '../elevator/car.js'
import { getState, hold, lift, onOpened, passable, select, visitor } from '../elevator/lift.js'
import { click } from '../elevator/sound.js'
import { grip } from '../lib/grip.js'
import { holds } from '../lib/mouse.js'
import { me, moved, nav, stick } from '../lib/nav.js'
import { route } from '../lib/path.js'

const EYE = 1.62, SPEED = 2.9, TURN = 1.9
const KEYS = {
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', KeyD: 'right', ArrowLeft: 'turnLeft', ArrowRight: 'turnRight',
}
const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/** First person: keys or joystick to walk, drag to look, nav.go(room) to be walked there. */
export default function Walker({ onExit }) {
  const { camera, gl, invalidate, setEvents } = useThree()
  useEffect(() => setEvents({
    compute: (e, three) => { // with mouse control on, you point with the middle of the picture
      if (holds(three.gl.domElement)) three.pointer.set(0, 0)
      else three.pointer.set((e.offsetX / three.size.width) * 2 - 1, 1 - (e.offsetY / three.size.height) * 2)
      three.raycaster.setFromCamera(three.pointer, three.camera)
    },
  }), [setEvents])
  const s = useRef({ yaw: 0, pitch: 0, keys: new Set(), path: [], endYaw: 0, y: 0, pace: 1, goal: null, board: false }).current
  const light = useRef()
  const calm = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches)

  // before the first frame, which would otherwise find the camera still outside
  useLayoutEffect(() => {
    camera.rotation.reorder('YXZ')
    s.yaw = camera.rotation.y
    s.pitch = camera.rotation.x
    if (nav.start) {
      const r = ROOMS.find((q) => q.id === nav.start)
      nav.start = null
      s.y = levelY(r.level); s.yaw = r.view[2]; s.pitch = 0
      camera.position.set(r.view[0], s.y + EYE, r.view[1])
    }
    Object.assign(me, { x: camera.position.x, y: s.y, z: camera.position.z, yaw: s.yaw, level: nearestLevel(s.y) })
  }, [camera, s])

  useEffect(() => {
    const el = gl.domElement
    const letGo = grip(el, camera, (yaw, pitch) => {
      s.yaw += yaw
      s.pitch = THREE.MathUtils.clamp(s.pitch + pitch, -1.1, 1.1)
      s.held = true // while you are walked somewhere, the view stays where you turned it
      s.settle = false
      invalidate()
    })
    const key = (e) => {
      if (e.type === 'keydown' && e.target.closest?.('input, textarea, select, [role=dialog]')) return // typing, not walking
      if (e.type === 'keydown' && lift.riding && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const floor = { KeyG: 0, Digit0: 0, Digit1: 1, Digit2: 2, Digit3: 3, Numpad0: 0, Numpad1: 1, Numpad2: 2, Numpad3: 3 }[e.code]
        if (floor !== undefined && !e.repeat) { click(); nav.ride(floor) }
      }
      const k = KEYS[e.code]
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.type === 'keydown') { s.keys.add(k); e.preventDefault() } else s.keys.delete(k)
      invalidate()
    }
    const clear = () => s.keys.clear()
    const on = [[window, 'keydown', key], [window, 'keyup', key], [window, 'blur', clear]]
    on.forEach(([t, n, f]) => t.addEventListener(n, f))

    const follow = (points, yaw, pace) => {
      s.path = points.map((q) => [...q]); s.endYaw = yaw; s.pace = pace; s.held = false
      if (calm.current) {
        const [x, z] = s.path.pop()
        camera.position.x = x; camera.position.z = z
        s.yaw = yaw; s.pitch = 0; s.path = []
      }
      invalidate()
    }
    nav.board = () => {
      if (inCar(camera.position.x, camera.position.z)) return
      s.board = !passable(s.y) // the doors are still opening: go in when they are open
      if (s.board) return
      hold()
      follow(WAY_IN, LOOK_IN, 0.62)
    }
    // the visitor chose a floor: stand clear of the doors, and get out when they open there
    nav.ride = (level) => {
      s.goal = null
      if (level !== getState().at && camera.position.z > WAY_IN[1][1]) follow(WAY_IN.slice(1), LOOK_IN, 0.62)
      select(level)
    }
    const offOpened = onOpened((level, last) => {
      if (s.board && nearestLevel(s.y) === level) nav.board()
      if (!last || !lift.riding) return
      const goal = s.goal
      s.goal = null
      if (goal) nav.go(goal)
      else follow(WAY_OUT, LOOK_OUT, 0.62)
    })

    nav.go = (id) => {
      s.board = false
      const room = ROOMS.find((r) => r.id === id), view = room.view
      if (inCar(camera.position.x, camera.position.z) && !(passable(s.y) && room.level === getState().at)) {
        nav.ride(room.level) // already in the elevator: ride there, then walk on
        s.goal = id
        return
      }
      s.pace = 0; s.held = false
      s.path = route(camera.position.x, s.y, camera.position.z, id)
      s.endYaw = view[2]
      if (calm.current) {
        s.y = levelY(room.level)
        camera.position.set(view[0], s.y + EYE, view[1])
        s.yaw = view[2]; s.pitch = 0; s.path = []
      }
      invalidate()
    }
    nav.wake = invalidate
    invalidate()
    return () => {
      on.forEach(([t, n, f]) => t.removeEventListener(n, f))
      letGo()
      nav.go = nav.board = nav.ride = null
      offOpened()
      visitor(false, false)
      stick.x = stick.y = 0
    }
  }, [camera, gl, invalidate, s])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08) // frames only run while something moves, so the first one can be long
    const p = camera.position, k = (n) => (s.keys.has(n) ? 1 : 0)
    let f = k('forward') - k('back') - stick.y
    let r = k('right') - k('left') + stick.x
    const turn = k('turnLeft') - k('turnRight')
    let busy = false

    if (f || r || turn) {
      s.path = []
      s.board = false
      s.settle = false
      busy = true
      s.yaw += turn * TURN * dt
      const len = Math.max(1, Math.hypot(f, r))
      f /= len; r /= len
      const dx = (-Math.sin(s.yaw) * f + Math.cos(s.yaw) * r) * SPEED * dt
      const dz = (-Math.cos(s.yaw) * f - Math.sin(s.yaw) * r) * SPEED * dt
      // each axis by itself, so you slide along walls
      const step = (x, z) => {
        const y = stand(x, z, s.y)
        if (y === null) return
        p.x = x; p.z = z; s.y = y
      }
      if (isExit(p.z + dz, s.y)) p.z += dz
      else { step(p.x + dx, p.z); step(p.x, p.z + dz) }
    } else if (s.path.length) {
      busy = true
      s.settle = !s.held
      let step = SPEED * (s.pace || (s.path.length > 4 ? 1.7 : 1.15)) * dt // quicker while the way is long
      const before = [p.x, p.z]
      while (s.path.length && step > 0) {
        const [x, z] = s.path[0], d = Math.hypot(x - p.x, z - p.z)
        if (d <= step) { p.x = x; p.z = z; step -= d; s.path.shift() } else {
          p.x += ((x - p.x) / d) * step; p.z += ((z - p.z) / d) * step
          step = 0
        }
      }
      if (inGate(p.x, p.z) && !passable(s.y)) { [p.x, p.z] = before; s.path = [] } // the doors closed in front of us
      s.y = stand(p.x, p.z, s.y) ?? s.y
      if (s.path.length && !s.held) {
        const [x, z] = s.path[0]
        // near the end, already turn to what there is to see
        const last = s.path.length === 1 && Math.hypot(x - p.x, z - p.z) < 1.4
        s.yaw += shortest((last ? s.endYaw : Math.atan2(p.x - x, p.z - z)) - s.yaw) * (1 - Math.exp(-5 * dt))
      }
      if (!s.held) s.pitch = THREE.MathUtils.damp(s.pitch, 0, 4, dt)
    } else if (s.settle) {
      const left = shortest(s.endYaw - s.yaw)
      s.yaw += left * (1 - Math.exp(-5 * dt))
      busy = s.settle = Math.abs(left) > 0.004
    }

    const riding = inCar(p.x, p.z)
    visitor(riding, inGate(p.x, p.z))
    if (riding) {
      // the camera is fixed to the cabin; a trace of shaking while it moves
      s.y = lift.y
      const shake = calm.current || getState().phase !== 'moving' ? 0 : Math.min(1, Math.abs(lift.speed)) * 0.0016
      p.y = s.y + EYE + shake * Math.sin(performance.now() * 0.041) - Math.max(-0.02, Math.min(0.02, lift.speed * 0.008))
    }
    const eye = s.y + EYE
    if (!riding && Math.abs(p.y - eye) > 0.001) { p.y = THREE.MathUtils.damp(p.y, eye, 11, dt); busy = true }
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
    light.current.position.set(p.x, p.y + 0.88, p.z)
    if (!s.told || me.x !== p.x || me.z !== p.z || me.yaw !== s.yaw || me.y !== s.y) {
      me.x = p.x; me.y = s.y; me.z = p.z; me.yaw = s.yaw; me.level = nearestLevel(s.y)
      s.told = true
      moved()
    }
    if (isExit(p.z, s.y)) onExit()
    else if (busy) invalidate()
  })

  return <pointLight ref={light} intensity={7} distance={11} color="#ffe6c4" />
}
