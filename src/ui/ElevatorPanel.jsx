import { useEffect, useState, useSyncExternalStore } from 'react'
import { LEVELS, levelY } from '../config/plan.js'
import { site } from '../config/site.js'
import { besideDoors, facesDoors } from '../elevator/car.js'
import { call, getState, lift, watch } from '../elevator/lift.js'
import { chime, click, motor, mute, slide, sound } from '../elevator/sound.js'
import { me, nav, onMove } from '../lib/nav.js'

const near = () => (lift.riding ? 'in' : besideDoors(me.x, me.z) && facesDoors(me.x, me.z, me.yaw) && Math.abs(me.y - levelY(me.level)) < 0.1 ? 'at' : '')

function Arrow({ up, className = 'size-3.5' }) {
  return <svg viewBox="0 0 12 12" className={className} aria-hidden="true"><path d={up ? 'M6 2 11 10H1Z' : 'M6 10 1 2h10Z'} fill="currentColor" /></svg>
}

/** What the elevator is doing, in words. */
function say(s, where, level) {
  const name = (l) => site.floors[l].name
  if (s.phase === 'moving') return where === 'in' ? `Going ${s.direction > 0 ? 'up' : 'down'} to ${name(s.target)}` : `Elevator is going ${s.direction > 0 ? 'up' : 'down'}`
  if (s.phase === 'closing') return 'Doors are closing'
  if (where === 'in') return s.phase === 'arriving' || s.arrived ? `Arrived: ${name(s.at)}` : s.stops.length ? 'Doors are closing' : 'Choose a floor'
  if (s.at === level && s.phase !== 'idle') return 'Elevator is here'
  return s.calls.some((c) => Number(c[0]) === level) ? 'Elevator is coming' : `Elevator is at ${name(s.at)}`
}

/** Sounds follow the state. They start only after the first click in the page, as browsers require. */
function useSounds() {
  useEffect(() => {
    let last = getState()
    const off = watch((s) => {
      const close = lift.riding || (besideDoors(me.x, me.z) && me.level === s.at)
      if (s.phase !== last.phase) {
        if (close && (s.phase === 'opening' || s.phase === 'closing')) slide()
        if (close && s.phase === 'arriving') chime()
      }
      motor(s.phase === 'moving' && lift.riding)
      last = s
    })
    return () => { off(); motor(false) }
  }, [])
}

/** Small control panel. It appears next to the elevator and in its cabin. */
export default function ElevatorPanel() {
  const s = useSyncExternalStore(watch, getState)
  const [where, setWhere] = useState(near)
  const [level, setLevel] = useState(me.level)
  const [on, setOn] = useState(sound.on)
  useSounds()
  useEffect(() => {
    const look = () => { setWhere(near()); setLevel(me.level) }
    look()
    const off = [onMove(look), watch(look)]
    return () => off.forEach((f) => f())
  }, [])
  if (!where) return null

  const inside = where === 'in', here = !inside && s.at === level && (s.phase === 'open' || s.phase === 'opening')
  const base = 'pointer-events-auto flex min-h-12 items-center rounded-xl text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[.97]'
  const look = (lit) => (lit ? 'bg-[#d9773f] text-neutral-950' : 'bg-white/12 text-white hover:bg-white/22')
  const callButton = (dir) => {
    const lit = s.calls.includes(`${level}${dir}`)
    return (
      <button key={dir} type="button" aria-pressed={lit} onClick={() => { click(); call(level, dir) }} className={`${base} flex-1 justify-center gap-2 px-4 ${look(lit)}`}>
        <Arrow up={dir === 'up'} />{dir === 'up' ? 'Up' : 'Down'}
      </button>
    )
  }
  return (
    <section aria-label="Elevator" className={`pointer-events-auto w-[186px] rounded-2xl p-2.5 text-white shadow-lg transition-colors duration-500 sm:w-[236px] ${s.arrived && s.at === level ? 'bg-[#3a2417]/95' : 'bg-[#1d1b1a]/92'}`}>
      <div className="flex items-center gap-3 px-1.5 pb-2">
        <div className="flex h-14 min-w-16 items-center justify-center gap-1.5 rounded-lg bg-black px-2 text-[#ff9d52]">
          {s.phase === 'moving' && <Arrow up={s.direction > 0} className="size-4" />}
          <span data-lift-floor className="text-3xl font-semibold leading-none tabular-nums">{site.floors[s.floor].short}</span>
        </div>
        <p role="status" data-lift-says className="flex-1 text-[14px] leading-snug">{say(s, where, level)}</p>
      </div>
      {inside ? (
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-1" role="group" aria-label="Choose a floor">
          {[...LEVELS].reverse().map((l) => {
            const lit = s.stops.includes(l) || (s.phase === 'moving' && s.target === l), at = s.floor === l
            return (
              <button key={l} type="button" aria-pressed={lit} aria-label={`Elevator to ${site.floors[l].name}`} onClick={() => { click(); nav.ride?.(l) }} className={`${base} gap-3 px-3.5 text-left ${look(lit)} max-sm:order-[var(--o)]`} style={{ '--o': l }}>
                <span className="w-3 text-lg">{site.floors[l].short}</span>
                <span className="flex-1 truncate font-medium max-sm:hidden">{site.floors[l].name}</span>
                {at && <span className={`size-2 rounded-full ${lit ? 'bg-neutral-950' : 'bg-[#ff9d52]'}`} />}
              </button>
            )
          })}
        </div>
      ) : here ? (
        <button type="button" onClick={() => nav.board?.()} className={`${base} w-full justify-center bg-white px-4 text-neutral-950 hover:bg-[#f0dccb]`}>Step inside</button>
      ) : (
        <div className="flex gap-1.5">{level < LEVELS.length - 1 && callButton('up')}{level > 0 && callButton('down')}</div>
      )}
      <button type="button" aria-pressed={!on} onClick={() => { mute(on); setOn(!on); if (on) motor(false); else motor(s.phase === 'moving' && lift.riding) }}
        className="pointer-events-auto mt-1.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-medium text-white/80 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-white">
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 7.5v5h3l4 3.5v-12L6 7.5Z" />{on ? <path d="M13 7.2a4 4 0 0 1 0 5.6M15.4 5a7 7 0 0 1 0 10" /> : <path d="m13.5 7.8 4.4 4.4m0-4.4-4.4 4.4" />}
        </svg>
        {on ? 'Mute sound' : 'Turn sound on'}
      </button>
    </section>
  )
}
