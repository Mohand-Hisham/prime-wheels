import { cars, fullName, getCar } from "@/lib/cars";
import type { Catalog } from "./catalog";
import type { Drivetrain, Extra, Paint, PaintFinish, Swatch } from "./options";

/**
 * The options for the real cars. Each one is a full 3D model of the real thing, rendered by
 * scripts/renders, so everything offered here can be seen from every side.
 * Paint names and engines are Porsche's own. Screen colours are close matches, and the option
 * prices are examples for this demo.
 */

const paint = (
  id: string,
  name: string,
  finish: PaintFinish,
  color: string,
  price: number,
): Paint => ({ id, name, finish, color, price });

const swatch = (id: string, name: string, color: string, price = 0): Swatch => ({
  id,
  name,
  color,
  price,
});

const extra = (
  group: Extra["group"],
  id: string,
  name: string,
  detail: string,
  price: number,
  effect: Pick<Extra, "weightDelta" | "zeroSixtyDelta" | "topSpeedDelta"> = {},
): Extra => ({ group, id, name, detail, price, ...effect });

const privacyGlass = (price: number): Swatch[] => [
  swatch("clear", "Light tint", "#9fb0b3"),
  swatch("privacy", "Dark tint", "#0c0f11", price),
];

const calipers = {
  yellow: swatch("yellow", "Yellow", "#e2a900"),
  red: swatch("red", "Red", "#b80a0a"),
  black: swatch("black", "Black", "#0d0d0e"),
  blue: swatch("blue", "Blue", "#0a5fb5"),
};
const caliperChoices = (first: keyof typeof calipers, price: number) => [
  calipers[first],
  ...Object.values(calipers)
    .filter((c) => c !== calipers[first])
    .map((c) => ({ ...c, price })),
];

const leather = {
  black: "#101011",
  red: "#4c0c12",
  beige: "#97805f",
  grey: "#77787a",
  brown: "#4a2a18",
  blue: "#141d33",
  chalk: "#a9a59b",
};
const trimChoices = (price: number): Swatch[] => [
  swatch("black", "High-gloss black", "#0c0c0d"),
  swatch("aluminium", "Brushed aluminium", "#8f9294", price),
  swatch("walnut", "Dark walnut", "#3d2415", price * 2),
  swatch("silver", "GT Silver", "#a9aaa8", price * 2),
];

const designs = {
  five: { name: "five Y-spoke", detail: "Open and sporty, shows off the brakes" },
  mesh: { name: "fifteen-spoke", detail: "Fine, polished-looking spokes" },
  eight: { name: "eight-spoke", detail: "The rally wheel of the sixties" },
};

type Details = Omit<
  Catalog,
  "carId" | "name" | "year" | "basePrice" | "drivetrains" | "wheels" | "calipers" | "note"
> & {
  /** The first one is the car in the catalogue, so its price and figures come from there. */
  engine: { name: string; detail: string; weight: number };
  otherEngines?: Drivetrain[];
  charging?: Pick<Drivetrain, "chargeMinutes" | "chargeKw">;
  /** The wheels the car came with. */
  wheel: string;
  /** Other designs, each with its price. They have to match "wheels" in scripts/renders/real.py. */
  otherWheels: [design: keyof typeof designs, inches: number, price: number][];
  calipers?: Swatch[];
};

function realCar(carId: string, details: Details): Catalog {
  const car = getCar(carId)!;
  const { engine, otherEngines = [], charging, wheel, otherWheels, ...rest } = details;
  return {
    carId,
    name: fullName(car),
    year: car.year,
    basePrice: car.price,
    drivetrains: [
      { id: "standard", ...engine, ...car.specs, price: 0, range: car.range },
      ...otherEngines,
    ].map((d) => ({ ...d, ...charging })),
    wheels: [
      { id: "std", name: wheel, detail: "Standard", design: "std", price: 0 },
      ...otherWheels.map(([design, inches, price]) => ({
        id: design,
        name: `${inches}-inch ${designs[design].name}`,
        detail: designs[design].detail,
        design,
        price,
      })),
    ],
    calipers: [],
    ...rest,
    note: `Ardenne is a demo shop and is not connected to Porsche. Colours on screen are close matches, and option prices are examples. The price of the car is its US list price in ${car.year}.`,
  };
}

/** Finishes for the wheels each car came with. */
const wheelColours = (standard: string, black: number, bronze: number): Swatch[] => [
  swatch("silver", standard, "#c3c6c9"),
  swatch("black", "Gloss Black", "#0b0b0c", black),
  swatch("bronze", "Satin Bronze", "#5e4a36", bronze),
];

const details: Record<string, Details> = {
  "porsche-911-turbo-s": {
    engine: {
      name: "Turbo S",
      detail: "3.7-litre twin-turbo flat-six, all-wheel drive",
      weight: 3636,
    },
    paints: [
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards", "Guards Red", "solid", "#93070b", 0),
      paint("racing", "Racing Yellow", "solid", "#f0b400", 0),
      paint("gt-silver", "GT Silver", "metallic", "#a6a9aa", 0),
      paint("agate", "Agate Grey", "metallic", "#3f4346", 0),
      paint("gentian", "Gentian Blue", "metallic", "#0c2652", 0),
      paint("crayon", "Crayon", "solid", "#a9a89f", 3_270),
      paint("miami", "Miami Blue", "solid", "#0a93b5", 3_270),
      paint("lava", "Lava Orange", "solid", "#c23408", 3_270),
    ],
    defaults: { paint: "gt-silver" },
    roofs: [],
    glass: [],
    wheel: "20 and 21-inch centre-lock",
    otherWheels: [
      ["five", 21, 2_900],
      ["mesh", 21, 3_600],
    ],
    wheelFinishes: wheelColours("Silver", 1_200, 1_600),
    calipers: caliperChoices("yellow", 900),
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Bordeaux red leather", leather.red, 3_830),
      swatch("beige", "Mojave beige leather", leather.beige, 3_830),
      swatch("grey", "Slate grey leather", leather.grey, 3_830),
      swatch("brown", "Truffle brown leather", leather.brown, 5_120),
      swatch("blue", "Graphite blue leather", leather.blue, 5_120),
    ],
    trims: trimChoices(990),
    extras: [
      extra(
        "Performance",
        "exhaust",
        "Sport exhaust",
        "Two oval tailpipes, louder on request",
        3_490,
      ),
      extra("Performance", "chassis", "PASM sport suspension", "Sits 0.4 inches lower", 1_510),
      extra("Comfort", "lift", "Front axle lift", "Raises the nose over kerbs", 2_770),
      extra("Comfort", "audio", "Burmester sound system", "13 speakers, 855 watts", 3_980),
      extra("Assistance", "cruise", "Adaptive cruise control", "Keeps your distance", 2_000),
      extra("Assistance", "night", "Night vision", "Sees people and animals in the dark", 2_540),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Active rear wing", "Matrix LED headlights"] },
      { group: "Interior", items: ["18-way sports seats", "10.9-inch touchscreen"] },
      { group: "Driving", items: ["Ceramic brakes", "Rear-axle steering", "Launch control"] },
    ],
  },
  "porsche-911-carrera-4s": {
    engine: {
      name: "Seven-speed manual",
      detail: "3.8-litre flat-six, all-wheel drive",
      weight: 3186,
    },
    otherEngines: [
      {
        id: "pdk",
        name: "Seven-speed PDK",
        detail: "Dual-clutch automatic with launch control",
        price: 4_080,
        hp: 400,
        torque: 325,
        zeroSixty: 4.1,
        topSpeed: 184,
        weight: 3230,
      },
    ],
    paints: [
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards", "Guards Red", "solid", "#93070b", 0),
      paint("racing", "Racing Yellow", "solid", "#f0b400", 0),
      paint("rhodium", "Rhodium Silver", "metallic", "#a3a5a4", 710),
      paint("agate", "Agate Grey", "metallic", "#3f4346", 710),
      paint("dark-blue", "Dark Blue", "metallic", "#0a1838", 710),
      paint("sapphire", "Sapphire Blue", "metallic", "#0a3a8c", 710),
      paint("mahogany", "Mahogany", "metallic", "#38201a", 710),
      paint("lime-gold", "Lime Gold", "metallic", "#84815a", 3_140),
    ],
    defaults: { paint: "guards" },
    roofs: [],
    glass: [],
    wheel: "20-inch Carrera S",
    otherWheels: [
      ["five", 20, 1_560],
      ["mesh", 20, 2_370],
    ],
    wheelFinishes: wheelColours("Silver", 1_180, 1_500),
    calipers: caliperChoices("red", 800),
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Bordeaux red leather", leather.red, 2_950),
      swatch("beige", "Luxor beige leather", leather.beige, 2_950),
      swatch("grey", "Platinum grey leather", leather.grey, 2_950),
      swatch("brown", "Espresso leather", leather.brown, 3_890),
    ],
    trims: [],
    extras: [
      extra("Performance", "exhaust", "Sport exhaust", "Louder at the press of a button", 2_950),
      extra("Performance", "chassis", "PASM sport suspension", "Sits 0.8 inches lower", 950),
      extra("Performance", "ceramic", "Ceramic brakes", "Lighter discs, yellow calipers", 8_520, {
        weightDelta: -35,
      }),
      extra("Comfort", "sunroof", "Glass sunroof", "Slides over the outside of the roof", 1_990),
      extra("Comfort", "audio", "Burmester sound system", "12 speakers, 821 watts", 5_010),
      extra("Assistance", "cruise", "Adaptive cruise control", "Keeps your distance", 2_490),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Rear light bar", "Bi-xenon headlights"] },
      { group: "Interior", items: ["Sports seats", "7-inch touchscreen"] },
      { group: "Driving", items: ["Adaptive dampers", "Torque vectoring", "Stop-start"] },
    ],
  },
  "porsche-911-gt3-rs": {
    engine: {
      name: "GT3 RS",
      detail: "4.0-litre flat-six, seven-speed PDK, rear-wheel drive",
      weight: 3153,
    },
    paints: [
      paint("lizard", "Lizard Green", "solid", "#459213", 4_220),
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards", "Guards Red", "solid", "#93070b", 0),
      paint("racing", "Racing Yellow", "solid", "#f0b400", 0),
      paint("gt-silver", "GT Silver", "metallic", "#a6a9aa", 710),
      paint("crayon", "Crayon", "solid", "#a9a89f", 3_140),
      paint("miami", "Miami Blue", "solid", "#0a93b5", 4_220),
      paint("lava", "Lava Orange", "solid", "#c23408", 4_220),
    ],
    defaults: { paint: "white" },
    roofs: [],
    glass: privacyGlass(490),
    wheel: "20 and 21-inch centre-lock",
    otherWheels: [
      ["five", 21, 2_900],
      ["mesh", 21, 3_600],
    ],
    wheelFinishes: wheelColours("Silver", 1_200, 1_600),
    calipers: caliperChoices("yellow", 900),
    seatsLabel: "Seat centres",
    seats: [
      swatch("black", "Black Alcantara", leather.black),
      swatch("grey", "Grey Alcantara", leather.grey, 890),
      swatch("red", "Red Alcantara", leather.red, 890),
      swatch("blue", "Blue Alcantara", leather.blue, 890),
    ],
    trims: [
      swatch("lizard", "Lizard Green accents", "#4fae0a"),
      swatch("red", "Guards Red accents", "#93070b"),
      swatch("silver", "GT Silver accents", "#8d9091"),
      swatch("black", "Black accents", "#0d0d0e"),
    ],
    extras: [
      extra("Performance", "chrono", "Chrono package", "Lap timer and Track Precision app", 540),
      extra("Performance", "tank", "Extended range tank", "23.7 gallons instead of 16.9", 140),
      extra("Performance", "clubsport", "Clubsport kit", "Extinguisher and six-point belt", 1_200, {
        weightDelta: 26,
      }),
      extra("Comfort", "lift", "Front axle lift", "Raises the nose over kerbs", 3_490),
      extra("Comfort", "audio", "Bose surround sound", "12 speakers, 555 watts", 1_600),
      extra("Assistance", "lights", "LED headlights", "With cornering lights", 2_700),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Carbon bonnet and wing", "Magnesium roof"] },
      { group: "Interior", items: ["Full bucket seats", "Roll cage", "Fabric door pulls"] },
      { group: "Driving", items: ["Rear-axle steering", "Electronic locking differential"] },
    ],
  },
  "porsche-911-turbo-930": {
    engine: {
      name: "Turbo 3.0",
      detail: "3.0-litre turbocharged flat-six, four-speed manual",
      weight: 2825,
    },
    paints: [
      paint("guards", "Guards Red", "solid", "#93070b", 0),
      paint("white", "Grand Prix White", "solid", "#dcdcd2", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("talbot", "Talbot Yellow", "solid", "#e3b71b", 0),
      paint("orange", "Continental Orange", "solid", "#c4410a", 0),
      paint("silver", "Silver", "metallic", "#a3a6a8", 310),
      paint("ice-green", "Ice Green", "metallic", "#8fae9d", 310),
      paint("copper", "Copper Brown", "metallic", "#5a3a22", 310),
      paint("minerva", "Minerva Blue", "metallic", "#14397a", 310),
    ],
    defaults: { paint: "orange" },
    roofs: [],
    glass: [],
    wheel: "15-inch forged Fuchs",
    otherWheels: [
      ["eight", 15, 240],
      ["mesh", 15, 390],
    ],
    wheelFinishes: wheelColours("Polished", 90, 120),
    // The 3D model has no calipers, so a colour for them would not show.
    calipers: [],
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Burgundy leather", leather.red, 1_450),
      swatch("beige", "Champagne leather", leather.beige, 1_450),
      swatch("brown", "Brown leather", leather.brown, 1_450),
    ],
    trims: [],
    extras: [
      extra("Performance", "diff", "Limited-slip differential", "40 percent lock", 345),
      extra("Comfort", "sunroof", "Electric sunroof", "Steel, slides into the roof", 675),
      extra("Comfort", "seats", "Sports seats", "Higher sides, for the driver", 250),
      extra("Comfort", "radio", "Blaupunkt radio", "With a cassette player", 480),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Whale-tail spoiler", "Flared arches", "Fog lamps"] },
      { group: "Interior", items: ["Leather seats", "Power windows", "Air conditioning"] },
      { group: "Driving", items: ["Vented disc brakes", "Front and rear anti-roll bars"] },
    ],
  },
  "porsche-718-cayman-gt4": {
    engine: {
      name: "Six-speed manual",
      detail: "4.0-litre flat-six, rear-wheel drive",
      weight: 3199,
    },
    otherEngines: [
      {
        id: "pdk",
        name: "Seven-speed PDK",
        detail: "Dual-clutch automatic with launch control",
        price: 3_210,
        hp: 414,
        torque: 317,
        zeroSixty: 3.7,
        topSpeed: 187,
        weight: 3260,
      },
    ],
    paints: [
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards", "Guards Red", "solid", "#93070b", 0),
      paint("racing", "Racing Yellow", "solid", "#f0b400", 0),
      paint("gt-silver", "GT Silver", "metallic", "#a6a9aa", 710),
      paint("agate", "Agate Grey", "metallic", "#3f4346", 710),
      paint("sapphire", "Sapphire Blue", "metallic", "#0a3a8c", 710),
      paint("crayon", "Crayon", "solid", "#a9a89f", 2_580),
      paint("miami", "Miami Blue", "solid", "#0a93b5", 2_580),
    ],
    defaults: { paint: "racing" },
    roofs: [],
    glass: [],
    wheel: "20-inch GT4 light alloy",
    otherWheels: [
      ["five", 20, 1_900],
      ["mesh", 20, 2_600],
    ],
    wheelFinishes: wheelColours("Silver", 1_120, 1_400),
    calipers: caliperChoices("red", 700),
    cabinFrom: "porsche-911-carrera-4s",
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Bordeaux red leather", leather.red, 2_710),
      swatch("grey", "Agate grey leather", leather.grey, 2_710),
      swatch("beige", "Luxor beige leather", leather.beige, 2_710),
    ],
    trims: [],
    extras: [
      extra("Performance", "ceramic", "Ceramic brakes", "Half the weight of iron discs", 8_000, {
        weightDelta: -36,
      }),
      extra("Performance", "bucket", "Full bucket seats", "Carbon-fibre shells", 5_900, {
        weightDelta: -26,
      }),
      extra("Performance", "chrono", "Chrono package", "Lap timer and Track Precision app", 560),
      extra("Comfort", "audio", "Bose surround sound", "10 speakers, 505 watts", 990),
      extra("Comfort", "climate", "Two-zone climate control", "One for each seat", 770),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Fixed rear wing", "Rear diffuser", "LED tail lights"] },
      { group: "Interior", items: ["Alcantara steering wheel", "7-inch touchscreen"] },
      { group: "Driving", items: ["Sits 1.2 inches lower", "Mechanical locking differential"] },
    ],
  },
  "porsche-cayman-s": {
    engine: {
      name: "Six-speed manual",
      detail: "3.4-litre flat-six, rear-wheel drive",
      weight: 2954,
    },
    otherEngines: [
      {
        id: "tiptronic",
        name: "Tiptronic S",
        detail: "Five-speed automatic with buttons on the wheel",
        price: 3_210,
        hp: 295,
        torque: 251,
        zeroSixty: 5.8,
        topSpeed: 166,
        weight: 3042,
      },
    ],
    paints: [
      paint("arctic", "Arctic Silver", "metallic", "#a9acae", 690),
      paint("white", "Carrara White", "solid", "#e2e3e0", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards", "Guards Red", "solid", "#93070b", 0),
      paint("speed", "Speed Yellow", "solid", "#f2b200", 0),
      paint("seal", "Seal Grey", "metallic", "#5b5e60", 690),
      paint("atlas", "Atlas Grey", "metallic", "#3c4247", 690),
      paint("cobalt", "Cobalt Blue", "metallic", "#123c86", 690),
      paint("carmon", "Carmon Red", "metallic", "#4b0b12", 690),
    ],
    defaults: { paint: "speed" },
    roofs: [],
    glass: privacyGlass(300),
    wheel: "18-inch Cayman S",
    otherWheels: [
      ["five", 19, 1_550],
      ["mesh", 19, 2_050],
    ],
    wheelFinishes: wheelColours("Silver", 800, 950),
    calipers: caliperChoices("red", 500),
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("sand", "Sand beige leather", leather.beige, 890),
      swatch("grey", "Stone grey leather", leather.grey, 890),
      swatch("red", "Carrera red leather", leather.red, 1_550),
      swatch("brown", "Cocoa leather", leather.brown, 1_550),
    ],
    trims: [],
    extras: [
      extra("Performance", "chrono", "Sport Chrono package", "The stopwatch on the dash", 920),
      extra("Performance", "pasm", "PASM adaptive dampers", "0.4 inches lower, two modes", 1_990),
      extra("Performance", "ceramic", "Ceramic brakes", "Half the weight of iron discs", 8_150, {
        weightDelta: -35,
      }),
      extra("Comfort", "audio", "Bose surround sound", "10 speakers, 325 watts", 1_390),
      extra("Comfort", "heated", "Heated seats", "For both of you", 410),
      extra("Assistance", "parking", "Parking sensors", "At the rear", 530),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Rear spoiler that rises at 75 mph", "Halogen headlights"] },
      { group: "Interior", items: ["Partial leather seats", "Three round dials"] },
      { group: "Driving", items: ["Stability control", "Red four-piston calipers"] },
    ],
  },
  "porsche-taycan-turbo-s": {
    engine: {
      name: "Turbo S",
      detail: "Two motors, all-wheel drive, two-speed rear gearbox",
      weight: 5060,
    },
    charging: { chargeMinutes: 23, chargeKw: 270 },
    paints: [
      paint("frozen-blue", "Frozen Blue", "metallic", "#9fb6bf", 800),
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("volcano", "Volcano Grey", "metallic", "#4a4d50", 800),
      paint("dolomite", "Dolomite Silver", "metallic", "#a7aaab", 800),
      paint("gentian", "Gentian Blue", "metallic", "#0c2652", 800),
      paint("cherry", "Cherry", "metallic", "#3f0b18", 800),
      paint("mamba", "Mamba Green", "metallic", "#0d4a3a", 800),
      paint("coffee", "Coffee Beige", "metallic", "#6f6253", 800),
      paint("crayon", "Crayon", "solid", "#a9a89f", 3_120),
    ],
    defaults: { paint: "white" },
    roofs: [],
    glass: privacyGlass(490),
    wheel: "21-inch Mission E",
    otherWheels: [
      ["five", 21, 1_800],
      ["mesh", 21, 2_400],
    ],
    wheelFinishes: wheelColours("Silver", 1_200, 1_600),
    calipers: caliperChoices("yellow", 900),
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Bordeaux red leather", leather.red, 1_580),
      swatch("beige", "Atacama beige leather", leather.beige, 1_580),
      swatch("grey", "Slate grey leather-free", leather.grey, 3_150),
      swatch("blue", "Night blue leather", leather.blue, 3_150),
      swatch("chalk", "Chalk leather", leather.chalk, 3_150),
    ],
    trims: [],
    extras: [
      extra("Performance", "sound", "Electric Sport Sound", "A deeper hum, inside and out", 500),
      extra("Performance", "steering", "Rear-axle steering", "Turns tighter in town", 1_620),
      extra("Comfort", "audio", "Burmester 3D sound", "21 speakers, 1,455 watts", 5_810),
      extra("Comfort", "display", "Passenger display", "A screen of their own", 1_130),
      extra("Assistance", "innodrive", "InnoDrive", "Slows down for bends and limits", 3_610),
      extra("Assistance", "night", "Night vision", "Sees people and animals in the dark", 2_420),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Fixed glass roof", "Matrix LED headlights"] },
      { group: "Interior", items: ["16.8-inch curved display", "18-way sports seats"] },
      { group: "Driving", items: ["Ceramic brakes", "Air suspension", "Launch control"] },
    ],
  },
  "porsche-panamera-4s": {
    engine: {
      name: "4S",
      detail: "2.9-litre twin-turbo V6, all-wheel drive",
      weight: 4123,
    },
    paints: [
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("carrara", "Carrara White", "metallic", "#d9dad8", 790),
      paint("jet", "Jet Black", "metallic", "#0b0d10", 790),
      paint("rhodium", "Rhodium Silver", "metallic", "#a3a5a4", 790),
      paint("volcano", "Volcano Grey", "metallic", "#4a4d50", 790),
      paint("agate", "Agate Grey", "metallic", "#3f4346", 790),
      paint("sapphire", "Sapphire Blue", "metallic", "#0a3a8c", 790),
      paint("carmine", "Carmine Red", "solid", "#6d0a14", 3_120),
      paint("chalk", "Chalk", "solid", "#a9a89f", 3_120),
    ],
    defaults: { paint: "white" },
    roofs: [],
    glass: [],
    wheel: "21-inch Panamera SportDesign",
    otherWheels: [
      ["five", 21, 2_300],
      ["mesh", 21, 3_100],
    ],
    wheelFinishes: wheelColours("Silver", 1_200, 1_600),
    calipers: caliperChoices("black", 900),
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Bordeaux red leather", leather.red, 2_620),
      swatch("beige", "Luxor beige leather", leather.beige, 2_620),
      swatch("brown", "Saddle brown leather", leather.brown, 3_410),
      swatch("grey", "Agate grey leather", leather.grey, 2_620),
      swatch("chalk", "Chalk leather", leather.chalk, 4_120),
    ],
    trims: trimChoices(850),
    extras: [
      extra("Performance", "chrono", "Sport Chrono package", "Launch control and a dial", 2_330),
      extra("Performance", "exhaust", "Sport exhaust", "Louder at the press of a button", 2_950),
      extra("Performance", "steering", "Rear-axle steering", "Turns tighter in town", 1_650),
      extra("Comfort", "air", "Air suspension", "Three chambers in every spring", 2_050),
      extra("Comfort", "audio", "Burmester 3D sound", "21 speakers, 1,455 watts", 6_570),
      extra("Comfort", "roof", "Panoramic roof", "Opens over the front seats", 1_780),
      extra("Assistance", "innodrive", "InnoDrive", "Slows down for bends and limits", 3_550),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Rear wing that unfolds", "LED headlights"] },
      { group: "Interior", items: ["12.3-inch touchscreen", "Heated front seats"] },
      { group: "Driving", items: ["Adaptive dampers", "Eight-speed PDK"] },
    ],
  },
  "porsche-cayenne-gts-coupe": {
    engine: {
      name: "GTS",
      detail: "4.0-litre twin-turbo V8, all-wheel drive",
      weight: 4932,
    },
    paints: [
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("carrara", "Carrara White", "metallic", "#d9dad8", 800),
      paint("jet", "Jet Black", "metallic", "#0b0d10", 800),
      paint("dolomite", "Dolomite Silver", "metallic", "#a7aaab", 800),
      paint("quarzite", "Quarzite Grey", "metallic", "#66696b", 800),
      paint("moonlight", "Moonlight Blue", "metallic", "#10203f", 800),
      paint("mahogany", "Mahogany", "metallic", "#38201a", 800),
      paint("carmine", "Carmine Red", "solid", "#6d0a14", 3_150),
      paint("crayon", "Crayon", "solid", "#a9a89f", 3_150),
    ],
    defaults: { paint: "white" },
    roofs: [],
    glass: [],
    wheel: "22-inch GT Design",
    otherWheels: [
      ["five", 22, 1_900],
      ["mesh", 22, 2_600],
    ],
    wheelFinishes: wheelColours("Silver", 1_290, 1_600),
    calipers: caliperChoices("red", 900),
    cabinFrom: "porsche-panamera-4s",
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Bordeaux red leather", leather.red, 2_480),
      swatch("beige", "Mojave beige leather", leather.beige, 2_480),
      swatch("brown", "Truffle brown leather", leather.brown, 3_260),
      swatch("grey", "Slate grey leather", leather.grey, 2_480),
    ],
    trims: trimChoices(790),
    extras: [
      extra("Performance", "steering", "Rear-axle steering", "Turns tighter in town", 1_620),
      extra("Performance", "chassis", "Dynamic Chassis Control", "Stays flat in bends", 3_590),
      extra("Comfort", "air", "Air suspension", "Lowers itself for loading", 2_160),
      extra("Comfort", "audio", "Bose surround sound", "14 speakers, 710 watts", 1_200),
      extra("Comfort", "climate", "Four-zone climate control", "One for each corner", 990),
      extra("Assistance", "night", "Night vision", "Sees people and animals in the dark", 2_540),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Fixed glass roof", "Spoiler that extends", "Black trim"] },
      { group: "Interior", items: ["12.3-inch touchscreen", "Alcantara seat centres"] },
      { group: "Driving", items: ["Sport Chrono package", "Sport exhaust", "Adaptive dampers"] },
    ],
  },
  "porsche-macan-s": {
    engine: {
      name: "Macan S",
      detail: "3.0-litre turbocharged V6, all-wheel drive",
      weight: 4112,
    },
    paints: [
      paint("white", "White", "solid", "#e4e5e3", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("carrara", "Carrara White", "metallic", "#d9dad8", 700),
      paint("jet", "Jet Black", "metallic", "#0b0d10", 700),
      paint("dolomite", "Dolomite Silver", "metallic", "#a7aaab", 700),
      paint("volcano", "Volcano Grey", "metallic", "#4a4d50", 700),
      paint("night", "Night Blue", "metallic", "#0b1830", 700),
      paint("sapphire", "Sapphire Blue", "metallic", "#0a3a8c", 700),
      paint("mamba", "Mamba Green", "metallic", "#0d4a3a", 700),
      paint("miami", "Miami Blue", "solid", "#0a93b5", 3_120),
      paint("crayon", "Crayon", "solid", "#a9a89f", 3_120),
    ],
    defaults: { paint: "black" },
    roofs: [],
    glass: [],
    wheel: "20-inch five-spoke",
    otherWheels: [
      ["five", 21, 1_800],
      ["mesh", 21, 2_400],
    ],
    wheelFinishes: wheelColours("Silver", 900, 1_200),
    calipers: caliperChoices("black", 600),
    cabinFrom: "porsche-panamera-4s",
    seats: [
      swatch("black", "Black leather", leather.black),
      swatch("red", "Garnet red leather", leather.red, 2_010),
      swatch("beige", "Luxor beige leather", leather.beige, 2_010),
      swatch("grey", "Agate grey leather", leather.grey, 2_010),
    ],
    trims: trimChoices(650),
    extras: [
      extra("Performance", "chrono", "Sport Chrono package", "Launch control and a dial", 1_360),
      extra("Performance", "exhaust", "Sport exhaust", "Louder at the press of a button", 2_930),
      extra("Comfort", "air", "Air suspension", "0.6 inches lower on the road", 2_750),
      extra("Comfort", "audio", "Bose surround sound", "14 speakers, 665 watts", 990),
      extra("Comfort", "roof", "Panoramic roof", "Glass over both rows", 1_670),
      extra("Assistance", "cruise", "Adaptive cruise control", "Keeps your distance", 1_360),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Rear light bar", "LED headlights"] },
      { group: "Interior", items: ["10.9-inch touchscreen", "Eight-way sport seats"] },
      { group: "Driving", items: ["Seven-speed PDK", "Traction management"] },
    ],
  },
};

export const realCars: Catalog[] = cars
  .filter((c) => c.id in details)
  .map((c) => realCar(c.id, details[c.id]));
