# Bulan Purnama

Open Bulan.blend in Blender 5.2 to edit the stage. Geometry is grouped by material. The camera is offset for the home page. The studio uses a separate perspective camera, real-time lighting and a reflective floor.

To regenerate the original scene from the project root with Blender's bpy 5.2.6 Python package, run the following commands. The first command overwrites the editable file, so save any manual edits separately.

```
python art/bulan.py
npx @gltf-transform/cli meshopt art/bulan.glb public/models/bulan.glb
node -e "require('sharp')('art/bulan.png').webp({quality:94}).toFile('public/images/site/bulan.webp')"
```

For a manual export select glTF Binary with Custom Properties enabled. Keep material names and the Fire object's halos property for the colour controls and candle glows. Export meshes without cameras or lights. The studio preview is a browser screenshot.
