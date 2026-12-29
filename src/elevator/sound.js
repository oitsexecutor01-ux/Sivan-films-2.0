// Quiet elevator sounds, made on the spot, so there are no sound files to load.
let ctx, out, hum
export const sound = { on: true }

function start() {
  if (!ctx) {
    const Audio = window.AudioContext ?? window.webkitAudioContext
    if (!Audio) return null
    ctx = new Audio()
    out = ctx.createGain()
    out.gain.value = sound.on ? 1 : 0
    out.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

export function mute(off) {
  sound.on = !off
  if (ctx) out.gain.setTargetAtTime(off ? 0 : 1, ctx.currentTime, 0.05)
}

function tone(freq, at, length, volume, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at
  o.type = type; o.frequency.value = freq
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(volume, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + length)
  o.connect(g).connect(out)
  o.start(t); o.stop(t + length)
}

export const click = () => { if (sound.on && start()) tone(1150, 0, 0.06, 0.05, 'triangle') }
export const chime = () => { if (sound.on && start()) { tone(784, 0, 1.1, 0.07); tone(622, 0.28, 1.4, 0.07) } }

/** Doors: a soft rush of air. */
export function slide() {
  if (!sound.on || !start()) return
  const n = Math.floor(ctx.sampleRate * 1.4), buffer = ctx.createBuffer(1, n, ctx.sampleRate), d = buffer.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n) ** 2
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = buffer; f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 0.7; g.gain.value = 0.05
  s.connect(f).connect(g).connect(out)
  s.start()
}

/** Motor, only heard in the cabin. */
export function motor(on) {
  if (!on) {
    if (hum) { hum.g.gain.setTargetAtTime(0, ctx.currentTime, 0.25); hum.o.forEach((o) => o.stop(ctx.currentTime + 1.5)); hum = null }
    return
  }
  if (hum || !sound.on || !start()) return
  const g = ctx.createGain()
  g.gain.value = 0
  g.gain.setTargetAtTime(0.035, ctx.currentTime, 0.5)
  g.connect(out)
  const o = [58, 87, 116.5].map((f) => { const q = ctx.createOscillator(); q.frequency.value = f; q.connect(g); q.start(); return q })
  hum = { g, o }
}
