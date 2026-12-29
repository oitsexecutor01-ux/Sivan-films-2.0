// Shape of the building, in metres. x runs along the front, z points out of the front.
export const B = {
  width: 20,
  depth: 16,
  floors: 4,
  floorHeight: 3.4,
  wall: 0.5, // wall thickness
  base: 0.35, // height of the slab the building stands on
}
B.height = B.floors * B.floorHeight

export const ENTRANCE = { x: 1.67, width: 3, height: 2.75 }
export const LOGGIA = { x: -5, width: 2.5, height: 2.75, depth: 1.6 }

const y0 = (floor) => floor * B.floorHeight
const win = (u, floor, w = 1.9, extra = {}) => ({
  kind: 'window', u, y: y0(floor) + 0.75, w, h: 2.05, cols: w > 1.4 ? 3 : 2,
  ...extra,
})

function front() {
  const out = [
    win(-8.33, 0),
    { kind: 'shopfront', u: -3.33, y: 0.1, w: 5, h: 2.65, cols: 5 },
    { kind: 'entrance', u: ENTRANCE.x, y: 0, w: ENTRANCE.width, h: ENTRANCE.height },
    win(5, 0),
    win(8.33, 0),
  ]
  for (let f = 1; f < B.floors; f++) {
    out.push({ kind: 'loggia', u: LOGGIA.x, y: y0(f) + 0.02, w: LOGGIA.width, h: LOGGIA.height })
    for (const u of [-8.33, -1.67, 1.67, 5, 8.33]) out.push(win(u, f))
  }
  return out
}

function right() {
  const out = []
  for (let f = 0; f < B.floors; f++) {
    // the ground floor windows of the photo reach almost to the floor
    const tall = f === 0 ? { y: 0.2, h: 2.6 } : {}
    out.push(win(-6, f, 1.9, tall), win(-3.3, f, 1.9, tall))
    out.push(win(-0.9, f, 0.8, { y: y0(f) + 0.35, h: 2.45, cols: 1 }))
    out.push(win(1.8, f, 2, tall), win(5.3, f, 2, tall))
  }
  return out
}

function plain(columns, from = 0) {
  const out = []
  for (let f = from; f < B.floors; f++) for (const u of columns) out.push(win(u, f))
  return out
}

// High, wide windows on the ground floor leave the walls of the rooms free for content.
function back() {
  const high = [-7.1, -2.4, 2.4, 7.1].map((u) => win(u, 0, 3, { y: 2.3, h: 0.5, cols: 4 }))
  return [...high, ...plain([-8.33, -5, -1.67, 1.67, 5, 8.33], 1)]
}

export const FACADES = [
  { id: 'front', length: B.width, position: [0, 0, B.depth / 2], turn: 0, openings: front() },
  { id: 'right', butt: true, length: B.depth - 2 * B.wall + 0.1, position: [B.width / 2, 0, 0], turn: Math.PI / 2, openings: right() },
  { id: 'back', length: B.width, position: [0, 0, -B.depth / 2], turn: Math.PI, openings: back() },
  { id: 'left', butt: true, length: B.depth - 2 * B.wall + 0.1, position: [-B.width / 2, 0, 0], turn: -Math.PI / 2, openings: plain([-5.2, 0.45, 5.2]) },
]
