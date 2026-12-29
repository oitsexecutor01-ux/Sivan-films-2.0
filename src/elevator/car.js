import { CORE, ground, SHAFT } from '../config/plan.js'
import { lift, passable } from './lift.js'

const BODY = 0.3, x = SHAFT.door.x
/** Standing room in the cabin, and the strip between cabin and floor that the doors close. */
export const CAR = { x0: SHAFT.x0 + 0.1 + BODY, x1: SHAFT.x1 - 0.1 - BODY, z0: SHAFT.z0 + 0.1 + BODY, z1: -1.36 }
const GATE = { z0: CAR.z1, z1: CORE.z1 + BODY }

export const inShaft = (px, pz) => px > SHAFT.x0 && px < SHAFT.x1 && pz > SHAFT.z0 && pz < CORE.z1
export const inGate = (px, pz) => px > SHAFT.x0 && px < SHAFT.x1 && pz > GATE.z0 && pz < GATE.z1
export const inCar = (px, pz) => inShaft(px, pz) && pz < -1

/** Like ground() of the plan, but knows about the elevator: doors, and a floor that moves. */
export function stand(px, pz, y) {
  if (pz >= GATE.z1 || px <= SHAFT.x0 - BODY || px >= SHAFT.x1 + BODY || pz < SHAFT.z0) return ground(px, pz, y)
  if (passable(y)) return ground(px, pz, y)
  return px > CAR.x0 && px < CAR.x1 && pz > CAR.z0 && pz <= CAR.z1 && Math.abs(lift.y - y) < 0.6 ? lift.y : null
}

/** Walk in: to the middle of the cabin, then turn to the doors and the buttons beside them. */
export const WAY_IN = [[x, CORE.z1 + 0.5], [x, -1.5], [1.42, -2.02]]
export const LOOK_IN = -2.62
/** Walk out into the lobby of the floor, facing its rooms. */
export const WAY_OUT = [[x, -1.5], [x, CORE.z1 + 0.4], [1.45, 0.75]]
export const LOOK_OUT = Math.PI

/** Is the visitor close enough to use the buttons beside the doors? */
export const besideDoors = (px, pz) => pz >= CORE.z1 && Math.hypot(px - x, pz - CORE.z1) < 3
/** ... and not looking the other way? */
export const facesDoors = (px, pz, yaw) => (px - x) * Math.sin(yaw) + (pz - CORE.z1) * Math.cos(yaw) > -0.2
