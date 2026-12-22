# 3D Model Attribution

- `sculpted-lounge-chair.glb` — Adapted from **Modern Arm Chair 01** (`modern_arm_chair_01`) on [Poly Haven](https://polyhaven.com/a/modern_arm_chair_01), with woven fabric micro-detail maps from **Wool Boucle** (`wool_boucle`) on [Poly Haven](https://polyhaven.com/a/wool_boucle).
  - **Base Model Author:** Vibrant Nordic (via Poly Haven)
  - **Fabric Detail Maps:** Poly Haven (`wool_boucle` normal and roughness maps)
  - **License:** [Creative Commons Zero v1.0 Universal (CC0 1.0)](https://creativecommons.org/publicdomain/zero/1.0/legalcode) — free to use, modify, and distribute for commercial and non-commercial purposes without attribution restrictions.
  - **Modifications & Optimization:**
    - Re-centered geometry on the X/Z axes and grounded the chair feet cleanly at `Y = 0`.
    - Replaced the original black leather material with muted olive-green wool-linen upholstery (`#807C5C` midtone with `wool_boucle` normal/roughness detail and `KHR_materials_sheen`).
    - Deepened the oak wood frame diffuse texture to warm oiled American walnut while preserving grain and dowel details.
    - Packed into a single self-contained binary glTF 2.0 (`.glb`) with embedded WebP PBR textures (`EXT_texture_webp`), **~561 KB** (`574,256` bytes), replacing the previous mismatched `1.53 MB` Khronos `SheenChair` sample asset.
  - **Visual Fidelity Note:** This model is a close CC0 approximation (matching the solid walnut frame, exposed timber arms/legs, angled backrest, and muted olive-green woven seat and back cushions), not an exact CAD scan of the AI-generated catalog plate.

- `contemporary-sofa.glb` — Adapted from **Sofa** (`sofa`) by **KJPakal** on [Sketchfab](https://sketchfab.com/3d-models/sofa-9a8b2caf923e408bb67dbca4aaa248fc), with woven fabric micro-detail maps from **Wool Boucle** (`wool_boucle`) on [Poly Haven](https://polyhaven.com/a/wool_boucle).
  - **Original Geometry Creator:** KJPakal (`https://sketchfab.com/KJPakal`)
  - **Original Model License:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
  - **Fabric Detail Maps:** Poly Haven (`wool_boucle` normal and roughness maps, [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/legalcode))
  - **Modifications & Optimization (by FORMA):**
    - Converted coordinate space from Z-up centimeters to Y-up meters, flattened the nested Sketchfab/FBX node hierarchy, centered on X/Z, and grounded at `Y = 0` (`1.722 × 0.743 × 0.637 m`, preserving natural proportions).
    - Removed baked `COLOR_0` vertex colors that darkened cushion piping/borders.
    - Adapted upholstery to Warm Ivory (`#F5F2EC`) bouclé using `wool_boucle` normal/roughness detail (`KHR_texture_transform`) and `KHR_materials_sheen`, and adapted the wood plinth base to matte oiled American walnut.
    - Embedded all textures as WebP (`EXT_texture_webp`) in a single binary GLB (`1,973,552` bytes / ~`1.88 MiB`).
