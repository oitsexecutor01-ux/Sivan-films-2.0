// Background music of the website. It starts only after a click, as browsers require.
let audio = null, on = false
const listeners = new Set()
export const musicOn = () => on
export const onMusic = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const set = (value) => { on = value; listeners.forEach((fn) => fn()) }
export function playMusic(value) {
  if (!value) { audio?.pause(); return set(false) }
  audio ??= Object.assign(new Audio('./assets/studio-ambience.wav'), { loop: true, volume: 0.26 })
  set(true)
  audio.play().catch(() => set(false))
}
/** The spoken welcome at the entrance. */
export function sayWelcome() {
  if (!('speechSynthesis' in window)) return
  const say = new SpeechSynthesisUtterance('Welcome to Sivan Films'), voices = speechSynthesis.getVoices()
  const voice = voices.find((v) => /^en[-_]IN$/i.test(v.lang)) ?? voices.find((v) => /^en[-_]/i.test(v.lang))
  if (voice) say.voice = voice
  say.lang = voice?.lang ?? 'en-IN'; say.rate = 0.9
  speechSynthesis.speak(say)
}
