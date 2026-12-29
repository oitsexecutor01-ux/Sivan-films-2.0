import { site } from '../config/site.js'
import { content } from '../content/content.js'
import { ACCENT, cover, INK, NIGHT, PAPER, PX, SOFT, text } from '../lib/draw.js'

// What is painted on each kind of screen and board. c: canvas, w and h: its size in pixels, img: the picture, if there is one.
const fill = (c, w, h, colour) => { c.fillStyle = colour; c.fillRect(0, 0, w, h) }
function contain(c, img, x, y, w, h) {
  const s = Math.min(w / img.width, h / img.height)
  c.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s)
}

export const drawLogo = (c, w, h, img) => { fill(c, w, h, '#050505'); if (img) contain(c, img, 0, 0, w, h) }

/** Heading, text and list; the letters shrink until everything fits. list: as many lines as fit are shown. */
export const drawInfo = ({ kicker, title, body, list = [], cta, dark }) => (c, w, h) => {
  const x = PX * 0.12, width = w - 2 * x, foot = cta ? PX * 0.17 : PX * 0.06
  const ink = dark ? '#ffffff' : INK, soft = dark ? '#d8d2c9' : SOFT, mark = dark ? '#e9a27c' : ACCENT
  for (let k = 2.2; k > 0.55; k -= 0.05) {
    fill(c, w, h, dark ? NIGHT : PAPER)
    let y = PX * 0.1
    if (kicker) y = text(c, kicker, x, y, PX * 0.045 * k, { colour: mark, weight: 700, width, lines: 2 }) + PX * 0.02
    y = text(c, title, x, y, PX * 0.115 * k, { colour: ink, weight: 700, width, lines: 9 }) + PX * 0.03
    const long = Math.max(...title.split(' ').map((q) => c.measureText(q).width)) // still in the letters of the title
    if (body) y = text(c, body, x, y, PX * 0.056 * k, { colour: soft, width, lines: 30 }) + PX * 0.03
    const size = PX * 0.054 * k
    for (const line of list) {
      c.fillStyle = mark; c.beginPath(); c.arc(x + size * 0.3, y + size * 0.55, size * 0.2, 0, 7); c.fill()
      y = text(c, line, x + size, y, size, { colour: ink, width: width - size, lines: 2 }) + size * 0.12
    }
    if (y < h - foot && long <= width) break
  }
  if (cta) {
    c.fillStyle = mark; c.fillRect(0, h - PX * 0.13, w, PX * 0.13)
    text(c, cta, w / 2, h - PX * 0.098, PX * 0.055, { align: 'center', weight: 700, colour: dark ? NIGHT : '#ffffff', width: width })
  }
}

export const drawPicture = (caption) => (c, w, h, img) => {
  fill(c, w, h, NIGHT)
  const top = caption ? h - PX * 0.14 : h
  if (img) cover(c, img, 0, 0, w, top)
  if (caption) text(c, caption, w / 2, top + PX * 0.036, PX * 0.055, { align: 'center', weight: 700, colour: '#ffffff', width: w * 0.92 })
}
export const drawArt = (c, w, h, img) => {
  fill(c, w, h, '#ffffff')
  if (img) cover(c, img, h * 0.05, h * 0.05, w - h * 0.1, h * 0.9)
}
export const drawChannel = (b) => (c, w, h, img) => {
  fill(c, w, h, '#ffffff')
  if (img) contain(c, img, w * 0.16, h * 0.06, w * 0.68, h * 0.56)
  text(c, b.name, w / 2, h * 0.67, h * 0.1, { align: 'center', weight: 700, width: w * 0.92 })
  c.fillStyle = ACCENT; c.fillRect(0, h * 0.83, w, h * 0.17)
  text(c, 'Need to advertise here?', w / 2, h * 0.875, h * 0.07, { align: 'center', weight: 600, colour: '#ffffff', width: w * 0.94 })
}
/** The service categories of the website, as tiles. */
export const drawServices = (c, w, h) => {
  fill(c, w, h, NIGHT)
  text(c, 'Our services', w * 0.05, h * 0.06, h * 0.12, { colour: '#ffffff', weight: 700 })
  const list = content.serviceCategories.slice(0, 6), rows = Math.max(2, Math.ceil(list.length / 2)), gap = w * 0.025
  const cw = (w * 0.9 - gap) / 2, ch = (h * 0.68 - gap * (rows - 1)) / rows
  list.forEach((s, i) => {
    const x = w * 0.05 + (i % 2) * (cw + gap), y = h * 0.26 + Math.floor(i / 2) * (ch + gap)
    c.fillStyle = ['#a8552b', '#2f5d62', '#44506b', '#3e5641'][i % 4]; c.beginPath(); c.roundRect(x, y, cw, ch, 14); c.fill()
    text(c, s.name, x + cw * 0.08, y + ch * 0.2, Math.min(ch * 0.27, h * 0.09), { colour: '#ffffff', weight: 700, width: cw * 0.84 })
    text(c, s.images.length ? `${s.images.length} image${s.images.length > 1 ? 's' : ''}` : 'View gallery', x + cw * 0.08, y + ch * 0.62, Math.min(ch * 0.17, h * 0.055), { colour: '#f0e8dd' })
  })
}

/** Board next to the stairs: all floors, with the one you are on marked. The highest floor is on top. */
export const drawDirectory = (level) => (c, w, h) => {
  fill(c, w, h, NIGHT)
  const row = h / site.floors.length
  site.floors.forEach((f, i) => {
    const y = h - (i + 1) * row, here = i === level
    if (here) { c.fillStyle = ACCENT; c.fillRect(0, y, w, row) }
    text(c, f.short, w * 0.15, y + row * 0.25, row * 0.42, { align: 'center', weight: 700, colour: '#ffffff' })
    text(c, f.name, w * 0.3, y + row * 0.2, row * 0.17, { weight: 700, colour: '#ffffff', width: w * 0.66 })
    text(c, f.about, w * 0.3, y + row * 0.45, row * 0.125, { colour: here ? '#fbe9dc' : '#c9c2b9', width: w * 0.64, lines: 2 })
  })
}

export const drawWelcome = (c, w, h) => {
  fill(c, w, h, NIGHT)
  text(c, 'Advertising comes first.', w / 2, h * 0.14, h * 0.125, { align: 'center', weight: 700, colour: '#ffffff', width: w * 0.9 })
  text(c, `Since 2003 · Director ${content.contact.director}`, w / 2, h * 0.36, h * 0.075, { align: 'center', weight: 600, colour: '#e9a27c', width: w * 0.9 })
  site.floors.slice(1).forEach((f, i) => text(c, `${f.short}  ${f.about}`, w / 2, h * (0.54 + i * 0.09), h * 0.055, { align: 'center', colour: '#ffffff', width: w * 0.92 }))
  text(c, 'Click for the room directory', w / 2, h * 0.87, h * 0.055, { align: 'center', colour: '#c9c2b9', width: w * 0.9 })
}

export const drawKiosk = (title, list) => (c, w, h) => {
  fill(c, w, h, '#12303a')
  text(c, title, w * 0.08, h * 0.06, h * 0.07, { colour: '#ffffff', weight: 700, width: w * 0.84, lines: 2 })
  list.slice(0, 6).forEach((l, i) => {
    const y = h * (0.26 + i * 0.1)
    c.fillStyle = '#1d4652'; c.beginPath(); c.roundRect(w * 0.08, y, w * 0.84, h * 0.085, 6); c.fill()
    text(c, l, w * 0.13, y + h * 0.018, h * 0.042, { colour: '#ffffff', width: w * 0.74 })
  })
  text(c, 'Touch to open', w / 2, h * 0.9, h * 0.04, { align: 'center', colour: '#8fd0da', weight: 600 })
}
