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
