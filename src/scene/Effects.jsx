import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { EXPOSURE } from '../config/light.js'

/** The camera's side of the picture: contact shadows, glow, film-like colours. */
export default function Effects({ quality, inside }) {
  const { gl, invalidate } = useThree()
  useEffect(() => { gl.toneMappingExposure = inside ? EXPOSURE * 0.9 : EXPOSURE; invalidate() }, [gl, inside, invalidate])
  return (
    <EffectComposer multisampling={quality.samples} enableNormalPass={false}>
      <N8AO aoRadius={inside ? 0.9 : 2.4} distanceFalloff={0.6} intensity={inside ? 2 : 3} quality={quality.ao} halfRes={quality.halfAO} color="#0c0b10" />
      <Bloom mipmapBlur luminanceThreshold={1.6} luminanceSmoothing={0.4} intensity={0.35} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <HueSaturation saturation={0.04} />
      <BrightnessContrast brightness={0.01} contrast={0.05} />
      <Vignette offset={0.28} darkness={0.42} />
    </EffectComposer>
  )
}
