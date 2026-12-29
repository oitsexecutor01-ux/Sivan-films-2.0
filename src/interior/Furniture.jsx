import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FURNITURE } from '../config/furniture.js'
import { worldUV } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'

// Small shapes. x, z are the centre and y is the bottom; the front of every piece is +z.
const box = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z)
const soft = (x, y, z, w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)).translate(x, y + h / 2, z)
const tube = (x, y, z, r0, r1, h, n = 20) => new THREE.CylinderGeometry(r1, r0, h, n).translate(x, y + h / 2, z)
const legs = (w, d, h, r = 0.018) => [-1, 1].flatMap((a) => [-1, 1].map((b) => tube((a * w) / 2, 0, (b * d) / 2, r, r, h, 8)))

function plantLeaves() {
  const out = []
  for (let i = 0; i < 22; i++) {
    const ring = i / 22, tilt = 0.25 + ring * 0.85, len = 0.36 + 0.2 * Math.sin(i * 2.4) ** 2
    const g = new THREE.SphereGeometry(1, 8, 6).scale(0.075, len / 2, 0.012).translate(0, len / 2 + 0.12, 0)
    g.rotateX(tilt).rotateY(i * 2.4).translate(0, 0.78 + (1 - ring) * 0.34, 0)
    out.push(g)
  }
  return out
}

function books() {
  const out = { accent: [], fabric: [], lacquer: [], door: [] }
  const keys = Object.keys(out)
  for (let shelf = 0; shelf < 4; shelf++) {
    let x = -0.72, i = shelf * 5
    const end = [0.35, -0.05, 0.6, 0.15][shelf]
    while (x < end) {
      const w = 0.028 + 0.022 * Math.abs(Math.sin(i * 3.7)), h = 0.24 + 0.08 * Math.abs(Math.sin(i * 1.9))
      out[keys[(i * 7 + shelf) % 4]].push(box(x + w / 2, 0.14 + shelf * 0.44, 0, w * 0.94, h, 0.2))
      x += w; i++
    }
  }
  return out
}

/** Reusable pieces: each returns { material: [shapes] }. */
const PIECES = {
  sofa: () => ({
    fabric: [soft(0, 0.14, 0, 1.9, 0.2, 0.85), soft(0, 0.3, -0.32, 1.9, 0.48, 0.2, 0.08), soft(-0.86, 0.3, 0.02, 0.18, 0.28, 0.8, 0.07), soft(0.86, 0.3, 0.02, 0.18, 0.28, 0.8, 0.07),
      soft(-0.385, 0.33, 0.08, 0.76, 0.14, 0.66), soft(0.385, 0.33, 0.08, 0.76, 0.14, 0.66)],
    accent: [soft(-0.55, 0.47, -0.12, 0.4, 0.34, 0.14, 0.065), soft(0.58, 0.47, -0.12, 0.36, 0.32, 0.14, 0.065)],
    metal: legs(1.7, 0.65, 0.15),
  }),
  armchair: () => ({
    accent: [soft(0, 0.16, 0, 0.82, 0.18, 0.8), soft(0, 0.3, -0.3, 0.82, 0.5, 0.18, 0.08), soft(-0.34, 0.3, 0.04, 0.14, 0.26, 0.7), soft(0.34, 0.3, 0.04, 0.14, 0.26, 0.7), soft(0, 0.32, 0.07, 0.54, 0.14, 0.62)],
    wood: legs(0.62, 0.6, 0.17, 0.022),
  }),
  coffeeTable: () => ({
    wood: [soft(0, 0.36, 0, 1, 0.045, 0.6, 0.02)], metal: legs(0.86, 0.46, 0.36, 0.013),
    lacquer: [box(-0.2, 0.405, 0.05, 0.28, 0.025, 0.2), tube(0.25, 0.405, -0.05, 0.045, 0.06, 0.13)], accent: [box(-0.19, 0.43, 0.05, 0.24, 0.02, 0.17)],
  }),
  sideTable: () => ({ wood: [tube(0, 0.5, 0, 0.23, 0.23, 0.03, 28)], metal: [tube(0, 0, 0, 0.015, 0.015, 0.5, 8), tube(0, 0, 0, 0.15, 0.15, 0.015, 24)], lacquer: [tube(0.05, 0.53, 0, 0.04, 0.045, 0.1)] }),
  bench: () => ({ fabric: [soft(0, 0.36, 0, 1.5, 0.1, 0.45, 0.04)], wood: [box(0, 0.32, 0, 1.46, 0.04, 0.42)], metal: [-0.6, 0.6].flatMap((x) => [box(x, 0, 0, 0.04, 0.02, 0.4), box(x, 0, -0.18, 0.04, 0.32, 0.03), box(x, 0, 0.18, 0.04, 0.32, 0.03)]) }),
  monitor: () => ({ door: [box(0, 0.12, 0, 0.6, 0.36, 0.025), box(0, 0, -0.04, 0.03, 0.2, 0.02), box(0, 0, -0.03, 0.22, 0.012, 0.16)], screen: [box(0, 0.135, 0.0135, 0.57, 0.33, 0.002)] }),
  workDesk: () => ({
    wood: [soft(0, 0.7, 0, 1.5, 0.04, 0.7, 0.015)], lacquer: [box(0.5, 0.12, -0.02, 0.4, 0.56, 0.58), box(0, 0.74, 0.18, 0.4, 0.015, 0.13), soft(0.3, 0.74, 0.18, 0.06, 0.025, 0.1, 0.01)],
    metal: [...legs(1.4, 0.6, 0.7), box(0.5, 0.36, 0.275, 0.14, 0.012, 0.015), box(0.5, 0.56, 0.275, 0.14, 0.012, 0.015)],
    door: [box(0, 0.88, -0.18, 0.7, 0.42, 0.025), box(0, 0.74, -0.22, 0.03, 0.25, 0.02), box(0, 0.74, -0.2, 0.24, 0.012, 0.18)],
    screen: [box(0, 0.895, -0.1665, 0.67, 0.39, 0.002)],
    leaf: [], accent: [tube(-0.55, 0.74, 0, 0.035, 0.04, 0.09)],
  }),
  officeChair: () => ({
    fabric: [soft(0, 0.44, 0, 0.5, 0.09, 0.48, 0.04), soft(0, 0.6, -0.23, 0.46, 0.5, 0.07, 0.035)],
    metal: [tube(0, 0.08, 0, 0.025, 0.025, 0.37, 10), box(0, 0.42, -0.2, 0.05, 0.3, 0.03), ...[0, 1, 2, 3, 4].map((i) => box(0.14, 0.05, 0, 0.28, 0.03, 0.04).rotateY(i * 1.2566))],
    door: [0, 1, 2, 3, 4].map((i) => new THREE.SphereGeometry(0.03, 8, 6).translate(0.27, 0.03, 0).rotateY(i * 1.2566)),
  }),
  bookshelf: () => {
    const b = books()
    b.wood = [box(-0.78, 0, 0, 0.04, 1.9, 0.33), box(0.78, 0, 0, 0.04, 1.9, 0.33), box(0, 0, -0.155, 1.56, 1.9, 0.02), ...[0.1, 0.54, 0.98, 1.42, 1.86].map((y) => box(0, y, 0, 1.56, 0.04, 0.33))]
    b.lacquer.push(tube(0.55, 0.14, 0, 0.06, 0.09, 0.2), tube(0.5, 1.02, 0, 0.09, 0.05, 0.22))
    return b
  },
  plant: () => ({ lacquer: [tube(0, 0, 0, 0.14, 0.2, 0.42, 28)], trunk: [tube(0, 0.36, 0, 0.17, 0.17, 0.03), tube(0, 0.38, 0, 0.02, 0.014, 0.75, 8)], leaf: plantLeaves() }),
  pendant: () => ({ door: [tube(0, 2.1, 0, 0.13, 0.05, 0.2, 28), tube(0, 2.3, 0, 0.004, 0.004, 0.7, 6)], lamp: [tube(0, 2.095, 0, 0.11, 0.11, 0.01, 24)] }),
  // desk with a raised front for visitors; the front is +z
  receptionDesk: () => ({
    wood: [box(0, 0, 0.3, 3.4, 1.05, 0.1), box(-1.65, 0, -0.02, 0.1, 1.05, 0.56), box(1.65, 0, -0.02, 0.1, 1.05, 0.56)],
    ledge: [soft(0, 1.05, 0.22, 3.5, 0.045, 0.42, 0.012)],
    lacquer: [box(0, 0.72, -0.08, 3.2, 0.035, 0.56), box(1.1, 0.1, -0.1, 0.45, 0.6, 0.48), box(-0.2, 0.756, -0.18, 0.42, 0.015, 0.14)],
    light: [box(0, 0.06, 0.352, 3.3, 0.02, 0.004)],
  }),
  // stand for a tilted touch screen; the screen itself is in rooms/Rooms.jsx
  kiosk: () => ({
    door: [new RoundedBoxGeometry(0.56, 0.8, 0.045, 3, 0.02).rotateX(-0.42).translate(0, 1.18, 0), box(0, 0.02, -0.04, 0.12, 0.95, 0.07), soft(0, 0, 0, 0.5, 0.03, 0.4, 0.01)],
  }),
  trophy: () => ({
    lacquer: [soft(0, 0, 0, 0.42, 1.0, 0.42, 0.012)],
    door: [box(0, 1.0, 0, 0.2, 0.05, 0.2)],
    gold: [tube(0, 1.05, 0, 0.06, 0.025, 0.04), tube(0, 1.09, 0, 0.014, 0.014, 0.09, 10), tube(0, 1.18, 0, 0.03, 0.085, 0.15, 28),
      ...[-1, 1].map((s) => new THREE.TorusGeometry(0.045, 0.008, 8, 20).translate(s * 0.09, 1.265, 0))],
  }),
  rug: ({ w, d }) => ({ rug: [soft(0, 0.012, 0, w, 0.014, d, 0.006)] }),
}

function build(level) {
  const by = {}
  for (const f of FURNITURE[level]) {
    for (const [m, shapes] of Object.entries(PIECES[f.type](f))) {
      for (const g of shapes) {
        const plain = g.index ? g.toNonIndexed() : g
        plain.rotateY(((f.turn ?? 0) * Math.PI) / 2).translate(f.x, f.y ?? 0.015, f.z)
        ;(by[m] ??= []).push(plain)
      }
    }
  }
  return Object.entries(by).map(([m, list]) => [m, worldUV(mergeGeometries(list))])
}
const built = []

/** All furniture of a floor, joined into one mesh per material so that it stays quick to draw. */
export default function Furniture({ level }) {
  const { mat } = useLook()
  const meshes = useMemo(() => (built[level] ??= build(level)), [level])
  return meshes.map(([m, g]) => <mesh key={m} geometry={g} material={mat[m]} castShadow receiveShadow />)
}
