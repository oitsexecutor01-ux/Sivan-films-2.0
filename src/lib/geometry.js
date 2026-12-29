import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** UVs in metres, so one texture has the same scale on every part. */
export function worldUV(geo) {
  const p = geo.attributes.position
  const n = geo.attributes.normal
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    const [u, v] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]
    uv[i * 2] = u
    uv[i * 2 + 1] = v
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return geo
}

/** Many boxes in one mesh. Each box is [x, y, z, width, height, depth], x/y/z being its centre. */
export function boxes(list) {
  const parts = list.map(([x, y, z, w, h, d]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z))
  return worldUV(mergeGeometries(parts))
}

/** Like boxes(), with edges rounded by a centimetre or two: real edges are never knife-sharp and catch the light. */
export function softBoxes(list, r = 0.018) {
  return worldUV(mergeGeometries(list.map(([x, y, z, w, h, d]) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)).translate(x, y, z))))
}

/** Panes of glass, [x, y, z, width, height], facing +z. No two hang quite straight, so each mirrors its own bit of sky. */
export function panes(list) {
  const parts = list.map(([x, y, z, w, h], i) => {
    const g = new THREE.BoxGeometry(w, h, 0.012)
    const n = g.attributes.normal, a = Math.sin(i * 12.9898 + x * 4.1 + y) * 0.012, b = Math.sin(i * 78.233 + y * 2.7) * 0.009
    for (let k = 0; k < n.count; k++) if (Math.abs(n.getZ(k)) > 0.5) n.setXYZ(k, a * n.getZ(k), b * n.getZ(k), n.getZ(k))
    return g.translate(x, y, z)
  })
  return mergeGeometries(parts)
}

/** A box given by its two corners, in the form boxes() takes. */
export const span = (x0, x1, y0, y1, z0, z1) => [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0]

/** A wall with real holes in it. Its outer face is at z = 0. butt: leave out the ends, for a wall that runs into another one. */
export function wallWithHoles(length, height, thickness, openings, butt = false) {
  const L = length / 2
  const shape = new THREE.Shape([[-L, 0], [L, 0], [L, height], [-L, height]].map(([x, y]) => new THREE.Vector2(x, y)))
  for (const o of openings) {
    const x0 = o.u - o.w / 2, x1 = o.u + o.w / 2, y0 = Math.max(o.y, 0.001), y1 = o.y + o.h
    shape.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y))))
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }).translate(0, 0, -thickness)
  if (butt) {
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i += 3) {
      if ([0, 1, 2].every((k) => Math.abs(Math.abs(p.getX(i + k)) - L) < 1e-4)) for (const k of [1, 2]) p.setXYZ(i + k, p.getX(i), p.getY(i), p.getZ(i))
    }
  }
  return worldUV(geo)
}
