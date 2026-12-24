import { cars, fullName, getCar } from "@/lib/cars";
import type { Catalog } from "./catalog";
import type { Drivetrain, Extra, Paint, PaintFinish, Swatch } from "./options";

/**
 * The options for the real cars. Each one is a full 3D model of the real thing, rendered by
 * scripts/renders, so everything offered here can be seen from every side.
 * Paint names and engines are the makers' own. Screen colours are close matches, and the option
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

const designs = {
  five: { name: "five Y-spoke", detail: "Open and sporty, shows off the brakes" },
  mesh: { name: "fifteen-spoke", detail: "Fine, polished-looking spokes" },
  eight: { name: "eight-spoke", detail: "The rally wheel of the sixties" },
};

type Details = Omit<
  Catalog,
  | "carId"
  | "name"
  | "year"
  | "basePrice"
  | "concept"
  | "drivetrains"
  | "batteries"
  | "wheels"
  | "calipers"
  | "note"
> & {
  /** The first one is the car in the catalogue, so its price and figures come from there. */
  engine: { name: string; detail: string; weight: number };
  otherEngines?: (Omit<Drivetrain, "rangeDelta"> & { range?: number })[];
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
    concept: false,
    drivetrains: [
      { id: "standard", ...engine, ...car.specs, price: 0, rangeDelta: 0, range: car.range },
      ...otherEngines.map((e) => ({ ...e, rangeDelta: 0 })),
    ].map((d) => ({ ...d, ...charging })),
    batteries: [],
    wheels: [
      { id: "std", name: wheel, detail: "Standard", design: "std", price: 0, rangeDelta: 0 },
      ...otherWheels.map(([design, inches, price]) => ({
        id: design,
        name: `${inches}-inch ${designs[design].name}`,
        detail: designs[design].detail,
        design,
        price,
        rangeDelta: 0,
      })),
    ],
    calipers: [],
    ...rest,
    note: `PrimeWheels is a demo shop and is not connected to ${car.brand}. Colours on screen are close matches, and option prices are examples.${car.priceNote ? ` Price of the car: ${car.priceNote.charAt(0).toLowerCase()}${car.priceNote.slice(1)}` : ""}`,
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
    seats: [],
    trims: [],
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
  "mclaren-720s": {
    engine: {
      name: "Performance",
      detail: "4.0-litre twin-turbo V8, rear-wheel drive",
      weight: 3167,
    },
    paints: [
      paint("silica", "Silica White", "solid", "#e3e4e2", 0),
      paint("onyx", "Onyx Black", "solid", "#060607", 0),
      paint("mclaren", "McLaren Orange", "solid", "#e35205", 0),
      paint("azores", "Azores", "metallic", "#c4430a", 4_300),
      paint("glacier", "Glacier White", "pearl", "#dfe2e4", 4_300),
      paint("saros", "Saros", "metallic", "#4a4e52", 4_300),
      paint("belize", "Belize Blue", "metallic", "#06489c", 4_300),
      paint("memphis", "Memphis Red", "metallic", "#8a0711", 4_300),
      paint("aztec", "Aztec Gold", "metallic", "#8f6412", 4_300),
    ],
    defaults: { paint: "mclaren" },
    roofs: [],
    glass: [],
    wheel: "19 and 20-inch lightweight forged",
    otherWheels: [
      ["five", 20, 4_600],
      ["mesh", 20, 5_400],
    ],
    wheelFinishes: wheelColours("Silver", 1_500, 1_900),
    seats: [],
    trims: [],
    extras: [
      extra("Performance", "track", "Track telemetry", "Lap times and three cameras", 5_800),
      extra("Performance", "exhaust", "Sports exhaust", "Lighter and louder", 5_990, {
        weightDelta: -15,
      }),
      extra("Comfort", "lift", "Vehicle lift", "Raises the nose over kerbs", 1_850),
      extra("Comfort", "audio", "Bowers & Wilkins sound", "12 speakers, 1,280 watts", 5_100),
      extra("Assistance", "camera", "360-degree camera", "Shown on the centre screen", 3_110),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Dihedral doors", "Active rear wing", "LED headlights"] },
      { group: "Interior", items: ["Folding driver display", "8-inch touchscreen"] },
      { group: "Driving", items: ["Ceramic brakes", "Variable drift control"] },
    ],
  },
  "range-rover-sport": {
    engine: { name: "V8 Supercharged", detail: "5.0-litre V8, four-wheel drive", weight: 5093 },
    paints: [
      paint("fuji", "Fuji White", "solid", "#e0e1de", 0),
      paint("santorini", "Santorini Black", "metallic", "#08090a", 710),
      paint("corris", "Corris Grey", "metallic", "#43474a", 710),
      paint("indus", "Indus Silver", "metallic", "#a5a8a9", 710),
      paint("loire", "Loire Blue", "metallic", "#0b1c3a", 710),
      paint("firenze", "Firenze Red", "metallic", "#74080f", 710),
      paint("yulong", "Yulong White", "pearl", "#dcdcd6", 1_500),
      paint("aruba", "Aruba", "metallic", "#7d6d58", 710),
    ],
    defaults: { paint: "fuji" },
    roofs: [],
    glass: [],
    wheel: "22-inch ten-twin-spoke",
    otherWheels: [
      ["five", 22, 2_400],
      ["mesh", 22, 3_100],
    ],
    wheelFinishes: wheelColours("Silver", 900, 1_300),
    calipers: caliperChoices("black", 500),
    seats: [],
    trims: [],
    extras: [
      extra("Comfort", "audio", "Meridian surround sound", "19 speakers, 825 watts", 4_150),
      extra("Comfort", "roof", "Sliding panoramic roof", "With a powered blind", 500),
      extra("Comfort", "tow", "Tow package", "Up to 7,716 lb", 900),
      extra(
        "Assistance",
        "drive",
        "Driver assistance",
        "Adaptive cruise, 360-degree camera",
        3_250,
      ),
      extra(
        "Assistance",
        "terrain",
        "All-terrain control",
        "Crawls over anything by itself",
        1_250,
      ),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Custom bumpers", "Black contrast roof", "Xenon headlights"] },
      { group: "Interior", items: ["Heated and cooled front seats", "10-inch touchscreen"] },
      { group: "Driving", items: ["Air suspension", "Terrain Response 2", "Wading sensor"] },
    ],
  },
  "porsche-718-cayman-gt4": {
    engine: { name: "GT4", detail: "4.0-litre flat-six, six-speed manual", weight: 3199 },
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
    seats: [],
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
  "tesla-model-3": {
    engine: { name: "Long Range", detail: "Two motors, all-wheel drive", weight: 4065 },
    charging: { chargeMinutes: 27, chargeKw: 250 },
    paints: [
      paint("white", "Pearl White", "pearl", "#e2e4e4", 0),
      paint("black", "Solid Black", "solid", "#060607", 1_000),
      paint("midnight", "Midnight Silver", "metallic", "#3a3e42", 1_000),
      paint("deep-blue", "Deep Blue", "metallic", "#0b2d6b", 1_000),
      paint("red", "Red Multi-Coat", "metallic", "#8c0812", 2_000),
    ],
    defaults: { paint: "white" },
    roofs: [],
    glass: privacyGlass(400),
    wheel: "19-inch Sport",
    otherWheels: [
      ["five", 19, 1_500],
      ["mesh", 19, 2_100],
    ],
    wheelFinishes: wheelColours("Silver", 700, 950),
    calipers: caliperChoices("black", 350),
    seats: [
      swatch("black", "Black", "#101011"),
      swatch("white", "Black and white", "#c4c3bf", 1_000),
      swatch("grey", "Slate grey", "#4d4f52", 1_000),
    ],
    trims: [
      swatch("wood", "Open-pore wood", "#6b4a30"),
      swatch("ash", "Dark ash", "#1c1714", 300),
      swatch("white", "White", "#bdbcb8", 300),
    ],
    extras: [
      extra(
        "Assistance",
        "fsd",
        "Full self-driving package",
        "Lane changes, parking, summon",
        7_000,
      ),
      extra("Performance", "boost", "Acceleration boost", "0–60 mph half a second quicker", 2_000, {
        zeroSixtyDelta: -0.5,
      }),
      extra("Comfort", "charger", "Wall connector", "Up to 44 miles of range an hour", 500),
      extra("Comfort", "tow", "Tow hitch", "For a small trailer or bikes", 1_000),
      extra("Comfort", "mats", "All-weather mats", "For the cabin and both boots", 225),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Glass roof", "LED headlights", "Flush door handles"] },
      { group: "Interior", items: ["15-inch touchscreen", "14 speakers", "Heated seats"] },
      { group: "Driving", items: ["Autopilot", "Over-the-air updates"] },
    ],
  },
  "bmw-m3": {
    engine: { name: "Six-speed manual", detail: "3.0-litre twin-turbo straight-six", weight: 3540 },
    otherEngines: [
      {
        id: "dct",
        name: "Seven-speed M DCT",
        detail: "Dual-clutch automatic with launch control",
        price: 2_900,
        hp: 425,
        torque: 406,
        zeroSixty: 3.9,
        topSpeed: 155,
        weight: 3595,
      },
    ],
    paints: [
      paint("alpine", "Alpine White", "solid", "#e3e4e3", 0),
      paint("yas", "Yas Marina Blue", "metallic", "#0a63a8", 550),
      paint("sakhir", "Sakhir Orange", "metallic", "#a83208", 550),
      paint("austin", "Austin Yellow", "metallic", "#b59a08", 550),
      paint("silverstone", "Silverstone", "metallic", "#a9aeb3", 550),
      paint("mineral", "Mineral Grey", "metallic", "#3f4245", 550),
      paint("sapphire", "Black Sapphire", "metallic", "#090a0c", 550),
    ],
    defaults: { paint: "alpine" },
    roofs: [],
    glass: privacyGlass(400),
    wheel: "19-inch ten-spoke",
    otherWheels: [
      ["five", 19, 1_200],
      ["mesh", 19, 1_800],
    ],
    wheelFinishes: wheelColours("Silver", 600, 900),
    calipers: caliperChoices("blue", 500),
    seats: [
      swatch("black", "Black Merino leather", "#101011"),
      swatch("silverstone", "Silverstone Merino", "#a3a19c"),
      swatch("sakhir", "Sakhir Orange Merino", "#7a2e0e"),
      swatch("golden", "Golden Brown Merino", "#5a3a22"),
    ],
    trims: [],
    extras: [
      extra("Performance", "ceramic", "Ceramic brakes", "Lighter and tireless", 8_150, {
        weightDelta: -26,
      }),
      extra("Performance", "adaptive", "Adaptive M suspension", "Three settings", 1_000),
      extra("Comfort", "executive", "Executive package", "Heated wheel, head-up display", 4_300),
      extra("Comfort", "audio", "Harman Kardon sound", "16 speakers, 600 watts", 875),
      extra(
        "Assistance",
        "assist",
        "Driver assistance plus",
        "Blind spot and lane warnings",
        1_900,
      ),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Four exhaust pipes", "Xenon headlights"] },
      { group: "Interior", items: ["M sports seats", "8.8-inch screen"] },
      { group: "Driving", items: ["Active M differential", "Compound brakes"] },
    ],
  },
  "lamborghini-aventador": {
    engine: { name: "LP 700-4", detail: "6.5-litre V12, all-wheel drive", weight: 3472 },
    paints: [
      paint("argos", "Arancio Argos", "pearl", "#c23408", 0),
      paint("orion", "Giallo Orion", "pearl", "#e0a800", 0),
      paint("isis", "Bianco Isis", "solid", "#e4e5e3", 0),
      paint("aldebaran", "Nero Aldebaran", "solid", "#060607", 0),
      paint("mars", "Rosso Mars", "solid", "#93070b", 0),
      paint("estoque", "Grigio Estoque", "metallic", "#6d7174", 0),
      paint("cepheus", "Blu Cepheus", "pearl", "#0d5fa8", 6_500),
      paint("ithaca", "Verde Ithaca", "pearl", "#4a9a10", 6_500),
      paint("nemesis", "Nero Nemesis", "matte", "#141415", 13_000),
    ],
    roofs: [],
    glass: [],
    wheel: "19 and 20-inch five Y-spoke",
    otherWheels: [
      ["five", 20, 5_200],
      ["mesh", 20, 6_400],
    ],
    wheelFinishes: wheelColours("Silver", 1_500, 1_900),
    calipers: caliperChoices("red", 1_200),
    seats: [
      swatch("ade", "Nero Ade", "#101011"),
      swatch("leda", "Bianco Leda", "#cfcdc6", 1_800),
      swatch("leonis", "Arancio Leonis", "#a8380c", 1_800),
      swatch("alala", "Rosso Alala", "#6a0a0d", 1_800),
    ],
    trims: [],
    extras: [
      extra("Performance", "exhaust", "Sports exhaust", "The V12, only louder", 6_800),
      extra("Comfort", "seats", "Heated power seats", "Both of them", 3_900),
      extra("Comfort", "audio", "Sensonum sound system", "Made for the shape of the cabin", 4_800),
      extra(
        "Assistance",
        "camera",
        "Parking sensors and camera",
        "Front, rear and a camera",
        4_100,
      ),
      extra("Assistance", "lift", "Front axle lift", "Raises the nose for ramps", 4_500),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Scissor doors", "Movable rear spoiler", "LED running lights"] },
      { group: "Interior", items: ["Digital instruments", "Start button under a red flap"] },
      { group: "Driving", items: ["Carbon-ceramic brakes", "Three driving modes"] },
    ],
  },
  "chevrolet-camaro-ss": {
    engine: { name: "1SS manual", detail: "6.2-litre V8, six-speed manual", weight: 3685 },
    otherEngines: [
      {
        id: "auto",
        name: "1SS automatic",
        detail: "6.2-litre V8, eight-speed automatic",
        price: 1_495,
        hp: 455,
        torque: 455,
        zeroSixty: 4.0,
        topSpeed: 165,
        weight: 3725,
      },
    ],
    paints: [
      paint("red-hot", "Red Hot", "solid", "#93080d", 0),
      paint("summit", "Summit White", "solid", "#e3e4e2", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("silver-ice", "Silver Ice", "metallic", "#a7aaac", 0),
      paint("nightfall", "Nightfall Grey", "metallic", "#45484b", 0),
      paint("hyper", "Hyper Blue", "metallic", "#0b4fae", 395),
      paint("garnet", "Garnet Red", "metallic", "#6a0710", 495),
      paint("crush", "Crush", "solid", "#e0500a", 395),
    ],
    defaults: { paint: "red-hot" },
    roofs: [],
    glass: privacyGlass(300),
    wheel: "20-inch five-split-spoke",
    otherWheels: [
      ["five", 20, 900],
      ["mesh", 20, 1_300],
    ],
    wheelFinishes: wheelColours("Silver", 500, 700),
    seats: [
      swatch("black", "Jet Black cloth", "#101011"),
      swatch("ash", "Medium Ash Grey", "#6c6e70"),
      swatch("adrenaline", "Adrenaline Red leather", "#5c0a0e", 995),
      swatch("kalahari", "Kalahari leather", "#6b4a30", 995),
    ],
    trims: [
      swatch("black", "Jet Black", "#101011"),
      swatch("red", "Adrenaline Red", "#5c0a0e", 250),
      swatch("grey", "Ceramic", "#8f8f8c", 250),
    ],
    extras: [
      extra("Performance", "magnetic", "Magnetic Ride Control", "Reads the road and adapts", 1_695),
      extra("Performance", "exhaust", "Dual-mode exhaust", "Quiet or not", 895),
      extra("Comfort", "audio", "Bose sound system", "Nine speakers", 1_000),
      extra("Comfort", "roof", "Power sunroof", "Tilts and slides", 900),
      extra("Assistance", "driver", "Driver alert package", "Blind spot and parking alerts", 790),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["LED running lights", "Rear spoiler", "Four exhaust pipes"] },
      { group: "Interior", items: ["7-inch touchscreen", "Power front seats"] },
      { group: "Driving", items: ["Brembo brakes", "Limited-slip differential"] },
    ],
  },
  "audi-rs7": {
    engine: { name: "RS 7 Sportback", detail: "4.0-litre twin-turbo V8, quattro", weight: 4938 },
    paints: [
      paint("nardo", "Nardo Grey", "solid", "#6d7275", 0),
      paint("glacier", "Glacier White", "metallic", "#d6dadd", 0),
      paint("mythos", "Mythos Black", "metallic", "#08090a", 0),
      paint("florett", "Florett Silver", "metallic", "#9a9ea1", 0),
      paint("navarra", "Navarra Blue", "metallic", "#0a2a5e", 0),
      paint("tango", "Tango Red", "metallic", "#860812", 0),
      paint("ascari", "Ascari Blue", "metallic", "#0a3fa0", 1_050),
      paint("sebring", "Sebring Black Crystal", "pearl", "#101214", 1_050),
    ],
    defaults: { paint: "tango" },
    roofs: [],
    glass: privacyGlass(500),
    wheel: "22-inch five-V-spoke",
    otherWheels: [
      ["five", 22, 2_600],
      ["mesh", 22, 3_400],
    ],
    wheelFinishes: wheelColours("Silver, diamond-turned", 1_000, 1_400),
    calipers: caliperChoices("black", 450),
    seats: [
      swatch("black", "Black Valcona leather", "#0f0f10"),
      swatch("lunar", "Lunar Silver", "#a7a5a0", 500),
      swatch("cognac", "Cognac Brown", "#4a2a18", 500),
      swatch("arras", "Arras Red", "#3c0b10", 1_250),
    ],
    trims: [
      swatch("aluminium", "Matte aluminium", "#8f9294"),
      swatch("carbon", "Carbon black", "#141517", 600),
      swatch("walnut", "Walnut brown", "#3d2415", 600),
    ],
    extras: [
      extra("Performance", "ceramic", "Ceramic brakes", "75 lb lighter, 190 mph top speed", 8_500, {
        weightDelta: -75,
        topSpeedDelta: 35,
      }),
      extra("Performance", "exhaust", "RS sports exhaust", "Black oval tailpipes", 1_000),
      extra("Comfort", "executive", "Executive package", "Massage seats, soft-close doors", 2_500),
      extra("Comfort", "audio", "Bang & Olufsen 3D sound", "19 speakers, 1,820 watts", 4_900),
      extra("Assistance", "assist", "Driver assistance", "Adaptive cruise, lane help", 2_250),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["RS bodywork", "LED headlights", "Power tailgate"] },
      { group: "Interior", items: ["RS sports seats", "Virtual cockpit", "Two touchscreens"] },
      { group: "Driving", items: ["quattro sport differential", "Rear-axle steering"] },
    ],
  },
  "pagani-zonda": {
    engine: { name: "C12", detail: "6.0-litre AMG V12, six-speed manual", weight: 2756 },
    otherEngines: [
      {
        id: "c12-s",
        name: "C12 S",
        detail: "7.0-litre AMG V12",
        price: 70_000,
        hp: 542,
        torque: 553,
        zeroSixty: 3.7,
        topSpeed: 208,
        weight: 2756,
      },
    ],
    // Every Zonda was painted to order, so these are plain colour names.
    paints: [
      paint("silver", "Silver", "metallic", "#a3a7aa", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("white", "White", "solid", "#e2e3e1", 0),
      paint("yellow", "Yellow", "solid", "#eeb000", 0),
      paint("red", "Deep Red", "metallic", "#8f0512", 0),
      paint("blue", "Royal Blue", "metallic", "#0a2f86", 0),
      paint("orange", "Burnt Orange", "metallic", "#b04310", 0),
      paint("green", "Dark Green", "metallic", "#0c3326", 0),
      paint("violet", "Violet Pearl", "pearl", "#36205f", 6_000),
    ],
    roofs: [],
    glass: privacyGlass(900),
    wheel: "18-inch split-spoke alloy",
    otherWheels: [
      ["five", 18, 4_200],
      ["mesh", 18, 5_200],
    ],
    wheelFinishes: wheelColours("Silver", 2_000, 2_400),
    calipers: caliperChoices("red", 1_200),
    seats: [
      swatch("tan", "Tan leather", "#68442a"),
      swatch("black", "Black leather", "#0f0f10"),
      swatch("ivory", "Ivory leather", "#b9b1a0"),
      swatch("red", "Red leather", "#480b10"),
      swatch("blue", "Blue leather", "#0f2145"),
    ],
    trims: [],
    extras: [
      extra("Comfort", "luggage", "Fitted luggage", "Leather cases made for the side bays", 6_500),
      extra("Comfort", "audio", "Becker sound system", "With CD changer", 2_400),
      extra("Comfort", "gloves", "Matching driving gloves", "In your choice of leather", 350),
      extra("Performance", "traction", "Traction control", "Can be switched off", 4_000),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Fixed rear wings", "Four round headlights"] },
      { group: "Interior", items: ["Aluminium switchgear", "Air conditioning"] },
      { group: "Driving", items: ["Brembo brakes", "Carbon-fibre tub", "Double wishbones"] },
    ],
  },
  "volvo-s90": {
    engine: { name: "Recharge T8", detail: "Petrol and electric, all-wheel drive", weight: 4673 },
    paints: [
      paint("black-stone", "Black Stone", "solid", "#070708", 0),
      paint("ice-white", "Ice White", "solid", "#dfe1df", 0),
      paint("denim", "Denim Blue", "metallic", "#16294a", 695),
      paint("onyx", "Onyx Black", "metallic", "#0a0b0d", 695),
      paint("pine", "Pine Grey", "metallic", "#3d443f", 695),
      paint("pebble", "Pebble Grey", "metallic", "#7f7a70", 695),
      paint("birch", "Birch Light", "metallic", "#a9a597", 695),
      paint("maple", "Maple Brown", "metallic", "#3b2217", 695),
      paint("crystal", "Crystal White", "pearl", "#dcdedd", 1_000),
    ],
    roofs: [],
    glass: privacyGlass(500),
    wheel: "20-inch five-double-spoke",
    otherWheels: [
      ["five", 20, 1_200],
      ["mesh", 20, 1_700],
    ],
    wheelFinishes: wheelColours("Silver", 800, 1_100),
    calipers: caliperChoices("black", 500),
    seats: [
      swatch("blond", "Blond Nappa leather", "#a59786"),
      swatch("charcoal", "Charcoal Nappa leather", "#131314"),
      swatch("amber", "Amber Nappa leather", "#4e301e"),
      swatch("maroon", "Maroon Brown", "#33201a"),
    ],
    trims: [
      swatch("walnut", "Linear Walnut", "#3a2212"),
      swatch("ash", "Grey Ash", "#5f5a52"),
      swatch("birch", "Flame Birch", "#8a6845", 400),
      swatch("black", "Black Ash", "#131110", 400),
    ],
    extras: [
      extra("Comfort", "audio", "Bowers & Wilkins sound", "19 speakers, 1,400 watts", 3_200),
      extra("Comfort", "lounge", "Lounge package", "Massage front seats, heated rear", 1_700),
      extra("Comfort", "air", "Rear air suspension", "Keeps the car level when loaded", 1_200),
      extra("Assistance", "pilot", "Advanced package", "Pilot Assist, head-up display", 2_450),
      extra("Assistance", "camera", "360-degree camera", "Shown on the centre screen", 800),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Thor's Hammer LED lights", "Panoramic roof"] },
      { group: "Interior", items: ["Crystal gear selector", "9-inch touchscreen"] },
      { group: "Driving", items: ["City Safety braking", "Pure electric mode"] },
    ],
  },
  "nissan-gt-r": {
    engine: { name: "Premium", detail: "3.8-litre twin-turbo V6, all-wheel drive", weight: 3858 },
    paints: [
      paint("solid-red", "Solid Red", "solid", "#8c070e", 0),
      paint("super-silver", "Super Silver", "metallic", "#b1b5b8", 3_000),
      paint("gun", "Gun Metallic", "metallic", "#2f3236", 0),
      paint("titanium", "Titanium", "metallic", "#6b6c69", 0),
      paint("black", "Black Obsidian", "solid", "#060608", 0),
      paint("ivory", "Ivory Pearl", "pearl", "#dedcd3", 3_000),
    ],
    defaults: { paint: "gun" },
    roofs: [],
    glass: privacyGlass(400),
    wheel: "20-inch seven-spoke forged",
    otherWheels: [
      ["five", 20, 2_400],
      ["mesh", 20, 3_100],
    ],
    wheelFinishes: wheelColours("Silver", 900, 1_100),
    calipers: caliperChoices("yellow", 600),
    seats: [
      swatch("black", "Black leather", "#101011"),
      swatch("grey", "Grey leather", "#4b4c4e"),
      swatch("amber", "Amber Red", "#4a100c", 900),
      swatch("tan", "Saddle Tan", "#573926", 900),
    ],
    trims: [],
    extras: [
      extra("Performance", "exhaust", "Titanium exhaust", "26 lb lighter", 6_800, {
        weightDelta: -26,
      }),
      extra("Performance", "tyres", "Track tyres", "Softer compound for dry days", 2_600),
      extra("Comfort", "cold", "Cold weather package", "Heated seats and winter tyres", 1_400),
      extra("Comfort", "audio", "Bose sound system", "11 speakers with two woofers", 1_100),
      extra("Assistance", "camera", "Rear-view camera", "Shown on the centre screen", 650),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Rear wing", "Quad exhaust pipes", "Xenon headlights"] },
      { group: "Interior", items: ["Performance data screen", "Heated front seats"] },
      { group: "Driving", items: ["Bilstein adjustable dampers", "Brembo brakes"] },
    ],
  },
  "mercedes-e-class": {
    engine: { name: "E 350 4MATIC", detail: "3.5-litre V6, all-wheel drive", weight: 3979 },
    otherEngines: [
      {
        id: "e550",
        name: "E 550 4MATIC",
        detail: "4.7-litre twin-turbo V8, all-wheel drive",
        price: 7_000,
        hp: 402,
        torque: 443,
        zeroSixty: 4.9,
        topSpeed: 130,
        weight: 4145,
      },
    ],
    paints: [
      paint("polar", "Polar White", "solid", "#e0e2e1", 0),
      paint("black", "Black", "solid", "#070708", 0),
      paint("iridium", "Iridium Silver", "metallic", "#a5a9ac", 720),
      paint("obsidian", "Obsidian Black", "metallic", "#0b0d10", 720),
      paint("lunar", "Lunar Blue", "metallic", "#172440", 720),
      paint("palladium", "Palladium Silver", "metallic", "#74787b", 720),
      paint("dolomite", "Dolomite Brown", "metallic", "#3a2d25", 720),
      paint("diamond", "Diamond White", "pearl", "#dcdcd6", 1_515),
    ],
    roofs: [],
    glass: privacyGlass(450),
    wheel: "18-inch five-twin-spoke",
    otherWheels: [
      ["five", 18, 1_100],
      ["mesh", 18, 1_600],
    ],
    wheelFinishes: wheelColours("Silver", 700, 950),
    calipers: caliperChoices("black", 450),
    seats: [
      swatch("black", "Black leather", "#111112"),
      swatch("beige", "Silk Beige leather", "#9b8b72"),
      swatch("grey", "Crystal Grey leather", "#838383"),
      swatch("espresso", "Espresso Brown", "#38241a"),
      swatch("cognac", "Natural Brown", "#533524", 1_200),
    ],
    trims: [
      swatch("walnut", "Burl Walnut", "#4b2710"),
      swatch("ash", "Black Ash", "#141210"),
      swatch("brown-ash", "Brown Ash", "#2e1a0f", 300),
    ],
    extras: [
      extra("Comfort", "premium", "Premium package", "Navigation, heated seats, camera", 4_300),
      extra("Comfort", "audio", "Bang & Olufsen sound", "14 speakers, 1,200 watts", 5_800),
      extra("Comfort", "multicontour", "Drive-dynamic seats", "Support that moves with you", 950),
      extra("Assistance", "assist", "Driver assistance", "Distance and steering assist", 2_800),
      extra("Assistance", "parking", "Parking package", "Surround-view camera", 1_290),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["LED headlights", "Chrome grille with star"] },
      { group: "Interior", items: ["Analogue clock and dials", "Power front seats"] },
      { group: "Driving", items: ["Attention Assist", "Collision Prevention Assist"] },
    ],
  },
  "honda-e": {
    engine: { name: "e Advance", detail: "35.5 kWh battery, rear-wheel drive", weight: 3400 },
    charging: { chargeMinutes: 31, chargeKw: 50 },
    paints: [
      paint("yellow", "Charge Yellow", "solid", "#d3b400", 0),
      paint("white", "Platinum White", "pearl", "#dedfdc", 700),
      paint("black", "Crystal Black", "metallic", "#090a0c", 700),
      paint("blue", "Crystal Blue", "metallic", "#24508c", 700),
      paint("steel", "Modern Steel", "metallic", "#54585c", 700),
    ],
    roofs: [],
    glass: privacyGlass(300),
    wheel: "17-inch alloy",
    otherWheels: [
      ["five", 17, 650],
      ["mesh", 17, 900],
    ],
    wheelFinishes: wheelColours("Silver", 500, 650),
    seats: [
      swatch("grey", "Light grey cloth", "#8d8e8b"),
      swatch("charcoal", "Charcoal cloth", "#2a2b2d"),
      swatch("sand", "Sand cloth", "#83745d", 400),
    ],
    trims: [
      swatch("walnut", "Walnut grain", "#6b4527"),
      swatch("oak", "Light oak grain", "#9b7a52", 250),
      swatch("black", "Black ash grain", "#161412", 250),
    ],
    extras: [
      extra("Comfort", "winter", "Winter package", "Heated windscreen and mats", 450),
      extra("Comfort", "audio", "Premium sound", "Eight speakers with subwoofer", 600),
      extra("Comfort", "charger", "Home charger", "7.4 kW, installed", 1_100),
      extra("Assistance", "mirror", "Camera interior mirror", "Sees past tall luggage", 350),
      extra("Assistance", "parking", "Parking Pilot", "Steers itself into the space", 500),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Camera door mirrors", "Pop-out door handles", "LED lights"] },
      { group: "Interior", items: ["Two 12.3-inch touchscreens", "Heated front seats"] },
      { group: "Driving", items: ["Single-pedal mode", "Honda SENSING safety"] },
    ],
  },
  "mini-cooper-s": {
    engine: { name: "Cooper S 1275", detail: "Four-speed manual", weight: 1433 },
    paints: [
      paint("almond", "Almond Green", "solid", "#39503c", 0),
      paint("tartan", "Tartan Red", "solid", "#8c0a12", 0),
      paint("white", "Old English White", "solid", "#d8d2ba", 0),
      paint("surf", "Surf Blue", "solid", "#6f93a0", 0),
      paint("island", "Island Blue", "solid", "#1d3c63", 0),
      paint("tweed", "Tweed Grey", "solid", "#5d605a", 0),
    ],
    roofs: [
      {
        id: "white",
        name: "White",
        detail: "Like the rally cars",
        surface: "white",
        price: 0,
        weightDelta: 0,
      },
      {
        id: "black",
        name: "Black",
        detail: "The other factory choice",
        surface: "black",
        price: 0,
        weightDelta: 0,
      },
      {
        id: "body",
        name: "Body colour",
        detail: "One colour all over",
        surface: "body",
        price: 0,
        weightDelta: 0,
      },
    ],
    glass: privacyGlass(250),
    wheel: "10-inch steel",
    otherWheels: [
      ["eight", 10, 450],
      ["mesh", 10, 600],
    ],
    wheelFinishes: wheelColours("Silver", 200, 300),
    seats: [
      swatch("black", "Black vinyl", "#101011"),
      swatch("grey", "Dove grey vinyl", "#7d7c78"),
      swatch("red", "Cherry red vinyl", "#5b0b10", 300),
      swatch("cream", "Cream vinyl", "#b3a88e", 300),
      swatch("green", "Porcelain green vinyl", "#506054", 300),
    ],
    trims: [],
    extras: [
      extra("Performance", "tanks", "Twin fuel tanks", "Double the distance between stops", 650, {
        weightDelta: 26,
      }),
      extra("Performance", "lamps", "Rally spotlights", "Four Lucas lamps on a bar", 480),
      extra("Comfort", "recliners", "Reclining front seats", "Period option", 700),
      extra("Comfort", "heater", "Fresh-air heater", "Yes, it was an option", 220),
      extra("Comfort", "radio", "Period radio", "With a hidden Bluetooth input", 390),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Chrome bumpers", "Wider wheel arches"] },
      { group: "Interior", items: ["Central oval dials", "Three-spoke wheel"] },
      { group: "Driving", items: ["Servo front disc brakes", "Oil cooler"] },
    ],
  },
};

export const realCars: Catalog[] = cars
  .filter((c) => c.id in details)
  .map((c) => realCar(c.id, details[c.id]));
