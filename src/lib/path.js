import { free, INNER, levelY, nearestLevel, ROOMS, STAIR } from '../config/plan.js'

// Finds the way through the building: around walls and furniture, and over the stairs.
const CELL = 0.2, NX = Math.floor((2 * INNER.x) / CELL), NZ = Math.floor((2 * INNER.z) / CELL)
const at = (i) => [-INNER.x + ((i % NX) + 0.5) * CELL, -INNER.z + (Math.floor(i / NX) + 0.5) * CELL]
const cellOf = (x, z) => {
  const c = (v, half, n) => Math.min(n - 1, Math.max(0, Math.floor((v + half) / CELL)))
  return c(z, INNER.z, NZ) * NX + c(x, INNER.x, NX)
}

// cost of standing in a cell: 0 = blocked, more next to walls so that people keep to the middle
const grids = []
const grid = (level) => (grids[level] ??= Uint8Array.from({ length: NX * NZ }, (_, i) => {
  const [x, z] = at(i)
  return !free(level, x, z) ? 0 : free(level, x, z, 0.45) ? 1 : 3
}))

const clear = (level, a, b, body) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08)
  for (let i = 0; i <= n; i++) if (!free(level, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, body)) return false
  return true
}

// a heap: the cheapest entry is always first
function put(h, e) {
  let i = h.push(e) - 1
  for (let p; i && h[(p = (i - 1) >> 1)][0] > e[0]; i = p) h[i] = h[p]
  h[i] = e
}
function take(h) {
  const top = h[0], e = h.pop()
  if (!h.length) return top
  let i = 0
  for (let k; (k = 2 * i + 1) < h.length; i = k) {
    if (k + 1 < h.length && h[k + 1][0] < h[k][0]) k++
    if (h[k][0] >= e[0]) break
    h[i] = h[k]
  }
  h[i] = e
  return top
}

/** Shortest walk on one floor, as a list of points. */
export function walk(level, from, to) {
  if (clear(level, from, to, 0.34)) return [to]
  const g = grid(level), start = cellOf(...from), goal = cellOf(...to)
  const cost = new Float32Array(g.length).fill(Infinity), back = new Int32Array(g.length).fill(-1)
  const open = [[0, start]], done = new Uint8Array(g.length)
  cost[start] = 0
  while (open.length) {
    const [, c] = take(open)
    if (c === goal) break
    if (done[c]) continue
    done[c] = 1
    const cx = c % NX
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const n = c + dz * NX + dx
      if ((!dx && !dz) || cx + dx < 0 || cx + dx >= NX || n < 0 || n >= g.length || !(g[n] || n === goal)) continue
      if (dx && dz && !(g[c + dx] && g[c + dz * NX])) continue // no cutting of corners
      const next = cost[c] + Math.hypot(dx, dz) * (g[n] || 3)
      if (next >= cost[n]) continue
      cost[n] = next; back[n] = c
      const [x, z] = at(n)
      put(open, [next + Math.hypot(x - to[0], z - to[1]) / CELL, n])
    }
  }
  if (back[goal] < 0) return [to]
  const cells = []
  for (let c = back[goal]; c !== start && c >= 0; c = back[c]) cells.unshift(at(c))
  // keep only the points where the way really bends
  const all = [from, ...cells, to], out = []
  for (let i = 0; i < all.length - 1;) {
    let j = all.length - 1
    while (j > i + 1 && !clear(level, all[i], all[j], 0.34)) j--
    out.push(all[j]); i = j
  }
  return out
}

const RIGHT = (STAIR.spine[1] + STAIR.x1) / 2, LEFT = (STAIR.x0 + STAIR.spine[0]) / 2
const TURN = (STAIR.z0 + STAIR.z1 - STAIR.run) / 2, FOOT = STAIR.z1 + 0.45
const UP = [[RIGHT, FOOT], [RIGHT, TURN], [LEFT, TURN], [LEFT, FOOT]] // one storey up; reversed: down

/** Points to walk through from (x, y, z) to a room, on whatever floor it is. */
export function route(x, y, z, id) {
  const to = ROOMS.find((r) => r.id === id), end = [to.view[0], to.view[1]]
  let level = nearestLevel(y), p = [x, z]
  const path = []
  const add = (points) => { path.push(...points); p = path.at(-1) }
  if (Math.abs(y - levelY(level)) > 0.05 || (z < STAIR.z1 && x > STAIR.x0 && x < STAIR.x1)) {
    // starts on the stairs: first go on to the next floor in the right direction
    const base = Math.floor(y / levelY(1) + 0.001), above = y - levelY(base) > levelY(1) / 2 + 0.01, up = to.level > base
    if (up) { add(above ? [[LEFT, FOOT]] : UP.slice(1)); level = base + 1 } else { add(above || (z < TURN + 0.6 && x < 0) ? [[LEFT, TURN], [RIGHT, TURN], [RIGHT, FOOT]] : [[RIGHT, FOOT]]); level = base }
  }
  while (level !== to.level) {
    const flight = to.level > level ? UP : [...UP].reverse()
    add(walk(level, p, flight[0])); add(flight.slice(1))
    level += Math.sign(to.level - level)
  }
  add(walk(level, p, end))
  return path
}
