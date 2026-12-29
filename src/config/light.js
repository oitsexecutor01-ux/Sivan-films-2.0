// Late afternoon sun from the front left, the side the sky picture is brightest on.
const height = (31 * Math.PI) / 180
export const SUN = {
  direction: [-0.72 * Math.cos(height), Math.sin(height), 0.69 * Math.cos(height)],
  colour: '#ffd3a3',
  intensity: 5.6,
}
export const SKY = 2.6 // brightness of the sky picture, as background and as light
export const HAZE = '#c3cdd3'
export const EXPOSURE = 0.95
