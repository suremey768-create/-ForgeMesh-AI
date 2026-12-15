# Blender Cloud Generation — First Vertical Slice

## Goal
Prove that ForgeMesh can generate an editable Blender scene and a game-consumable GLB without installing Blender locally.

## Execution
GitHub Actions runner -> Blender background mode -> Python scene generator -> BLEND + GLB + PNG workflow artifact.

## Included blockout
- Layered floating island body with grass cap.
- Three raised terrain terraces.
- Winding canal and simple banks.
- One 5 x 5 main field and three raised crop beds.
- Packed-earth paths, rocks, orthographic camera and lighting.
- Editable BLEND, game-ready GLB and PNG preview.

## Non-goals
- No AI prompt integration.
- No interactive Blender desktop or remote desktop.
- No production-ready vegetation, buildings or crop models.
- No paid cloud service or production deployment.
- No claim of visual parity with the reference image.

## Acceptance criteria
1. Manual GitHub Actions workflow completes.
2. Logs include FORGEMESH_GENERATION_OK.
3. Artifact contains non-empty BLEND, GLB and PNG files.
4. GLB opens in Blender and loads in Three.js without fatal errors.
5. Render visibly shows island body, terraces, canal and crop plots.
6. Generated binaries are not committed to Git.

## Risks
- Ubuntu's packaged Blender version can change.
- GitHub Actions minutes and runner capacity are quota-limited.
- Initial output is a blockout and requires visual iteration.
