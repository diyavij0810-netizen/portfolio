# DV-01 model pipeline (all free tools)

1. **Shape**: Hunyuan3D-2mv (Hugging Face Space `tencent/Hunyuan3D-2mv`, Standard mode, High decoding)
   from the Flow turnaround views: front, back, left (side) and right (mirrored side).
2. **Prep** (Blender 5.x as a Python module, `pip install bpy pillow`):
   `python prep.py hunyuan.glb dv01_prep.glb 45000 9000`
   normalises to 1.7 m, decimates to 45k tris (+ a 9k LOD for the crowds), UV-unwraps, and
   projects the lime trims from the four views into a 2048 albedo (z-buffered so arms don't paint the torso).
3. **Rig + animate**: `python build_rig.py dv01_prep.glb dv01.glb`
   skeleton fitted to the mesh, auto weights, clips Idle / HeadTurn / Nod / Wave / Hang.
4. **Check**: `python preview.py dv01.glb prev/` renders a turnaround + pose sheet (Cycles CPU).

Output goes to `public/models/dv01.glb`.
