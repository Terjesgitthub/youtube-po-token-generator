
# OpenSCAD — quick automation

Goal: render parametric models headless and surface STL files via Home Assistant.

Render command (example):

```bash
openscad -o output/model.stl -D "width=40;height=20" model.scad
```

Recommendation:

- Keep reusable parameterized `.scad` files under `scad/`.
- Use a small runner on the greenbox (e.g., `scripts/openscad-render.sh`) that accepts parameters and writes to `output/exports/`.

Home Assistant integration:

- Create input_number controls (sliders) in HA and call a webhook or shell_command that runs the render script with those values.

Security: output STLs can be published to a local Samba share or downloaded from HA; do not expose to the public internet.
