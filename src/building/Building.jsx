import { FACADES } from '../config/building.js'
import Cladding, { LedgeLights } from './Cladding.jsx'
import Entrance from './Entrance.jsx'
import Facade from './Facade.jsx'
import Structure, { LEDGE } from './Structure.jsx'
import UpperFloors from './UpperFloors.jsx'

/** Interior: the component, once its code is there. */
export default function Building({ Interior, doorOpen, inside, onEnter }) {
  return (
    <group>
      {FACADES.map((f) => <Facade key={f.id} {...f} inside={inside}><Cladding id={f.id} openings={f.openings} /></Facade>)}
      <Structure />
      <LedgeLights out={LEDGE} />
      <UpperFloors />
      <Entrance open={doorOpen} onEnter={onEnter} />
      {Interior && <Interior active={inside} />}
    </group>
  )
}
