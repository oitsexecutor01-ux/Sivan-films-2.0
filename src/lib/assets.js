import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'

// Every picture in src/assets, by file name without its ending.
const files = import.meta.glob('../assets/*.webp', { eager: true, query: '?url', import: 'default' })
const all = Object.entries(files).map(([f, url]) => [f.match(/([^/]+)\.webp$/)[1], url])
const relief = all.filter(([n]) => n.endsWith('normal')), first = all.filter(([n]) => !n.endsWith('normal'))
const names = first.map(([n]) => n), urls = first.map(([, url]) => url)
useLoader.preload(THREE.TextureLoader, urls) // start at once, while the text of the website is still on its way

/** sky_park.webp holds light values: (light / 4) ^ (1 / 2.4). Turn it back into light. */
function toLight(img, grey = () => 0) {
  const c = document.createElement('canvas')
  c.width = img.width; c.height = img.height
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const px = ctx.getImageData(0, 0, c.width, c.height).data
  const lut = Array.from({ length: 256 }, (_, i) => 4 * (i / 255) ** 2.4), half = THREE.DataUtils.toHalfFloat
  const out = new Uint16Array(px.length)
  const one = THREE.DataUtils.toHalfFloat(1)
  // rows upside down: data textures start at the bottom
  for (let y = 0; y < c.height; y++) for (let x = 0, g = grey(1 - y / c.height); x < c.width; x++) {
    const a = (y * c.width + x) * 4, b = ((c.height - 1 - y) * c.width + x) * 4
    const R = lut[px[a]], G = lut[px[a + 1]], B = lut[px[a + 2]], l = 0.3 * R + 0.55 * G + 0.15 * B
    out[b] = half(R + (l * 1.04 - R) * g); out[b + 1] = half(G + (l - G) * g); out[b + 2] = half(B + (l * 0.95 - B) * g); out[b + 3] = one
  }
  const t = new THREE.DataTexture(out, c.width, c.height, THREE.RGBAFormat, THREE.HalfFloatType)
  t.mapping = THREE.EquirectangularReflectionMapping
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.wrapS = THREE.RepeatWrapping
  t.needsUpdate = true
  return t
}

/** Stands in for a relief picture until loadRelief brings the real one. */
function smooth(name) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d')
  c.width = c.height = 1
  ctx.fillStyle = '#8080ff'; ctx.fillRect(0, 0, 1, 1)
  const t = new THREE.CanvasTexture(c)
  t.userData.relief = name
  return t
}

/** The fine relief of plaster, stone and wood. It comes after the first view, so the building shows sooner. */
export async function loadRelief(materials) {
  const loader = new THREE.ImageLoader()
  await Promise.allSettled(relief.map(async ([name, url]) => {
    const image = await loader.loadAsync(url)
    const maps = new Set(materials.map((m) => m.normalMap).filter((t) => t?.userData.relief === name))
    maps.forEach((t) => t.dispose()) // its size changes
    maps.forEach((t) => { t.source.data = image; t.needsUpdate = true })
  }))
}

let ready
export function useAssets() {
  const loaded = useLoader(THREE.TextureLoader, urls)
  return useMemo(() => {
    if (ready) return ready
    ready = Object.fromEntries([...names.map((n, i) => [n, loaded[i]]), ...relief.map(([n]) => [n, smooth(n)])])
    for (const [n, t] of Object.entries(ready)) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.anisotropy = 8
      if (!n.endsWith('normal')) t.colorSpace = THREE.SRGBColorSpace
    }
    ready.sky = toLight(ready.sky_park.image)
    // As light, the colours are calmer, like a camera set to daylight. The ground near the building is mostly pale stone.
    ready.light = toLight(ready.sky_park.image, (up) => (up < 0.5 ? 0.78 : 0.5))
    return ready
  }, [loaded])
}
