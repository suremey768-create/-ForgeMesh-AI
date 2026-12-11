# ForgeMesh AI

A web-based procedural low-poly 3D asset workshop, starting with game-ready trees.

**Current state:** Phase 1 prototype scaffold. The browser app contains an initial procedural oak generator, live parameter controls, deterministic seed variation, and GLB export. Visual quality and exported output still require review.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Export
Use **Export GLB** in the inspector. The current exporter writes the generated tree geometry only (not the viewport ground, lights, or camera).

## Current limitations
- Only the oak generator is implemented.
- AI provider is not connected.
- Branch geometry and foliage are a first-pass procedural prototype, not final art quality.
- No authentication, database, telemetry, or production deployment.

See `docs/` for architecture, AI contract and roadmap.