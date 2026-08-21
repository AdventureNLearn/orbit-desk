# From your documents

You do not start in Three.js. You start with folders.

## Map

| Document | Pack |
|----------|------|
| Vault / repo root | Catalog |
| Top-level folder (≤8 live ones) | Field |
| One markdown / one technique / one job | Moon |
| Frontmatter `status: active` | Held (Supported) |
| `status: draft` | Open (Unproven) |
| `status: hold` or archive | Hold (Disputed or sealed) |
| `00-NOW` or current assignment | Sun |
| Skills / tools | Lenses or moons — not extra fields |
| Deep archive | Sealed capacity on one Archive field, unnamed until opened |

## Recipe

1. List live folders. If you have more than eight, group them. The rest stay in the catalog picker.
2. For each folder, list notes you would actually open this week. That is the first sitting.
3. Write one sentence of `help`, one `first` record, one `stop` line per note.
4. Save as JSON under `app/packs/`.
5. Add the id to `app/packs/index.json`.
6. Open `app/?pack=your-id`.

## Example (markdown → moon)

```md
# Source hygiene
status: draft

What this is: a check that a sample has a citation.
First record: the URL or page you can point to.
Stop: a story is not evidence until tested.
```

becomes

```json
{
  "id": "source-hygiene",
  "name": "Source hygiene",
  "help": "A check that a sample has a citation.",
  "first": "The URL or page you can point to.",
  "stop": "A story is not evidence until tested.",
  "tri": "Unproven",
  "basis": "Evidence"
}
```

## Do not

- Bulk-ingest thousands of archive files as named moons
- Use host paths as moon titles
- Put secrets in frontmatter that will be compiled into a pack
