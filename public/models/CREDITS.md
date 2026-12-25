# 3D model credits

All models are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), except the
911 Carrera 4S: that one, the adapted `porsche-911-carrera-4s.glb` and the pictures made from it
(`public/renders/cars/porsche-911-carrera-4s`) are under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

| File                            | Model                                                                                                 | Author                                               |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `porsche-911-turbo-s.glb`       | [Porsche 911 Turbo S](https://sketchfab.com/3d-models/68d8ef218d7e42adbd4425dc43629705)               | [SeKali](https://sketchfab.com/zh.200.c)             |
| `porsche-911-carrera-4s.glb`    | [(FREE) Porsche 911 Carrera 4S](https://sketchfab.com/3d-models/d01b254483794de3819786d93e0e1ebf)     | [Lionsharp Studios](https://sketchfab.com/lionsharp) |
| `porsche-911-gt3-rs.glb`        | [2018 Porsche 911 GT3 RS Weissach](https://sketchfab.com/3d-models/dbc39a3eb046493fbaedba80b06ba30d)  | [890244234](https://sketchfab.com/890244234)         |
| `porsche-911-turbo-930.glb`     | [FREE 1975 Porsche 911 (930) Turbo](https://sketchfab.com/3d-models/8568d9d14a994b9cae59499f0dbed21e) | [Lionsharp Studios](https://sketchfab.com/lionsharp) |
| `porsche-718-cayman-gt4.glb`    | [Porsche 718 Cayman GT4](https://sketchfab.com/3d-models/ed3df4f78ebf49f0a1dd3cf850beba4e)            | [SeKali](https://sketchfab.com/zh.200.c)             |
| `porsche-cayman-s.glb`          | [Porsche Cayman S](https://sketchfab.com/3d-models/37406df07eba477e898806606ccfeb5e)                  | [David_Holiday](https://sketchfab.com/David_Holiday) |
| `porsche-taycan-turbo-s.glb`    | [2020 Porsche Taycan](https://sketchfab.com/3d-models/875072396ef541e3b106152e6dea6978)               | [martin002](https://sketchfab.com/martin002)         |
| `porsche-panamera-4s.glb`       | [Porsche Panamera 4S](https://sketchfab.com/3d-models/6c8fe385b7d047a0a3290521a5c84bf9)               | [Kapi9526](https://sketchfab.com/Kapi9526)           |
| `porsche-cayenne-gts-coupe.glb` | [2020 Porsche Cayenne GTS Coupe](https://sketchfab.com/3d-models/5bae7080e6e14151a8f74b14573fd8cb)    | [tonielpro520](https://sketchfab.com/tonielpro520)   |
| `porsche-macan-s.glb`           | [2020 Porsche Macan](https://sketchfab.com/3d-models/14e73d3348d44fabb01ced4aa60c7db6)                | [tonielpro520](https://sketchfab.com/tonielpro520)   |

The Panamera, Cayenne and Macan were downloaded from Sketchfab, the others from [Objaverse](https://huggingface.co/datasets/allenai/objaverse), a public
collection of Sketchfab models that keeps each author's licence. The same models were used to render the
pictures in `public/renders/cars`.

Two cars had no cabin of their own, so theirs comes from another model of the same car. Both are
CC BY 4.0. The cabins are in the pictures from inside, and in the files ending in `-cabin.glb`.

| Cabin of the   | Model                                                                                                      | Author                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 911 Turbo S    | [Porsche 911 with interior](https://sketchfab.com/3d-models/877b1bc1739f4a2bb65d62fd7ffd9f75)              | [n.brizitskaya](https://sketchfab.com/n.brizitskaya) |
| 911 Carrera 4S | [2015 - Porsche 911 Carrera S, Mid-Poly](https://sketchfab.com/3d-models/4cef7c1e22ab40fd937507eae9a62cd8) | [chiwei2333](https://sketchfab.com/chiwei2333)       |

The author of the second one says it reworks an older model that is no longer online, so the terms
of that older model could not be checked.

Changes made for Ardenne:

- Cars scaled to their real length, and paint, glass, metal, rubber and leather given new materials
- Colours of paint, wheels, brakes, upholstery and trim can be changed at runtime
- Number plates left blank or taken off, and the Panamera's tow bar taken off
- Front wheels of the 911 Carrera 4S and the 911 Turbo turned straight
- Windscreen, glass roof and rear window of the Taycan separated from the body and made of glass
- Dials and displays redrawn (`scripts/renders/screens.py`)
- Fewer triangles, geometry compressed with meshopt, textures converted to WebP

The car names and badges belong to Porsche. Ardenne is not connected to Porsche.

## Film

`public/film` is cut from
[Two Porsche 911 Targa driving as viewed from FPV drone](https://commons.wikimedia.org/wiki/File:Two_Porsche_911_Targa_driving_as_viewed_from_FPV_drone.webm)
by SE FPV, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). It is real drone footage.
Changes: three parts joined into a loop, played at half speed, slightly sharpened, and number plates
blurred. The version for phones is cropped to follow the car.

## Places

The coast road and the harbour (`public/places`, and the background of the pictures) are
360° photos from [Poly Haven](https://polyhaven.com), free of copyright (CC0):
[Red Hill Curve](https://polyhaven.com/a/red_hill_curve) and
[Neuer Zollhof](https://polyhaven.com/a/neuer_zollhof).
