import { useMemo } from 'react'
import { CORE, FEATURE, ROOMS, WALL } from '../config/plan.js'
import { allVideos, content, offices, room as site } from '../content/content.js'
import * as W from '../content/windows.js'
import { imageUrl } from '../lib/images.js'
import * as D from './drawings.js'
import Panel from './Panel.jsx'
import VideoPanel from './VideoPanel.jsx'

const E = WALL / 2 + 0.002

// Places on a wall. The panel looks to the right, left, street or back; the two numbers are the place along the wall and the height.
const toRight = (x) => (z, y) => ({ position: [x + E, y, z], turn: Math.PI / 2 })
const toLeft = (x) => (z, y) => ({ position: [x - E, y, z], turn: -Math.PI / 2 })
const toStreet = (z) => (x, y) => ({ position: [x, y, z + E] })
const toBack = (z) => (x, y) => ({ position: [x, y, z - E], turn: Math.PI })
const edge = (id) => ROOMS.find((r) => r.id === id).x0

const feature = toBack(FEATURE.z0 + E - 0.002), middle = (FEATURE.x0 + FEATURE.x1) / 2
const coreLeft = toLeft(CORE.x0 + WALL / 2), coreRight = toRight(CORE.x1 - WALL / 2), coreBack = toBack(CORE.z0 + WALL / 2)
const corridorBack = toBack(CORE.z1), corridor = toStreet(CORE.z1) // the two sides of the back wall of the corridor

const directory = (level, place) => ({ key: 'directory', ...place, w: 1, h: 1.5, draw: D.drawDirectory(level), detail: W.directory })
/** Touch screen on a stand; a stand is a piece of furniture of type kiosk. */
const kiosk = (x, z, title, list, detail) => ({ key: `kiosk${x}`, position: [x, 1.18, z], turn: Math.PI, tilt: 0.42, w: 0.48, h: 0.72, draw: D.drawKiosk(title, list), detail })
/** Board with the words of a website room. */
const words = (id, place, w, h, at, options) => {
  const r = site(id)
  return { key: `words-${id}`, ...place, w, h, draw: D.drawInfo({ kicker: r.kicker, title: r.name, body: r.intro, cta: 'Click for details', ...options }), detail: () => W.roomInfo(id, at) }
}
const list = (id, title, place, w, h, at) => ({ key: `list-${id}`, ...place, w, h, draw: D.drawInfo({ title, list: site(id).services, dark: true }), detail: () => W.roomInfo(id, at) })
const extra = (i, place, w, h, at) => {
  const s = content.additional[i]
  return s ? [{ key: `extra${i}`, ...place, w, h, draw: D.drawInfo({ kicker: 'SIVAN FILMS', title: s.title, body: s.text, list: s.items, cta: 'Discuss this service', dark: true }), detail: () => W.extra(i, at) }] : []
}

/** Boards and screens, floor by floor. */
const PLACES = [
  () => [
    directory(0, { position: [-1.36, 1.45, CORE.z1 + 0.002] }),
    { key: 'logo', ...toStreet(2.2)(5.9, 1.75), w: 2.2, h: 1.19, draw: D.drawLogo, image: content.contact.logo, detail: W.about },
    { key: 'join', ...toStreet(2.2)(8.05, 1.75), w: 1.35, h: 1.19, draw: D.drawInfo({ kicker: 'CAREERS', title: 'Make something remarkable with us.', cta: 'Apply to join' }), detail: W.careers },
    { key: 'showreel', video: true, ...toStreet(2.2)(-6.2, 1.85), w: 2.4, h: 1.35, playlist: content.gardenVideos, room: 'waiting', detail: () => W.roomInfo('ad', 'projectroom1') },
  ],

  () => [
    directory(1, corridor(-2.75, 1.45)),
    { key: 'welcome', ...feature(middle, 1.7), w: 2.4, h: 1.25, draw: D.drawWelcome, detail: W.directory },
    { key: 'story', ...corridor(-6.3, 1.7), w: 2.6, h: 1.3, draw: D.drawInfo({ kicker: content.contact.locations, title: 'Creative work. Real connections.', cta: 'About Sivan Films' }), detail: W.about },
    { key: 'industries', ...toStreet(1.6)(-4.2, 1.5), w: 1.6, h: 1.75, draw: D.drawInfo({ title: 'A studio for every industry.', list: content.industries, cta: 'Tell us about your business' }), detail: W.industries },
    { key: 'photo', ...coreRight(-2.55, 1.5), w: 1.3, h: 1.65, draw: D.drawArt, image: './assets/about-gallery/photo-5.jpg', detail: () => ({ title: 'Inside Sivan Films', image: './assets/about-gallery/photo-5.jpg' }) },
    { ...words('about', coreRight(-4.95, 1.5), 2.95, 1.65, 'about'), detail: W.about },
    list('about', 'What we do', corridorBack(4.3, 1.5), 1.9, 1.35, 'about'),
    { key: 'offices', ...toRight(edge('contact'))(6.15, 1.45), w: 1.6, h: 1.3, draw: D.drawInfo({ title: 'Our offices', list: offices.map((o) => `${o.city} (${o.area}) ${o.phone}`), cta: 'Call, WhatsApp, email' }), detail: W.contact },
    { key: 'project', ...toRight(edge('contact'))(4.5, 1.45), w: 1.4, h: 1.3, draw: D.drawInfo({ title: 'Your next project', body: 'Tell us what you have in mind.', cta: 'Open project form', dark: true }), detail: W.projectForm },
    { key: 'assistant', ...toRight(edge('contact'))(2.95, 1.45), w: 1.4, h: 1.3, draw: D.drawInfo({ title: 'Start enquiry', body: 'Take a seat and ask our assistant.', cta: 'Ask a question' }), detail: W.assistant },
    { key: 'terms', ...toStreet(1.6)(4.75, 1.5), w: 1.3, h: 0.75, draw: D.drawInfo({ title: 'Terms & Conditions', cta: 'Read' }), detail: () => W.policy('terms') },
    { key: 'privacy', ...toStreet(1.6)(8.25, 1.5), w: 1.3, h: 0.75, draw: D.drawInfo({ title: 'Privacy Policy', cta: 'Read' }), detail: () => W.policy('privacy') },
  ],

  () => [
    directory(2, corridor(-2.75, 1.45)),
    { key: 'services', ...feature(-0.1, 1.55), w: 2.75, h: 1.8, draw: D.drawServices, detail: W.services },
    { key: 'start', ...feature(2.25, 1.55), w: 1.5, h: 1.8, draw: D.drawInfo({ kicker: 'LET’S CREATE SOMETHING', title: 'Your next story starts here.', body: 'Tell us a little about your project.', cta: 'Start a project' }), detail: () => W.enquiry() },
    kiosk(3.1, 4.9, 'More services', content.additional.map((s) => s.title), () => ({ title: 'More from Sivan Films', actions: content.additional.map((s, i) => ({ label: s.title, open: () => W.extra(i, ['experience', 'achievements', 'certificates'][i]) })) })),
    kiosk(-1.5, 4.9, 'Room directory', content.rooms.map((r) => r.name), W.directory),
    // AD Film Room
    { key: 'film1', video: true, ...coreLeft(-2.1, 1.5), w: 2.4, h: 1.35, playlist: allVideos(), room: 'projectroom1', detail: () => W.roomInfo('ad', 'projectroom1') },
    words('ad', coreLeft(-3.96, 1.5), 1.15, 1.6, 'projectroom1'),
    { key: 'film2', video: true, ...corridorBack(-7.9, 1.5), w: 2.4, h: 1.35, playlist: allVideos(), start: 3, room: 'projectroom1', detail: () => W.roomInfo('ad', 'projectroom1') },
    list('ad', 'From concept to final cut.', corridorBack(-5.9, 1.5), 1.35, 1.6, 'projectroom1'),
    // Animation Room
    { key: 'motion', ...coreBack(-0.35, 1.5), w: 2.5, h: 1.5, draw: D.drawInfo({ kicker: 'PRODUCT · MEDICAL · INDUSTRIAL · ARCHITECTURE', title: 'Make the impossible feel tangible.', cta: 'Explore animation' }), detail: () => W.roomInfo('animation', 'projectroom2') },
    words('animation', coreRight(-3.28, 1.5), 2.3, 1.45, 'projectroom2'),
    list('animation', 'Ideas in motion', coreRight(-1.42, 1.5), 1.15, 1.45, 'projectroom2'),
    // Metaverse Room
    { key: 'billboard', video: true, ...toLeft(-3.3)(2.45, 1.5), w: 1.56, h: 0.95, playlist: content.metaverseVideos, room: 'preview', detail: () => W.roomInfo('meta', 'preview') },
    { key: 'jewellery', ...toLeft(-3.3)(4.1, 1.5), w: 1.56, h: 0.95, draw: D.drawPicture('Explore Sivan Jewellery'), image: './assets/metaverse/sivan-jewellery-preview.png', detail: W.jewellery },
    { key: 'expo', ...toLeft(-3.3)(5.75, 1.5), w: 1.56, h: 0.95, draw: D.drawInfo({ kicker: 'VIRTUAL EXPO', title: 'Walk through the campus.', cta: 'Enter Virtual Expo', dark: true }), detail: W.expo },
    words('meta', toStreet(1.6)(-4.3, 1.5), 1.6, 1.7, 'preview'),
    // Studio gallery
    ...content.gallery.slice(0, 7).map((image, i) => ({
      key: `photo${i}`, draw: D.drawArt, image, ...(i < 4 ? { w: 1.32, h: 0.95 } : { w: 1.06, h: 0.78 }),
      ...[toRight(3.6)(6.75, 1.45), toRight(3.6)(5.3, 1.45), toRight(3.6)(3.85, 1.45), toRight(3.6)(2.4, 1.45), toStreet(1.6)(4.85, 1.45), toStreet(1.6)(7.72, 1.45), toStreet(1.6)(8.88, 1.45)][i],
      detail: () => ({ title: 'Inside Sivan Films', image, text: 'From the Sivan Films gallery.', share: 'gallery' }),
    })),
  ],

  () => [
    directory(3, corridor(-2.75, 1.45)),
    ...content.brands.slice(0, 10).map((b, i) => ({ key: `tv${i}`, ...feature(FEATURE.x1 - 0.5 - (i % 5) * 0.95, i < 5 ? 1.98 : 1), w: 0.83, h: 0.83, draw: D.drawChannel(b), image: b.logo, detail: () => W.channel(b) })),
    kiosk(3.1, 4.9, 'Media planning', site('media').services, W.media),
    kiosk(-1.5, 4.9, 'TV channels', content.brands.map((b) => b.name), W.media),
    { key: 'careers', ...coreLeft(-2.75, 1.5), w: 3, h: 1.7, draw: D.drawInfo({ kicker: 'SIVAN FILMS / CAREERS', title: 'Make something remarkable with us.', body: W.careers().text, cta: 'Apply to join Sivan Films' }), detail: W.careers },
    { key: 'roles', ...coreBack(0.36, 1.5), w: 3, h: 1.7, draw: D.drawInfo({ title: 'Areas you can apply for', list: ['Film production', '3D / animation', 'Video editing', 'Creative / design', 'Marketing / media', 'Software / immersive experiences'], cta: 'Open the application form', dark: true }), detail: W.careers },
    ...extra(0, coreRight(-4.1, 1.45), 3, 1.7, 'experience'),
    ...extra(1, toLeft(-3.3)(3.9, 1.45), 2.9, 1.65, 'achievements'),
    ...extra(2, toRight(edge('certificates'))(4.6, 1.45), 2.9, 1.6, 'certificates'),
  ],
]

const fetched = {}
/** Fetches the pictures of a floor before the visitor gets there. */
export const fetchPictures = (level) => {
  fetched[level] ??= PLACES[level]().map((p) => imageUrl(p.image)).filter(Boolean).map((src) => Object.assign(new Image(), { crossOrigin: 'anonymous', src }))
}

export default function Rooms({ level, active }) {
  const items = useMemo(() => PLACES[level](), [level])
  return items.map(({ key, video, ...p }) => (video ? <VideoPanel key={key} active={active} {...p} /> : <Panel key={key} active={active} {...p} />))
}
