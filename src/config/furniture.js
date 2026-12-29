// Where the furniture stands, floor by floor. x, z in metres on the plan; turn in quarter turns
// (0 = its front looks to the street, 1 = to the right, 2 = to the back, 3 = to the left).
const GROUND = [
  // Waiting area
  { type: 'rug', x: -6.2, z: 4.95, w: 4.2, d: 3.4 },
  { type: 'sofa', x: -6.2, z: 3.2 }, { type: 'sofa', x: -6.2, z: 6.7, turn: 2 },
  { type: 'coffeeTable', x: -6.2, z: 4.95 },
  { type: 'armchair', x: -8.3, z: 4.4, turn: 1 }, { type: 'armchair', x: -8.3, z: 5.5, turn: 1 },
  { type: 'sideTable', x: -4.9, z: 3.1 },
  { type: 'pendant', x: -6.8, z: 4.95 }, { type: 'pendant', x: -5.6, z: 4.95 },
  { type: 'plant', x: -9.1, z: 7.1 }, { type: 'plant', x: -9.1, z: 2.65 }, { type: 'plant', x: -2.75, z: 7.05 },
  // Lobby
  { type: 'rug', x: 7.1, z: 5.1, w: 3.6, d: 2.6 },
  { type: 'armchair', x: 5.9, z: 5.1, turn: 1 }, { type: 'armchair', x: 8.3, z: 5.1, turn: 3 }, { type: 'sideTable', x: 7.1, z: 5.1 },
  { type: 'bench', x: 5.9, z: 2.6 },
  { type: 'plant', x: 3.3, z: 2.65 }, { type: 'plant', x: 9.1, z: 2.65 }, { type: 'plant', x: 9.1, z: 7.1 }, { type: 'plant', x: 3.7, z: 7.05 },
  { type: 'plant', x: -1.75, z: 1.8 }, { type: 'plant', x: 2.45, z: 1.8 },
]

const FIRST = [
  // Reception
  { type: 'receptionDesk', x: 0.8, z: 4.6, turn: 2 },
  { type: 'monitor', x: -0.55, z: 4.7, y: 1.1 },
  { type: 'officeChair', x: 0.8, z: 5.45, turn: 2 },
  { type: 'pendant', x: -0.75, z: 4.5 }, { type: 'pendant', x: 2.35, z: 4.5 },
  { type: 'armchair', x: -2.75, z: 3.3, turn: 1 }, { type: 'sideTable', x: -2.9, z: 4.05 }, { type: 'armchair', x: -2.75, z: 4.8, turn: 1 },
  { type: 'plant', x: -2.7, z: 7 }, { type: 'plant', x: -2.75, z: 2.15 }, { type: 'plant', x: 2.95, z: 2.15 }, { type: 'plant', x: -1.95, z: 6.3 },
  // Visitor lounge
  { type: 'rug', x: -7.6, z: 4.3, w: 3.2, d: 2.9 },
  { type: 'sofa', x: -8.95, z: 4.3, turn: 1 },
  { type: 'coffeeTable', x: -7.6, z: 4.3, turn: 1 },
  { type: 'armchair', x: -6.2, z: 4.9, turn: 3 },
  { type: 'bookshelf', x: -3.56, z: 3.6, turn: 3 },
  { type: 'pendant', x: -7.6, z: 3.7 }, { type: 'pendant', x: -7.6, z: 4.9 },
  { type: 'plant', x: -9.1, z: 7.1 }, { type: 'plant', x: -6.9, z: 7.1 }, { type: 'plant', x: -3.9, z: 5.6 }, { type: 'plant', x: -9.1, z: 2.05 },
  // About me
  { type: 'rug', x: 7.6, z: -4.1, w: 2.4, d: 3 },
  { type: 'sofa', x: 8.95, z: -4.1, turn: 3 },
  { type: 'sideTable', x: 9, z: -2.75 },
  { type: 'plant', x: 9.1, z: -7.1 }, { type: 'plant', x: 3.4, z: -7.05 }, { type: 'plant', x: 9.1, z: -1.25 },
  // Contact
  { type: 'workDesk', x: 8.95, z: 5.2, turn: 3 }, { type: 'officeChair', x: 8.1, z: 5.2, turn: 1 },
  { type: 'armchair', x: 4.6, z: 7, turn: 2 }, { type: 'sideTable', x: 5.4, z: 7.05 }, { type: 'armchair', x: 6.2, z: 7, turn: 2 },
  { type: 'plant', x: 9.1, z: 7.1 }, { type: 'plant', x: 9.1, z: 2.05 },
]

const SECOND = [
  // Projects hall
  { type: 'bench', x: 0.8, z: 3.4 },
  { type: 'kiosk', x: 3.1, z: 4.9, turn: 2 }, { type: 'kiosk', x: -1.5, z: 4.9, turn: 2 },
  { type: 'plant', x: -2.75, z: 2.15 }, { type: 'plant', x: 2.95, z: 2.15 }, { type: 'plant', x: -2.7, z: 7 },
  // Project room 1
  { type: 'rug', x: -4.2, z: -2.9, w: 2.4, d: 2.6 },
  { type: 'bench', x: -7.4, z: -3.3, turn: 2 },
  { type: 'sofa', x: -8.95, z: -5.8, turn: 1 }, { type: 'coffeeTable', x: -7.75, z: -5.8, turn: 1 },
  { type: 'plant', x: -9.1, z: -7.1 }, { type: 'plant', x: -9.1, z: -4.65 },
  { type: 'bench', x: -0.2, z: -7.15 },
  // Project room 2
  { type: 'rug', x: 5.2, z: -4.1, w: 2.4, d: 2.8 },
  { type: 'sofa', x: 8.95, z: -5.6, turn: 3 }, { type: 'coffeeTable', x: 7.75, z: -5.6, turn: 1 },
  { type: 'workDesk', x: 8.95, z: -2.1, turn: 3 }, { type: 'officeChair', x: 8.1, z: -2.1, turn: 1 },
  { type: 'plant', x: 9.1, z: -7.1 }, { type: 'plant', x: 3.4, z: -7.05 },
  // Preview lab
  { type: 'workDesk', x: -8.95, z: 2.9, turn: 1 }, { type: 'officeChair', x: -8.1, z: 2.9, turn: 3 },
  { type: 'workDesk', x: -8.95, z: 4.8, turn: 1 }, { type: 'officeChair', x: -8.1, z: 4.8, turn: 3 },
  { type: 'kiosk', x: -7.6, z: 6.9, turn: 2 },
  { type: 'plant', x: -9.1, z: 7.1 }, { type: 'plant', x: -3.9, z: 7.15 },
  // Gallery
  { type: 'bench', x: 6, z: 4.5, turn: 1 },
  { type: 'plant', x: 9.1, z: 4.5 }, { type: 'plant', x: 9.1, z: 7.1 },
]

const THIRD = [
  // Skills studio
  { type: 'workDesk', x: 5, z: 3.7 }, { type: 'officeChair', x: 5, z: 4.5, turn: 2 },
  { type: 'workDesk', x: 5, z: 6.6, turn: 2 }, { type: 'officeChair', x: 5, z: 5.8 },
  { type: 'kiosk', x: -1.5, z: 4.9, turn: 2 }, { type: 'kiosk', x: 3.1, z: 4.9, turn: 2 },
  { type: 'plant', x: -2.75, z: 2.15 }, { type: 'plant', x: -2.7, z: 7 }, { type: 'plant', x: 6.25, z: 7.1 },
  // Frontend and backend
  { type: 'workDesk', x: -8.95, z: -3, turn: 1 }, { type: 'officeChair', x: -8.1, z: -3, turn: 3 },
  { type: 'workDesk', x: -8.95, z: -5.2, turn: 1 }, { type: 'officeChair', x: -8.1, z: -5.2, turn: 3 },
  { type: 'bookshelf', x: -8.5, z: -0.96, turn: 2 },
  { type: 'rug', x: -4.6, z: -2.9, w: 2.4, d: 2.6 },
  { type: 'bench', x: 0.3, z: -7.15 },
  { type: 'plant', x: -9.1, z: -7.1 }, { type: 'plant', x: -2.6, z: -7.1 }, { type: 'plant', x: 2.35, z: -7.1 },
  // Experience
  { type: 'rug', x: 7.6, z: -4.1, w: 2.4, d: 3 },
  { type: 'sofa', x: 8.95, z: -4.1, turn: 3 }, { type: 'sideTable', x: 9, z: -5.45 },
  { type: 'plant', x: 9.1, z: -7.1 }, { type: 'plant', x: 9.1, z: -1.25 }, { type: 'plant', x: 3.4, z: -7.05 },
  // Celebrity campaigns
  { type: 'armchair', x: -8.9, z: 3.2, turn: 1 }, { type: 'sideTable', x: -9, z: 4.1 }, { type: 'armchair', x: -8.9, z: 5, turn: 1 },
  { type: 'sofa', x: -8, z: 7, turn: 2 },
  { type: 'plant', x: -3.9, z: 6 }, { type: 'plant', x: -9.1, z: 7.1 },
  // Certificates
  { type: 'bench', x: 8.1, z: 7.15, turn: 2 }, { type: 'plant', x: 9.1, z: 2.05 },
]

export const FURNITURE = [GROUND, FIRST, SECOND, THIRD]
