import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { CEILING, CORE, LEVELS, levelY, SHAFT, STAIR } from '../config/plan.js'
import { site } from '../config/site.js'
import { call, getState, lift, passable, select, watch } from '../elevator/lift.js'
import { click } from '../elevator/sound.js'
import { boxes, span } from '../lib/geometry.js'
import { useLook } from '../lib/looks.jsx'
import { nav } from '../lib/nav.js'
import { solid } from '../lib/pointer.js'
import { arrowTexture, buttonTexture, displayTexture } from '../lib/textures.js'
import WallText from './WallText.jsx'

const { x: DX, width: DW, height: DH } = SHAFT.door
const LEAF = DW / 2, FRONT = CORE.z1
const TOP = levelY(LEVELS.length - 1) + CEILING
// inside of the cabin, measured from its floor
const C = { x0: SHAFT.x0 + 0.1, x1: SHAFT.x1 - 0.1, z0: SHAFT.z0 + 0.1, z1: SHAFT.z1 - 0.1, h: 2.4 }
const PANEL_Z = C.z1 - 0.32
const REACH = 4.5 // buttons further away than this cannot be pressed

const useLift = () => useSyncExternalStore(watch, getState)

function Picture({ map, position, turn = 0, size, ...rest }) {
  return (
    <mesh position={position} rotation-y={turn}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} {...rest} />
    </mesh>
  )
}

/** Two leaves that slide apart. level: the floor they belong to; without it they are the doors of the cabin. */
function LiftDoors({ level, z, geometry, material }) {
  const left = useRef(), right = useRef()
  useFrame(() => {
    const open = level === undefined || level === getState().at ? lift.doors : 0
    left.current.position.x = DX - LEAF * (0.5 + open * 0.98)
    right.current.position.x = DX + LEAF * (0.5 + open * 0.98)
  })
  return [left, right].map((ref, i) => <mesh key={i} ref={ref} geometry={geometry} material={material} position={[DX, 0, z]} castShadow receiveShadow />)
}

/** Round steel button. It goes in when pressed; its ring stays lit until the elevator has been there. Its face looks to +z. */
function Button({ position, turn = 0, lit, onPress, active, arrow }) {
  const { mat } = useLook()
  const invalidate = useThree((s) => s.invalidate)
  const cap = useRef()
  const [hover, setHover] = useState(false)
  useCursor(hover && active)
  const g = useMemo(() => (Button.shapes ??= {
    cap: new THREE.CylinderGeometry(0.032, 0.034, 0.016, 28).rotateX(Math.PI / 2),
    ring: new THREE.TorusGeometry(0.042, 0.005, 10, 36),
    touch: new THREE.BoxGeometry(0.17, 0.155, 0.05),
  }), [])
  const press = (e) => {
    e.stopPropagation()
    if (!active || e.delta > 6 || e.distance > REACH) return
    click()
    gsap.fromTo(cap.current.position, { z: 0.009 }, { z: 0.001, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true, onUpdate: invalidate })
    onPress()
  }
  return (
    <group position={position} rotation-y={turn}>
      <group ref={cap} position-z={0.009}>
        <mesh geometry={g.cap} material={mat.steel} />
        {arrow && <Picture map={arrow} position={[0, 0, 0.0085]} size={[0.034, 0.034]} transparent />}
      </group>
      <mesh geometry={g.ring} material={lit ? mat.lit : hover && active ? mat.steel : mat.metal} position-z={0.004} />
      <mesh geometry={g.touch} visible={false} onClick={press} onPointerOver={(e) => { e.stopPropagation(); setHover(true) }} onPointerOut={() => setHover(false)} />
    </group>
  )
}

/** Car of the elevator: steel walls, stone floor, hand rail, lit ceiling, floor buttons and display. */
function Cabin({ display, active }) {
  const { mat } = useLook()
  const { stops } = useLift()
  const car = useRef()
  const g = useMemo(() => {
    const t = 0.04, { x0, x1, z0, z1, h } = C, wood = [], steel = [], frame = [], light = []
    frame.push(span(x0 - t, x0, 0, h, z0, z1), span(x1, x1 + t, 0, h, z0, z1), span(x0 - t, x1 + t, 0, h, z0 - t, z0), span(x0 - t, x1 + t, h, h + t, z0 - t, z1))
    // the front beside and above the doors
    steel.push(span(x0, DX - LEAF, 0, h, z1 - t, z1), span(DX + LEAF, x1, 0, h, z1 - t, z1), span(DX - LEAF, DX + LEAF, DH, h, z1 - t, z1))
    const third = (z1 - z0 - 0.1) / 3, wide = (x1 - x0) / 3
    for (let i = 0; i < 3; i++) for (const [a, b, list] of [[0.12, 1.0, wood], [1.03, h - 0.12, steel]]) {
      const za = z0 + 0.03 + i * third
      list.push(span(x0, x0 + 0.012, a, b, za, za + third - 0.025), span(x1 - 0.012, x1, a, b, za, za + third - 0.025))
      list.push(span(x0 + 0.02 + i * wide, x0 + (i + 1) * wide - 0.01, a, b, z0, z0 + 0.012))
    }
    steel.push(span(x1 - 0.03, x1 - 0.008, 0.72, 2.05, PANEL_Z - 0.2, PANEL_Z + 0.2)) // plate of the button panel
    // hanging steel ceiling with a band of light around it, and four spots
    steel.push(span(x0 + 0.2, x1 - 0.2, h - 0.05, h - 0.03, z0 + 0.2, z1 - 0.24))
    light.push(span(x0 + 0.06, x1 - 0.06, h - 0.012, h - 0.004, z0 + 0.06, z1 - 0.1))
    for (const x of [x0 + 0.5, x1 - 0.5]) for (const z of [z0 + 0.5, z1 - 0.54]) light.push(span(x - 0.055, x + 0.055, h - 0.054, h - 0.048, z - 0.055, z + 0.055))
    const metal = [span(x0 + 0.07, x1 - 0.07, 0.92, 0.96, z0 + 0.06, z0 + 0.1), span(x0 + 0.06, x0 + 0.1, 0.92, 0.96, z0 + 0.07, z1 - 0.25)]
    for (const x of [x0 + 0.2, x1 - 0.2]) metal.push(span(x - 0.015, x + 0.015, 0.925, 0.955, z0, z0 + 0.08))
    return {
      parts: { frame: boxes(frame), wood: boxes(wood), steel: boxes(steel), metal: boxes(metal), light: boxes(light), stone: boxes([span(x0 - t, x1 + t, -0.06, 0.015, z0 - t, z1 + 0.06)]) },
      sign: boxes([span(-0.215, 0.215, -0.135, 0.135, -0.025, 0.025)]),
      leaf: boxes([span(-LEAF / 2 + 0.003, LEAF / 2 - 0.003, 0.02, DH, -0.015, 0.015)]),
    }
  }, [])
  const plate = useMemo(() => buttonTexture(site.floors.map((f) => f.short)), [])
  useFrame(() => { car.current.position.y = lift.y })
  return (
    <group ref={car} name="cabin">
      {Object.entries(g.parts).map(([k, geo]) => <mesh key={k} geometry={geo} material={mat[k]} receiveShadow {...solid} />)}
      <LiftDoors z={C.z1 + 0.03} geometry={g.leaf} material={mat.steel} />
      <Picture map={display} position={[C.x1 - 0.032, 1.86, PANEL_Z]} turn={-Math.PI / 2} size={[0.3, 0.18]} />
      {/* large floor number above the doors, tilted towards the visitor */}
      <group position={[DX, 2.04, C.z1 - 0.07]} rotation-x={-0.25}>
        <mesh geometry={g.sign} material={mat.metal} {...solid} />
        <Picture map={display} position={[0, 0, -0.026]} turn={Math.PI} size={[0.4, 0.24]} />
      </group>
      <Picture map={plate} position={[C.x1 - 0.032, 1.24, PANEL_Z]} turn={-Math.PI / 2} size={[0.32, 0.88]} />
      {LEVELS.map((l) => (
        <Button key={l} position={[C.x1 - 0.033, 0.955 + l * 0.19, PANEL_Z - 0.06]} turn={-Math.PI / 2} lit={stops.includes(l)} active={active} onPress={() => (nav.ride ?? select)(l)} />
      ))}
    </group>
  )
}

/** Doors, display and call buttons on one floor. */
function Landing({ level, display, leaf, active }) {
  const { mat } = useLook()
  const { calls } = useLift()
  const [hover, setHover] = useState(false)
  useCursor(hover && active)
  const arrows = useMemo(() => (Landing.arrows ??= { up: arrowTexture(true), down: arrowTexture(false) }), [])
  const buttons = [level < LEVELS.length - 1 && 'up', level > 0 && 'down'].filter(Boolean)
  // a click on the doors calls the elevator, or walks you in when it is here
  const doors = (e) => {
    e.stopPropagation()
    if (!active || e.delta > 6 || e.distance > REACH || lift.riding) return
    if (passable(levelY(level))) nav.board?.()
    else { click(); call(level, buttons[0]) }
  }
  return (
    <group position-y={levelY(level)}>
      <LiftDoors level={level} z={(SHAFT.z1 + FRONT) / 2} geometry={leaf} material={mat.steel} />
      <mesh position={[DX, DH / 2, FRONT + 0.03]} visible={false} onClick={doors} onPointerOver={(e) => { if (!lift.riding) { e.stopPropagation(); setHover(true) } }} onPointerOut={() => setHover(false)}>
        <planeGeometry args={[DW, DH]} />
      </mesh>
      <Picture map={display} position={[DX, 2.5, FRONT + 0.032]} size={[0.4, 0.24]} />
      <WallText text={site.floors[level].name} position={[DX, 2.82, FRONT + 0.012]} width={1.7} colour="#f6efe2" />
      {buttons.map((d, i) => (
        <Button key={d} position={[DX + LEAF + 0.23, 1.1 + (buttons.length > 1 ? 0.08 - i * 0.16 : 0), FRONT + 0.016]} arrow={arrows[d]} lit={calls.includes(`${level}${d}`)} active={active} onPress={() => call(level, d)} />
      ))}
    </group>
  )
}

/** The elevator: shaft, landings and cabin. What it does is decided in src/elevator/lift.js; this file only shows it. */
export default function Elevator({ active }) {
  const { mat } = useLook()
  const invalidate = useThree((s) => s.invalidate)
  const ropes = useRef(), weight = useRef()
  const g = useMemo(() => {
    const w = SHAFT.wall, cladding = [], frame = [], steel = [], metal = []
    // shaft walls, from the ground to the top without a break
    cladding.push(span(STAIR.x1, SHAFT.x0, 0, TOP, CORE.z0, FRONT), span(SHAFT.x1, CORE.x1, 0, TOP, CORE.z0, FRONT), span(SHAFT.x0, SHAFT.x1, 0, TOP, SHAFT.z0 - w, SHAFT.z0))
    cladding.push(span(SHAFT.x0, DX - LEAF, 0, TOP, SHAFT.z1, FRONT), span(DX + LEAF, SHAFT.x1, 0, TOP, SHAFT.z1, FRONT))
    for (const l of LEVELS) {
      const y = levelY(l), next = l === LEVELS.length - 1 ? TOP : levelY(l + 1)
      cladding.push(span(DX - LEAF, DX + LEAF, y + DH, next - 0.06, SHAFT.z1, FRONT))
      steel.push(span(DX - LEAF, DX + LEAF, y - 0.06, y + 0.018, SHAFT.z1 - 0.06, FRONT + 0.02)) // threshold
      // frame around the doors
      steel.push(span(DX - LEAF - 0.09, DX - LEAF, y, y + DH + 0.09, FRONT - 0.03, FRONT + 0.025), span(DX + LEAF, DX + LEAF + 0.09, y, y + DH + 0.09, FRONT - 0.03, FRONT + 0.025), span(DX - LEAF, DX + LEAF, y + DH, y + DH + 0.09, FRONT - 0.03, FRONT + 0.025))
      frame.push(span(DX - 0.23, DX + 0.23, y + 2.36, y + 2.64, FRONT, FRONT + 0.03)) // display
      frame.push(span(DX + LEAF + 0.16, DX + LEAF + 0.3, y + 0.93, y + 1.27, FRONT, FRONT + 0.015)) // plate of the call buttons
      metal.push(span(SHAFT.x0, SHAFT.x1, y - 0.2, y - 0.08, SHAFT.z0, SHAFT.z0 + 0.04)) // rail brackets
    }
    for (const x of [SHAFT.x0 + 0.02, SHAFT.x1 - 0.05]) metal.push(span(x, x + 0.03, 0, TOP, -1.83, -1.77)) // guide rails
    return {
      parts: { cladding: boxes(cladding), frame: boxes(frame), steel: boxes(steel), metal: boxes(metal) },
      leaf: boxes([span(-LEAF / 2 + 0.003, LEAF / 2 - 0.003, 0.02, DH, -0.02, 0.02)]),
      ropes: boxes([-0.06, 0, 0.06].map((x) => span(DX + x - 0.006, DX + x + 0.006, -1, 0, -1.81, -1.79))), // one metre long, stretched to fit
      weight: boxes([span(DX - 0.4, DX + 0.4, 0, 1.4, SHAFT.z0 + 0.01, SHAFT.z0 + 0.05)]),
    }
  }, [])

  // all displays show the same picture
  const display = useMemo(displayTexture, [])
  useEffect(() => {
    let shown = ''
    const show = (s) => {
      const direction = s.phase === 'moving' ? s.direction : 0, key = `${s.floor} ${direction}`
      if (key !== shown) display.userData.show(site.floors[s.floor].short, direction)
      shown = key
    }
    show(getState())
    lift.wake = invalidate
    return watch(show)
  }, [display, invalidate])

  useFrame(() => {
    ropes.current.scale.y = TOP - lift.y - C.h
    weight.current.position.y = TOP - 1.8 - lift.y
  })
  return (
    <group>
      {Object.entries(g.parts).map(([k, geo]) => <mesh key={k} geometry={geo} material={mat[k]} castShadow receiveShadow {...solid} />)}
      <mesh ref={ropes} geometry={g.ropes} material={mat.metal} position-y={TOP} />
      <mesh ref={weight} geometry={g.weight} material={mat.metal} />
      {LEVELS.map((l) => <Landing key={l} level={l} display={display} leaf={g.leaf} active={active} />)}
      <Cabin display={display} active={active} />
    </group>
  )
}
