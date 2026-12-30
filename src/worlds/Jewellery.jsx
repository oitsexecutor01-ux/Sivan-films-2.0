import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Environment, Lightformer, useGLTF, useProgress } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Joystick from '../ui/Joystick.jsx'
import { grip } from '../lib/grip.js'
import MouseControl from '../ui/MouseControl.jsx'
import { stick } from '../lib/nav.js'

// The Sivan Jewellery showroom of the website: same model, same start, same limits.
const MODEL = './assets/sivan-jewellery.glb', LAYOUT = './assets/jewellery-layout.json'
const EYE = 1.67, BODY = 0.22
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run', ShiftRight: 'run' }

function Visitor({ solids }) {
  const { camera, gl } = useThree()
  const s = useRef({ yaw: 0, pitch: 0, keys: new Set() }).current
  useEffect(() => {
    camera.position.set(0, EYE, 5.7)
    const letGo = grip(gl.domElement, camera, (yaw, pitch) => { s.yaw += yaw; s.pitch = THREE.MathUtils.clamp(s.pitch + pitch, -0.8, 0.8) })
    const key = (e) => { const k = KEYS[e.code]; if (!k) return; if (e.type === 'keydown') { s.keys.add(k); e.preventDefault() } else s.keys.delete(k) }
    const on = [[window, 'keydown', key], [window, 'keyup', key], [window, 'blur', () => s.keys.clear()]]
    on.forEach(([t, n, f]) => t.addEventListener(n, f))
    return () => { letGo(); on.forEach(([t, n, f]) => t.removeEventListener(n, f)); stick.x = stick.y = 0 }
  }, [camera, gl, s])
  useFrame((_, delta) => {
    const k = (n) => (s.keys.has(n) ? 1 : 0), p = camera.position
    const f = k('f') - k('b') - stick.y, r = k('r') - k('l') + stick.x
    const step = ((k('run') ? 4.2 : 2.5) * Math.min(delta, 0.045)) / Math.max(1, Math.hypot(f, r))
    const free = (x, z) => Math.abs(x) < 17 && z > -12.5 && z < 26 && !solids.some((b) => x > b[0] - BODY && x < b[1] + BODY && z > b[2] - BODY && z < b[3] + BODY)
    const x = p.x + (-Math.sin(s.yaw) * f + Math.cos(s.yaw) * r) * step, z = p.z + (-Math.cos(s.yaw) * f - Math.sin(s.yaw) * r) * step
    if (free(x, p.z)) p.x = x
    if (free(p.x, z)) p.z = z
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
  })
  return null
}

function Showroom() {
  const { scene } = useGLTF(MODEL, false, true) // packed with meshopt
  const [layout, setLayout] = useState(null)
  useEffect(() => { fetch(LAYOUT).then((r) => r.json()).then(setLayout) }, [])
  const solids = useMemo(() => layout?.colliders
    .filter(({ center: c, size: q }) => c[1] + q[1] / 2 > 0.6 && c[1] - q[1] / 2 < 2)
    .map(({ center: c, size: q }) => [c[0] - q[0] / 2, c[0] + q[0] / 2, -c[2] - q[2] / 2, -c[2] + q[2] / 2]), [layout])
  return <><primitive object={scene} />{solids && <Visitor solids={solids} />}</>
}

function Loading() {
  const { active, progress } = useProgress()
  return active ? <p role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#cfdae0] text-lg text-neutral-900">Opening the showroom, {Math.round(progress)}%</p> : null
}

export default function Jewellery() {
  return (
    <div className="relative h-full bg-[#cfdae0]">
      <Canvas dpr={[1, 1.5]} camera={{ fov: 65, near: 0.1, far: 160, position: [0, EYE, 5.7] }} gl={{ toneMappingExposure: 1.15 }} aria-label="Sivan Jewellery showroom">
        <color attach="background" args={['#cfdae0']} /><fog attach="fog" args={['#cfdae0', 65, 130]} />
        <hemisphereLight args={['#e3efff', '#77775a', 2]} />
        <directionalLight color="#fff0d5" intensity={3} position={[38, 32, -65]} /><directionalLight color="#eff7ff" intensity={1.1} position={[20, 15, -20]} />
        {[-10, 0, 10].map((x) => <pointLight key={x} color="#fff0cf" intensity={35} distance={18} position={[x, 3.5, -7]} />)}
        <pointLight color="#fff1dc" intensity={30} distance={20} position={[0, 3, 3]} />
        <Environment resolution={64} frames={1}><color attach="background" args={['#b9b4aa']} /><Lightformer intensity={6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} /></Environment>
        <Suspense fallback={null}><Showroom /></Suspense>
      </Canvas>
      <Loading />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between"><Joystick /><MouseControl /></div>
    </div>
  )
}
