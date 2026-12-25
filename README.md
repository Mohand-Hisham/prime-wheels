# Ardenne

A responsive web storefront for Porsche cars. Visitors can browse and compare twelve real models, save favorites, build seven of them to order, and send a dealer a (demo) request about the ones they like.

**Live demo:** https://ardenne-cars.vercel.app/

> This is a portfolio project. The car data is a local dataset and nothing is for sale. The dealer form is a UI demo: what you type is not sent anywhere and not saved.

## Features

- **Catalog and search:** browse all models and filter by model line, body style, powertrain and price, with keyword search.
- **Sorting:** order results by price or power.
- **Car detail pages:** headline specs (power, torque, 0-60 time, top speed), description and price for each model.
- **Compare:** put several cars next to each other across specs, category, model line and price.
- **Favorites and your selection:** the cars and builds to ask a dealer about, saved to `localStorage`, so they survive a page reload.
- **Contact a dealer:** from a car page, a finished build or the whole selection. Shows each car with its build and price, asks for a test drive, an offer or an answer, checks the form with clear messages, and ends with a summary and a link to Porsche's own dealer search. The old `/checkout` address leads here.
- **Support and account pages:** contact page and a demo account summary.
- **Car configurator:** seven cars can be built to order. Pick the paint, wheel shape and colour, brake calipers, roof, glass, interior, version and extras, and the picture, price and technical data follow every choice. Compare with the standard car, look closer, search the options, save builds, share them by link and take one or several to a dealer.
  - Seven real cars, from a 1976 911 Turbo to a Taycan Turbo S. Each one is a full 3D model, rendered from up to eight angles.
  - Real places: the cars stand in 360° photos of a coast road and a harbour, and are lit by those same photos.
  - A live 3D view to walk around the car, sit in the driver's seat and switch on the lights.
- **Film on the home page:** a 911 Turbo S on a coast road, rendered with the same 3D car and the same real place as the pictures (`scripts/renders/film.py`).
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
| Hosting    | Vercel; also builds for Cloudflare Workers (`wrangler.jsonc`)                       |

## Project structure

```
src/
  components/   Header, footer, car card, dealer form and shadcn/ui primitives
    configurator/   Picture stage, option cards, compositor and the 360° view
  lib/          Car data, selection and favorites store, dealer form rules (enquiry.ts), helpers
    configurator/   What each car offers (catalog.ts, real-cars.ts, options.ts), price and spec rules (build.ts), render layers (renders.ts)
  routes/       index, browse, cars.$carId, configure, compare, favorites, contact-dealer, account, support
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

- 3D cars by [SeKali](https://sketchfab.com/3d-models/68d8ef218d7e42adbd4425dc43629705), [SeKali](https://sketchfab.com/3d-models/ed3df4f78ebf49f0a1dd3cf850beba4e), [890244234](https://sketchfab.com/3d-models/dbc39a3eb046493fbaedba80b06ba30d), [Lionsharp Studios](https://sketchfab.com/3d-models/8568d9d14a994b9cae59499f0dbed21e), [martin002](https://sketchfab.com/3d-models/875072396ef541e3b106152e6dea6978), [David_Holiday](https://sketchfab.com/3d-models/37406df07eba477e898806606ccfeb5e), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and the 911 Carrera 4S by [Lionsharp Studios](https://sketchfab.com/3d-models/d01b254483794de3819786d93e0e1ebf), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Models and changes are listed in `public/models/CREDITS.md`.
- Places and sky lighting in the renders from [Poly Haven](https://polyhaven.com/hdris) (CC0).
- Car photos from [Unsplash](https://unsplash.com/license) and Wikimedia Commons. The photographers and licences are in `src/lib/photos.ts` and at the bottom of every page. Ardenne is not affiliated with Porsche. Option prices are examples.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
