import { createContext, useContext, useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { loadRelief, useAssets } from './assets.js'
import { weather, windowGlass } from './shaders.js'

const LookContext = createContext(null)
export const useLook = () => useContext(LookContext)

const std = (o) => new THREE.MeshStandardMaterial(o)

/** "model" copies the white architectural model of the photo. */
function modelLook() {
  const white = std({ color: '#ececec', roughness: 0.92 })
  return {
    id: 'model',
    sign: '#8a8a8a',
    mat: {
      facade: white, trim: white, slats: white, line: white, wall: white, ledge: white, parapet: white, roof: white, base: white, wood: white, door: white,
      frame: std({ color: '#e2e2e2', roughness: 0.9 }),
      glass: std({ color: '#b9bbbe', roughness: 0.4, transparent: true, opacity: 0.35, depthWrite: false }),
      metal: std({ color: '#d5d5d5', roughness: 0.8 }),
      lamp: std({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.6 }),
      floor: std({ color: '#dcdcdc', roughness: 0.9 }),
      coping: white, upper: std({ color: '#a9a9a9' }), blind: white,
      inner: white, ceiling: white, fabric: white, accent: white, lacquer: white, rug: white, leaf: white, trunk: white,
      screen: std({ color: '#8d8f92', roughness: 0.5 }),
      stone: white, stair: white, concrete: white, carpet: white, cladding: white, steel: std({ color: '#cfcfcf', roughness: 0.6 }), light: white, gold: white, lit: std({ color: '#ffb27a', emissive: '#ff8a3c', emissiveIntensity: 1 }),
    },
  }
}

/** Physically based materials. The pictures are made or picked in real-world scale: tile = metres per repeat. */
function realisticLook(a) {
  const tex = (name, tile, tileY = tile) => {
    const t = a[name].clone()
    t.repeat.set(1 / tile, 1 / tileY)
    return t
  }
  const v = (n) => new THREE.Vector2(n, n)
  const plaster = (o, w) => weather(std({ map: tex('plaster_color', 3), normalMap: tex('plaster_normal', 3), normalScale: v(0.55), roughness: 0.93, ...o }), w)
  const concrete = (o, w) => weather(std({ map: tex('concrete_color', 3), normalMap: tex('concrete_normal', 3), normalScale: v(0.8), roughness: 0.82, ...o }), w)
  const wood = (o) => std({ map: tex('wood_color', 2.4, 1.2), normalMap: tex('wood_normal', 2.4, 1.2), normalScale: v(0.6), roughness: 0.52, ...o })
  const fine = tex('plaster_normal', 0.6)
  return {
    id: 'realistic',
    sign: '#f6efe2',
    mat: {
      wall: plaster({ color: '#d8c8b0' }, { size: 5, amount: 0.1, streaks: 0.2 }),
      ledge: concrete({ color: '#bdb8b0' }, { size: 3, amount: 0.18, streaks: 0.12 }),
      parapet: plaster({ color: '#cfc0a9' }, { size: 4, amount: 0.12, streaks: 0.16 }),
      // outside walls: white plaster, dark grey pillars and ledges, warm wood
      facade: plaster({ color: '#f4f1ea', normalScale: v(0.3) }, { size: 5, amount: 0.05, streaks: 0.06 }),
      trim: weather(std({ color: '#494d50', roughness: 0.72, normalMap: tex('plaster_normal', 3), normalScale: v(0.18) }), { size: 4, amount: 0.12 }),
      slats: wood({ color: '#b9b283', roughness: 0.6 }),
      line: std({ color: '#ffd9a0', emissive: '#ffa94d', emissiveIntensity: 3.2 }),
      lit_glass: windowGlass({ warm: true }),
      roof: concrete({ color: '#8b8a88', roughness: 0.96 }, { size: 6, amount: 0.16 }),
      base: weather(std({ map: tex('stone_color', 2.4), normalMap: tex('stone_normal', 2.4), roughness: 0.7, color: '#c9c3b9' }), { size: 7, amount: 0.16 }),
      wood: wood({ color: '#a69c78' }),
      floor: wood({ color: '#aaa283', roughness: 0.38 }),
      door: std({ color: '#1d1b1a', roughness: 0.38, metalness: 0.75 }),
      frame: std({ color: '#262322', roughness: 0.42, metalness: 0.7 }), // dark bronze aluminium
      metal: std({ color: '#3b3836', roughness: 0.4, metalness: 0.85 }),
      coping: std({ color: '#77736d', roughness: 0.45, metalness: 0.8 }),
      glass: windowGlass(),
      lamp: std({ color: '#fff1d6', emissive: '#ffcf92', emissiveIntensity: 5 }),
      // floors, stairs and elevator inside
      stone: std({ map: tex('stone_color', 2.4), normalMap: tex('stone_normal', 2.4), normalScale: v(0.4), roughness: 0.32, color: '#e2d2ba' }),
      stair: std({ map: tex('stone_color', 2.4), normalMap: tex('stone_normal', 2.4), normalScale: v(0.4), roughness: 0.5, color: '#e2d6c4', emissive: '#f3e3cb', emissiveIntensity: 0.09 }),
      concrete: std({ map: tex('concrete_color', 3), normalMap: tex('concrete_normal', 3), normalScale: v(0.25), roughness: 0.36, color: '#beb09c' }),
      carpet: std({ color: '#6a5f55', roughness: 1, normalMap: fine }),
      cladding: std({ map: tex('concrete_color', 3), normalMap: tex('concrete_normal', 3), normalScale: v(0.35), roughness: 0.6, color: '#8f8b85' }),
      steel: std({ color: '#b9b6b1', roughness: 0.34, metalness: 0.9 }),
      lit: std({ color: '#ffb27a', emissive: '#ff7d2b', emissiveIntensity: 2.6 }), // ring of a pressed button
      gold: std({ color: '#c79a4b', roughness: 0.3, metalness: 0.9 }),
      light: std({ color: '#fff4e2', emissive: '#ffe2b8', emissiveIntensity: 1.5 }),
      blind: std({ color: '#d8d0c2', roughness: 1, side: THREE.DoubleSide }),
      // a little glow stands in for light bouncing between the walls
      inner: std({ color: '#e6dfd3', roughness: 0.95, normalMap: tex('plaster_normal', 3), normalScale: v(0.25), emissive: '#f3e3cb', emissiveIntensity: 0.16 }),
      ceiling: std({ color: '#f5e9e2', roughness: 1, emissive: '#fff0e4', emissiveIntensity: 0.26 }),
      fabric: std({ color: '#5c6664', roughness: 1, normalMap: fine }),
      accent: std({ color: '#a8552b', roughness: 0.95, normalMap: fine }),
      lacquer: std({ color: '#ece6da', roughness: 0.4 }),
      rug: std({ color: '#c9bba6', roughness: 1, normalMap: fine }),
      screen: std({ color: '#0f1720', roughness: 0.2, emissive: '#2b5f7a', emissiveIntensity: 0.7 }),
      leaf: std({ color: '#4c6a34', roughness: 0.7 }),
      trunk: std({ color: '#5b4636', roughness: 1 }),
      grass: weather(std({ map: tex('grass_color', 6), roughness: 1, color: new THREE.Color(2.5, 2.25, 2.3) }), { size: 9, amount: 0.3, tint: '#fff6d8' }),
      soil: std({ map: tex('soil_color', 1.5), roughness: 1 }),
      bark: std({ map: a.bark_color, normalMap: a.bark_normal, roughness: 0.95 }),
    },
  }
}

export function LookProvider({ look, children }) {
  const assets = useAssets()
  const value = useMemo(() => (look === 'model' ? modelLook() : realisticLook(assets)), [look, assets])
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => { loadRelief(Object.values(value.mat)).then(() => invalidate()) }, [value, invalidate])
  return <LookContext.Provider value={value}>{children}</LookContext.Provider>
}
