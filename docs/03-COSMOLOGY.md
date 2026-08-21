# Cosmology bind

The sky is a **mnemonic for work**, unless you switch on an explicit pose adapter.

## Sitting mode (default)

| Prompt body | Kit word | Draw |
|-------------|---------|------|
| Central star | Sun | Large additive glow on the center well |
| Distinct planets | Fields | Tinted well + thin wire, moons inside |
| Smaller moons | Moons | Instanced spheres, three rings (Held / Open / Hold) |
| Irregular shards | Idea fragment | Sparse garnish, never a catalog dump |
| Soft trails | Walk spark | Only the live actor |
| Dark ring | Stop / decision | Extra ring on the Help / Gate field |

Color is field identity. Intensity is “this field is on the walk.”

## Field layout

Eight fields on two orbital radii and staggered heights so they do not eclipse each other. Moons orbit **inside** their field. Envelope rings sit **outside** the moon swarm (Held / Open / Hold).

Rejected looks we already burned:

- Solid geodesic globes (moons vanished)
- Clover / lobe planets (read as toys, hid seats)
- One unique Earth-map per body (GPU death + false astronomy)

## Ecliptic pose mode (optional)

`skyMode: "ecliptic"` places caller-supplied bodies on a ring by **longitude degrees**. This is a *pose*. It is not a reduction pipeline.

- Center well = observer sitting, not “the real Sun unless you say so”
- Label the HUD: **Astronomy pose. Interpretation is not this layer.**
- Do not draw houses, aspects, or dignity unless *your* engine supplied them and you label the source

See [09-ADAPTERS.md](09-ADAPTERS.md) and [11-COMPLEMENT.md](11-COMPLEMENT.md).
