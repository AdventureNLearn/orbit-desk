# Process — documentation to a traversable workdesk

This is the process we used. The original classroom and vault are **not** in this kit. The steps are.

```
0  Write the work as documents (folders + notes + frontmatter)
1  Compile a Catalog (picker). Do not draw it yet.
2  Choose one Sitting (one focus).
3  Bind cosmology: sun / fields / moons / walk.
4  Draw the sky as a sitting, not as the corpus.
5  Open a Desk on click. Walk habits. Score claims.
6  Keep a 2D fallback (picker + card) so the 3D can fail closed.
```

## Stage 0 — Documents

A folder is a future **field**. A note is a future **moon**. Frontmatter (status, updated, tags) becomes Held / Open / Hold.

Do not bulk-ingest an archive. Name what is live.

## Stage 1 — Catalog (Graph A)

The catalog can be huge. It lives in JSON packs or an index page.

Every item needs:

- stable `id`
- human `name`
- `help` (what it is)
- `first` (the first record or step)
- `stop` (when not to treat it as fact / when to hand off)

If you cannot fill those five, it is not a moon yet. It is sealed capacity.

## Stage 2 — Sitting (Graph B)

A sitting is **one** focus:

- one sun (this assignment / this NOW / this workstream set)
- eight or fewer fields
- moons that belong to those fields

Switching the picker *retargets* the sitting. It does not spawn a second galaxy.

## Stage 3 — Cosmology bind

| Body | Means | Never means |
|------|-------|-------------|
| **Sun** | This sitting | The whole catalog |
| **Field** | A domain, door, or workstream | A single skill |
| **Moon** | One named seat inside a field | An extra assignment |
| **Actor** | A walk step or claim state | A planet |
| **Sealed seat** | Capacity you have not named | A fake complete library |

Skills are **lenses**. Archives are **sealed** until a note is opened.

## Stage 4 — Draw the sky

Deep-space field. Translucent wells, not solid globes that hide moons. Shared meshes. Tint and scale carry identity. Performance ladder before beauty.

See [06-ENGINE.md](06-ENGINE.md).

## Stage 5 — Desk

Click a comb / field / moon → a **floating panel** (drag, lock, resize, zoom). The desk shows:

- where you are
- the walk
- the claim
- Held / Open / Hold
- next move

2D pages still exist. 3D is a sitting, not the only door.

## Stage 6 — Fail closed

If FPS drops, hide sprites and keep wells. If WebGL dies, the picker and desk still work. The catalog never depends on the GPU.

## Done when

A stranger can:

1. Run the starter
2. Copy a pack
3. See *their* rooms as a sitting
4. Walk one claim without reading your private notes
