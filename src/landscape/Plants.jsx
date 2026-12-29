import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { B } from '../config/building.js'
import { useAssets } from '../lib/assets.js'
import { boxes, softBoxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { leafMaterial } from './leaf.js'

const GROUND = -B.base
const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }

/** Blades of grass around one root. Colour goes from dark at the root to light at the tip. */
function tuft(blades, height, spread, lean, width, root, tip) {
  const r = random(9), pos = [], col = [], nor = [], idx = []
  const a = new THREE.Color(root), b = new THREE.Color(tip)
  for (let i = 0; i < blades; i++) {
    const t = r() * 6.283, d = Math.sqrt(r()) * spread, x = Math.cos(t) * d, z = Math.sin(t) * d
    const h = height * (0.55 + 0.6 * r()), turn = r() * 6.283, out = lean * h * (0.3 + r())
    const dx = Math.cos(turn), dz = Math.sin(turn), base = pos.length / 3
    const ring = [[0, 0, 1], [0.45, 0.28, 0.8], [0.8, 0.68, 0.5]]
    for (const [y, o, w] of ring) for (const s of [-1, 1]) {
      pos.push(x + dx * out * o - dz * s * width * w, y * h, z + dz * out * o + dx * s * width * w)
      const c = a.clone().lerp(b, y); col.push(c.r, c.g, c.b); nor.push(dx * 0.35, 1, dz * 0.35)
    }
    pos.push(x + dx * out, h * 0.98, z + dz * out); col.push(b.r, b.g, b.b); nor.push(dx * 0.35, 1, dz * 0.35)
    for (const [p, q, s] of [[0, 1, 2], [1, 3, 2], [2, 3, 4], [3, 5, 4], [4, 5, 6]]) idx.push(base + p, base + q, base + s)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  return g
}

/** Round shrub made of small twigs. */
function shrub() {
  const r = random(5), parts = [], up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion()
  for (let i = 0; i < 330; i++) {
    const y = 1 - (i / 330) * 1.25, a = i * 2.39996, s = Math.sqrt(Math.max(0, 1 - y * y)), k = 0.62 + 0.38 * Math.sqrt(r())
    v.set(Math.cos(a) * s, y, Math.sin(a) * s)
    const g = new THREE.PlaneGeometry(0.42, 0.42).translate(0, 0.12, 0).rotateY(r() * 6.28)
    q.setFromUnitVectors(up, v.clone().add(new THREE.Vector3(r() - 0.5, r() * 0.6, r() - 0.5)).normalize())
    g.applyMatrix4(m.compose(new THREE.Vector3(v.x * 0.5 * k, 0.42 + v.y * 0.42 * k, v.z * 0.5 * k), q, new THREE.Vector3(1, 1, 1)))
    const n = g.attributes.normal
    for (let j = 0; j < 4; j++) n.setXYZ(j, v.x, v.y * 0.8 + 0.35, v.z)
    n.needsUpdate = true
    parts.push(g)
  }
  return mergeGeometries(parts)
}

function Many({ geometry, material, places, shadow }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color()
    places.forEach(([x, z, s, turn, shade], i) => {
      ref.current.setMatrixAt(i, m.compose(new THREE.Vector3(x, GROUND, z), q.setFromAxisAngle(up, turn), new THREE.Vector3(s, s, s)))
      ref.current.setColorAt(i, c.setRGB(0.8 + shade * 0.45, 0.85 + shade * 0.3, 0.8 + shade * 0.15))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [places])
  return <instancedMesh ref={ref} args={[geometry, material, places.length]} castShadow={shadow} receiveShadow />
}

// Planting beds along the slab: [x0, x1, z0, z1]
const BEDS = [[-15.4, -2.6, 11.75, 13.3], [5.9, 13, 11.75, 13.3], [13.25, 14.8, -10.5, 10.6], [-14.8, -13.25, -10.5, 11.6]]
const inside = (x, z, [x0, x1, z0, z1], e = 0) => x > x0 - e && x < x1 + e && z > z0 - e && z < z1 + e
const PAVED = [[-13.1, 13.1, -11.1, 11.6], [-1.4, 4.7, 11, 60]]

export default function Plants({ grass }) {
  const { mat } = useLook()
  const a = useAssets()
  const g = useMemo(() => ({
    soil: boxes(BEDS.map(([x0, x1, z0, z1]) => span(x0, x1, GROUND - 0.1, GROUND + 0.05, z0, z1))),
    kerb: softBoxes(BEDS.flatMap(([x0, x1, z0, z1]) => [span(x0 - 0.08, x1 + 0.08, GROUND - 0.1, GROUND + 0.09, z1, z1 + 0.08), span(x0 - 0.08, x1 + 0.08, GROUND - 0.1, GROUND + 0.09, z0 - 0.08, z0),
      span(x0 - 0.08, x0, GROUND - 0.1, GROUND + 0.09, z0, z1), span(x1, x1 + 0.08, GROUND - 0.1, GROUND + 0.09, z0, z1)]), 0.01),
    shrub: shrub(),
    lawn: tuft(7, 0.085, 0.13, 0.5, 0.0045, '#3a4d1c', '#7d9148'),
    tall: tuft(110, 0.95, 0.13, 0.75, 0.0055, '#46562a', '#b9ac74'),
  }), [])
  const m = useMemo(() => {
    const blade = () => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 })
    return { leaf: leafMaterial(a.leaf_ash, '#93a67c'), blade: blade() }
  }, [a])

  const lawn = useMemo(() => {
    const r = random(77), out = []
    while (out.length < grass) {
      // denser near the building
      const d = 11 + 38 * r() ** 0.8, t = r() * 6.283, x = Math.cos(t) * d * 1.05, z = Math.sin(t) * d
      if (PAVED.some((p) => inside(x, z, p, 0.06)) || BEDS.some((b) => inside(x, z, b, 0.16))) continue
      out.push([x, z, 0.7 + 0.6 * r(), r() * 6.283, r()])
    }
    return out
  }, [grass])
  const beds = useMemo(() => {
    const r = random(21), shrubs = [], tall = []
    for (const [x0, x1, z0, z1] of BEDS) {
      const along = x1 - x0 > z1 - z0, n = Math.max(x1 - x0, z1 - z0)
      for (let s = 0.55; s < n - 0.4; s += 0.72 + 0.35 * r()) {
        const across = 0.45 + r() * 0.65, x = along ? x0 + s : x0 + across, z = along ? z0 + across : z0 + s
        if (r() < 0.6) shrubs.push([x, z, 0.75 + 0.5 * r(), r() * 6.28, r()])
        else for (let k = 0; k < 2; k++) tall.push([x + (r() - 0.5) * 0.5, z + (r() - 0.5) * 0.5, 0.75 + 0.45 * r(), r() * 6.28, r()])
      }
    }
    return { shrubs, tall }
  }, [])

  return (
    <>
      <mesh geometry={g.soil} material={mat.soil} receiveShadow />
      <mesh geometry={g.kerb} material={mat.ledge} castShadow receiveShadow />
      <Many geometry={g.shrub} material={m.leaf} places={beds.shrubs} shadow />
      <Many geometry={g.tall} material={m.blade} places={beds.tall} shadow />
      <Many key={grass} geometry={g.lawn} material={m.blade} places={lawn} />
    </>
  )
}
