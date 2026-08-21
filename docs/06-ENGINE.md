# Engine rules

Starter stack: static HTML + ES modules + Three.js r170-class (`app/vendor/three.module.js`) + `OrbitControls`.

No bundler. No unique GLB per world.

## Draw cheap

| Need | Do |
|------|----|
| Many moons | One geometry, one material family, instance or clone |
| Identity | Tint, scale, ring, label sprite |
| Glow | Canvas radial sprite, additive, shared texture |
| Wire | Icosa / octa / box / ring from `wire` on the field |
| Stars | One Points cloud |

## Iris-class GPU (shared 1 GB)

- Pixel ratio capped (~1.7)
- Textures 512 if you add maps later; atlas, do not load one image per moon
- Drive live/idle with opacity and emissive. Do not swap textures every frame
- If overdraw drops FPS, drop sprites and keep wells + rings
- Abort: FPS < 20 for 5s, `webglcontextlost`, or the tab is gone

## Collision

Fields are de-overlapped in XZ. Moons live in local field space so a moon cannot migrate to another planet.

## Labels

Canvas sprites, short text, no municipality names, no skill brands.

## What we do not fetch

Do not download a 500-type planet GLB library. Ten asset *families* (sun well, field well, moon, rings, actor, five shape guides) are enough.
