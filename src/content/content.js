// SIVAN FILMS CONTENT. The words live in default-content.json, a copy of the website's own default content.
// On the live website the text published in Admin replaces it: /api/studio-content.
import defaults from './default-content.json'

export let content = defaults
const TIMEOUT = 2500

/** Fetches the published text. The built-in copy stays when the server cannot be reached. */
export async function loadContent() {
  try {
    const preview = new URLSearchParams(location.search).get('preview') === '1' ? '?preview=1' : ''
    const r = await fetch(`/api/studio-content${preview}`, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT) })
    if (!r.ok) return
    const saved = await r.json()
    if (!Array.isArray(saved?.rooms)) return
    content = {
      ...defaults, ...saved,
      rooms: defaults.rooms.map((room) => ({ ...room, ...saved.rooms.find((s) => s.id === room.id) })),
      contact: { ...defaults.contact, ...saved.contact },
      legal: { ...defaults.legal, ...saved.legal },
    }
  } catch { /* offline, or a preview without the server */ } finally {
    // services that still wait for approval are not shown to visitors
    content.rooms = content.rooms.map((r) => ({ ...r, services: r.services.filter((t) => !/pending company approval/i.test(t)) }))
  }
}

export const room = (id) => content.rooms.find((r) => r.id === id)

export const offices = [
  { city: 'Chennai', area: 'KK Nagar', phone: '+91 9884004788' },
  { city: 'Bengaluru', area: 'Electronic City', phone: '+91 80950 54455' },
  { city: 'Salem', area: 'Fairlands', phone: '+91 9884100313' },
]
export const tel = (phone) => `tel:${phone.replace(/[^+\d]/g, '')}`
export const whatsApp = (text) => `https://wa.me/${content.contact.phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const EXPO = 'https://virtual-expo-nine.vercel.app/'

// Videos. The website plays some from Cloudinary; the second address is the same video, made smaller, in the assets folder.
const CLOUD = 'https://res.cloudinary.com/xn6xqtlk/video/upload/'
const PAIRS = [
  [`${CLOUD}v1795519035/video-1.mp4`, './assets/billboard/video-1.mp4'],
  [`${CLOUD}v1795519599/video-2.mp4`, './assets/billboard/video-2.mp4'],
  [`${CLOUD}v1795520207/video-2_1.mp4`, './assets/garden-showreel/video-2.mp4'],
  [`${CLOUD}v1795520322/video-3_1.mp4`, './assets/garden-showreel/video-3.mp4'],
]
const same = (a, b) => a.replace(/^\.?\//, '') === b.replace(/^\.?\//, '')
/** Addresses to try for a video: the small copy first, then Cloudinary. */
export const sources = (url) => PAIRS.find((p) => p.some((u) => same(u, url)))?.slice().reverse() ?? [url]
/** All six videos, for the two screens of the AD Film Room. */
export const allVideos = () => {
  const list = [...content.gardenVideos, ...content.metaverseVideos, './assets/garden-showreel/video-1.mp4', ...PAIRS.map((p) => p[0])]
  return [...new Set(list.map((u) => sources(u)[0]))]
}
