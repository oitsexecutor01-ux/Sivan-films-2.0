import { useSyncExternalStore } from 'react'
import { mouseState, onMouse, takeMouse } from '../lib/mouse.js'

const hint = 'rounded-full bg-white/80 px-4 py-1 text-center text-sm text-neutral-800'

/** How to move, and the button that gives the mouse to the view. Not on touch screens. points: there are things to click */
export default function MouseControl({ points }) {
  const { on, refused } = useSyncExternalStore(onMouse, mouseState)
  if (on) return (
    <>
      {points && <span aria-hidden="true" className="aim fixed left-1/2 top-1/2 size-2 -translate-1/2 rounded-full bg-white shadow-[0_0_0_1.5px_rgb(0_0_0/.55)] transition-transform" />}
      <p className={hint}>Escape gives the mouse back. W A S D to walk{points && ', click what the dot is on'}</p>
    </>
  )
  return (
    <div className="flex flex-col items-start gap-2 pointer-coarse:hidden">
      {!refused && <button type="button" onClick={takeMouse} className="pointer-events-auto min-h-11 rounded-full bg-[#a8552b] px-5 text-[15px] font-medium text-white shadow-lg hover:bg-[#8a4321] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">Mouse control</button>}
      <p className={hint}>W A S D or arrow keys to walk, drag to look{points && ', click a door or a screen'}</p>
    </div>
  )
}
