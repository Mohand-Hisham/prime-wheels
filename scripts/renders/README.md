# Photoreal renders

The configurator pictures in `public/renders` are path-traced with Blender's Cycles engine, then
mixed in the browser (see `src/lib/configurator/renders.ts`).

Each view is saved as a few layers: the car in black, the same car in light grey, every wheel on
its own, a carbon roof, light grey leather and so on. Light adds up, so any colour can be worked
out from the black and the grey version. That covers every build with about 20 files per view.

| File          | What it does                                                                 |
| ------------- | ---------------------------------------------------------------------------- |
| `geometry.ts` | Exports the wheel and tyre shapes from the app, so 3D view and renders match |
| `car.py`      | Loads a base car and sets up paint, glass, rubber and metal                  |
| `real.py`     | Loads the Porsches and gives them the same materials                         |
| `screens.py`  | Draws the dials and displays for the cabins                                  |
| `export.py`   | Writes a real car as a glTF file for the live 3D view                        |
| `slim.mjs`    | Makes that file small enough for the web                                     |
| `env.py`      | Builds the courtyard (paving, brick fins), sun, sky, camera and film curve   |
| `scenes.py`   | The camera positions and the day, night and studio lighting                  |
| `places.py`   | Puts the car into a real 360° photo, which is also its light and reflections |
| `live.py`     | Writes the same places for the live 3D view                                  |
| `passes.py`   | Renders every layer of a view                                                |
| `swatch.py`   | Renders the paint and leather swatches                                       |
| `collect.py`  | Copies finished renders into the app and lists them in `renders.json`        |

## Run it

1. Install Blender as a Python module (Python 3.13): `pip install bpy==5.3.1 pillow numpy`
2. Create `scripts/renders/work` and put these files in it:
   - `car.glb`: [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept)
   - `spruit_sunrise_1k.hdr` and `moonless_golf_1k.hdr`: [Poly Haven](https://polyhaven.com/hdris)
3. From the project root, export the shapes:
   `node_modules/vite/node_modules/.bin/esbuild scripts/renders/geometry.ts --bundle --platform=node --alias:@=./src --outfile=scripts/renders/work/geometry.cjs && node scripts/renders/work/geometry.cjs scripts/renders/work/geometry.json`
4. `python scripts/renders/swatch.py`, then `python scripts/renders/passes.py day:front studio:wheel ...`
   (scene, colon, view). One view takes 4 to 8 minutes on four processor cores.
5. `python scripts/renders/collect.py`

## The real cars

1. Download the models listed in `public/models/CREDITS.md` into `scripts/renders/work`, named as in
   the `file` entries of `real.py`.
2. Render views with the car's id added: `python scripts/renders/passes.py day:front:porsche-macan-s`.
   Two at a time fit in 15 GB of memory.
3. `python scripts/renders/collect.py`. A place can be picked for a car once all of its
   outside pictures there are ready.
4. The other wheel shapes are added to finished views, as extra layers:
   `python scripts/renders/passes.py wheels:day:front:porsche-macan-s`, then `collect.py` again. The shapes
   come from `src/components/configurator/wheels.ts`, so run the export in step 3 above after a change.
5. For the live 3D view, run `python scripts/renders/export.py porsche-macan-s`, then `slim.mjs` on the
   result. The top of `slim.mjs` shows how.

## The places

The coast road and the harbour are 360° photos from [Poly Haven](https://polyhaven.com) (CC0):
[Red Hill Curve](https://polyhaven.com/a/red_hill_curve) and
[Neuer Zollhof](https://polyhaven.com/a/neuer_zollhof). `places.py` lays the photo on the ground
around the car as background and road, and lights the car with the same photo, so sun, sky and
reflections match.

1. Put the photo and its light in `scripts/renders/work/places`. The top of `places.py` lists the files.
2. Render as above with the place as scene: `python scripts/renders/passes.py coast:front:porsche-macan-s`.
3. For the live 3D view, run `python scripts/renders/live.py`. It writes `public/places` and `places.json`.

## The cabins

The views from inside are `driver` and `seats`, and are only rendered on the coast road:
`python scripts/renders/passes.py coast:seats:porsche-panamera-4s`. The 911 Turbo S and the
911 Carrera 4S get their cabin from a second model (`CABIN_992` and `CABIN_991` in `real.py`).
For sitting inside in live 3D they have a second file:
`python scripts/renders/export.py porsche-911-turbo-s:cabin`, then `slim.mjs`.

The Cayenne, Macan and 718 have no usable cabin. The app shows their colours in the cabin of
another Porsche (`cabinFrom` in `real-cars.ts`) and says so.

If you change the film curve in `env.py`, change `CURVE` and `TOE` in `compositor.ts` as well.
