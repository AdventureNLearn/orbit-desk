# Start here

You can replicate this process for a skill system, a research workspace, a vault of notes, or a craft classroom. You do **not** need the original product that proved the pattern.

## 1. Read the law (20 minutes)

1. [docs/00-PROCESS.md](docs/00-PROCESS.md) — documentation → catalog → sitting → sky → desk
2. [docs/01-TWO-GRAPHS.md](docs/01-TWO-GRAPHS.md) — never pour the catalog into the sky
3. [docs/02-LANGUAGE.md](docs/02-LANGUAGE.md) — human words on the glass
4. [docs/05-UI-UX.md](docs/05-UI-UX.md) — what the person actually does

## 2. Run the starter

From this folder:

```powershell
powershell -File .\scripts\Start-Local.ps1
```

You should see a dark sky, one sun, eight colored fields, moons inside each field, a catalog picker, and a floating desk.

Default pack is **Moira public catalog**. Click a planet, then **Open source page** to land on the matching public calculator. Two-minute tour: `app/?demo=1`. Fly scaffold (no ship shipped): Orbit / Chase / Cockpit — parent your model on `window.OrbitDesk.craft.mount` ([docs/13-CRAFT.md](docs/13-CRAFT.md)).

**Pass:** you can orbit, click a field, click a moon, play a walk, score a claim, and switch packs with `?pack=`.

## 3. Bind *your* catalog

1. Copy `app/packs/studio.json`
2. Keep **eight or fewer fields**
3. Put named items under `moons` (cap ~30 per field; extras are sealed capacity)
4. Fill `help`, `first`, and `stop` on every moon
5. Point `app/?pack=your-id` at the file listed in `app/packs/index.json`

From markdown folders: [docs/08-FROM-YOUR-DOCS.md](docs/08-FROM-YOUR-DOCS.md)

## 4. Do not

- Name a planet after every skill
- Load unique textures or GLBs per moon
- Put secrets, private cases, or city-name samples in a pack
- Call example longitudes an ephemeris
- Auto-sign a claim

## 5. Smoke

```powershell
node .\scripts\smoke.mjs
```

Exit 0 means packs parse, ids are unique, and the two-graph caps hold.
