import { useMemo } from 'react'
import { B } from '../config/building.js'
import { SHAFT, STAIR } from '../config/plan.js'
import { boxes, softBoxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'

const X = B.width / 2, Zf = B.depth / 2, H = B.height

export const LEDGE = 0.55 // how far the ledges stand out

/** A slab with openings for the stairs and the elevator, so that nothing cuts through them on the way up. */
function slab(x0, x1, y0, y1, z0, z1) {
  const m = 0.05 // the edges end inside the walls around the openings
  const a = STAIR.x0 - m, b = STAIR.x1 + m, c = SHAFT.x0 - m, d = SHAFT.x1 + m
  return [
    span(x0, a, y0, y1, z0, z1), span(b, c, y0, y1, z0, z1), span(d, x1, y0, y1, z0, z1),
    span(a, b, y0, y1, z0, STAIR.z0 - m), span(a, b, y0, y1, STAIR.z1, z1),
    span(c, d, y0, y1, z0, SHAFT.z0 - m), span(c, d, y0, y1, SHAFT.z1, z1),
  ]
}

const DARK = ['ledge', 'ledgeBand', 'parapet']

/** Ledges between floors, roof, parapet and the volumes on the roof. */
export default function Structure() {
  const { mat } = useLook()
  const g = useMemo(() => {
    const ledge = [], band = []
    for (let f = 1; f < B.floors; f++) {
      const y0 = f * B.floorHeight - 0.32, y1 = f * B.floorHeight
      band.push(...slab(-X, X, y0 + 0.08, y1 - 0.02, -Zf, Zf))
      const e = LEDGE // all round
      band.push(span(-X - e, X + e, y0, y1 - 0.02, Zf, Zf + e), span(-X - e, X + e, y0, y1 - 0.02, -Zf - e, -Zf), span(-X - e, -X, y0, y1 - 0.02, -Zf, Zf), span(X, X + e, y0, y1 - 0.02, -Zf, Zf))
      ledge.push(span(-X - 0.75, -3.6, y0, y1, Zf - 1.2, Zf + 0.8)) // left end, under the balconies
      ledge.push(span(X - 3, X + 0.8, y0, y1, Zf - 3.6, Zf + 0.8)) // front corner, wraps round
      ledge.push(span(X - 1, X + 0.8, y0, y1, -Zf - 0.75, -Zf + 4.4)) // far end of the right side
    }
    const roofSlab = [span(-X - 0.6, X + 0.6, H, H + 0.4, -Zf - 0.6, Zf + 0.6)]

    // Parapet: tall on three sides, set back on the right as in the photo.
    const y0 = H + 0.4, y1 = y0 + 1.35, t = 0.32, xr = X - 1.5
    const parapet = [
      span(-X, xr, y0, y1, Zf - t, Zf),
      span(-X, -X + t, y0, y1, -Zf + t, Zf - t),
      span(-X, xr, y0, y1, -Zf, -Zf + t),
      span(xr - t, xr, y0, y1, -Zf + t, -1.2),
      // low lip in front of the roof boxes
      span(xr - t, xr, y0, y0 + 0.5, -1.2, Zf - t),
    ]
    const roof = [span(-X + t, xr - t, y0, y0 + 0.12, -Zf + t, Zf - t)]

    // Two open-topped boxes near the front right corner.
    const tray = (x0, x1, z0, z1, h, w = 0.45) => {
      parapet.push(span(x0, x1, y0, y0 + h, z0, z0 + w), span(x0, x1, y0, y0 + h, z1 - w, z1))
      parapet.push(span(x0, x0 + w, y0, y0 + h, z0 + w, z1 - w), span(x1 - w, x1, y0, y0 + h, z0 + w, z1 - w))
      roof.push(span(x0 + w, x1 - w, y0, y0 + h - 0.55, z0 + w, z1 - w))
    }
    tray(-1.6, 4.6, -0.6, 5, 1.9)
    tray(4.9, 8, 1.2, 6.2, 1.35)

    // Plant room with louvres on the right side.
    parapet.push(span(5.2, xr - 0.4, y0, y0 + 2.1, -6.9, -1.6))
    const metal = []
    for (let z = -6.7; z <= -1.8; z += 0.28) metal.push(span(xr - 0.4, xr + 0.02, y0 + 0.15, y0 + 1.95, z - 0.05, z + 0.05))

    // Slab the building stands on, with a step at its edge.
    const base = [
      span(-X - 2.6, X + 2.6, -B.base * 0.5, -0.01, -Zf - 2.6, Zf + 3),
      span(-X - 3.1, X + 3.1, -B.base, -B.base * 0.5, -Zf - 3.1, Zf + 3.6),
    ]
    // Metal capping on top of the parapet walls.
    const cap = (x0, x1, z0, z1, y) => span(x0 - 0.03, x1 + 0.03, y, y + 0.035, z0 - 0.03, z1 + 0.03)
    const coping = [
      cap(-X, xr, Zf - t, Zf, y1), cap(-X, xr, -Zf, -Zf + t, y1), cap(-X, -X + t, -Zf + t + 0.03, Zf - t - 0.03, y1),
      cap(xr - t, xr, -Zf + t + 0.03, -1.2, y1),
    ]
    return {
      ledge: softBoxes([...ledge, ...roofSlab]), ledgeBand: boxes(band), parapet: softBoxes(parapet, 0.012), roof: boxes(roof), metal: boxes(metal),
      base: softBoxes(base, 0.012), coping: boxes(coping),
    }
  }, [])

  return Object.entries(g).map(([k, geo]) => <mesh key={k} geometry={geo} material={mat[DARK.includes(k) ? 'trim' : k]} castShadow receiveShadow />)
}
