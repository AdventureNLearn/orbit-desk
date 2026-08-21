# Pack schema

Canonical JSON: [`schema/pack.schema.json`](../schema/pack.schema.json)

## File layout

```
app/packs/index.json     list of pack ids → files
app/packs/studio.json
app/packs/research.json
app/packs/astronomy-pose.json
```

## Kinds (do not invent a fifth orbit body)

| Kind | Pack object | 3D |
|------|-------------|----|
| Sun | `sun` | Center well |
| Field | `fields[]` | Planet well |
| Moon | `fields[].moons[]` | Small body inside the field |
| Actor | derived from `walk` | Walk spark |
| Sealed | `moons` omitted or `kind: "sealed"` | Unnamed capacity |

## Required moon fields

`id`, `name`, `help`, `first`, `stop`, `tri`, `basis`

`tri`: Supported | Unproven | Disputed  
`basis`: Evidence | Inference | Assumption

## Wire shapes

`sphere` · `icosa` · `octa` · `diamond` · `tetra` · `dodeca` · `box` · `cylinder` · `cone` · `torus` · `ring`

Shape should read as the job, not as decoration.

## Caps enforced by smoke

- `fields.length <= 8`
- named moons per field `<= 30`
- unique `id` per pack
- unique moon `name` per field
- no empty stub moons
