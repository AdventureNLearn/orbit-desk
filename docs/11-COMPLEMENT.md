# Complement — astronomy-first products

This note is public product design, not a partnership announcement.

## Split of labor

| Layer | Who owns it | Orbit Desk role |
|-------|-------------|-----------------|
| Positions, kernels, residuals, house math | An astronomy engine | **None.** Do not reimplement. |
| Chart wheel, print, poster | That product's renderer | **None.** This kit is a workdesk, not a wheel. |
| Catalog of techniques / workstreams / notes | You | JSON pack (Graph A) |
| One sitting a person can finish | You + this kit | Sun / fields / moons (Graph B) |
| “Is this astronomy or interpretation?” | Their doctrine + this integrity HUD | Label the layer. Do not collapse them. |

A public astronomy-first platform already showed the useful split: **planetary positions are astronomy; meanings assigned to signs and houses are interpretation.** Keep that split visible if you bind poses.

## Why a workdesk helps

Typical gaps a chart engine does not have to solve:

- A researcher keeps several **named workstreams** (a small integer — eight is enough)
- The technique catalog is large (asteroids, stars, timing methods). Dumping it into 3D hides the work
- SVG / print wheels are one visual family. A **traversable sitting** is another: fly to the workstream, open a desk, walk a claim
- Transparency wants a **claim card** (Supported / Unproven / Disputed) next to the numbers, not instead of them

## How to bind without wrapping

1. Keep the engine in its own repo / process.
2. Export a JSON list of bodies `{ name, longitude, latitude? }` for *this* sitting.
3. Load `app/?pack=astronomy-pose` or your fork of that pack.
4. Set `source` to the engine name and version. Never `source: "orbit-desk"`.
5. Leave interpretation off unless you also pack it as moons with `basis` and `tri`.

## Honesty lines (print them)

- “Astronomy pose. Interpretation is not this layer.”
- “Example longitudes in the starter are not ephemeris output.”
- “This page does not compute DE440 / DE441.”

## Do not

- Copy a live site’s default observer city into samples
- Claim IAU / JPL / Gaia validation because you drew a ring
- Replace their wheel. Sit *beside* it.
