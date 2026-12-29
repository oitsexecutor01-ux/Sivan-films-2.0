import { addView, holds } from './mouse.js'

/**
 * Mouse and finger drags that turn the view, without slipping: as far as the mouse goes on the screen, so far the view turns.
 * The camera looks to where the mouse goes. A finger pulls the picture along instead, as people know it from phones.
 * With mouse control on (mouse.js) it needs no button.
 * turn(yaw, pitch) gets the angles of each movement, in radians. Returns the function that ends it.
 */
export function grip(el, camera, turn) {
  let drag = null
  const down = (e) => { if (!drag && e.button === 0 && !holds(el)) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 } }
  const up = (e) => { if (drag?.id === e.pointerId) { drag = null; document.body.classList.remove('gripping') } }
  const move = (e) => {
    if (holds(el)) {
      drag = null
      const step = (px) => (-1.4 * Math.max(-250, Math.min(250, px)) * Math.tan((camera.fov * Math.PI) / 360)) / (el.clientHeight / 2)
      if (e.movementX || e.movementY) turn(step(e.movementX), step(e.movementY))
      return
    }
    if (drag?.id !== e.pointerId) return
    if (!e.buttons) return up(e) // the button was let go outside the window
    const box = el.getBoundingClientRect()
    const depth = box.height / 2 / Math.tan((camera.fov * Math.PI) / 360) // distance of the screen from the eye, in pixels
    const angle = (from, to, middle) => Math.atan((to - middle) / depth) - Math.atan((from - middle) / depth)
    const yaw = angle(drag.x, e.clientX, box.left + box.width / 2), pitch = angle(drag.y, e.clientY, box.top + box.height / 2)
    drag.far += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y)
    drag.x = e.clientX; drag.y = e.clientY
    if (drag.far > 3 && !document.body.classList.contains('gripping')) {
      document.body.classList.add('gripping')
      el.setPointerCapture(e.pointerId) // also hold on over the buttons and outside the window
    }
    const gain = e.pointerType === 'touch' ? 2.2 : -1 // a finger has little room, so it turns further
    turn(yaw * gain, pitch * gain)
  }
  const on = [[el, 'pointerdown', down], [window, 'pointermove', move], [window, 'pointerup', up], [window, 'pointercancel', up]]
  on.forEach(([t, n, f]) => t.addEventListener(n, f))
  const leave = addView(el)
  return () => { leave(); on.forEach(([t, n, f]) => t.removeEventListener(n, f)); document.body.classList.remove('gripping') }
}
