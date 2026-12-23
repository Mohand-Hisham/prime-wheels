import gt3 from "@/assets/porsche-911-gt3.jpg";
import spyder from "@/assets/porsche-718-spyder.jpg";
import mclaren from "@/assets/mclaren-720s.jpg";
import amg from "@/assets/mercedes-amg-gt-r.jpg";
import m5 from "@/assets/bmw-m5.jpg";
import rs7 from "@/assets/audi-rs7.jpg";
import model3 from "@/assets/tesla-model-3.jpg";
import xc60 from "@/assets/volvo-xc60.jpg";
import camaro from "@/assets/chevrolet-camaro-ss.jpg";
import pwOne from "@/assets/pw-one.jpg";
import {
  BASE_PRICE,
  CONFIGURABLE_CAR_ID,
  batteries,
  drivetrains,
} from "@/lib/configurator/options";

export const categories = ["Coupe", "Sedan", "SUV", "Convertible"] as const;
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
  image: string;
  /** Power in hp, torque in lb-ft, 0-60 mph in seconds, top speed in mph. */
  specs: { hp: number; torque: number; zeroSixty: number; topSpeed: number };
  /** Electric driving range in miles, for fully electric cars. */
  range?: number;
  description: string;
  highlights: string[];
  badge?: string;
  /** Can be built in the 3D configurator. */
  configurable?: boolean;
};

export const cars: Car[] = [
  {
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
    badge: "Build yours",
    configurable: true,
  },
  {
    id: "porsche-911-gt3",
    name: "911 GT3",
    tagline: "Naturally aspirated, 9,000 rpm",
    brand: "Porsche",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2018,
    price: 143600,
    image: gt3,
    specs: { hp: 500, torque: 339, zeroSixty: 3.2, topSpeed: 197 },
    description:
      "A 4.0-litre flat-six behind the rear axle and a chassis taken almost directly from the race programme. One of the purest road cars Porsche makes.",
    highlights: [
      "4.0-litre flat-six",
      "Rear-wheel drive",
      "Rear-axle steering",
      "Fixed rear wing",
      "Seven-speed PDK",
      "Track-ready suspension",
    ],
  },
  {
    id: "bmw-m5",
    name: "M5",
    tagline: "A family sedan with 600 hp",
    brand: "BMW",
    category: "Sedan",
    powertrain: "Petrol",
    year: 2018,
    price: 102600,
    image: m5,
    specs: { hp: 600, torque: 553, zeroSixty: 3.2, topSpeed: 155 },
    description:
      "Four doors, a full-size boot and a twin-turbo V8. All-wheel drive for grip, with a rear-drive mode for when you want none of it.",
    highlights: [
      "4.4-litre twin-turbo V8",
      "Switchable all-wheel drive",
      "Eight-speed automatic",
      "Adaptive suspension",
      "Carbon-fibre roof",
      "Seats five",
    ],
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
    image: model3,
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
    image: rs7,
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
    id: "mercedes-amg-gt-r",
    name: "GT R",
    tagline: "Long bonnet, short temper",
    brand: "Mercedes-AMG",
    category: "Coupe",
    powertrain: "Petrol",
    year: 2020,
    price: 162900,
    image: amg,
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
  },
  {
    id: "volvo-xc60",
    name: "XC60 T8 R-Design",
    tagline: "The sensible one, with 400 hp",
    brand: "Volvo",
    category: "SUV",
    powertrain: "Plug-in hybrid",
    year: 2019,
    price: 60550,
    image: xc60,
    specs: { hp: 400, torque: 472, zeroSixty: 4.9, topSpeed: 131 },
    description:
      "A calm Scandinavian family SUV that plugs in for short electric trips and still pulls hard when both power sources work together.",
    highlights: [
      "Turbo and supercharged petrol engine",
      "Electric rear axle",
      "All-wheel drive",
      "Plugs in at home",
      "Panoramic roof",
      "Seats five",
    ],
  },
  {
    id: "porsche-718-spyder",
    name: "718 Spyder",
    tagline: "Roof down, revs up",
    brand: "Porsche",
    category: "Convertible",
    powertrain: "Petrol",
    year: 2020,
    price: 96300,
    image: spyder,
    specs: { hp: 414, torque: 309, zeroSixty: 4.2, topSpeed: 187 },
    description:
      "Mid-engined, manual and open to the sky. The 4.0-litre flat-six has no turbo and no filter between you and the noise.",
    highlights: [
      "4.0-litre flat-six",
      "Six-speed manual",
      "Mid-engined",
      "Lightweight fabric roof",
      "Rear-wheel drive",
      "Two seats",
    ],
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
    image: mclaren,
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
    image: camaro,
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
  },
];

export const brands = [...new Set(cars.map((c) => c.brand))];

export const maxCarPrice = 300_000;

export const getCar = (id: string) => cars.find((c) => c.id === id);

/** "Porsche 911 GT3", but not "PrimeWheels PW One". */
export const fullName = (car: Car) => (car.configurable ? car.name : `${car.brand} ${car.name}`);

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number) => usd.format(n);
