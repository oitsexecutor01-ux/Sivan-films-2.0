// Pictures for the screens and boards, drawn on a canvas. Sizes are in pixels, PX per metre.
export const PX = 440
const FONT = '"Segoe UI", system-ui, sans-serif'
export const INK = '#2c2621', SOFT = '#6b6058', PAPER = '#fbf7f0', ACCENT = '#a8552b', NIGHT = '#17191c'

export function text(c, str, x, y, size, { colour = INK, weight = 400, width = 1e4, lines = 1, align = 'left' } = {}) {
  c.font = `${weight} ${size}px ${FONT}`
  c.fillStyle = colour
  c.textAlign = align
  c.textBaseline = 'top'
  const out = ['']
  for (const word of String(str).split(/\s+/)) {
    const next = out.at(-1) ? `${out.at(-1)} ${word}` : word
    if (c.measureText(next).width <= width || !out.at(-1)) out[out.length - 1] = next
    else out.push(word)
  }
  const shown = out.slice(0, lines)
  if (out.length > lines) shown[lines - 1] += '…'
  shown.forEach((l, i) => c.fillText(l, x, y + i * size * 1.35, width))
  return y + shown.length * size * 1.35
}

export function cover(c, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height)
  c.save()
  c.beginPath(); c.rect(x, y, w, h); c.clip()
  c.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s)
  c.restore()
}

const PAIRS = [['#a8552b', '#e7c9a9'], ['#2f5d62', '#c9d8cf'], ['#7a3b2e', '#e5b99a'], ['#3e5641', '#dcd6b4'], ['#44506b', '#d5cfc6']]
/** Stands in for a picture that is not there yet. */
export function placeholder(c, i, label, x, y, w, h) {
  const [a, b] = PAIRS[i % PAIRS.length]
  c.save()
  c.beginPath(); c.rect(x, y, w, h); c.clip()
  c.fillStyle = b; c.fillRect(x, y, w, h)
  c.fillStyle = a
  c.beginPath(); c.arc(x + w * (0.3 + (i % 3) * 0.2), y + h * 0.42, h * 0.2, 0, 7); c.fill()
  c.globalAlpha = 0.75
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w * 0.35, y + h * 0.5); c.lineTo(x + w * 0.62, y + h); c.fill()
  c.globalAlpha = 1
  c.beginPath(); c.moveTo(x + w * 0.3, y + h); c.lineTo(x + w * 0.72, y + h * 0.6); c.lineTo(x + w * 1.1, y + h); c.fill()
  c.restore()
  text(c, label, x + w / 2, y + h * 0.06, h * 0.075, { align: 'center', colour: a, weight: 600 })
}
