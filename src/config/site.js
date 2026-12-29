import { room } from '../content/content.js'

// Names in the building. The names of the Sivan Films rooms come from the website content.
export const site = {
  title: 'Sivan Films',
  headline: 'Every great story starts somewhere.',
  intro: 'Step inside ours. An interactive journey through advertising, imagination and immersive experiences.',
  sign: 'SIVAN FILMS', // letters above the entrance
  welcome: 'Welcome to Sivan Films', // on the wall behind the reception desk
  look: 'realistic', // or 'model' for the all-white look of the photo
  // Floor names, from the ground up. "about" is the short text on the floor directory next to the stairs.
  floors: [
    { short: 'G', name: 'Ground floor', about: 'Entrance and showreel' },
    { short: '1', name: 'First floor', about: 'Reception, about us, industries, contact' },
    { short: '2', name: 'Second floor', about: 'Services, AD film, animation, metaverse' },
    { short: '3', name: 'Third floor', about: 'Media planning, careers, events, campaigns' },
  ],
  // Rooms of the building. from: the id of the website room it shows. Keep the ids as they are.
  rooms: [
    { id: 'lobby', name: 'Entrance lobby' },
    { id: 'waiting', name: 'Showreel lounge' },
    { id: 'elevator', name: 'Elevator' },
    { id: 'reception', name: 'Reception' },
    { id: 'about', from: 'about' },
    { id: 'lounge', name: 'Industries' },
    { id: 'contact', from: 'contact' },
    { id: 'projects', name: 'Our services' },
    { id: 'projectroom1', from: 'ad' },
    { id: 'projectroom2', from: 'animation' },
    { id: 'preview', from: 'meta' },
    { id: 'gallery', name: 'Studio gallery' },
    { id: 'skills', from: 'media' },
    { id: 'stack', name: 'Careers' },
    { id: 'experience', name: 'Events & Carnival' },
    { id: 'certificates', name: 'Photography' },
    { id: 'achievements', name: 'Celebrity Campaigns' },
  ],
}
/** Name of a room; the elevator has the same name on every floor. */
export const nameOf = (id) => {
  const r = site.rooms.find((q) => q.id === id || (q.id === 'elevator' && id.startsWith('elevator')))
  return (r?.from ? room(r.from)?.name : r?.name) ?? id
}

// Links to a room, such as /?room=ad. The names of the website work, and so do the ids above.
const ALIAS = { 'ad-film': 'ad', metaverse: 'meta', 'media-planning': 'media', services: 'projects', careers: 'stack' }
export function roomFromLink(asked) {
  const id = ALIAS[asked] ?? asked
  return site.rooms.find((r) => r.id !== 'elevator' && (r.from === id || r.id === id))?.id ?? null
}
export function linkTo(id) {
  const r = site.rooms.find((q) => q.id === id), url = new URL(location.href)
  url.search = ''; url.hash = ''
  url.searchParams.set('room', r?.from ?? id)
  return url.href
}
