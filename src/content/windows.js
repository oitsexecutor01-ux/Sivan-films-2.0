// What the window shows for each part of the website. nav.show(item) opens one.
import { nameOf, site } from '../config/site.js'
import { ROOMS } from '../config/plan.js'
import { nav } from '../lib/nav.js'
import { content, EXPO, offices, room, tel, whatsApp } from './content.js'

const open = (label, item) => ({ label, open: item })
const goTo = (id, label = 'Walk to this room') => ({ label, room: id })

export const enquiry = (service = 'General enquiry') => ({
  title: 'Your next story starts here.', sub: 'Let’s create something', form: 'whatsapp', service,
  text: 'Tell us a little about your project. Continue to WhatsApp to send your enquiry directly to Sivan Films.',
})
export const projectForm = () => ({ title: 'Tell us about your project', sub: room('contact').kicker, form: 'project' })
export const assistant = () => ({ title: 'Sivan Films Assistant', sub: 'Ask about our studio and services', form: 'chat' })
export const careers = () => ({
  title: 'Make something remarkable with us.', sub: 'Sivan Films / Careers', form: 'careers',
  text: 'Tell us about the work you love, what you bring to a team, and where you want to grow. We’ll review your application and contact you if there is a suitable opportunity.',
})

export const roomInfo = (id, at) => {
  const r = room(id)
  return { title: r.name, sub: r.kicker, text: r.intro, list: r.services, share: at, actions: [open('Discuss a project', () => enquiry(['about', 'contact'].includes(id) ? undefined : r.name))] }
}
export const about = () => ({ ...roomInfo('about', 'about'), image: './assets/about-gallery/photo-6.jpg' })
export const extra = (i, at) => {
  const s = content.additional[i]
  return s && { title: s.title, text: s.text, list: s.items, share: at, actions: [open('Discuss this service', () => enquiry(s.title))] }
}
export const industries = () => ({
  title: 'Different industries. Individual stories.', list: content.industries, share: 'lounge',
  text: 'Creative communication and immersive experiences shaped around your business.',
  actions: [open('Tell us about your business', enquiry)],
})
export const channel = (b) => ({
  title: 'Your next campaign starts here.', sub: `Television advertising enquiry: ${b.name}`, image: b.logo, small: true, form: 'tv', service: b.name,
  text: 'Tell us where you would like to advertise and what you want to achieve. Our team will discuss the right approach for your brand.',
})
export const media = () => ({ ...roomInfo('media', 'skills'), actions: [...content.brands.map((b) => open(b.name, () => channel(b))), open('Discuss media planning', () => enquiry(room('media').name))] })

const category = (c) => ({
  title: c.name, sub: 'Our services', images: c.images,
  text: c.images.length ? '' : 'Images for this category will be added soon.',
  actions: [open('Back to categories', services), open('Start a project', () => enquiry(c.name))],
})
export const services = () => ({
  title: 'Our services', text: content.serviceCategories.length ? 'Explore our work by category.' : 'Our service categories will be available soon.', share: 'projects',
  actions: content.serviceCategories.map((c) => open(c.name, () => category(c))),
})
export const policy = (kind) => ({ title: content.legal[kind].title, updated: content.legal[kind].updatedAt, body: content.legal[kind].body })
export const contact = () => ({
  title: 'Contact us', sub: 'Let’s start a conversation', text: 'Connect with our team at any of our three locations.', share: 'contact',
  links: [
    ...offices.map((o) => ({ label: `${o.city} (${o.area}) ${o.phone}`, url: tel(o.phone) })),
    { label: 'Chat on WhatsApp', url: whatsApp() }, { label: content.contact.email, url: `mailto:${content.contact.email}` },
    { label: 'Find us on Google Maps', url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.contact.address || `Sivan Films ${content.contact.locations}`)}` },
  ],
  actions: [open('Tell us about your project', projectForm), open('Ask our assistant', assistant)],
})
export const jewellery = () => ({
  title: 'Sivan Jewellery', image: './assets/metaverse/sivan-jewellery-preview.png', text: 'Explore our virtual Sivan Jewellery showroom. It is a large 3D model (23 MB).',
  actions: [{ label: 'Enter the showroom', run: () => nav.visit?.('jewellery') }],
})
export const expo = () => ({
  title: 'Virtual Expo', text: 'Walk through the Virtual Expo campus.', links: [{ label: 'Open in a new tab', url: EXPO }],
  actions: [{ label: 'Enter Virtual Expo', run: () => nav.visit?.('expo') }],
})
export const directory = () => ({
  title: 'Choose your next perspective.', text: 'Go directly to a room, or walk through the building.',
  groups: [...site.floors.keys()].reverse().map((level) => ({
    title: site.floors[level].name,
    actions: ROOMS.filter((r) => r.level === level && !r.id.startsWith('elevator')).map((r) => goTo(r.id, nameOf(r.id))),
  })),
})
