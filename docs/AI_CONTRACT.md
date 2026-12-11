# AI Contract (planned)

The model must return JSON matching a versioned schema. It may only set supported parameters.

Example:
```json
{
  "schemaVersion": 1,
  "species": "oak",
  "height": 8,
  "trunkThickness": 0.42,
  "branchSpread": 0.78,
  "foliageDensity": 0.76,
  "seed": 18342
}
```

The server must validate output with Zod, reject unknown fields, clamp values, and pass only typed data to the geometry engine. The provider is replaceable (GLM first, other compatible providers later).