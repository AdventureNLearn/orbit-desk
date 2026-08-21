# UI / UX abilities

These are the interactions the starter implements. Replicate them; do not invent a second chrome.

## Sky

- One-finger / left-drag orbit
- Pinch or wheel zoom
- Hover: peek card (title, field, Held/Open/Hold)
- Click field or moon: desk retargets; camera eases toward that body
- Play: walk steps light in order; live field gains intensity

## Dock

- **Orbit / Top / Side / Close** camera presets
- Pack name + FPS (fail closed if the GPU is dying)

## Catalog picker (Graph A)

- Select a domain (field) and a topic (moon)
- The pick **is** the sitting. Spoken lines follow the pick.
- Stay-off / sealed rows do not become named moons

## Floating desk

- Drag the bar, resize the grip, lock, zoom text
- Shows: kind, title, where, what, trainer line, walk buttons, claim
- Narrow / short / tiny classes hide secondary rows so a phone still works
- Position saved in `sessionStorage`

## Walk

Buttons for each habit. Prev / Play / Next / Reset. Shape label. Stop is a real block on safety-first sittings.

## Claim

Pills for basis and tri-state. Sign stays local to the browser. Unsigned drafts are allowed; they do not become Held.

## Dual surface

The picker and desk work without WebGL. The canvas is the sitting. If you later add full pages (Learn, Samples, Help), those are 2D doors — not extra planets.

## Four-facet HUD (optional later)

If you add Ask / comms, cap at four facets + one ask bar:

1. Scan — what is in view
2. Lock — first record / scored claims
3. Field — next work
4. Bind — limits / stop / they keep the call

Do not add a fifth display bay. Extra worlds become tabs.
