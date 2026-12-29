# Sivan Films building

The Sivan Films website inside the 3D building.

React, Three.js, React Three Fiber, Drei, GSAP, Tailwind CSS.

Needs Node.js 20.19 or newer (https://nodejs.org). In this folder:

    npm install
    npm run dev      (opens the site while you work)
    npm run build    (makes the folder dist)

Run `npm install` again after an update that changes `package.json`.

## Where to change things

| What | File |
| --- | --- |
| Text of the website, used when the server gives none | `src/content/default-content.json` (pictures and videos go in `public/assets`) |
| Text of the windows, policies, menu targets | `src/content/windows.js` |
| Forms and assistant | `src/ui/Forms.jsx` |
| Jewellery showroom, Virtual Expo | `src/worlds/` |
| Where furniture stands | `src/config/furniture.js` |
| Page title, welcome message, sign text, floor and room names | `src/config/site.js` |
| Sun, sky brightness, haze, exposure | `src/config/light.js` |
| Picture quality for fast and slow devices | `src/config/quality.js` |
| Size, floors, windows, entrance | `src/config/building.js` |
| Colours and materials | `src/lib/looks.jsx` |
| Plans of all floors: rooms, doors, walls, stairs, elevator shaft | `src/config/plan.js` |
| One floor, stairs, elevator, doors, walking | `src/interior/` (`Floor`, `Stairs`, `Elevator`, `RoomDoor`, `Walker`) |
| Finding the way from room to room, also over the stairs | `src/lib/path.js` |
| Boards and screens: where they hang, what is painted on them | `src/rooms/Rooms.jsx`, `src/rooms/drawings.js` |
| Building parts, camera | `src/building/` |
| Trees, plants, sky | `src/landscape/` |
| Ambient occlusion, glow, colour grading | `src/scene/Effects.jsx` |
| Buttons, minimap, joystick | `src/ui/` |

## Forms and admin text

The forms, the assistant and text published in the admin page need the Sivan Films backend. Put everything from `dist` where that backend serves its website (`frontend/dist`) and keep its `/admin` files. While you work, start the backend on port 4000; `npm run dev` passes `/api` on to it. Links such as `/?room=ad` open a room directly.

## The floors

| Floor | Rooms |
| --- | --- |
| Ground | Entrance lobby, waiting area, corridor to stairs and elevator |
| First | Reception, About Me, visitor lounge, Contact |
| Second | Projects hall, two project rooms, preview lab, Gallery |
| Third | Technical Skills, Frontend and Backend, Experience, Certifications, Achievements |

## The elevator

- `src/elevator/lift.js` decides everything: requests, doors, movement, arrival. Its times (doors, seconds per floor) are at the top.
- `src/elevator/car.js`: where a visitor can stand in the cabin, and the way in and out.
- `src/elevator/sound.js`: the sounds, made in the browser without files.
- `src/interior/Elevator.jsx` draws it, `src/ui/ElevatorPanel.jsx` is the panel on the screen.

In the cabin the keys G, 1, 2 and 3 work too.

## Picture quality

The site picks a quality for the device and lowers it when the device is slow. To force one while testing,
add `?quality=high`, `?quality=medium` or `?quality=low` to the address.

Keep `three` below 0.188: the `postprocessing` package does not support newer versions yet.

## Where the pictures come from

- Sky and its light: "Rooitou Park" by Poly Haven (CC0)
- Wood and grass: the three.js examples
- Tree shapes, bark, leaves, soil: `@dgreenheck/ez-tree` (MIT)
- Plaster, concrete and stone were made for this project
