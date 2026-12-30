import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Building from './building/Building.jsx'
import CameraRig from './building/CameraRig.jsx'
import Site from './building/Site.jsx'
import { firstTier, quality } from './config/quality.js'
import { roomAt } from './config/plan.js'
import { linkTo, roomFromLink, site } from './config/site.js'
import { LookProvider } from './lib/looks.jsx'
import { mouseState, releaseMouse, takeMouse } from './lib/mouse.js'
import { me, nav, onMove } from './lib/nav.js'
import Effects from './scene/Effects.jsx'
import Watch from './scene/Watch.jsx'
import Detail from './ui/Detail.jsx'
import Hud from './ui/Hud.jsx'

const WORLDS = { jewellery: ['Sivan Jewellery', lazy(() => import('./worlds/Jewellery.jsx'))], expo: ['Virtual Expo', lazy(() => import('./worlds/Expo.jsx'))] }
const asked = new URLSearchParams(location.search).get('room')
const loadInterior = () => import('./interior/Interior.jsx') // comes after the outside of the building
const NEXT = { high: 'medium', medium: 'low', low: 'low' }

export default function App() {
  const [stage, setStage] = useState('loading') // the order of the stages is in CameraRig
  const [tier, setTier] = useState(firstTier)
  const [detail, setDetail] = useState(null)
  const hadMouse = useRef(false) // a window takes the mouse back from the view; a click that closes it returns it
  const closeDetail = useCallback((e) => {
    setDetail(null)
    if (hadMouse.current && e?.type !== 'keydown') takeMouse()
    hadMouse.current = false
  }, [])
  const [world, setWorld] = useState(WORLDS[asked] ? asked : null)
  const [Interior, setInterior] = useState(null)
  const waiting = useRef(null) // what a visitor asked for before the inside was there
  useEffect(() => { loadInterior().then((m) => setInterior(() => m.default)) }, [])
  useEffect(() => { if (Interior) { waiting.current?.(); waiting.current = null } }, [Interior])
  const withInterior = (go) => { if (Interior) go(); else waiting.current = go }
  const direct = Boolean(roomFromLink(WORLDS[asked] ? 'meta' : asked)) // a link straight into a room
  const ready = useCallback(() => setStage((s) => {
    if (s !== 'loading') return s
    nav.start = roomFromLink(WORLDS[asked] ? 'meta' : asked)
    return nav.start ? 'inside' : 'arriving'
  }), [])
  const slow = useCallback(() => setTier((t) => NEXT[t]), [])
  const enter = () => withInterior(() => setStage((s) => (s === 'outside' || s === 'arriving' ? 'entering' : s)))
  const q = quality(tier)
  useEffect(() => { nav.show = (item) => { if (mouseState().on) { hadMouse.current = true; releaseMouse() } setDetail(item) }; nav.visit = setWorld; document.title = site.title }, [])
  useEffect(() => {
    nav.enter = (id) => {
      if (stage === 'inside') return nav.go?.(id)
      nav.start = id
      if (stage !== 'entering') withInterior(() => setStage('inside'))
    }
    if (stage !== 'inside') return
    // the address follows the visitor, so it can be shared and survives a reload
    let last = null
    const follow = () => {
      const id = roomAt(me.level, me.x, me.z)?.id
      if (!id || id === last || id.startsWith('elevator')) return
      last = id
      const url = new URL(linkTo(id)), old = new URLSearchParams(location.search)
      for (const k of ['quality', 'preview']) if (old.has(k)) url.searchParams.set(k, old.get(k))
      try { history.replaceState(null, '', url) } catch { /* not allowed in some frames */ }
    }
    follow()
    return onMove(follow)
  }, [stage, Interior])
  const [worldName, World] = WORLDS[world] ?? []

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#1d1916]">
      <Canvas
        frameloop={world ? 'never' : 'demand'}
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, q.dpr]}
        camera={{ fov: 30, near: 1, far: 1400, position: [10, 17, 49] }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        aria-label="3D view of a four-storey building with trees and lawn. Use the button to enter."
        fallback={<p className="p-8 text-white">This page needs WebGL, which is turned off in this browser.</p>}
      >
        <Suspense fallback={null}>
          <LookProvider look={site.look}>
            <Site quality={q} />
            <Building Interior={Interior} doorOpen={['entering', 'inside', 'fading'].includes(stage)} inside={stage === 'inside'} onEnter={enter} />
          </LookProvider>
          <Effects quality={q} inside={stage === 'inside' || stage === 'fading'} />
          <CameraRig stage={stage} setStage={setStage} />
          {(Interior || !direct) && <Watch onReady={ready} onSlow={slow} />}
        </Suspense>
      </Canvas>
      <Hud stage={stage} onEnter={enter} onLeave={() => setStage('fading')} />
      <Detail item={detail} onClose={closeDetail} />
      {World && (
        <section aria-label={worldName} className="absolute inset-0 z-20 bg-[#cfdae0]">
          <Suspense fallback={null}><World /></Suspense>
          <button type="button" onClick={() => setWorld(null)} className="absolute right-4 top-4 min-h-11 rounded-full bg-white px-5 font-medium text-neutral-900 shadow-lg hover:bg-neutral-200">Back to Metaverse</button>
        </section>
      )}
      <div role="status" className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-[#1d1916] text-lg text-white/85 transition-opacity duration-1000 ${stage === 'loading' ? 'opacity-100' : 'opacity-0'}`}>
        {stage === 'loading' && 'Opening the building'}
      </div>
    </main>
  )
}
