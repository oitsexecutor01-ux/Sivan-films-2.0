import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'

// Every picture in src/assets, by file name without its ending.
const files = import.meta.glob('../assets/*.webp', { eager: true, query: '?url', import: 'default' })
const names = Object.keys(files).map((f) => f.match(/([^/]+)\.webp$/)[1])
const urls = Object.values(files)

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

let ready
export function useAssets() {
  const loaded = useLoader(THREE.TextureLoader, urls)
  return useMemo(() => {
    if (ready) return ready
    ready = Object.fromEntries(names.map((n, i) => [n, loaded[i]]))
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
