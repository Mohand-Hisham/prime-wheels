import { photosOf } from "@/lib/photos";

/** The model families, in the order the shop shows them. */
export const lines = ["911", "718", "Taycan", "Panamera", "Cayenne", "Macan", "918"] as const;
export type Line = (typeof lines)[number];

export const categories = ["Coupe", "Convertible", "Sedan", "SUV"] as const;
export type Category = (typeof categories)[number];

export const powertrains = ["Petrol", "Electric", "Plug-in hybrid"] as const;

export type Car = {
  id: string;
  /** Without "Porsche", which every car in the shop is. */
  name: string;
  tagline: string;
  line: Line;
  category: Category;
  powertrain: (typeof powertrains)[number];
  year: number;
  /** US list price in the car's year. */
  price: number;
  image: string;
  /** Power in hp, torque in lb-ft, 0-60 mph in seconds, top speed in mph. */
  specs: { hp: number; torque: number; zeroSixty: number; topSpeed: number };
  /** Electric driving range in miles, for fully electric cars. */
  range?: number;
  description: string;
  highlights: string[];
  badge?: string;
};

const photo = (id: string) => photosOf(id)[0].src;

const list: Omit<Car, "image">[] = [
  {
    id: "porsche-911-turbo-s",
    name: "911 Turbo S",
    tagline: "0 to 60 before you finish this line",
    line: "911",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2021,
    price: 203500,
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
  },
  {
    id: "porsche-911-gt3-rs",
    name: "911 GT3 RS",
    tagline: "Built by the racing department",
    line: "911",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2019,
    price: 187500,
    specs: { hp: 520, torque: 346, zeroSixty: 3.0, topSpeed: 193 },
    description:
      "The RS of the 991 generation, with a flat-six that spins to 9,000 rpm and air intakes cut into the rear wings. Loud, stiff and brilliant on the right road.",
    highlights: [
      "4.0-litre flat-six, no turbo",
      "9,000 rpm red line",
      "Rear-wheel drive",
      "Seven-speed PDK",
      "Fixed carbon rear wing",
      "Centre-lock wheels",
    ],
    badge: "Track",
  },
  {
    id: "porsche-taycan-turbo-s",
    name: "Taycan Turbo S",
    tagline: "Electric, and still a Porsche",
    line: "Taycan",
    category: "Sedan",
    powertrain: "Electric",
    year: 2020,
    price: 185000,
    specs: { hp: 750, torque: 774, zeroSixty: 2.6, topSpeed: 161 },
    range: 192,
    description:
      "The first electric Porsche. It sits low, turns in like a sports car and pulls away as if someone cut a rope.",
    highlights: [
      "Two electric motors",
      "93.4 kWh battery",
      "All-wheel drive",
      "Two-speed gearbox on the rear axle",
      "Air suspension",
      "Four seats and two boots",
    ],
  },
  {
    id: "porsche-911-carrera-4s",
    name: "911 Carrera 4S",
    tagline: "The all-weather 911",
    line: "911",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2013,
    price: 105630,
    specs: { hp: 400, torque: 325, zeroSixty: 4.3, topSpeed: 185 },
    description:
      "The wide body, a 3.8-litre flat-six without a turbo and grip on all four wheels. The red light bar between the rear lamps tells everyone behind you which one it is.",
    highlights: [
      "3.8-litre flat-six",
      "All-wheel drive",
      "Seven-speed manual or PDK",
      "Wider rear body",
      "Rear light bar",
      "Two small seats in the back",
    ],
  },
  {
    id: "porsche-718-cayman-gt4",
    name: "718 Cayman GT4",
    tagline: "The engine in the middle, a manual in your hand",
    line: "718",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2020,
    price: 99200,
    specs: { hp: 414, torque: 309, zeroSixty: 4.2, topSpeed: 188 },
    description:
      "Mid-engined, manual and built for corners. The flat-six has no turbo, and the fixed rear wing does real work.",
    highlights: [
      "4.0-litre flat-six, no turbo",
      "Six-speed manual",
      "Rear-wheel drive",
      "Fixed rear wing",
      "Suspension from the 911 GT3",
      "Two seats, two boots",
    ],
  },
  {
    id: "porsche-panamera-turbo",
    name: "Panamera Turbo",
    tagline: "Four real seats, one Porsche",
    line: "Panamera",
    category: "Sedan",
    powertrain: "Petrol",
    year: 2017,
    price: 146900,
    specs: { hp: 550, torque: 567, zeroSixty: 3.6, topSpeed: 190 },
    description:
      "A big boot, room for four adults and a V8 that treats a motorway like a runway. It is the family car for people who don't want to stop driving a Porsche.",
    highlights: [
      "4.0-litre twin-turbo V8",
      "All-wheel drive",
      "Eight-speed PDK",
      "Air suspension",
      "Rear wing that unfolds",
      "Five-door body",
    ],
  },
  {
    id: "porsche-cayenne-turbo-coupe",
    name: "Cayenne Turbo Coupe",
    tagline: "The big one, with a lower roof",
    line: "Cayenne",
    category: "SUV",
    powertrain: "Petrol",
    year: 2020,
    price: 130100,
    specs: { hp: 541, torque: 567, zeroSixty: 3.7, topSpeed: 178 },
    description:
      "A Cayenne with a V8 and a roof that slopes like a 911's. It gives up a little boot space and gets a lot more attitude.",
    highlights: [
      "4.0-litre twin-turbo V8",
      "All-wheel drive",
      "Eight-speed automatic",
      "Fixed glass roof",
      "Rear spoiler that extends",
      "Air suspension",
    ],
  },
  {
    id: "porsche-macan-s",
    name: "Macan S",
    tagline: "Easy to park, hard to leave parked",
    line: "Macan",
    category: "SUV",
    powertrain: "Petrol",
    year: 2019,
    price: 58600,
    specs: { hp: 348, torque: 354, zeroSixty: 5.1, topSpeed: 157 },
    description:
      "The smaller SUV, and the one that feels most like a sports car. Room for five and their weekend bags, on roads you would pick for a 911.",
    highlights: [
      "3.0-litre turbocharged V6",
      "All-wheel drive",
      "Seven-speed PDK",
      "Full-width rear light bar",
      "10.9-inch touchscreen",
      "Seats five",
    ],
  },
  {
    id: "porsche-718-spyder",
    name: "718 Spyder",
    tagline: "Take the roof off, find a mountain",
    line: "718",
    category: "Convertible",
    powertrain: "Petrol",
    year: 2020,
    price: 96300,
    specs: { hp: 414, torque: 309, zeroSixty: 4.2, topSpeed: 187 },
    description:
      "The engine and chassis of the Cayman GT4 with a light fabric roof that you fold away by hand. Change gear yourself and listen.",
    highlights: [
      "4.0-litre flat-six, no turbo",
      "Six-speed manual",
      "Rear-wheel drive",
      "Fabric roof you stow by hand",
      "Suspension from the 911 GT3",
      "Two seats",
    ],
  },
  {
    id: "porsche-cayman-s",
    name: "Cayman S",
    tagline: "The first Cayman, and still one of the sweetest",
    line: "718",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2006,
    price: 58900,
    specs: { hp: 295, torque: 251, zeroSixty: 5.1, topSpeed: 171 },
    description:
      "The car that started the line that is now called 718. Small, light and balanced, with the flat-six right behind your back.",
    highlights: [
      "3.4-litre flat-six",
      "Mid-engined",
      "Rear-wheel drive",
      "Six-speed manual",
      "Hydraulic steering",
      "Boots at both ends",
    ],
  },
  {
    id: "porsche-911-turbo-930",
    name: "911 Turbo",
    tagline: "The first 911 to wear the word Turbo",
    line: "911",
    category: "Coupe",
    powertrain: "Petrol",
    year: 1976,
    price: 25880,
    specs: { hp: 234, torque: 246, zeroSixty: 4.9, topSpeed: 156 },
    description:
      "Known to everyone as the 930. Wide arches, a big flat rear spoiler and power that arrives all at once.",
    highlights: [
      "3.0-litre turbocharged flat-six",
      "Rear-wheel drive",
      "Four-speed manual",
      "Flared arches",
      "Whale-tail rear spoiler",
      "Air-cooled",
    ],
    badge: "Classic",
  },
  {
    id: "porsche-918-spyder",
    name: "918 Spyder",
    tagline: "Leaves in silence, arrives very loudly",
    line: "918",
    category: "Convertible",
    powertrain: "Plug-in hybrid",
    year: 2015,
    price: 845000,
    specs: { hp: 887, torque: 944, zeroSixty: 2.5, topSpeed: 214 },
    description:
      "Porsche made 918 of them. A racing V8 and two electric motors share the work, and the roof comes off in two panels.",
    highlights: [
      "4.6-litre V8 and two electric motors",
      "All-wheel drive",
      "Seven-speed PDK",
      "Carbon-fibre body",
      "Removable roof panels",
      "918 built",
    ],
    badge: "Rare",
  },
];

export const cars: Car[] = list.map((car) => ({ ...car, image: photo(car.id) }));

/** The dearest car costs a little less, so this is the end of the price filters. */
export const maxCarPrice = 850_000;

export const getCar = (id: string) => cars.find((c) => c.id === id);

export const fullName = (car: Car) => `Porsche ${car.name}`;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number) => usd.format(n);
