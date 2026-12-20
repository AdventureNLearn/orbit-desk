# Orbit Desk

A small source-available kit that turns a **catalog of rooms** into a **traversable 3D sitting** with floating workdesks.

Use it when you already have documentation, skills, techniques, or research workstreams — and you want people to *walk* one focus at a time instead of drowning in a list.

```
Catalog  (index, picker, 2D)     never dumped into the sky
Sitting  (one sun + ≤8 fields)   the 3D world you fly
Desk     (one card, one walk)    the work surface
```

**Live demo:** https://adventurenlearn.github.io/orbit-desk/  
**Repo:** https://github.com/AdventureNLearn/orbit-desk  
**Local:** open `app/index.html` (see [START-HERE.md](START-HERE.md)).

Default pack is the **Moira public catalog** (`?pack=moira-public`) — eight fields mapped from https://moira-astro.com (they compute; this sitting does not). 2-minute sit: `app/?pack=moira-public&demo=1`. Add your own ship: [docs/13-CRAFT.md](docs/13-CRAFT.md).

## What this is

- A **framework** (two graphs, cosmology bind, language, integrity HUD)
- A **UI/UX pattern** (orbit sky, field wells, moons, floating desks, walk, claim card)
- A **JSON pack format** so any domain can reuse the same engine
- A **starter app** in plain HTML + Three.js (no build step)

## What this is not

- Not a natal-chart calculator or ephemeris
- Not a replacement for astronomy engines
- Not a dump of a whole wiki into WebGL
- Not a product brain, curriculum, or private vault

If you need real planetary positions, compute them elsewhere and **bind poses**. This kit draws sittings. It does not compute the sky.

## Why a sitting, not a catalog dump

The failure mode we kept hitting: pouring every note, job, asteroid, or skill into 3D. The sky becomes noise. FPS dies. Nobody can act.

The law:

| Graph | Size | Where it lives |
|-------|------|----------------|
| **A Catalog** | as large as you need | picker / index / 2D map |
| **B Sitting** | 1 sun + ≤8 fields + moons *inside* those fields | the 3D world |

Skills, techniques, and tools are **lenses or moons**, not extra planets.

## Run

```powershell
powershell -File .\scripts\Start-Local.ps1
```

Then open the printed URL (default `http://127.0.0.1:8768/`).

Or any static server from this folder:

```powershell
python -m http.server 8768 --bind 127.0.0.1
```

Packs:

| URL | Pack |
|-----|------|
| `app/` | Studio Atlas (default) |
| `app/?pack=research` | Eight research workstreams |
| `app/?pack=astronomy-pose` | Example ecliptic *pose* (not an ephemeris) |

## Pack in one breath

A field is a planet-sized well. A moon is one named seat that **stays inside** its field. The sun is *this sitting*. Click a body → a desk card. Play a walk → habits light in order. Score a claim before you treat it as fact.

Schema: [`schema/pack.schema.json`](schema/pack.schema.json)  
Process: [`docs/00-PROCESS.md`](docs/00-PROCESS.md)

## Integrity (required)

- Claims are **Supported / Unproven / Disputed**
- Basis is **Evidence / Inference / Assumption**
- Software never auto-truths. A person signs.
- Prefer honest incomplete over a fake complete picture
- No municipality names in samples. Users type their own place.
- No private PII, no secrets in git

## Complements astronomy-first products

Engines that compute inspectable positions (for example an MIT JPL-backed chart library) already own **astronomy**. Orbit Desk owns **how a person sits with a catalog of work**.

See [`docs/11-COMPLEMENT.md`](docs/11-COMPLEMENT.md). The optional `astronomy-pose` pack shows how to *place* bodies from caller-supplied longitudes without pretending those numbers were computed here.

## License

[MITNC-1.0](LICENSE-MITNC) (LicenseRef-MITNC-1.0) for eligible original software. Historical MIT terms: [LICENSE](LICENSE). Three.js remains MIT (see `NOTICE`).

MITNC-1.0 applies solely to eligible original software and technical tooling to the extent AdventureNLearn holds relicensing rights. Previously granted MIT rights and existing contributor MIT terms remain unaffected. Three.js, Moira, upstream materials, public catalog attribution, example astronomy data and third-party notices retain their existing rights and permissions. Confidential material is excluded. Existing astronomy disclaimers, evidence integrity, human verification, privacy and governance safeguards remain unchanged. This licensing-only exception does not authorize disclosure or deployment.
