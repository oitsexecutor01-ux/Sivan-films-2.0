import gsap from 'gsap'
import { LEVELS, levelY, nearestLevel } from '../config/plan.js'

// The elevator's brain. Everything else (doors, cabin, displays, buttons, camera, sound) only reads from here,
// so that all of it always agrees. It does one thing at a time:
//   open > closing > moving > arriving > opening > open, or idle when it stands somewhere with closed doors.
// Buttons only add a request; the next step looks at the requests. That is why quick or repeated clicks do no harm.

const TIME = { doors: 1.5, reopen: 0.7, press: 0.45, hold: 2.4, rest: 9, start: 0.3, arrive: 0.45, floor: 1.5, base: 1.7 }

/** Values that change on every frame. */
export const lift = {
  y: levelY(0), // height of the cabin floor
  doors: 1, // 0 closed, 1 open
  speed: 0, // metres per second
  riding: false, // the visitor stands in the cabin
  inDoorway: false, // the visitor stands between the doors
  wake: () => {}, // asks for a new frame
}

let state = { phase: 'open', at: 0, target: 0, floor: 0, direction: 0, stops: [], calls: [], arrived: false, riding: false }
const watchers = new Set(), openers = new Set()
export const getState = () => state
export const watch = (fn) => { watchers.add(fn); return () => watchers.delete(fn) }
/** fn(level, last) runs when the doors have opened. last: nobody in the cabin asked for another floor. */
export const onOpened = (fn) => { openers.add(fn); return () => openers.delete(fn) }
const set = (change) => {
  state = { ...state, ...change }
  watchers.forEach((fn) => fn(state))
  lift.wake()
}

let motion = null, timer = null // the one thing that moves, and the one thing we wait for
let rested = true // the doors have been open long enough
const stop = () => { motion?.kill(); timer?.kill(); motion = timer = null }
const wait = (seconds, fn) => { timer?.kill(); timer = gsap.delayedCall(seconds, fn) }

const callLevel = (c) => Number(c[0])
const wanted = () => [...new Set([...state.stops, ...state.calls.map(callLevel)])]

/** Next floor to go to: go on in the same direction first, like a real elevator. */
function choose() {
  const all = wanted().filter((l) => l !== state.at)
  const near = (list) => list.sort((a, b) => Math.abs(a - state.at) - Math.abs(b - state.at))[0]
  const up = all.filter((l) => l > state.at), down = all.filter((l) => l < state.at)
  return state.direction < 0 ? near(down) ?? near(up) : state.direction > 0 ? near(up) ?? near(down) : near(all)
}

/** Looks at the requests and starts the next step. Does nothing while a step is running. */
function next() {
  if (state.phase !== 'open' && state.phase !== 'idle') return
  if (wanted().includes(state.at)) return state.phase === 'open' ? served() : open()
  if (!wanted().length) {
    if (state.direction) set({ direction: 0 })
    if (state.phase === 'open' && rested) wait(TIME.rest, () => { if (lift.riding || lift.inDoorway) next(); else close() })
    return
  }
  if (state.phase === 'open') { if (rested) close() } else depart()
}

/** This floor is done: its lights go out. */
function served() {
  set({ stops: state.stops.filter((l) => l !== state.at), calls: state.calls.filter((c) => callLevel(c) !== state.at) })
  next()
}

function open(time = TIME.doors) {
  stop()
  const { at } = state, chosen = state.stops.includes(at)
  set({ phase: 'opening', stops: state.stops.filter((l) => l !== at), calls: state.calls.filter((c) => callLevel(c) !== at) })
  motion = gsap.to(lift, {
    doors: 1, duration: Math.max(0.3, time * (1 - lift.doors)), ease: 'power2.inOut', onUpdate: () => lift.wake(),
    onComplete: () => {
      motion = null
      rested = false
      set({ phase: 'open' })
      openers.forEach((fn) => fn(at, chosen && !state.stops.length))
      wait(TIME.hold, () => { rested = true; set({ arrived: false }); next() })
    },
  })
}

function close() {
  stop()
  if (lift.inDoorway) return wait(0.3, next) // never on somebody
  set({ phase: 'closing', arrived: false })
  motion = gsap.to(lift, {
    doors: 0, duration: TIME.doors, ease: 'power2.inOut',
    onUpdate: () => { lift.wake(); if (lift.inDoorway && lift.doors > 0.02) open(TIME.reopen) },
    onComplete: () => { motion = null; set({ phase: 'idle' }); next() },
  })
}

function depart() {
  const target = choose()
  if (target === undefined) return
  stop()
  const from = lift.y, to = levelY(target), floors = Math.abs(target - state.at)
  set({ phase: 'moving', target, direction: Math.sign(target - state.at) })
  const duration = TIME.base + TIME.floor * floors
  let last = from, then = gsap.ticker.time
  motion = gsap.to(lift, {
    y: to, duration, delay: TIME.start, ease: 'sine.inOut',
    onUpdate: () => {
      const now = gsap.ticker.time
      if (now > then) lift.speed = (lift.y - last) / (now - then)
      last = lift.y; then = now
      const floor = nearestLevel(lift.y)
      if (floor !== state.floor) set({ floor })
      lift.wake()
    },
    onComplete: () => {
      motion = null
      lift.y = to; lift.speed = 0 // exactly level with the floor
      set({ phase: 'arriving', at: target, floor: target, arrived: true })
      wait(TIME.arrive, open)
    },
  })
}

/** A floor button in the cabin. */
export function select(level) {
  if (!LEVELS.includes(level)) return
  if (level === state.at && state.phase !== 'moving') {
    if (state.phase !== 'closing' && state.phase !== 'idle') return
    set({ stops: [...state.stops, level] })
    return open(TIME.reopen)
  }
  if (!state.stops.includes(level)) set({ stops: [...state.stops, level] })
  if (state.phase === 'open') { wait(TIME.press, () => { rested = true; next() }) } else next()
}

/** A button beside the doors on a floor. direction: 'up' or 'down'. */
export function call(level, direction) {
  const key = `${level}${direction}`
  if (level === state.at && state.phase !== 'moving') {
    if (state.phase === 'closing' || state.phase === 'idle') open(TIME.reopen)
    else if (state.phase === 'open') hold()
    return
  }
  if (!state.calls.includes(key)) set({ calls: [...state.calls, key] })
  if (state.phase !== 'open' || rested) next()
}

/** Keeps the doors open a little longer. */
export function hold() {
  if (state.phase !== 'open') return
  rested = false
  wait(TIME.hold, () => { rested = true; next() })
}

/** Can a visitor on height y walk through the doors? */
export const passable = (y) => lift.doors > 0.8 && state.phase !== 'moving' && Math.abs(lift.y - y) < 0.05

/** Where the visitor is, told by the walker on every frame. */
export function visitor(riding, inDoorway) {
  lift.inDoorway = inDoorway
  if (lift.riding === riding) return
  lift.riding = riding
  set({ riding })
  if (!riding && state.phase === 'open' && rested) next()
}
