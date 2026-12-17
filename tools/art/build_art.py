"""Regenerates every sprite in src/assets/temple and src/assets/ui.

    python -m pip install numpy pillow
    python tools/art/build_art.py
"""
import json
import os
import sys
from PIL import Image

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import nature  # noqa: E402
import people  # noqa: E402
import props  # noqa: E402
import temple  # noqa: E402
import ui  # noqa: E402
from px import pack  # noqa: E402

OUT = os.path.join(HERE, '..', '..', 'src', 'assets')
T, U = os.path.join(OUT, 'temple'), os.path.join(OUT, 'ui')
os.makedirs(T, exist_ok=True)
os.makedirs(U, exist_ok=True)


def save(im, *path):
    im.save(os.path.join(*path), optimize=True)


flora, mats = nature.build()
sprites = {**flora, **temple.build(), **props.build()}
atlas, meta = pack({k: v.img() for k, v in sprites.items()})
save(atlas, T, 'temple_atlas.png')
with open(os.path.join(T, 'temple_atlas.json'), 'w') as f:
    json.dump(meta, f, separators=(',', ':'))

# 256px ground swatches laid out 3x2 for the terrain composer
grid = Image.new('RGB', (768, 512))
for i, k in enumerate(('forest', 'grass', 'dirt', 'flag', 'plaza', 'cobble')):
    grid.paste(mats[k].img().convert('RGB'), (i % 3 * 256, i // 3 * 256))
save(grid, T, 'ground_materials.png')
save(mats['water'].img().convert('RGB'), T, 'water.png')
save(mats['fall'].img().convert('RGB'), T, 'waterfall.png')
save(people.sheet(), T, 'explorer.png')

save(people.portrait(), U, 'portrait.png')
for k, im in ui.build().items():
    save(im, U, k + '.png')
for k, im in ui.icons(sprites).items():
    save(im, U, 'icon_' + k + '.png')
print('atlas', atlas.size, len(sprites), 'sprites')
