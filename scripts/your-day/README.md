# Your Jewish Day artwork and shop film

Blender (`pip install bpy`) scripts that made `public/art/day/`.
Paths point at the machine they ran on (`/home/claude/shop`); change them first.

- `arts.py`, `geo.py`, `art_render.py`: the three papercut artworks
- `prints.py`: sample prints that hang in the window
- `shop.py`, `room.py`: the shopfront and the gallery wall
- `film.py`, `tone.py`: snow, steam, candles and headlights, cut to MP4

The Jerusalem shop builds on the first (New York) one:

- `jeru.py`: the lane, one lighting pass at a time (lamps, sky, two suns). It reuses parts of `shop.py`.
- `film2.py`: blends the passes into morning, day, dusk and night
- `jall.sh`, `cut.sh`: every render, then every film
