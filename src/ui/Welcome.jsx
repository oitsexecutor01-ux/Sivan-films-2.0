import { site } from '../config/site.js'
import { content } from '../content/content.js'
import { policy } from '../content/windows.js'
import { imageUrl } from '../lib/images.js'
import { playMusic } from '../lib/music.js'
import { nav } from '../lib/nav.js'

const small = 'pointer-events-auto underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white'

/** Title and welcome message over the building. Steps aside while the camera goes in. */
export default function Welcome({ shown, onEnter }) {
  return (
    <div className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-700 ${shown ? 'opacity-100' : 'opacity-0'}`} inert={!shown}>
      <header className="p-5 sm:px-10 sm:py-8">
        <img src={imageUrl(content.contact.logo)} alt={site.title} className="h-16 rounded-lg" />
      </header>
      <div className="bg-linear-to-t from-black/65 via-black/30 to-transparent px-5 pb-6 pt-28 text-white sm:px-10 sm:pb-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="max-w-xl text-balance text-[34px] font-semibold leading-[1.08] sm:text-5xl">{site.headline}</h1>
            <p className="mt-3 max-w-md [@media(max-height:560px)]:hidden text-[17px] leading-relaxed text-white/90">{site.intro}</p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <button type="button" onClick={() => { playMusic(true); onEnter() }} className="pointer-events-auto min-h-12 rounded-full bg-white px-7 text-[17px] font-semibold text-neutral-900 transition-colors hover:bg-[#f0dccb] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white">Enter with music</button>
            <button type="button" onClick={onEnter} className="pointer-events-auto min-h-11 rounded-full px-2 font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white">Explore without sound</button>
            <p className="text-sm text-white/85"><span className="pointer-coarse:hidden">Drag to turn, scroll to zoom</span><span className="hidden pointer-coarse:inline">Drag to turn, pinch to zoom</span></p>
          </div>
        </div>
        <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
          <span>{content.contact.locations.replaceAll('|', '·')}</span>
          <button type="button" className={small} onClick={() => nav.show(policy('terms'))}>Terms &amp; Conditions</button>
          <button type="button" className={small} onClick={() => nav.show(policy('privacy'))}>Privacy Policy</button>
          <a className={small} href="https://www.oits.company" target="_blank" rel="noreferrer">Powered by OITS</a>
        </p>
      </div>
    </div>
  )
}
