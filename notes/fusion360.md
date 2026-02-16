
# Fusion 360 — minimal interaction tips

Use Fusion for manual edits only. Keep repetitive, parametric work in OpenSCAD.

Tips to reduce mouse/keyboard use:

- Create Fusion scripts (Python) for repetitive tasks and save them in Scripts & Add-Ins.
- Map those scripts to keyboard shortcuts inside Fusion and trigger via Stream Deck (Stream Deck runs macOS Shortcut that sends the keystroke).

Quick example flow:

1. Open model in Fusion.
2. Press Stream Deck button -> triggers Shortcut -> runs keystroke to execute the named macro.

Automation caveat: GUI automation is brittle; prefer well-tested macros inside Fusion.
