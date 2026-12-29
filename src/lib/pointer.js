const stop = (e) => e.stopPropagation()
/** Put on walls: a click or hover on a wall must not reach a door behind it. */
export const solid = { onClick: stop, onPointerOver: stop }
