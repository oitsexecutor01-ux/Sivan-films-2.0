import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { B } from '../config/building.js'
import { HAZE, SKY, SUN } from '../config/light.js'
import Plants from '../landscape/Plants.jsx'
import Sky from '../landscape/Sky.jsx'
import Trees from '../landscape/Trees.jsx'
import { useAssets } from '../lib/assets.js'
import { boxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'

function Sun({ size, intensity, colour }) {
  const at = useMemo(() => SUN.direction.map((d) => d * 60), [])
  return (
    <directionalLight key={size} castShadow position={at} intensity={intensity} color={colour}
      shadow-mapSize={[size, size]} shadow-bias={-0.0002} shadow-normalBias={0.035} shadow-radius={2.2}>
      <orthographicCamera attach="shadow-camera" args={[-34, 34, 27, -30, 1, 130]} />
    </directionalLight>
  )
}

/** Everything around the building: sun, sky, ground and plants. */
export default function Site({ quality }) {
  const { id, mat } = useLook()
  const { light } = useAssets()
  const { scene, gl, invalidate } = useThree()
  const real = id === 'realistic'

  // the sky picture lights the scene from all sides and shows in the glass
  useEffect(() => {
    scene.environment = light
    scene.environmentIntensity = real ? SKY : SKY * 0.8
    return () => { scene.environment = null }
  }, [scene, light, real])

  // nothing outside moves, so shadows are drawn once and not on every frame
  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [gl, invalidate, quality, real])

  const ground = useMemo(() => {
    const g = new THREE.CircleGeometry(520, 64), uv = g.attributes.uv, p = g.attributes.position
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i))
    return g
  }, [])
  const path = useMemo(() => boxes([span(-1.4, 4.7, -B.base - 0.05, -B.base + 0.03, B.depth / 2 + 3, 60)]), [])

  if (!real) {
    return (
      <>
        <color attach="background" args={['#8f8f8f']} />
        <Sun size={quality.shadow} intensity={3} colour="#ffffff" />
        <mesh rotation-x={-Math.PI / 2} position-y={-B.base} receiveShadow><planeGeometry args={[400, 400]} /><shadowMaterial opacity={0.28} /></mesh>
      </>
    )
  }
  return (
    <>
      <fog attach="fog" args={[HAZE, 110, 620]} />
      <Sun size={quality.shadow} intensity={SUN.intensity} colour={SUN.colour} />
      <Sky />
      <mesh geometry={ground} rotation-x={-Math.PI / 2} position-y={-B.base} receiveShadow material={mat.grass} />
      <mesh geometry={path} material={mat.base} receiveShadow />
      <Trees far={quality.farTrees} />
      <Plants grass={quality.grass} />
    </>
  )
}
