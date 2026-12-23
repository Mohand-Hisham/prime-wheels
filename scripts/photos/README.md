# Buildable photos

The real cars in the configurator are photographs. These scripts split each photo into the same kind
of layers as the renders in `scripts/renders`, so the browser can repaint the car, change the wheels,
calipers and roof, and tint the glass (see `src/lib/configurator/renders.ts`).

The idea: what you see on a painted panel is the paint, lit by the scene, plus what the clear coat
reflects. `layers.py` estimates the two separately. The reflections stay, the paint is replaced.
Everything that is not paint keeps its original pixels.

| File                       | What it does                                                       |
| -------------------------- | ------------------------------------------------------------------ |
| `cars.py`                  | Which Unsplash photo each car is                                   |
| `frame.py`                 | Crops the photos to 16:9 around the car, at 3200 by 1800           |
| `cut.py`, `enc.py`         | Cut the car out, and prepare the photo for tracing parts           |
| `spec.py`, `parts.py`      | Where the parts are on each photo, and the script that traces them |
| `layers.py`                | Splits paint from reflections and works out the wheel finishes     |
| `windows.json`, `build.py` | The close-ups, and the script that saves every layer of a car      |
| `collect.py`               | Lists the layers in `src/lib/configurator/photos.json`             |

## Run it

1. `pip install onnxruntime opencv-python-headless pillow numpy`
2. Create `scripts/photos/work` with three folders in it, and run everything from `work`:
   - `src`: the full-size photos, named `<car id>.jpg`
   - `w`: `BiRefNet-general-epoch_244.onnx`, `sam_vit_b_01ec64.encoder.onnx` and
     `sam_vit_b_01ec64.decoder.onnx`, from the [rembg release](https://github.com/danielgatis/rembg/releases/tag/v0.0.0)
   - `out`: empty
3. `python ../frame.py`, then for each car `cut.py`, `enc.py`, `parts.py`, and
   `python ../build.py <car id> ../../../public/renders/cars`
4. `python ../collect.py`

`poster.jpg` in each folder is the standard car, saved with "Save picture" in the configurator. It
shows before any script has run. Make a new one if you change a standard colour or a layer.
