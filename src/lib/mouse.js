// Mouse control as in a first-person game: the mouse is held by the view until Escape.
// Some frames, such as previews, refuse it, and touch screens have no mouse; dragging works everywhere.
const views = [] // { el }: the pictures that can hold the mouse, the one in front last; el is null for something that needs the mouse itself
const listeners = new Set()
let state = { on: false, refused: !('requestPointerLock' in Element.prototype) }
export const mouseState = () => state
export const onMouse = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const set = (part) => { state = { ...state, ...part }; listeners.forEach((fn) => fn()) }

export const holds = (el) => document.pointerLockElement === el
export const releaseMouse = () => { if (document.pointerLockElement) document.exitPointerLock() }
const check = () => {
  const el = document.pointerLockElement
  if (el && el !== views.at(-1)?.el) return releaseMouse()
  if (state.on !== !!el) set({ on: !!el, ...(el && { refused: false }) })
}
document.addEventListener('pointerlockchange', check)

/** Puts a view in front. Returns the function that takes it away again. */
export function addView(el) {
  const view = { el }
  views.push(view); check()
  return () => { views.splice(views.indexOf(view), 1); check() }
}

/** Call it from a click. */
export async function takeMouse() {
  const el = views.at(-1)?.el
  if (!el || state.on) return
  const ask = () => new Promise((resolve, reject) => {
    const done = (f) => () => { document.removeEventListener('pointerlockchange', yes); document.removeEventListener('pointerlockerror', no); f() }
    const yes = done(resolve), no = done(reject)
    document.addEventListener('pointerlockchange', yes); document.addEventListener('pointerlockerror', no)
    el.requestPointerLock()?.catch?.(no)
  })
  try { await ask() } catch {
    // browsers say no for a second after Escape
    await new Promise((r) => setTimeout(r, 1400))
    if (views.at(-1)?.el !== el || state.on) return
    try { await ask() } catch { set({ refused: true }) }
  }
}
