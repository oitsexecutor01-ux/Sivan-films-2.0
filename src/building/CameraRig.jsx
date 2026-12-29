import { useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { B, ENTRANCE } from '../config/building.js'
import Walker from '../interior/Walker.jsx'

const D = B.depth / 2, DOOR_X = ENTRANCE.x
const tall = (aspect) => aspect < 0.8
// what the camera turns around; lower on a phone, so the building stands above the text
const centre = (aspect) => [0, tall(aspect) ? 1.5 : 6.2, 0]
const fovOutside = (aspect) => (tall(aspect) ? 44 : 30)
const fovInside = (aspect) => (tall(aspect) ? 76 : 62)

/** Corner view from a little above the ground, like an architecture photographer. Steps back on narrow screens. */
const distance = (aspect) => (tall(aspect) ? Math.min(86, 38 / aspect) : 50 * Math.max(1, 1.25 / aspect))
function outside(aspect, turn = 0.74, height = 7.5) {
  const d = distance(aspect)
  return [Math.sin(turn) * d, height, Math.cos(turn) * d]
}

/**
 * Moves the camera through the stages:
 * arriving (opening shot) > outside (orbit) > entering (fly in) > inside (walk) > fading > leaving (fly out) > outside
 */
export default function CameraRig({ stage, setStage }) {
  const { camera, size, invalidate } = useThree()
  const target = useRef(new THREE.Vector3()).current
  const aspect = size.width / size.height

  // on start, and when the window changes shape
  useEffect(() => {
    if (stage === 'outside') {
      camera.fov = fovOutside(aspect)
      camera.updateProjectionMatrix()
      camera.position.set(...outside(aspect))
      target.set(...centre(aspect))
      camera.lookAt(target)
    } else if (stage === 'inside') {
      camera.fov = fovInside(aspect)
      camera.updateProjectionMatrix()
    }
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspect])

  useEffect(() => {
    if (stage === 'fading') {
      const t = setTimeout(() => setStage('leaving'), 380)
      return () => clearTimeout(t)
    }
    if (stage === 'inside') { // also when a link leads straight into a room
      camera.near = 0.08
      camera.fov = fovInside(aspect)
      camera.updateProjectionMatrix()
      invalidate()
    }
    if (!['arriving', 'entering', 'leaving'].includes(stage)) return
    const update = () => {
      camera.near = camera.position.z < D + 14 ? 0.08 : 1 // a far view needs the depth precision
      camera.updateProjectionMatrix()
      camera.lookAt(target)
      invalidate()
    }
    const tl = gsap.timeline({ onUpdate: update, onComplete: () => setStage(stage === 'entering' ? 'inside' : 'outside') })
    const go = (pos, look, duration, ease, at) => {
      const [x, y, z] = pos, [a, b, c] = look
      tl.to(camera.position, { x, y, z, duration, ease }, at)
      tl.to(target, { x: a, y: b, z: c, duration, ease }, at)
    }
    if (stage === 'arriving') {
      // glide round the corner of the building, down to eye level
      camera.fov = fovOutside(aspect)
      target.set(...centre(aspect))
      const from = { turn: 0.2, height: 17 }
      camera.position.set(...outside(aspect, from.turn, from.height))
      update()
      tl.to(from, { turn: 0.74, height: 7.5, duration: 5, ease: 'power2.inOut', onUpdate: () => camera.position.set(...outside(aspect, from.turn, from.height)) }, 0.3)
    } else if (stage === 'entering') {
      go([DOOR_X + 1, 2.6, D + 13], [DOOR_X, 1.7, D], 2.6, 'power2.inOut', 0)
      go([DOOR_X, 1.7, D + 3.6], [DOOR_X, 1.65, D - 4], 1.4, 'power1.inOut', 2.6)
      tl.to(camera, { fov: fovInside(aspect), duration: 3.2, ease: 'power1.inOut' }, 2.2)
      go([DOOR_X, 1.62, D - 1.4], [DOOR_X, 1.62, D - 6], 1.8, 'power1.inOut', 4)
    } else {
      camera.position.set(DOOR_X, 1.7, D + 6)
      target.set(DOOR_X, 1.9, D)
      camera.fov = 50
      update()
      tl.to(camera, { fov: fovOutside(aspect), duration: 2.4, ease: 'power1.inOut' }, 0.2)
      go(outside(aspect), centre(aspect), 3, 'power2.inOut', 0.2)
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) tl.progress(1)
    return () => tl.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  const finger = useRef(false)
  useEffect(() => {
    const down = (e) => { finger.current = e.pointerType === 'touch' }
    addEventListener('pointerdown', down, true)
    return () => removeEventListener('pointerdown', down, true)
  }, [])
  // as far as the mouse goes on the building, so far the view turns: the closer you are, the finer it moves
  const hold = (e) => {
    const round = 11 // from the middle of the building to its walls, about
    const front = Math.max(8, camera.position.distanceTo(target) - round)
    // the camera goes where the mouse goes; a finger pulls the building along
    e.target.rotateSpeed = (finger.current ? 1 : -1) * THREE.MathUtils.clamp((front * 2 * Math.tan((camera.fov * Math.PI) / 360)) / round / (2 * Math.PI), 0.15, 0.9)
  }

  if (stage === 'inside') return <Walker onExit={() => setStage('fading')} />
  if (stage !== 'outside') return null
  return (
    <OrbitControls makeDefault target={target} enablePan={false} enableDamping={false} onChange={hold} onStart={(e) => { hold(e); document.body.classList.add('gripping') }} onEnd={() => document.body.classList.remove('gripping')} zoomSpeed={0.6}
      minDistance={22} maxDistance={Math.max(72, distance(aspect) * 1.1)} minPolarAngle={0.35} maxPolarAngle={1.6} />
  )
}
