import { useMemo } from 'react'
import { useLook } from '../lib/looks.jsx'
import { signTexture } from '../lib/textures.js'

/** Letters on a wall. */
export default function WallText({ text, position, turn = 0, width = 3, colour = '#3a322b' }) {
  const { id } = useLook()
  const map = useMemo(() => signTexture(text, id === 'model' ? '#9a9a9a' : colour), [text, id, colour])
  return (
    <mesh position={position} rotation-y={turn}>
      <planeGeometry args={[width, width * 0.156]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
