import pwOne from "@/assets/pw-one.jpg";
import { photosOf } from "@/lib/photos";
import {
  BASE_PRICE,
  CONFIGURABLE_CAR_ID,
  batteries,
  drivetrains,
} from "@/lib/configurator/options";

export const categories = ["Coupe", "Sedan", "SUV", "Hatchback"] as const;
export type Category = (typeof categories)[number];

export const powertrains = ["Petrol", "Electric", "Plug-in hybrid"] as const;

export type Car = {
  id: string;
  name: string;
  tagline: string;
  brand: string;
  category: Category;
  powertrain: (typeof powertrains)[number];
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
  /** Has a full 3D model, so it can be built to order on the build page. */
  buildable?: boolean;
  /** Our own design rather than a real car. */
  concept?: boolean;
};

const photo = (id: string) => photosOf(id)[0].src;

export const cars: Car[] = [
  {
    id: "porsche-911-turbo-s",
    name: "911 Turbo S",
    tagline: "0 to 60 before you finish this line",
    brand: "Porsche",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2021,
    price: 203500,
    image: photo("porsche-911-turbo-s"),
    specs: { hp: 640, torque: 590, zeroSixty: 2.6, topSpeed: 205 },
    description:
      "A twin-turbo flat-six behind the rear axle, all-wheel drive and launch control that works every time. As calm on a school run as it is violent on an empty road.",
    highlights: [
      "3.7-litre twin-turbo flat-six",
      "All-wheel drive",
      "Eight-speed PDK",
      "Rear-axle steering",
      "Ceramic brakes",
      "Active front and rear spoilers",
    ],
    buildable: true,
  },
  {
    id: "audi-rs7",
    name: "RS 7 Sportback",
    tagline: "Quiet until you ask it not to be",
    brand: "Audi",
    category: "Sedan",
    powertrain: "Petrol",
    year: 2021,
    price: 114000,
    image: photo("audi-rs7"),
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
    buildable: true,
  },
  {
    id: "mclaren-720s",
    name: "720S",
    tagline: "The fastest car we list",
    brand: "McLaren",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2018,
    price: 284745,
    image: photo("mclaren-720s"),
    specs: { hp: 710, torque: 568, zeroSixty: 2.8, topSpeed: 212 },
    description:
      "A carbon-fibre tub, doors that take part of the roof with them and 710 hp behind your head. Surprisingly easy to drive slowly.",
    highlights: [
      "4.0-litre twin-turbo V8",
      "Carbon-fibre structure",
      "Dihedral doors",
      "Active rear wing",
      "Linked hydraulic suspension",
      "Seven-speed dual-clutch",
    ],
    buildable: true,
  },
  {
    id: "range-rover-sport",
    name: "Range Rover Sport",
    tagline: "Mud on Saturday, opera on Sunday",
    brand: "Land Rover",
    category: "SUV",
    powertrain: "Petrol",
    year: 2017,
    price: 80650,
    priceNote: "List price of the V8 Supercharged. This one has custom bumpers and vents.",
    image: photo("range-rover-sport"),
    specs: { hp: 510, torque: 461, zeroSixty: 5.0, topSpeed: 140 },
    description:
      "A supercharged V8 in a big, comfortable SUV that can still wade through a river. This one wears a custom body kit with deeper bumpers and wide vents.",
    highlights: [
      "5.0-litre supercharged V8",
      "Permanent four-wheel drive",
      "Air suspension",
      "Custom bumpers and side vents",
      "Black contrast roof",
      "Seats five",
    ],
    buildable: true,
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
    image: photo("nissan-gt-r"),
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
    buildable: true,
  },
  {
    id: "porsche-718-cayman-gt4",
    name: "718 Cayman GT4",
    tagline: "Three pedals, 8,000 rpm",
    brand: "Porsche",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2020,
    price: 99200,
    image: photo("porsche-718-cayman-gt4"),
    specs: { hp: 414, torque: 309, zeroSixty: 4.2, topSpeed: 188 },
    description:
      "Mid-engined and manual, with a fixed wing that does real work. The 4.0-litre flat-six has no turbo and no filter between you and the noise.",
    highlights: [
      "4.0-litre flat-six",
      "Six-speed manual",
      "Mid-engined",
      "Fixed rear wing",
      "Rear-wheel drive",
      "Two seats",
    ],
    buildable: true,
  },
  {
    id: "tesla-model-3",
    name: "Model 3 Long Range",
    tagline: "322 miles on a charge",
    brand: "Tesla",
    category: "Sedan",
    powertrain: "Electric",
    year: 2020,
    price: 46990,
    image: photo("tesla-model-3"),
    specs: { hp: 425, torque: 376, zeroSixty: 4.4, topSpeed: 145 },
    range: 322,
    description:
      "The electric sedan that made the case for everyone else. Dual motors, a single central screen and enough range for a long weekend.",
    highlights: [
      "Dual-motor all-wheel drive",
      "322-mile EPA range",
      "Glass roof",
      "15-inch centre screen",
      "Over-the-air updates",
      "Front and rear storage",
    ],
    buildable: true,
  },
  {
    id: "bmw-m3",
    name: "M3",
    tagline: "The sports sedan the others copy",
    brand: "BMW",
    category: "Sedan",
    powertrain: "Petrol",
    year: 2015,
    price: 62000,
    image: photo("bmw-m3"),
    specs: { hp: 425, torque: 406, zeroSixty: 4.1, topSpeed: 155 },
    description:
      "Four doors, five seats and a twin-turbo straight-six that pulls from anywhere. Rear-wheel drive and a six-speed manual, the way an M3 should be.",
    highlights: [
      "3.0-litre twin-turbo straight-six",
      "Rear-wheel drive",
      "Six-speed manual",
      "Active M differential",
      "Bonnet power dome",
      "Seats five",
    ],
    buildable: true,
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
    image: photo("volvo-s90"),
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
    buildable: true,
  },
  {
    id: "mercedes-amg-gt-r",
    name: "GT R",
    tagline: "Long bonnet, short temper",
    brand: "Mercedes-AMG",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2020,
    price: 162900,
    image: photo("mercedes-amg-gt-r"),
    specs: { hp: 577, torque: 516, zeroSixty: 3.5, topSpeed: 198 },
    description:
      "The engine sits behind the front axle and the driver sits almost on the rear one. Active aerodynamics and nine-stage traction control do the rest.",
    highlights: [
      "4.0-litre twin-turbo V8",
      "Rear-wheel drive",
      "Active aerodynamics",
      "Nine-stage traction control",
      "Rear-axle steering",
      "Seven-speed dual-clutch",
    ],
    buildable: true,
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
    image: photo("pagani-zonda"),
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
    buildable: true,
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
    image: photo("mercedes-e-class"),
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
    buildable: true,
  },
  {
    id: "chevrolet-camaro-ss",
    name: "Camaro SS",
    tagline: "V8 for under $40,000",
    brand: "Chevrolet",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2018,
    price: 37000,
    image: photo("chevrolet-camaro-ss"),
    specs: { hp: 455, torque: 455, zeroSixty: 4.0, topSpeed: 165 },
    description:
      "A 6.2-litre V8 and rear-wheel drive, for the price of a well-equipped hatchback. The best value for power in our range.",
    highlights: [
      "6.2-litre V8",
      "Rear-wheel drive",
      "Brembo front brakes",
      "Eight-speed automatic available",
      "Driver mode selector",
      "Seats four",
    ],
    badge: "Best value",
    buildable: true,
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
    image: photo("honda-e"),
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
    buildable: true,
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
    image: photo("mini-cooper-s"),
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
    buildable: true,
  },
];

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
  buildable: true,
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
