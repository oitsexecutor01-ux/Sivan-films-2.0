import { useState, useSyncExternalStore } from 'react'
import * as W from '../content/windows.js'
import { musicOn, onMusic, playMusic } from '../lib/music.js'
import { nav } from '../lib/nav.js'

const LINKS = [['Our services', W.services], ['Explore rooms', W.directory], ['Careers', W.careers], ['Contact', W.contact], ['Start a project', () => W.enquiry()]]
const item = 'min-h-11 rounded-full px-4 text-left text-[15px] font-medium text-neutral-900 hover:bg-[#f0dccb] focus-visible:outline-2 focus-visible:outline-neutral-900'

/** The menu of the website. On narrow screens it folds into one button. */
export default function Menu() {
  const [open, setOpen] = useState(false)
  const music = useSyncExternalStore(onMusic, musicOn)
  return (
    <nav aria-label="Main navigation" className="pointer-events-auto flex flex-col items-end gap-1">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`${item} bg-white/90 shadow-lg lg:hidden`}>{open ? 'Close menu' : 'Menu'}</button>
      <div className={`${open ? 'flex' : 'hidden'} flex-col rounded-2xl bg-white/90 p-1 shadow-lg lg:flex lg:flex-row lg:rounded-full`}>
        {LINKS.map(([label, window]) => <button key={label} type="button" className={item} onClick={() => { setOpen(false); nav.show(window()) }}>{label}</button>)}
        <button type="button" aria-pressed={music} className={item} onClick={() => playMusic(!music)}>{music ? 'Mute music' : 'Play music'}</button>
      </div>
    </nav>
  )
}
