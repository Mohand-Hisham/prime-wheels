# 3D model credits

All models are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), except the
Range Rover Sport: that one, the adapted `range-rover-sport.glb` and the pictures made from it
(`public/renders/cars/range-rover-sport`) are under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Real cars

| File                         | Model                                                                                                        | Author                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `audi-rs7.glb`               | [Audi RS7](https://sketchfab.com/3d-models/54001647c1084605aad7525370d93bb8)                                 | [Pisano Industries](https://sketchfab.com/PisanoIndustries) |
| `pagani-zonda.glb`           | [Pagani Zonda C12](https://sketchfab.com/3d-models/de954b33bc8e4552903f98941ae41be2)                         | [jpo1703](https://sketchfab.com/jpo1703)                    |
| `volvo-s90.glb`              | [Volvo S90 Recharge (Free)](https://sketchfab.com/3d-models/9462b07c10244fd4a28d86846dc9e3a9)                | [lazercar](https://sketchfab.com/lazercar)                  |
| `nissan-gt-r.glb`            | [Nissan GT-R 2008](https://sketchfab.com/3d-models/c8cd27c3c8cf4e2d86da031f1e98f8c8)                         | [PolyTigr](https://sketchfab.com/PolyTigr)                  |
| `mercedes-e-class.glb`       | [Mercedes E Class W212](https://sketchfab.com/3d-models/119c5e10733142b197aa53b86f6aeb04)                    | [Peter_D](https://sketchfab.com/better_peter)               |
| `honda-e.glb`                | [FREE // Honda E (Detailed Interior) 2021](https://sketchfab.com/3d-models/814cf3f8cfd64594b1c4f96e873c3cef) | [Alex Murias](https://sketchfab.com/Xlay3D)                 |
| `mini-cooper-s.glb`          | [Mini Cooper S](https://sketchfab.com/3d-models/f4eaecb588254bfabf295fedfdf01775)                            | [kowalski_30](https://sketchfab.com/kowalski_30)            |
| `mclaren-720s.glb`           | [Mclaren 720s](https://sketchfab.com/3d-models/ac20678eb5fc451a98de7ae6b42e66c7)                             | [Andrew Deltoro](https://sketchfab.com/AndrewDeltoro)       |
| `porsche-911-turbo-s.glb`    | [Porsche 911 Turbo S](https://sketchfab.com/3d-models/68d8ef218d7e42adbd4425dc43629705)                      | [SeKali](https://sketchfab.com/zh.200.c)                    |
| `porsche-718-cayman-gt4.glb` | [Porsche 718 Cayman GT4](https://sketchfab.com/3d-models/ed3df4f78ebf49f0a1dd3cf850beba4e)                   | [SeKali](https://sketchfab.com/zh.200.c)                    |
| `bmw-m3.glb`                 | [BMW M3 Sedan topaz blue car](https://sketchfab.com/3d-models/981462d1149b48628fc3d8d993a3f959)              | [stefrolland](https://sketchfab.com/stefrolland)            |
| `lamborghini-aventador.glb`  | [( FREE ) Lamborghini Aventador LP 700-4](https://sketchfab.com/3d-models/df69d51ba10146f79c8c765810ca2132)   | [Lambo_SC04](https://sketchfab.com/Lambo_SC04)              |
| `tesla-model-3.glb`          | [Tesla Model 3](https://sketchfab.com/3d-models/bcecd9bf5ffe43d7bac744332fc12d82)                            | [David_Holiday](https://sketchfab.com/David_Holiday)        |
| `chevrolet-camaro-ss.glb`    | [Chevrolet Camaro SS 2016](https://sketchfab.com/3d-models/52a8e833445142eebd6e0cae8b72cfc6)                 | [David_Holiday](https://sketchfab.com/David_Holiday)        |
| `range-rover-sport.glb`      | [2016 Custom Land Rover Range Rover Sport](https://sketchfab.com/3d-models/54b717eea6ab44f9820736cbbc4dd566) | [K E N 3DModels](https://sketchfab.com/KEN3DModels)         |

The files were downloaded from [Objaverse](https://huggingface.co/datasets/allenai/objaverse), a public
collection of Sketchfab models that keeps each author's licence. The same models were used to render the
pictures in `public/renders/cars`.

Changes made for Ardenne:

- Cars scaled to their real length, and paint, glass, metal, rubber and leather given new materials
- Colours of paint, wheels, brakes, upholstery and trim can be changed at runtime
- Number plates left blank
- Doors of the Lamborghini swung shut
- Gauge faces drawn for the Mini, which came with blank ones
- Fewer triangles, geometry compressed with meshopt, textures converted to WebP

The car names and badges belong to their makers. Ardenne is not connected to any of them.

## PW One

`pw-one.glb` is adapted from **Car Concept** by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH,
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Source: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept

Changes made for Ardenne:

- Khronos and 3D Commerce logos removed from the plate, tyres and wheel hubs, and replaced with "PrimeWheels", the name of this site at the time
- Bundled material variants removed (materials are set by the configurator at runtime)
- Geometry compressed with meshopt, textures converted to WebP

## Places

The coast road and the harbour (`public/places`, and the background of the pictures) are 360° photos from
[Poly Haven](https://polyhaven.com), free of copyright (CC0):
[Red Hill Curve](https://polyhaven.com/a/red_hill_curve) and
[Neuer Zollhof](https://polyhaven.com/a/neuer_zollhof).
