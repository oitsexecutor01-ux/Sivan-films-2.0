import { useEffect, useState } from 'react'
import { musicOn, sayWelcome } from '../lib/music.js'
import ElevatorPanel from './ElevatorPanel.jsx'
import Joystick from './Joystick.jsx'
import Menu from './Menu.jsx'
import Minimap from './Minimap.jsx'
import MouseControl from './MouseControl.jsx'
import Welcome from './Welcome.jsx'

const button = 'pointer-events-auto min-h-11 rounded-full px-5 text-[15px] font-medium shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900'

/** Greeting for eight seconds when a visitor comes in; spoken too when they chose music. */
function Greeting() {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    if (musicOn()) sayWelcome()
    const t = setTimeout(() => setShown(false), 8000)
    return () => clearTimeout(t)
  }, [])
  return shown && <p role="status" className="absolute left-1/2 top-24 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-5 py-2 text-lg font-semibold text-neutral-900 shadow-lg">Welcome to Sivan Films</p>
}

export default function Hud({ stage, onEnter, onLeave }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      <Welcome shown={stage === 'outside' || stage === 'arriving'} onEnter={onEnter} />
      {stage === 'inside' && (
        <div className="h-full">
          <Greeting />
          <div className="absolute left-4 top-4 flex sm:left-6 sm:top-6"><Minimap /></div>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
            <Joystick />
            <MouseControl points />
            <div className="flex flex-col items-end gap-3">
              <ElevatorPanel />
              <button type="button" onClick={onLeave} className={`${button} bg-white text-neutral-900 hover:bg-neutral-200`}>Back to building view</button>
            </div>
          </div>
        </div>
      )}
      {['outside', 'arriving', 'inside'].includes(stage) && <div className="absolute right-4 top-4 sm:right-6 sm:top-6"><Menu /></div>}
      <div className={`absolute inset-0 bg-[#1d1916] transition-opacity duration-300 ${stage === 'fading' ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}
