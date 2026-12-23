# PrimeWheels

A responsive web storefront for modern performance and luxury cars. Visitors can browse and compare real models, build their own car in a 3D configurator, and go through a demo checkout.

**Live demo:** https://prime-wheels.mohandhisham4-b15.workers.dev/

> This is a portfolio project. The car data is a local dataset and the checkout is a UI demo. No payment is processed and no card data leaves the browser.

## Features

- **3D configurator:** build the PW One in real time. 13 paints in four finishes, three wheel designs, calipers, roof, glass, leather, drivetrain, battery and extras. Price and technical data update with every choice, the doors open, and you can look around inside the cabin. Each build has its own link.
- **Catalog and search:** browse all models and filter by brand, segment and price, with keyword search.
- **Sorting:** order results by price or power.
- **Car detail pages:** headline specs (power, torque, 0-60 time, top speed), description and price for each model.
- **Compare:** put several cars next to each other across specs, category, brand and price.
- **Favorites and cart:** saved to `localStorage`, so they survive a page reload.
- **Checkout flow:** order review with fees and total, form validation and a confirmation screen.
- **Support and account pages:** contact page and a demo account summary.
- **Responsive design** for mobile, tablet and desktop.

## How it is built

| Area | Technology |
| --- | --- |
| Framework | React 19 with TanStack Start (server-side rendering) |
| Routing | TanStack Router, file-based routes in `src/routes` |
| Language | TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui components on Radix UI |
| 3D | three.js with React Three Fiber and drei, loaded only on the configurator page |
| Data | Typed local dataset in `src/lib/cars.ts` |
| State | React Context store with `localStorage` persistence (`src/lib/store.tsx`) |
| Build tool | Vite 7 |
| Hosting | Cloudflare Workers (`wrangler.jsonc`) |

## Project structure

```
src/
  components/   Header, footer, car card and shadcn/ui primitives
    configurator/   3D scene: car, materials, wheels, studio lighting, shadow, camera
  lib/          Car data, cart and favorites store, helpers
    configurator/   Options and prices (options.ts), price and spec rules (build.ts)
  routes/       index, browse, cars.$carId, configure, compare, favorites, checkout, account, support
  server.ts     SSR entry with a branded error page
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
- Car photos from [Unsplash](https://unsplash.com/license). PrimeWheels is not affiliated with any of the brands shown.

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
