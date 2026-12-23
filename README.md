# PrimeWheels

A responsive web storefront for modern performance and luxury cars. Visitors can browse and compare real models, build their own car in a photoreal configurator, and go through a demo checkout.

**Live demo:** https://prime-wheels.mohandhisham4-b15.workers.dev/

> This is a portfolio project. The car data is a local dataset and the checkout is a UI demo. No payment is processed and no card data leaves the browser.

## Features

- **Car configurator:** build any car in the shop. Pick its paint, wheel colour, brake calipers, roof, glass, interior, version and extras, and the picture, price and technical data follow every choice. Compare with the standard car, look closer, search the options, save builds, share them by link and put several in the cart.
  - The nine real cars are photographs, split into layers so the paint and parts can change while the light and reflections stay real.
  - The PW One is our own concept, rendered from ten angles by day, at night and in a studio. It also has a live 3D view with opening doors.
- **Catalog and search:** browse all models and filter by brand, segment and price, with keyword search.
- **Sorting:** order results by price or power.
- **Car detail pages:** headline specs (power, torque, 0-60 time, top speed), description and price for each model.
- **Compare:** put several cars next to each other across specs, category, brand and price.
- **Favorites and cart:** saved to `localStorage`, so they survive a page reload.
- **Checkout flow:** order review with fees and total, form validation and a confirmation screen.
- **Support and account pages:** contact page and a demo account summary.
- **Responsive design** for mobile, tablet and desktop.

## How it is built

| Area       | Technology                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| Framework  | React 19 with TanStack Start (server-side rendering)                                                              |
| Routing    | TanStack Router, file-based routes in `src/routes`                                                                |
| Language   | TypeScript                                                                                                        |
| Styling    | Tailwind CSS v4, shadcn/ui components on Radix UI                                                                 |
| Pictures   | Photo layers (`scripts/photos`) and Blender Cycles renders (`scripts/renders`), mixed in the browser with WebGL 2 |
| 3D         | three.js with React Three Fiber and drei, loaded only when the 360° view opens                                    |
| Data       | Typed local dataset in `src/lib/cars.ts`                                                                          |
| State      | React Context store with `localStorage` persistence (`src/lib/store.tsx`)                                         |
| Build tool | Vite 7                                                                                                            |
| Hosting    | Cloudflare Workers (`wrangler.jsonc`)                                                                             |

## Project structure

```
src/
  components/   Header, footer, car card and shadcn/ui primitives
    configurator/   Picture stage, option cards, compositor and the 360° view
  lib/          Car data, cart and favorites store, helpers
    configurator/   What each car offers (catalog.ts, real-cars.ts, options.ts), price and spec rules (build.ts), render layers (renders.ts)
  routes/       index, browse, cars.$carId, configure, compare, favorites, checkout, account, support
  server.ts     SSR entry with a branded error page
scripts/photos/   Scripts that split the photos of the real cars into layers
scripts/renders/  Blender scripts that produce the pictures of the PW One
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

- 3D car adapted from [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) by Eric Chadwick, Darmstadt Graphics Group, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes are listed in `public/models/CREDITS.md`.
- Sky lighting in the renders from [Poly Haven](https://polyhaven.com/hdris) (CC0).
- Car photos from [Unsplash](https://unsplash.com/license). PrimeWheels is not affiliated with any of the brands shown. Option prices are examples.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
