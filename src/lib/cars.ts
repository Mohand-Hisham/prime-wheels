import pwOne from "@/assets/pw-one.jpg";
import {
  BASE_PRICE,
  CONFIGURABLE_CAR_ID,
  batteries,
  drivetrains,
} from "@/lib/configurator/options";

export const categories = ["Sedan", "Coupe", "Hatchback"] as const;
export type Category = (typeof categories)[number];

export type Car = {
  id: string;
  name: string;
  tagline: string;
  brand: string;
  category: Category;
  powertrain: "Petrol" | "Electric" | "Plug-in hybrid";
  year: number;
  price: number;
  /** Where the price comes from, when it is not a US list price. */
  priceNote?: string;
  image: string;
  /** Power in hp, torque in lb-ft, 0-60 mph in seconds, top speed in mph. */
  specs: { hp: number; torque: number; zeroSixty: number; topSpeed: number };
  /** Electric driving range in miles, for fully electric cars. */
  range?: number;
  description: string;
  highlights: string[];
  badge?: string;
  /** Our own design rather than a real car. */
  concept?: boolean;
};

/** The standard car in the courtyard, drawn by the same renderer as the build page. */
const posterFor = (id: string) => `/renders/cars/${id}/poster.jpg`;

const all: Car[] = [
  {
    id: "audi-rs7",
    name: "RS 7 Sportback",
    tagline: "Quiet until you ask it not to be",
    brand: "Audi",
    category: "Sedan",
    powertrain: "Petrol",
    year: 2021,
    price: 114000,
    image: posterFor("audi-rs7"),
    specs: { hp: 591, torque: 590, zeroSixty: 3.5, topSpeed: 155 },
    description:
      "A long, low five-door with a twin-turbo V8 and quattro all-wheel drive. Comfortable all day, and very fast when the road clears.",
    highlights: [
      "4.0-litre twin-turbo V8",
      "Quattro all-wheel drive",
      "Rear-axle steering",
      "Air suspension",
      "Matrix LED headlights",
      "Five-door body",
    ],
  },
  {
    id: "pagani-zonda",
    name: "Zonda C12",
    tagline: "Where Pagani began",
    brand: "Pagani",
    category: "Coupe",
    powertrain: "Petrol",
    year: 1999,
    price: 280000,
    priceNote: "About what it cost new.",
    image: posterFor("pagani-zonda"),
    specs: { hp: 394, torque: 420, zeroSixty: 4.2, topSpeed: 185 },
    description:
      "The first Pagani. A carbon-fibre tub, an AMG V12 in the middle and four exhaust pipes in a ring at the back. Only five were made with the 6.0-litre engine.",
    highlights: [
      "6.0-litre AMG V12",
      "Carbon-fibre structure",
      "Rear-wheel drive",
      "Six-speed manual",
      "Quad centre exhaust",
      "Seats two",
    ],
    badge: "Rare",
  },
  {
    id: "volvo-s90",
    name: "S90 Recharge T8",
    tagline: "Calm, quick and plugged in",
    brand: "Volvo",
    category: "Sedan",
    powertrain: "Plug-in hybrid",
    year: 2021,
    price: 60050,
    image: posterFor("volvo-s90"),
    specs: { hp: 400, torque: 472, zeroSixty: 4.6, topSpeed: 112 },
    description:
      "A long, quiet sedan that covers the daily drive on electricity and the weekend on petrol. The cabin is the reason to buy it: real wood, crystal gear selector and some of the best seats made.",
    highlights: [
      "400 hp plug-in hybrid",
      "21 miles on electricity",
      "All-wheel drive",
      "Crystal gear selector",
      "Open-pore wood trim",
      "Seats five",
    ],
  },
  {
    id: "nissan-gt-r",
    name: "GT-R Premium",
    tagline: "The one they call Godzilla",
    brand: "Nissan",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2009,
    price: 79090,
    image: posterFor("nissan-gt-r"),
    specs: { hp: 480, torque: 430, zeroSixty: 3.5, topSpeed: 193 },
    description:
      "A hand-built twin-turbo V6, clever all-wheel drive and a screen full of gauges. It embarrassed cars at three times the price when it arrived, and it still does.",
    highlights: [
      "3.8-litre twin-turbo V6",
      "Rear-mounted dual-clutch gearbox",
      "All-wheel drive",
      "Brembo brakes",
      "Performance data screen",
      "Seats four",
    ],
  },
  {
    id: "mercedes-e-class",
    name: "E 350 4MATIC",
    tagline: "The sensible choice, done properly",
    brand: "Mercedes-Benz",
    category: "Sedan",
    powertrain: "Petrol",
    year: 2014,
    price: 54400,
    image: posterFor("mercedes-e-class"),
    specs: { hp: 302, torque: 273, zeroSixty: 6.6, topSpeed: 130 },
    description:
      "The E-Class that will outlast most of the cars around it. A smooth V6, all-wheel drive and a cabin where every switch is where you expect it to be.",
    highlights: [
      "3.5-litre V6",
      "4MATIC all-wheel drive",
      "Seven-speed automatic",
      "LED headlights",
      "Burl walnut trim",
      "Seats five",
    ],
  },
  {
    id: "honda-e",
    name: "e Advance",
    tagline: "A small car with five screens",
    brand: "Honda",
    category: "Hatchback",
    powertrain: "Electric",
    year: 2021,
    price: 41000,
    priceNote: "It was never sold in the US, so this is a guide based on the UK price.",
    image: posterFor("honda-e"),
    specs: { hp: 152, torque: 232, zeroSixty: 8.3, topSpeed: 90 },
    range: 131,
    description:
      "Round lights, cameras instead of door mirrors and a dashboard that is one long screen above a shelf of wood. It turns on a coin and makes every city street more fun.",
    highlights: [
      "Rear-wheel drive",
      "131-mile WLTP range",
      "Camera door mirrors",
      "Full-width screens",
      "Sofa-style cloth seats",
      "Tight turning circle",
    ],
  },
  {
    id: "mini-cooper-s",
    name: "Cooper S 1275",
    tagline: "Won the Monte Carlo Rally, fits any space",
    brand: "Mini",
    category: "Hatchback",
    powertrain: "Petrol",
    year: 1964,
    price: 45000,
    priceNote: "A classic has no list price, so this is our estimate.",
    image: posterFor("mini-cooper-s"),
    specs: { hp: 76, torque: 79, zeroSixty: 11.2, topSpeed: 97 },
    description:
      "Three metres long, four seats and a rally trophy cabinet. The original Cooper S is slow on paper and quicker than you would believe on a narrow road.",
    highlights: [
      "1,275 cc A-series engine",
      "Front-wheel drive",
      "Four-speed manual",
      "Front disc brakes",
      "Chrome bumpers and grille",
      "Seats four",
    ],
    badge: "Classic",
  },
];

// Its last pictures are still being rendered.
export const cars = all.filter((c) => c.id !== "volvo-s90");

/** Our own concept. Not in the shop, but carts and links from before still lead to it. */
const concept: Car = {
  id: CONFIGURABLE_CAR_ID,
  name: "PW One",
  tagline: "Our own concept, built the way you want it",
  brand: "PrimeWheels",
  category: "Coupe",
  powertrain: "Electric",
  year: 2027,
  price: BASE_PRICE,
  image: pwOne,
  specs: {
    hp: drivetrains[0].hp,
    torque: drivetrains[0].torque,
    zeroSixty: drivetrains[0].zeroSixty,
    topSpeed: drivetrains[0].topSpeed,
  },
  range: batteries[0].range,
  description:
    "A mid-size electric coupe concept. Choose the drivetrain, paint, wheels, brakes and interior in 3D, and watch the price and performance change with every choice.",
  highlights: [
    "13 paints in four finishes",
    "Three wheel designs",
    "Up to 871 hp",
    "Up to 413 miles of range",
    "Leather in six colours",
    "Seven optional extras",
  ],
  badge: "Concept",
  concept: true,
};

export const brands = [...new Set(cars.map((c) => c.brand))];

export const maxCarPrice = 300_000;

export const getCar = (id: string) => [...cars, concept].find((c) => c.id === id);

/** "Audi RS7", but not "PrimeWheels PW One". */
export const fullName = (car: Car) => (car.concept ? car.name : `${car.brand} ${car.name}`);

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number) => usd.format(n);
