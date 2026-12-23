# 3D model credits

All models are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Real cars

| File                   | Model                                                                                                        | Author                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `audi-rs7.glb`         | [Audi RS7](https://sketchfab.com/3d-models/54001647c1084605aad7525370d93bb8)                                 | [Pisano Industries](https://sketchfab.com/PisanoIndustries) |
| `pagani-zonda.glb`     | [Pagani Zonda C12](https://sketchfab.com/3d-models/de954b33bc8e4552903f98941ae41be2)                         | [jpo1703](https://sketchfab.com/jpo1703)                    |
| `volvo-s90.glb`        | [Volvo S90 Recharge (Free)](https://sketchfab.com/3d-models/9462b07c10244fd4a28d86846dc9e3a9)                | [lazercar](https://sketchfab.com/lazercar)                  |
| `nissan-gt-r.glb`      | [Nissan GT-R 2008](https://sketchfab.com/3d-models/c8cd27c3c8cf4e2d86da031f1e98f8c8)                         | [PolyTigr](https://sketchfab.com/PolyTigr)                  |
| `mercedes-e-class.glb` | [Mercedes E Class W212](https://sketchfab.com/3d-models/119c5e10733142b197aa53b86f6aeb04)                    | [Peter_D](https://sketchfab.com/better_peter)               |
| `honda-e.glb`          | [FREE // Honda E (Detailed Interior) 2021](https://sketchfab.com/3d-models/814cf3f8cfd64594b1c4f96e873c3cef) | [Alex Murias](https://sketchfab.com/Xlay3D)                 |
| `mini-cooper-s.glb`    | [Mini Cooper S](https://sketchfab.com/3d-models/f4eaecb588254bfabf295fedfdf01775)                            | [kowalski_30](https://sketchfab.com/kowalski_30)            |

The files were downloaded from [Objaverse](https://huggingface.co/datasets/allenai/objaverse), a public
collection of Sketchfab models that keeps each author's licence. The same models were used to render the
pictures in `public/renders/cars`.

Changes made for PrimeWheels:

- Cars scaled to their real length, and paint, glass, metal, rubber and leather given new materials
- Colours of paint, wheels, brakes, upholstery and trim can be changed at runtime
- Number plates left blank
- Gauge faces drawn for the Mini, which came with blank ones
- Fewer triangles, geometry compressed with meshopt, textures converted to WebP

The car names and badges belong to their makers. PrimeWheels is not connected to any of them.

## PW One

`pw-one.glb` is adapted from **Car Concept** by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH,
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Source: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept

Changes made for PrimeWheels:

- Khronos and 3D Commerce logos removed from the plate, tyres and wheel hubs, and replaced with PrimeWheels lettering
- Bundled material variants removed (materials are set by the configurator at runtime)
- Geometry compressed with meshopt, textures converted to WebP
