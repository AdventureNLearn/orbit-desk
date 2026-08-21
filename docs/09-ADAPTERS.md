# Adapters

The starter reads JSON packs. Adapters convert *your* engine or docs into that JSON.

## 1. Markdown folders

See [08-FROM-YOUR-DOCS.md](08-FROM-YOUR-DOCS.md). Human-authored JSON is enough for v0.

## 2. Sitting retarget

The picker writes a sitting object:

```json
{
  "packId": "studio",
  "fieldId": "make",
  "moonId": "frame",
  "walkIndex": 0
}
```

The sky does not reload the catalog. It retargets lights and the desk.

## 3. Astronomy pose (optional)

`skyMode: "ecliptic"` plus `bodies[]` with `longitude` (degrees, 0–360).

```json
{
  "id": "sun",
  "name": "Sun",
  "kind": "luminary",
  "longitude": 280.0,
  "latitude": 0,
  "source": "example-not-ephemeris"
}
```

Rules:

- This kit does **not** read JPL kernels
- The HUD must say the pose is caller-supplied
- Interpretation (signs, houses, aspects) is *your* layer, labeled as interpretation
- Do not invent residuals or claim IAU / JPL validation from this repo

A serious astronomy engine can emit this JSON from a chart call. Bind the numbers. Keep their derivation in *their* library.

## 4. What not to adapt

- Do not stream a 10,000-body catalog into the sitting
- Put extra bodies in Graph A (picker / table). Approach one field, then draw its moons
- Do not auto-play a model on page load
