# Add your own craft (scaffold only)

This kit does **not** ship a spaceship. It ships a **mount**, three **cameras**, and a look picker so you are not locked to geodesic wireframes.

## Mount

After load, the scene has an empty group:

```js
window.OrbitDesk.craft.mount
```

Parent your own object there. Examples (you write these):

```js
// GLB
loader.load("my-ship.glb", (g) => {
  g.scene.scale.setScalar(0.4);
  window.OrbitDesk.craft.mount.add(g.scene);
});

// Your renderer
window.OrbitDeskLook = {
  apply(root, lookId) {
    // hide/show your own layers; do not assume geodesic
  }
};
```

Show the mount axes while you place the model:

`app/?rig=1`

## Fly

| Key | Action |
|-----|--------|
| W / S | Thrust / reverse along the nose |
| A / D | Yaw |
| I / K | Pitch |
| Q / E | Lift |

No mesh is required for this to work. The craft is a transform.

## Three cameras

| Mode | What |
|------|------|
| **Orbit** | Current sitting camera. Craft is not the view. |
| **Chase** | Behind the mount. |
| **Cockpit** | At the nose. |

Dock buttons: Orbit · Chase · Cockpit. Query: `?camera=chase`

Do not add a fourth camera without a schema/docs change.

## Looks (not locked)

Dock **Look** cycles: geodesic · glass · hex · well.

Query: `?look=glass`

Hook `window.OrbitDeskLook.apply(root, lookId)` to take over entirely.

## Cards

Click a planet or moon → a **world card** pins to that body (max 3).

- **Pin** = follow the 3D body  
- **Free** = stays on screen  
- Drag / resize / − + scale  
- **Open source page** if the pack has a `url`

The bottom desk is the focus sheet. World cards are the hover layer. Cap 3 so the sky stays readable.
