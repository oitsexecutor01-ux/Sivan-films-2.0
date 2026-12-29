import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Tree } from 'ez-tree-shapes'
import ash from '../../node_modules/@dgreenheck/ez-tree/src/lib/presets/ash_medium.json'
import oak from '../../node_modules/@dgreenheck/ez-tree/src/lib/presets/oak_medium.json'
import { B } from '../config/building.js'
import { useAssets } from '../lib/assets.js'
import { useLook } from '../lib/looks.jsx'
import { leafMaterial } from './leaf.js'

/** Grow a tree and scale it to a height of 1 m. */
function grow(preset, seed, change = (o) => o) {
  const t = new Tree()
  t.options.copy(change({ ...structuredClone(preset), seed }))
  t.generate()
  const parts = [t.branchesMesh.geometry.clone(), t.leavesMesh.geometry.clone()]
  parts[1].computeBoundingBox()
  const box = parts[1].boundingBox, k = 1 / box.max.y
  const mid = new THREE.Vector3((box.min.x + box.max.x) / 2, box.min.y + (box.max.y - box.min.y) * 0.4, (box.min.z + box.max.z) / 2)
  // light the crown as one soft volume and not as thousands of flat cards
  const p = parts[1].attributes.position, n = parts[1].attributes.normal, v = new THREE.Vector3(), own = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).sub(mid).normalize()
    own.fromBufferAttribute(n, i)
    if (own.dot(v) < 0) own.negate()
    v.lerp(own, 0.35).normalize()
    n.setXYZ(i, v.x, v.y, v.z)
  }
  return parts.map((g) => g.scale(k, k, k))
}

function Grove({ parts, places, bark, leaf, shadow }) {
  const refs = [useRef(), useRef()]
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color()
    places.forEach(([x, z, h, wide = 1], i) => {
      q.setFromAxisAngle(up, i * 2.4 + x)
      m.compose(new THREE.Vector3(x, -B.base - 0.05, z), q, new THREE.Vector3(h * wide, h, h * wide))
      refs.forEach((r) => r.current.setMatrixAt(i, m))
      const d = Math.sin(i * 5.3 + z)
      refs[1].current.setColorAt(i, c.setRGB(1 + 0.12 * d, 1 + 0.05 * Math.cos(i * 3.1), 0.95 - 0.1 * d))
    })
    refs.forEach((r) => { r.current.instanceMatrix.needsUpdate = true; r.current.computeBoundingSphere() })
    refs[1].current.instanceColor.needsUpdate = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places])
  return (
    <>
      <instancedMesh ref={refs[0]} args={[parts[0], bark, places.length]} castShadow={shadow} receiveShadow={shadow} />
      <instancedMesh ref={refs[1]} args={[parts[1], leaf, places.length]} castShadow={shadow} receiveShadow={shadow} />
    </>
  )
}

// x, z, height in metres. The front right stays open: that is where the opening picture is taken from.
const NEAR_ASH = [[-20.5, 9.5, 9.5], [-6, -20, 11], [20.5, -14.5, 10.5], [-27, 24, 11], [31, -26, 12]]
const NEAR_OAK = [[-21.5, -8, 11.5], [9, -21.5, 12.5], [25, -3, 9.5], [-33, 3, 13], [-20, -27, 13]]

export default function Trees({ far }) {
  const { mat } = useLook()
  const a = useAssets()
  const kinds = useMemo(() => [
    grow(ash, 36330, (o) => { o.leaves.count = 30; o.leaves.size *= 1.25; return o }),
    grow(oak, 35729, (o) => { o.leaves.count = Math.round(o.leaves.count * 1.7); o.leaves.size *= 1.2; return o }),
    // fewer, larger leaves for the trees on the horizon
    grow(ash, 811, (o) => { o.leaves.count = 6; o.leaves.size *= 2; o.branch.sections = { 0: 5, 1: 3, 2: 2, 3: 2 }; o.branch.segments = { 0: 5, 1: 3, 2: 3, 3: 3 }; return o }),
  ], [])
  const leaves = useMemo(() => [leafMaterial(a.leaf_ash, '#ffffff'), leafMaterial(a.leaf_oak, '#dfe6cf'), leafMaterial(a.leaf_ash, '#c3cfb4')], [a])
  const belt = useMemo(() => Array.from({ length: far }, (_, i) => {
    const angle = (i / far) * Math.PI * 2 + 0.05 * Math.sin(i * 7.7), r = 98 + 38 * Math.abs(Math.sin(i * 12.9))
    return [Math.cos(angle) * r, Math.sin(angle) * r, 13 + 8 * Math.abs(Math.sin(i * 4.7)), 1.3]
  }), [far])
  return (
    <>
      <Grove parts={kinds[0]} places={NEAR_ASH} bark={mat.bark} leaf={leaves[0]} shadow />
      <Grove parts={kinds[1]} places={NEAR_OAK} bark={mat.bark} leaf={leaves[1]} shadow />
      <Grove key={far} parts={kinds[2]} places={belt} bark={mat.bark} leaf={leaves[2]} />
    </>
  )
}
