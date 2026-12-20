# PrimeWheels

A responsive web storefront for premium electric cars. Visitors can browse a catalog, search and filter it, compare models side by side, save favorites, and go through a demo checkout.

**Live demo:** https://prime-wheels.mohandhisham4-b15.workers.dev/

> This is a portfolio project. The car data is a local dataset and the checkout is a UI demo. No payment is processed and no card data leaves the browser.

## Features

- **Catalog and search:** browse all models and filter by brand, segment and price, with keyword search.
- **Sorting:** order results by price or power.
- **Car detail pages:** headline specs (horsepower, 0-60 time, range, top speed), description and price for each model.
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
| Data | Typed local dataset in `src/lib/cars.ts` |
| State | React Context store with `localStorage` persistence (`src/lib/store.tsx`) |
| Build tool | Vite 7 |
| Hosting | Cloudflare Workers (`wrangler.jsonc`) |

## Project structure

```
src/
  components/   Header, footer, car card and shadcn/ui primitives
  lib/          Car data, cart and favorites store, helpers
  routes/       index, browse, cars.$carId, compare, favorites, checkout, account, support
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

## Author

Mohanad Hisham: [LinkedIn](https://www.linkedin.com/in/mohand-hisham) | [GitHub](https://github.com/Mohand-Hisham)
