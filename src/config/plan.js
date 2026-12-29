import { B, ENTRANCE, LOGGIA } from './building.js'
import { FURNITURE } from './furniture.js'
import { SIZE } from './furnitureSizes.js'

// Plans of all floors, in metres. x runs along the front, z points to the street.
// Level 0 is the ground floor. Everything on a plan is measured from the floor it stands on.
export const LEVELS = [0, 1, 2, 3]
export const levelY = (level) => level * B.floorHeight
const X = B.width / 2 - B.wall, Z = B.depth / 2 - B.wall // inner faces of the outside walls
export const INNER = { x: X, z: Z }
export const CEILING = 3
export const WALL = 0.12

// ---------- the core: stairs and elevator stand at the same place on every floor ----------
export const CORE = { x0: -2.1, x1: 2.82, z0: -4.7, z1: -0.7 }
// Two flights per floor, up on the right side, round the landing at the back, and on along the left side.
export const STAIR = { x0: -1.98, x1: 0.52, z0: -4.58, z1: -0.7, run: 2.52, spine: [-0.83, -0.63] }
export const SHAFT = { x0: 0.72, x1: 2.62, z0: -2.7, z1: -0.9, wall: 0.2, door: { x: 1.67, width: 1.1, height: 2.2 } }

// ---------- rooms ----------
// view: where you stop, and which way you face (0 = to the back of the building, PI = to the street).
// title: x, y, z of the room name on the wall, and its direction.
// door: { x, side } is a door in the back (-1) or front (1) wall of the corridor.
const BACK = CORE.z1, FRONT = 1.6 // the two corridor walls of floors 1 to 3
const LOBBY = 2.2 // wall between the lobby and the elevator corridor on the ground floor
const L = Math.PI / 2, R = -Math.PI / 2, S = Math.PI
const lift = (level, z1) => ({ id: `elevator${level}`, level, x0: CORE.x0, x1: CORE.x1, z0: BACK, z1, view: [0.6, z1 - 0.1, 0] })

export const ROOMS = [
  { id: 'lobby', level: 0, x0: -2.3, x1: X, z0: LOBBY, z1: Z, view: [1.67, 6.3, 0] },
  { id: 'waiting', level: 0, x0: -X, x1: -2.3, z0: LOBBY, z1: Z, view: [-3.4, 4.95, L] },
  lift(0, LOBBY),

  { id: 'reception', level: 1, x0: -3.3, x1: 3.6, z0: FRONT, z1: Z, view: [0.8, 1.8, S] },
  { id: 'about', level: 1, x0: CORE.x1, x1: X, z0: -Z, z1: BACK, door: { x: 6.2, side: -1 }, view: [6.6, -4.1, L], title: [2.86, 2.65, -4.1, L] },
  { id: 'lounge', level: 1, x0: -X, x1: -3.3, z0: FRONT, z1: Z, view: [-4.6, 4.3, 0] },
  { id: 'contact', level: 1, x0: 3.6, x1: X, z0: FRONT, z1: Z, door: { x: 6.5, side: 1 }, view: [7.2, 4.6, L], title: [3.67, 2.32, 4.6, L] },
  lift(1, FRONT),

  { id: 'projects', level: 2, x0: -3.3, x1: 3.6, z0: FRONT, z1: Z, view: [0.8, 1.8, S] },
  { id: 'projectroom1', level: 2, x0: -X, x1: 0.36, z0: -Z, z1: BACK, door: { x: -4.2, side: -1 }, view: [-5.9, -2.75, R] },
  { id: 'projectroom2', level: 2, x0: 0.36, x1: X, z0: -Z, z1: BACK, door: { x: 6.2, side: -1 }, view: [6.4, -2.7, L] },
  { id: 'preview', level: 2, x0: -X, x1: -3.3, z0: FRONT, z1: Z, view: [-6.7, 3.9, R], title: [-3.37, 2.55, 3.9, R] },
  { id: 'gallery', level: 2, x0: 3.6, x1: X, z0: FRONT, z1: Z, door: { x: 6.5, side: 1 }, view: [7.8, 4.5, L], title: [3.67, 2.32, 4.5, L] },
  lift(2, FRONT),

  { id: 'skills', level: 3, x0: -3.3, x1: 6.65, z0: FRONT, z1: Z, view: [0.8, 1.8, S] },
  { id: 'stack', level: 3, x0: -X, x1: CORE.x1, z0: -Z, z1: BACK, view: [-6.4, -2.9, R] },
  { id: 'experience', level: 3, x0: CORE.x1, x1: X, z0: -Z, z1: BACK, door: { x: 6.2, side: -1 }, view: [7.3, -4.1, L], title: [2.85, 2.5, -4.1, L] },
  { id: 'achievements', level: 3, x0: -X, x1: -3.3, z0: FRONT, z1: Z, view: [-6.6, 3.9, R], title: [-3.37, 2.55, 3.9, R] },
  { id: 'certificates', level: 3, x0: 6.65, x1: X, z0: FRONT, z1: Z, door: { x: 8.1, side: 1 }, view: [9.1, 4.6, L], title: [6.72, 2.55, 4.6, L] },
  lift(3, FRONT),
]
export const doorPlace = (r) => ({ x: r.door.x, z: r.door.side < 0 ? BACK : FRONT })
export const DOOR = { width: 1.15, height: 2.25 }

// ---------- walls: boxes { x0, x1, y0, y1, z0, z1 }; pieces that start at the floor also stop the visitor ----------
const t = WALL / 2
const arch = (at, width) => ({ at, width, height: 2.6 })
const doors = (level, side) => ROOMS.filter((r) => r.level === level && r.door?.side === side).map((r) => ({ at: r.door.x, ...DOOR }))

/** A wall along x (axis 'x', at a given z) or along z, with openings. */
function wall(axis, at, from, to, gaps = []) {
  const box = (a, b, y0, y1) => (axis === 'x' ? { x0: a, x1: b, y0, y1, z0: at - t, z1: at + t } : { x0: at - t, x1: at + t, y0, y1, z0: a, z1: b })
  const out = []
  let p = from
  for (const g of [...gaps].sort((a, b) => a.at - b.at)) {
    if (g.at - g.width / 2 > p + 0.001) out.push(box(p, g.at - g.width / 2, 0, CEILING))
    out.push(box(g.at - g.width / 2, g.at + g.width / 2, g.height, CEILING))
    p = g.at + g.width / 2
  }
  if (to > p + 0.001) out.push(box(p, to, 0, CEILING))
  return out
}
const upper = (level, front, partitions) => [
  ...wall('x', BACK, -X, CORE.x0, doors(level, -1).filter((d) => d.at < 0).concat(level === 3 ? [arch(-6, 2.6)] : [])),
  ...wall('x', BACK, CORE.x1, X, doors(level, -1).filter((d) => d.at > 0)),
  ...wall('x', FRONT, -X, X, [...front, ...doors(level, 1)]),
  ...partitions.flatMap((x) => wall('z', x, FRONT + t, Z)),
]
export const WALLS = [
  [
    ...wall('x', LOBBY, -X, X, [{ at: (CORE.x0 + CORE.x1) / 2, width: CORE.x1 - CORE.x0 - WALL, height: 2.6 }]),
    ...wall('z', CORE.x0, BACK, LOBBY - t), ...wall('z', CORE.x1, BACK, LOBBY - t),
  ],
  [...upper(1, [arch(-6.4, 2.6), arch(0.15, 6.1)], [-3.3, 3.6]), ...wall('z', CORE.x1 - t, -Z, CORE.z0)],
  // short walls divide the project floor into bays
  [...upper(2, [arch(-6.4, 2.2), arch(0.15, 6.1)], [-3.3, 3.6]), ...wall('x', -4.1, -X, -6.9), ...wall('x', -3.55, 7.3, X)],
  [...upper(3, [arch(-6.4, 2.6), arch(1.65, 9.2)], [-3.3, 6.65]), ...wall('z', CORE.x1 - t, -Z, CORE.z0)],
]

/** Free-standing wall that carries the main screen of floors 1 to 3; you see it when you leave the elevator. */
export const FEATURE = { x0: -1.6, x1: 3.2, z0: 6.2, z1: 6.32, height: 2.85 }
/** Wooden screen between the lobby and the waiting area. */
export const SLATS = { x: -2.3, z0: LOBBY + t, z1: 4.1 }

// ---------- where a visitor can stand ----------
const around = (f) => {
  const [a, b] = SIZE[f.type], side = (f.turn ?? 0) % 2
  const w = (side ? b : a) / 2, d = (side ? a : b) / 2
  return { x0: f.x - w, x1: f.x + w, z0: f.z - d, z1: f.z + d }
}
const s = SHAFT, d = s.door
const SOLIDS = LEVELS.map((level) => [
  ...WALLS[level].filter((w) => w.y0 === 0),
  ...FURNITURE[level].filter((f) => SIZE[f.type]).map(around),
  { x0: CORE.x0, x1: STAIR.x0, z0: CORE.z0, z1: CORE.z1 }, { x0: CORE.x0, x1: CORE.x1, z0: CORE.z0, z1: STAIR.z0 },
  { x0: STAIR.spine[0], x1: STAIR.spine[1], z0: CORE.z0, z1: CORE.z1 },
  // elevator shaft and cabin; whether its doors let you through is decided in src/elevator/car.js
  { x0: STAIR.x1, x1: s.x0 + 0.1, z0: CORE.z0, z1: CORE.z1 }, { x0: s.x1 - 0.1, x1: CORE.x1, z0: CORE.z0, z1: CORE.z1 },
  { x0: STAIR.x1, x1: CORE.x1, z0: CORE.z0, z1: s.z0 + 0.1 },
  { x0: STAIR.x1, x1: d.x - d.width / 2, z0: s.z1, z1: CORE.z1 }, { x0: d.x + d.width / 2, x1: CORE.x1, z0: s.z1, z1: CORE.z1 },
  ...(level === 0
    ? [
        { x0: STAIR.x0, x1: STAIR.spine[0], z0: CORE.z0, z1: CORE.z1 }, // closet under the stairs
        { x0: SLATS.x - 0.06, x1: SLATS.x + 0.06, z0: SLATS.z0, z1: SLATS.z1 },
      ]
    : [
        { x0: LOGGIA.x - LOGGIA.width / 2 - 0.2, x1: LOGGIA.x + LOGGIA.width / 2 + 0.2, z0: B.depth / 2 - LOGGIA.depth - 0.1, z1: Z },
        FEATURE,
      ]),
  ...(level === 3 ? [{ x0: STAIR.spine[1], x1: STAIR.x1, z0: CORE.z0, z1: CORE.z1 }] : []), // railing, no stairs further up
])

const BODY = 0.3, STEP = 0.6
const inStairs = (x, z) => x > STAIR.x0 && x < STAIR.x1 && z > STAIR.z0 && z < STAIR.z1

/** Can the visitor stand here, on this floor? body: how much room to keep. */
export function free(level, x, z, body = BODY) {
  if (Math.abs(x) > X - body || z < -Z + body) return false
  if (z > Z - body) return level === 0 && Math.abs(x - ENTRANCE.x) < ENTRANCE.width / 2 - body // only through the main door
  return !SOLIDS[level].some((q) => x > q.x0 - body && x < q.x1 + body && z > q.z0 - body && z < q.z1 + body)
}

/** Height of the stairs at a point, on the flight nearest to height y. */
function stairHeight(x, z, y) {
  const up = Math.min(1, (STAIR.z1 - z) / STAIR.run), half = B.floorHeight / 2, right = x > (STAIR.spine[0] + STAIR.spine[1]) / 2
  const part = right ? up * half : half + (1 - up) * half
  const flight = Math.min(LEVELS.length - 2, Math.max(0, Math.round((y - part) / B.floorHeight)))
  return levelY(flight) + part
}

/** Height of the ground under a visitor who is at height y, or null where they cannot go. */
export function ground(x, z, y) {
  if (inStairs(x, z)) {
    const m = 0.2, landing = z < STAIR.z1 - STAIR.run - 0.1
    if (x < STAIR.x0 + m || x > STAIR.x1 - m || z < STAIR.z0 + m) return null
    if (!landing && x > STAIR.spine[0] - m && x < STAIR.spine[1] + m) return null
    const h = stairHeight(x, z, y)
    return Math.abs(h - y) < STEP ? h : null
  }
  const level = nearestLevel(y)
  return Math.abs(levelY(level) - y) < STEP && free(level, x, z) ? levelY(level) : null
}
export const nearestLevel = (y) => Math.min(LEVELS.length - 1, Math.max(0, Math.round(y / B.floorHeight)))
export const isExit = (z, y) => z > Z + 0.1 && y < 1
export const inCore = (x, z) => x > CORE.x0 && x < CORE.x1 && z > CORE.z0 && z < CORE.z1
export const roomAt = (level, x, z) => !inCore(x, z) && ROOMS.find((r) => r.level === level && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)
