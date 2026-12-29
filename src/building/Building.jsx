import { FACADES } from '../config/building.js'
import Cladding, { LedgeLights } from './Cladding.jsx'
import Entrance from './Entrance.jsx'
import Facade from './Facade.jsx'
import Structure, { LEDGE } from './Structure.jsx'
import UpperFloors from './UpperFloors.jsx'
import Interior from '../interior/Interior.jsx'

export default function Building({ doorOpen, inside, onEnter }) {
  return (
    <group>
      {FACADES.map((f) => <Facade key={f.id} {...f} inside={inside}><Cladding id={f.id} openings={f.openings} /></Facade>)}
      <Structure />
      <LedgeLights out={LEDGE} />
      <UpperFloors />
      <Entrance open={doorOpen} onEnter={onEnter} />
      <Interior active={inside} />
    </group>
  )
}
