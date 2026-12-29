import { useEffect } from 'react'
import { EXPO } from '../content/content.js'
import { addView } from '../lib/mouse.js'

/** The Virtual Expo is a website of its own, shown in a frame. */
export default function Expo() {
  useEffect(() => addView(null), []) // it needs the mouse itself
  return (
    <>
      <p className="absolute inset-x-0 top-1/2 px-4 text-center text-neutral-900">Opening the Virtual Expo. If nothing appears, <a href={EXPO} target="_blank" rel="noreferrer" className="font-semibold underline">open it in a new tab</a>.</p>
      <iframe title="Virtual Expo campus" src={EXPO} allow="fullscreen; xr-spatial-tracking" allowFullScreen className="relative h-full w-full border-0" />
    </>
  )
}
