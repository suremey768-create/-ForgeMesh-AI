# ForgeMesh AI — Architecture

## Product boundary
ForgeMesh AI is an independent web-based procedural 3D asset workshop. The first vertical is stylized low-poly vegetation. It is not coupled to The Foundry Age runtime or deployment.

## Core rule
The geometry engine must work without an AI provider. AI translates natural-language intent into a validated parameter object; it never executes generated code or directly mutates scene geometry.

## MVP stack
- React + TypeScript + Vite
- Three.js for viewport, scene interaction and GLB export
- Zod for future AI parameter validation
- Deterministic seeded procedural generation
- Browser-local generation; no server required for geometry

## Planned packages
- `geometry-engine`: reusable geometry primitives and deterministic random utilities
- `tree-generators`: species-specific growth rules
- `ai-adapter`: provider-neutral natural-language-to-parameter adapter
- `asset-exporter`: GLB export, validation and metadata
- `shared-schemas`: versioned parameter contracts

## Data flow
Prompt -> AI adapter -> validated TreeParameters -> procedural generator -> Three.js scene -> GLB exporter.

## Safety and reliability
- No `eval`, dynamic code execution, or AI-generated JavaScript.
- Clamp all numeric parameters to explicit schema ranges.
- Preserve seed and generator version in asset metadata.
- Keep export deterministic for the same parameter set and engine version.