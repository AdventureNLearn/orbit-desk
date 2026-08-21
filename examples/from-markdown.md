# Example — folder to pack

You have:

```
notes/
  gather/sources.md
  make/one-thing.md
  gate/sign.md
```

Keep **eight or fewer** live folders as fields. Each note becomes a moon:

```json
{
  "id": "gather",
  "name": "Gather",
  "color": "#38bdf8",
  "wire": "cylinder",
  "help": "Bring sources in.",
  "moons": [
    {
      "id": "g-sources",
      "name": "Sources",
      "help": "Where did this come from?",
      "first": "Name the page.",
      "stop": "A rumor is not a source.",
      "tri": "Unproven",
      "basis": "Evidence"
    }
  ]
}
```

Copy `app/packs/studio.json`, rename the `id`, add the file to `app/packs/index.json`, open `app/?pack=your-id`.
