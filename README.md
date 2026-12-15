# ForgeMesh AI

A web-based procedural 3D asset workshop. The browser prototype currently includes a deterministic low-poly oak generator with parameter controls and GLB export. The Blender cloud prototype adds procedural environment generation through Python.

## Current capabilities
- Browser-based procedural oak prototype.
- Blender Python generator for a low-poly farm-island blockout.
- Manually triggered GitHub Actions workflow for headless Blender generation.
- BLEND, GLB and PNG preview outputs published as a downloadable workflow artifact.

## Generate the Blender farm-island prototype
1. Open the Actions tab.
2. Select **Generate Blender Farm Island**.
3. Choose **Run workflow** on branch `feat/blender-cloud-farm-island`.
4. Download the `farm-island-blender-prototype` artifact after a successful run.

The artifact contains:
- `farm-island.blend` — editable Blender scene.
- `farm-island.glb` — binary glTF export for Three.js/game integration.
- `farm-island-preview.png` — rendered preview.

This is a geometry and pipeline proof-of-concept, not a final art asset. Review the GLB in Blender and in the target Three.js scene before accepting it.

## Run locally
With Blender installed:
```bash
blender --background --python tools/blender/generate_farm_island.py -- --output-dir artifacts
```

## Cost and security
- The workflow is manually triggered, not run on every push.
- It uses GitHub-hosted runners; free-minute availability and limits depend on repository/account settings and can change.
- Generated binaries are workflow artifacts, not committed to Git.
- This repository is public. Do not add secrets or proprietary assets unless its visibility is intentionally changed.

See `docs/` for architecture, geometry rules, AI contract and cloud-generation acceptance criteria.
