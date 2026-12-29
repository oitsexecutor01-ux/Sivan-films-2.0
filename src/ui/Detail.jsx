import { useEffect, useRef, useState } from 'react'
import { linkTo } from '../config/site.js'
import { imageUrl } from '../lib/images.js'
import { nav } from '../lib/nav.js'
import Form from './Forms.jsx'

const pill = 'flex min-h-11 items-center rounded-full px-5 text-left font-medium'
const accent = `${pill} bg-[#a8552b] text-white hover:bg-[#8a4321]`
const quiet = `${pill} bg-[#ebe0d2] text-[#2c2621] hover:bg-[#dfd0bd]`

function Share({ id }) {
  const [said, setSaid] = useState('Copy room link')
  const copy = async () => { try { await navigator.clipboard.writeText(linkTo(id)); setSaid('Link copied') } catch { setSaid(linkTo(id)) } }
  return <button type="button" onClick={copy} className={quiet}>{said}</button>
}

/** Window with the full text of a screen or board. Its contents are described in content/windows.js. */
export default function Detail({ item, onClose }) {
  const box = useRef()
  useEffect(() => {
    if (!item) return
    box.current.scrollTop = 0
    box.current.focus({ preventScroll: true })
    const key = (e) => e.key === 'Escape' && onClose(e)
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [item, onClose])
  if (!item) return null
  const url = imageUrl(item.image)
  const act = (a) => () => { if (a.open) return nav.show(a.open()); onClose(); if (a.room) nav.enter(a.room); else a.run() }
  const buttons = (list, style) => list.map((a) => <button key={a.label} type="button" onClick={act(a)} className={style}>{a.label}</button>)
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/45 p-4" onClick={onClose}>
      <section ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={item.title} onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl bg-[#fbf7f0] p-6 text-[#2c2621] shadow-2xl outline-none">
        {url && <img src={url} alt={item.title} className={`mb-5 rounded-lg object-contain ${item.small ? 'h-24' : 'max-h-[50vh] w-full'}`} />}
        <h2 className="text-3xl font-bold leading-tight">{item.title}</h2>
        {item.sub && <p className="mt-1 font-semibold text-[#a8552b]">{item.sub}</p>}
        {item.updated && <p className="mt-1 text-sm">Last updated: {new Date(`${item.updated}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
        {item.text && <p className="mt-4 leading-relaxed">{item.text}</p>}
        {item.body?.split(/\n\s*\n/).filter(Boolean).map((block, i) => {
          const [head, ...lines] = block.trim().split('\n')
          return lines.length ? <div key={i} className="mt-5"><h3 className="text-lg font-bold">{head}</h3><p className="mt-1 whitespace-pre-line leading-relaxed">{lines.join('\n')}</p></div> : <p key={i} className="mt-4">{head}</p>
        })}
        {item.list && <ul className="mt-4 list-disc space-y-1 pl-5">{item.list.map((t) => <li key={t} className="break-words">{t}</li>)}</ul>}
        {item.images?.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {item.images.map((src, i) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`${item.title} image ${i + 1}`} loading="lazy" className="aspect-4/3 w-full rounded-lg object-cover" /></a>)}
          </div>
        )}
        {item.groups?.map((g) => <div key={g.title} className="mt-5"><h3 className="mb-2 font-bold">{g.title}</h3><div className="flex flex-wrap gap-2">{buttons(g.actions, quiet)}</div></div>)}
        {item.form && <Form key={item.form + item.service} kind={item.form} service={item.service} />}
        <div className="mt-6 flex flex-wrap gap-2">
          {item.actions && buttons(item.actions, accent)}
          {(item.links ?? []).filter((l) => l.url).map((l) => (
            <a key={l.label} href={l.url} {...(/^http/.test(l.url) && { target: '_blank', rel: 'noreferrer' })} className={quiet}>{l.label}</a>
          ))}
          {item.share && <Share key={item.share} id={item.share} />}
          <button type="button" onClick={onClose} className={`${pill} bg-neutral-900 text-white hover:bg-neutral-700`}>Close</button>
        </div>
      </section>
    </div>
  )
}
