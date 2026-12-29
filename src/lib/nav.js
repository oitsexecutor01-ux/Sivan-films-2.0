// Shared between the walker (inside the canvas) and the buttons and minimap (outside it).
// Plain objects, not React state, because they change on every frame.
export const stick = { x: 0, y: 0 } // on-screen joystick, -1 to 1
export const me = { x: 0, y: 0, z: 0, yaw: 0, level: 0 } // y: height of the ground under the visitor
// go(roomId) walks to a room; board() walks into the elevator; show(item) opens the window with details
// enter(roomId) goes to a room from anywhere, also from outside; visit('jewellery' or 'expo') opens a world of its own
// start: the room in which the visitor begins, instead of at the front door
export const nav = { go: null, board: null, show: null, enter: null, visit: null, start: null }

const listeners = new Set()
export const onMove = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export const moved = () => listeners.forEach((fn) => fn(me))
