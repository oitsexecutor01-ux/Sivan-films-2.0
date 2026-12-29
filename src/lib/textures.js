import * as THREE from 'three'

/** Text on a transparent plate, for signs. */
export function signTexture(text, colour) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 160
  const ctx = c.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = colour
  let size = 120
  do ctx.font = `600 ${size}px "Segoe UI", system-ui, sans-serif`
  while (ctx.measureText(text).width > 960 && (size -= 4) > 20)
  ctx.fillText(text, 512, 84)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const canvas = (w, h, paint) => {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  paint(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const FONT = '"Segoe UI", system-ui, sans-serif'

/** Display of the elevator. show(floor, direction) repaints it; direction: 1 up, -1 down, 0 none. */
export function displayTexture() {
  const map = canvas(300, 180, () => {})
  const c = map.image.getContext('2d')
  map.userData.show = (text, direction) => {
    c.fillStyle = '#0b0c0e'; c.fillRect(0, 0, 300, 180)
    c.fillStyle = '#ff9d52'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = `600 130px ${FONT}`
    c.fillText(text, direction ? 190 : 150, 98)
    if (direction) {
      const s = direction > 0 ? -1 : 1
      c.beginPath(); c.moveTo(50, 90 - s * 32); c.lineTo(118, 90 - s * 32); c.lineTo(84, 90 + s * 36); c.fill()
    }
    map.needsUpdate = true
  }
  return map
}

/** Plate behind the floor buttons, names from the ground up. Rows are 0.19 m apart, like the buttons. */
export const buttonTexture = (names) => canvas(320, 880, (c) => {
  c.fillStyle = '#1c1b1a'; c.fillRect(0, 0, 320, 880)
  c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillStyle = '#f6efe2'; c.font = `600 72px ${FONT}`
  names.forEach((n, i) => c.fillText(n, 225, 440 + (1.24 - 0.955 - i * 0.19) * 1000 + 4))
})

/** Arrow on a call button. */
export const arrowTexture = (up) => canvas(96, 96, (c) => {
  c.fillStyle = '#2b2927'
  const s = up ? -1 : 1
  c.beginPath(); c.moveTo(20, 48 - s * 20); c.lineTo(76, 48 - s * 20); c.lineTo(48, 48 + s * 26); c.fill()
})
