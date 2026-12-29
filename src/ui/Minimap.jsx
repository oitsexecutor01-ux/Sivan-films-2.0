import { useEffect, useRef, useState } from 'react'
import { CORE, inCore, INNER, LEVELS, ROOMS, roomAt, SHAFT, STAIR } from '../config/plan.js'
import { nameOf, site } from '../config/site.js'
import { me, nav, onMove } from '../lib/nav.js'

const { x: X, z: Z } = INNER

/** Name of a room in one or two lines, as large as it fits. */
function label(name, w, h) {
  const words = name.split(' ')
  let best = { lines: [name], size: Math.min(0.86, (w * 1.75) / name.length) }
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const size = Math.min(0.86, h * 0.36, (w * 1.75) / Math.max(...lines.map((l) => l.length)))
    if (size > best.size + 0.05) best = { lines, size }
  }
  return best
}

function Room({ room, here }) {
  const w = room.x1 - room.x0, h = room.z1 - room.z0
  const name = nameOf(room.id), lift = room.id.startsWith('elevator')
  // rooms that go round the core have their name in the part beside it
  const beside = room.z0 < CORE.z0
  const from = beside && room.x0 > CORE.x0 ? CORE.x1 : room.x0, right = beside && room.x0 < CORE.x0 ? CORE.x0 : room.x1
  const cx = (from + right) / 2, cz = (room.z0 + room.z1) / 2
  const upright = label(name, right - from, h).size < 0.5 && h > right - from // narrow room: name from bottom to top
  const { lines, size } = upright ? label(name, h, right - from) : label(name, right - from, h)
  const go = () => nav.go?.(room.id)
  return (
    <g role="button" tabIndex={0} aria-label={`Go to ${lift ? `${name}, ${site.floors[room.level].name}` : name}`} className="group cursor-pointer outline-none"
      onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }}>
      <rect x={room.x0 + 0.08} y={room.z0 + 0.08} width={w - 0.16} height={h - 0.16} rx={0.25} strokeWidth={0.14}
        className={`${here ? 'fill-[#a8552b]' : 'fill-white group-hover:fill-[#f0dccb]'} stroke-transparent group-focus-visible:stroke-neutral-900`} />
      {lines.map((l, i) => (
        <text key={l} transform={upright ? `rotate(-90 ${cx} ${cz})` : undefined} x={cx} y={cz + (i - (lines.length - 1) / 2) * size * 1.2} textAnchor="middle" dominantBaseline="central" fontWeight="600" fontSize={size}
          className={here ? 'fill-white' : 'fill-neutral-800'}>{l}</text>
      ))}
    </g>
  )
}

/** Stairs and elevator shaft on the plan. */
function Core() {
  const steps = []
  for (let z = STAIR.z1 - 0.3; z > STAIR.z1 - STAIR.run; z -= 0.35) steps.push(z)
  return (
    <g className="pointer-events-none" stroke="#fff" strokeWidth={0.08}>
      <rect x={CORE.x0} y={CORE.z0} width={CORE.x1 - CORE.x0} height={CORE.z1 - CORE.z0} fill="#5b5048" stroke="none" />
      {steps.map((z) => <path key={z} d={`M${STAIR.x0 + 0.15} ${z}H${STAIR.x1 - 0.15}`} />)}
      <path d={`M${(STAIR.spine[0] + STAIR.spine[1]) / 2} ${STAIR.z1 - 0.2}V${STAIR.z1 - STAIR.run}`} strokeWidth={0.16} />
      <path d={`M${SHAFT.x0} ${SHAFT.z0}H${SHAFT.x1}V${SHAFT.z1}H${SHAFT.x0}ZL${SHAFT.x1} ${SHAFT.z1}M${SHAFT.x1} ${SHAFT.z0}L${SHAFT.x0} ${SHAFT.z1}`} fill="none" />
    </g>
  )
}

const place = (m) => (inCore(m.x, m.z) ? { name: m.x > STAIR.x1 ? nameOf('elevator') : 'Stairs' } : { id: roomAt(m.level, m.x, m.z)?.id })

/** Plan of the building. Shows where you are; pick a floor, then a room, and you are walked there. */
export default function Minimap() {
  const [open, setOpen] = useState(() => !matchMedia('(max-width: 760px), (max-height: 540px)').matches)
  const [here, setHere] = useState(() => place(me))
  const [level, setLevel] = useState(me.level) // the floor you are on
  const [shown, setShown] = useState(me.level) // the floor on the plan
  const dot = useRef()

  useEffect(() => {
    const show = (m) => {
      dot.current?.setAttribute('transform', `translate(${m.x} ${m.z}) rotate(${(-m.yaw * 180) / Math.PI})`)
      setHere((old) => { const now = place(m); return now.id === old.id && now.name === old.name ? old : now }); setLevel(m.level)
    }
    show(me)
    return onMove(show)
  }, [open, shown])
  useEffect(() => setShown(level), [level]) // the plan comes along when you change floors

  return (
    <div className="pointer-events-auto self-start rounded-2xl bg-white/90 p-2 shadow-lg">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between gap-6 rounded-xl px-3 text-left text-[15px] font-semibold leading-tight text-neutral-900 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-neutral-900">
        <span><span data-room>{here.name ?? (here.id ? nameOf(here.id) : 'Corridor')}</span><span data-floor className="block text-[13px] font-medium text-neutral-600">{site.floors[level].name}</span></span>
        <span className="shrink-0 font-medium text-neutral-600">{open ? 'Hide map' : 'Show map'}</span>
      </button>
      {open && (
        <div className="mt-1 w-[320px] max-w-full">
          <div role="group" aria-label="Floor on the map" className="mb-1.5 grid grid-cols-4 gap-1">
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={shown === l} aria-label={`Show ${site.floors[l].name}`} onClick={() => setShown(l)}
                className={`relative min-h-11 rounded-lg text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 ${shown === l ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-800 hover:bg-[#f0dccb]'}`}>
                {site.floors[l].short}
                {level === l && <span className="absolute right-2 top-2 size-2 rounded-full bg-[#d9773f]" />}
              </button>
            ))}
          </div>
          <svg viewBox={`${-X - 0.2} ${-Z - 0.2} ${2 * X + 0.4} ${2 * Z + 0.4}`} className="block w-full rounded-lg bg-[#d9cfc3]" aria-label={`Plan of the ${site.floors[shown].name}`}>
            {ROOMS.filter((r) => r.level === shown).map((r) => <Room key={r.id} room={r} here={here.id === r.id} />)}
            <Core />
            <g ref={dot} className="pointer-events-none" visibility={level === shown ? 'visible' : 'hidden'}>
              <path d="M0 -1.05 L0.55 0.5 L0 0.2 L-0.55 0.5 Z" fill="#111" stroke="#fff" strokeWidth={0.16} strokeLinejoin="round" />
            </g>
          </svg>
          <p className="px-1 pt-1.5 text-[13px] text-neutral-700">Pick a floor, then a room to walk there</p>
        </div>
      )}
    </div>
  )
}
