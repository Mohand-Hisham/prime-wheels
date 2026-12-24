# PrimeWheels

A responsive web storefront for modern performance and luxury cars. Visitors can browse and compare fifteen real models, save favorites, build every one of them to order, and go through a demo checkout.

**Live demo:** https://prime-wheels.mohandhisham4-b15.workers.dev/

> This is a portfolio project. The car data is a local dataset and the checkout is a UI demo. No payment is processed and no card data leaves the browser.

## Features

- **Catalog and search:** browse all models and filter by brand, body style, powertrain and price, with keyword search.
- **Sorting:** order results by price or power.
- **Car detail pages:** headline specs (power, torque, 0-60 time, top speed), description and price for each model.
- **Compare:** put several cars next to each other across specs, category, brand and price.
- **Favorites and cart:** saved to `localStorage`, so they survive a page reload.
- **Checkout flow:** order review with fees and total, form validation and a confirmation screen.
- **Support and account pages:** contact page and a demo account summary.
- **Car configurator:** every car can be built to order. Pick the paint, wheel shape and colour, brake calipers, roof, glass, interior, version and extras, and the picture, price and technical data follow every choice. Compare with the standard car, look closer, search the options, save builds, share them by link and put several in the cart.
  - Fifteen real cars, from a 1964 Mini Cooper S to a McLaren 720S. Each one is a full 3D model, rendered from up to eight angles.
  - Real places: the cars stand in 360° photos of a coast road and a harbour, and are lit by those same photos.
  - A live 3D view to walk around the car, sit in the driver's seat and switch on the lights.
- **Responsive design** for mobile, tablet and desktop.

## How it is built

| Area       | Technology                                                                          |
| ---------- | ----------------------------------------------------------------------------------- |
| Framework  | React 19 with TanStack Start (server-side rendering)                                |
| Routing    | TanStack Router, file-based routes in `src/routes`                                  |
| Language   | TypeScript                                                                          |
| Styling    | Tailwind CSS v4, shadcn/ui components on Radix UI                                   |
| Pictures   | Blender Cycles render layers (`scripts/renders`), mixed in the browser with WebGL 2 |
| 3D         | three.js with React Three Fiber and drei, loaded only when the 360° view opens      |
| Data       | Typed local dataset in `src/lib/cars.ts`                                            |
| State      | React Context store with `localStorage` persistence (`src/lib/store.tsx`)           |
| Build tool | Vite 7                                                                              |
| Hosting    | Cloudflare Workers (`wrangler.jsonc`)                                               |

## Project structure

```
src/
  components/   Header, footer, car card and shadcn/ui primitives
    configurator/   Picture stage, option cards, compositor and the 360° view
  lib/          Car data, cart and favorites store, helpers
    configurator/   What each car offers (catalog.ts, real-cars.ts, options.ts), price and spec rules (build.ts), render layers (renders.ts)
  routes/       index, browse, cars.$carId, configure, compare, favorites, checkout, account, support
  server.ts     SSR entry with a branded error page
scripts/renders/  Blender scripts that produce the pictures
```

## Run it locally

```bash
git clone https://github.com/Mohand-Hisham/prime-wheels.git
cd prime-wheels
npm install
npm run dev
```

Build for production with `npm run build`, and preview the build with `npm run preview`.

## Credits

- 3D cars by [Pisano Industries](https://sketchfab.com/3d-models/54001647c1084605aad7525370d93bb8), [jpo1703](https://sketchfab.com/3d-models/de954b33bc8e4552903f98941ae41be2), [lazercar](https://sketchfab.com/3d-models/9462b07c10244fd4a28d86846dc9e3a9), [PolyTigr](https://sketchfab.com/3d-models/c8cd27c3c8cf4e2d86da031f1e98f8c8), [Peter_D](https://sketchfab.com/3d-models/119c5e10733142b197aa53b86f6aeb04), [Alex Murias](https://sketchfab.com/3d-models/814cf3f8cfd64594b1c4f96e873c3cef), [kowalski_30](https://sketchfab.com/3d-models/f4eaecb588254bfabf295fedfdf01775), [Andrew Deltoro](https://sketchfab.com/3d-models/ac20678eb5fc451a98de7ae6b42e66c7), [SeKali](https://sketchfab.com/3d-models/68d8ef218d7e42adbd4425dc43629705), [SeKali](https://sketchfab.com/3d-models/ed3df4f78ebf49f0a1dd3cf850beba4e), [stefrolland](https://sketchfab.com/3d-models/981462d1149b48628fc3d8d993a3f959), [SimonStrikesBack](https://sketchfab.com/3d-models/2c21b97ff3dc4fc3b1ef9e4bb0164318), [David_Holiday](https://sketchfab.com/3d-models/bcecd9bf5ffe43d7bac744332fc12d82), [David_Holiday](https://sketchfab.com/3d-models/52a8e833445142eebd6e0cae8b72cfc6), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and [K E N 3DModels](https://sketchfab.com/3d-models/54b717eea6ab44f9820736cbbc4dd566), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Models and changes are listed in `public/models/CREDITS.md`.
- Places and sky lighting in the renders from [Poly Haven](https://polyhaven.com/hdris) (CC0).
- Car photos from [Unsplash](https://unsplash.com/license). The Volvo S90 is a render, and two photos are from Wikimedia Commons: the [Zonda](https://commons.wikimedia.org/wiki/File:Pagani_Zonda_C12.jpg) by Y. Leclercq ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) and the [Mini](https://commons.wikimedia.org/wiki/File:1964_Austin_Mini_Cooper_S.jpg) by Dave Hamster ([CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped). PrimeWheels is not affiliated with any of the brands shown. Option prices are examples.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
