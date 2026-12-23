import { cars, fullName, getCar } from "@/lib/cars";
import type { Catalog } from "./catalog";
import type { Drivetrain, Extra, Paint, PaintFinish, RoofOption, Swatch } from "./options";

/**
 * The options for the real cars. Their pictures are photographs whose paint, wheels, brakes,
 * roof and glass can be changed (see scripts/photos), so only what is in the photo is offered.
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
  swatch("clear", "Standard", "#9fb0b3"),
  swatch("privacy", "Dark tint", "#0c0f11", price),
];

const roofs = (blackPrice: number): RoofOption[] => [
  {
    id: "body",
    name: "Body colour",
    detail: "Painted to match the car",
    surface: "body",
    price: 0,
    weightDelta: 0,
  },
  {
    id: "black",
    name: "Gloss black",
    detail: "Contrast roof panel",
    surface: "black",
    price: blackPrice,
    weightDelta: 0,
  },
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

type Details = Omit<
  Catalog,
  | "carId"
  | "name"
  | "year"
  | "basePrice"
  | "source"
  | "drivetrains"
  | "batteries"
  | "wheels"
  | "trims"
  | "calipers"
  | "roofs"
  | "note"
> & {
  /** The first one is the car in the catalogue, so its price and figures come from there. */
  engine: { name: string; detail: string; weight: number };
  otherEngines?: (Omit<Drivetrain, "rangeDelta"> & { range?: number })[];
  charging?: Pick<Drivetrain, "chargeMinutes" | "chargeKw">;
  wheel: string;
  calipers?: Swatch[];
  roofs?: RoofOption[];
};

function realCar(carId: string, details: Details): Catalog {
  const car = getCar(carId)!;
  const { engine, otherEngines = [], charging, wheel, ...rest } = details;
  return {
    carId,
    name: fullName(car),
    year: car.year,
    basePrice: car.price,
    source: "photo",
    drivetrains: [
      { id: "standard", ...engine, ...car.specs, price: 0, rangeDelta: 0, range: car.range },
      ...otherEngines.map((e) => ({ ...e, rangeDelta: 0 })),
    ].map((d) => ({ ...d, ...charging })),
    batteries: [],
    wheels: [{ id: "std", name: wheel, detail: "", design: "std", price: 0, rangeDelta: 0 }],
    trims: [],
    calipers: [],
    roofs: [],
    ...rest,
    note: `PrimeWheels is a demo shop and is not connected to ${car.brand}. Colours on screen are close matches, and option prices are examples.`,
  };
}

const details: Record<string, Details> = {
  "porsche-911-gt3": {
    engine: { name: "Seven-speed PDK", detail: "Dual-clutch automatic", weight: 3153 },
    otherEngines: [
      {
        id: "manual",
        name: "Six-speed manual",
        detail: "GT Sport gearbox, 37 lb lighter",
        price: 0,
        hp: 500,
        torque: 339,
        zeroSixty: 3.8,
        topSpeed: 199,
        weight: 3116,
      },
    ],
    paints: [
      paint("white", "White", "solid", "#e4e4e0", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards-red", "Guards Red", "solid", "#b8060e", 0),
      paint("racing-yellow", "Racing Yellow", "solid", "#eeb000", 0),
      paint("gt-silver", "GT Silver", "metallic", "#a4a7a8", 710),
      paint("sapphire", "Sapphire Blue", "metallic", "#0a3a86", 710),
      paint("agate", "Agate Grey", "metallic", "#43474a", 710),
      paint("miami", "Miami Blue", "solid", "#0088ae", 4_220),
      paint("lava", "Lava Orange", "solid", "#d23a08", 4_220),
      paint("chalk", "Chalk", "solid", "#a9aaa4", 4_220),
    ],
    roofs: roofs(1_200),
    glass: privacyGlass(490),
    wheel: "20/21-inch forged, centre lock",
    wheelFinishes: [
      swatch("standard", "Satin Black", "#161617"),
      swatch("silver", "Silver", "#c3c6c9", 0),
      swatch("bronze", "Satin Bronze", "#64492f", 1_290),
    ],
    seats: [
      swatch("black", "Black leather and Alcantara", "#101011"),
      swatch("red", "Black with red stitching", "#3a0a0d", 590),
      swatch("silver", "Black with platinum grey", "#4a4c4f", 590),
    ],
    extras: [
      extra("Performance", "ceramic", "Ceramic composite brakes", "50% lighter discs", 9_210, {
        weightDelta: -40,
      }),
      extra("Performance", "chrono", "Chrono Package", "Lap timing and Track Precision app", 540),
      extra("Comfort", "lift", "Front axle lift", "Raises the nose for ramps and kerbs", 2_590),
      extra("Comfort", "bucket", "Full bucket seats", "Carbon fibre shell, 26 lb lighter", 5_200, {
        weightDelta: -26,
      }),
      extra("Comfort", "audio", "BOSE surround sound", "12 speakers, 555 watts", 1_600),
      extra("Assistance", "camera", "Rear-view camera", "Shown on the centre screen", 670),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Fixed carbon rear wing", "Bi-xenon headlights"] },
      { group: "Interior", items: ["Sports seats Plus", "Alcantara steering wheel"] },
      { group: "Driving", items: ["Rear-axle steering", "Adaptive dampers", "Sports exhaust"] },
    ],
  },
  "bmw-m5": {
    engine: { name: "M5", detail: "4.4-litre twin-turbo V8, M xDrive", weight: 4370 },
    otherEngines: [
      {
        id: "competition",
        name: "M5 Competition",
        detail: "More power, stiffer suspension, sports exhaust",
        price: 7_300,
        hp: 617,
        torque: 553,
        zeroSixty: 3.1,
        topSpeed: 155,
        weight: 4370,
      },
    ],
    paints: [
      paint("alpine", "Alpine White", "solid", "#e2e4e4", 0),
      paint("black-sapphire", "Black Sapphire", "metallic", "#08090c", 700),
      paint("donington", "Donington Grey", "metallic", "#4c4f52", 700),
      paint("marina-bay", "Marina Bay Blue", "metallic", "#0a479a", 700),
      paint("snapper-rocks", "Snapper Rocks Blue", "metallic", "#00718f", 700),
      paint("bluestone", "Bluestone", "metallic", "#5b6770", 700),
      paint("frozen-red", "Frozen Dark Red", "matte", "#5e0a12", 3_600),
      paint("frozen-grey", "Frozen Arctic Grey", "matte", "#6d7276", 3_600),
    ],
    glass: privacyGlass(450),
    wheel: "20-inch forged twin-spoke",
    wheelFinishes: [
      swatch("standard", "Bronze", "#8a6a4c"),
      swatch("silver", "Silver", "#c3c6c9"),
      swatch("black", "Gloss Black", "#0b0b0c", 600),
    ],
    seats: [
      swatch("black", "Black Merino leather", "#0f0f10"),
      swatch("silverstone", "Silverstone", "#a9aaa9"),
      swatch("aragon", "Aragon Brown", "#5a3218"),
      swatch("adelaide", "Adelaide Grey", "#6a6c70"),
    ],
    extras: [
      extra("Performance", "ceramic", "M carbon ceramic brakes", "51 lb lighter", 8_500, {
        weightDelta: -51,
      }),
      extra("Performance", "driver", "M Driver’s Package", "Top speed raised to 189 mph", 2_500, {
        topSpeedDelta: 34,
      }),
      extra("Performance", "exhaust", "M Sport exhaust", "Black tailpipes", 1_100),
      extra("Comfort", "executive", "Executive Package", "Cooled seats, soft-close doors", 4_000),
      extra("Comfort", "audio", "Bowers & Wilkins sound", "16 speakers, 1,400 watts", 3_400),
      extra("Assistance", "assist", "Driving Assistance Plus", "Lane and traffic jam help", 1_700),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Carbon fibre roof", "Adaptive LED headlights"] },
      { group: "Interior", items: ["M multifunction seats", "Head-up display"] },
      { group: "Driving", items: ["Rear-wheel drive mode", "Active M differential"] },
    ],
  },
  "tesla-model-3": {
    engine: { name: "Long Range", detail: "Dual motor, all-wheel drive", weight: 4065 },
    otherEngines: [
      {
        id: "performance",
        name: "Performance",
        detail: "Track mode, lowered suspension, bigger brakes",
        price: 8_000,
        hp: 450,
        torque: 471,
        zeroSixty: 3.2,
        topSpeed: 162,
        weight: 4065,
        range: 299,
      },
    ],
    charging: { chargeMinutes: 27, chargeKw: 250 },
    paints: [
      paint("pearl", "Pearl White Multi-Coat", "pearl", "#e6e8e9", 0),
      paint("black", "Solid Black", "solid", "#070708", 1_000),
      paint("midnight", "Midnight Silver Metallic", "metallic", "#3d4247", 1_000),
      paint("deep-blue", "Deep Blue Metallic", "metallic", "#0c3474", 1_000),
      paint("red", "Red Multi-Coat", "pearl", "#980813", 2_000),
    ],
    glass: privacyGlass(400),
    wheel: "19-inch Sport",
    wheelFinishes: [
      swatch("standard", "Matte Black", "#1a1b1c"),
      swatch("silver", "Silver", "#c3c6c9"),
      swatch("bronze", "Satin Bronze", "#64492f", 900),
    ],
    seats: [
      swatch("black", "All black", "#111112"),
      swatch("white", "Black and white", "#dcdcd8", 1_000),
    ],
    extras: [
      extra(
        "Assistance",
        "fsd",
        "Full Self-Driving Capability",
        "Needs a driver’s supervision",
        7_000,
      ),
      extra("Comfort", "tow", "Tow hitch", "Carries bikes and small trailers", 1_000),
      extra("Comfort", "wall", "Wall Connector", "Faster charging at home", 500),
      extra("Comfort", "mats", "All-weather mats", "Front, rear and both boots", 225),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Tinted glass roof", "LED headlights", "Heated mirrors"] },
      { group: "Interior", items: ["Heated front and rear seats", "14-speaker sound"] },
      { group: "Technology", items: ["Autopilot", "Over-the-air updates", "Phone as key"] },
    ],
  },
  "audi-rs7": {
    engine: { name: "RS 7 Sportback", detail: "4.0-litre twin-turbo V8, quattro", weight: 4938 },
    paints: [
      paint("glacier", "Glacier White", "metallic", "#d6dadd", 0),
      paint("nardo", "Nardo Grey", "solid", "#6d7275", 0),
      paint("mythos", "Mythos Black", "metallic", "#08090a", 0),
      paint("florett", "Florett Silver", "metallic", "#9a9ea1", 0),
      paint("navarra", "Navarra Blue", "metallic", "#0a2a5e", 0),
      paint("tango", "Tango Red", "metallic", "#860812", 0),
      paint("ascari", "Ascari Blue", "metallic", "#0a3fa0", 1_050),
      paint("daytona-matte", "Daytona Grey Matte", "matte", "#3f4346", 6_000),
    ],
    roofs: roofs(1_500),
    glass: privacyGlass(500),
    wheel: "22-inch five-V-spoke",
    wheelFinishes: [
      swatch("standard", "Titanium, diamond-turned", "#8f9092"),
      swatch("black", "Gloss Black", "#0b0b0c", 1_000),
      swatch("bronze", "Satin Bronze", "#64492f", 1_400),
    ],
    calipers: caliperChoices("red", 0),
    seats: [
      swatch("black", "Black Valcona leather", "#0f0f10"),
      swatch("red", "Black with red stitching", "#3d0a0e", 500),
      swatch("cognac", "Cognac Brown", "#5e2f12", 500),
    ],
    extras: [
      extra("Performance", "ceramic", "Ceramic brakes", "75 lb lighter, 190 mph top speed", 8_500, {
        weightDelta: -75,
        topSpeedDelta: 35,
      }),
      extra("Performance", "exhaust", "RS sports exhaust", "Black oval tailpipes", 1_000),
      extra("Comfort", "executive", "Executive package", "Massage seats, soft-close doors", 2_500),
      extra("Comfort", "audio", "Bang & Olufsen 3D sound", "19 speakers, 1,820 watts", 4_900),
      extra(
        "Assistance",
        "assist",
        "Driver assistance package",
        "Adaptive cruise, lane help",
        2_250,
      ),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["HD Matrix LED headlights", "Wide RS arches"] },
      { group: "Interior", items: ["RS sport seats", "Two touchscreens", "Head-up display"] },
      { group: "Driving", items: ["Rear-axle steering", "Adaptive air suspension"] },
    ],
  },
  "mercedes-amg-gt-r": {
    engine: { name: "GT R", detail: "4.0-litre twin-turbo V8", weight: 3594 },
    otherEngines: [
      {
        id: "pro",
        name: "GT R PRO",
        detail: "Coilover suspension, carbon aero, ceramic brakes",
        price: 36_750,
        hp: 577,
        torque: 516,
        zeroSixty: 3.5,
        topSpeed: 198,
        weight: 3560,
      },
    ],
    paints: [
      paint("selenite", "Selenite Grey Magno", "matte", "#63676a", 0),
      paint("green-hell", "Green Hell Magno", "matte", "#3c6a0e", 9_900),
      paint("brilliant-blue", "Brilliant Blue Magno", "matte", "#123f8f", 3_950),
      paint("jupiter", "Jupiter Red", "solid", "#ad0410", 0),
      paint("magnetite", "Magnetite Black", "metallic", "#0a0a0c", 720),
      paint("iridium", "Iridium Silver", "metallic", "#9c9fa1", 720),
      paint("diamond", "Diamond White", "pearl", "#e2e3e2", 1_800),
      paint("solarbeam", "Solarbeam", "metallic", "#dca000", 9_900),
    ],
    roofs: roofs(1_750),
    glass: privacyGlass(500),
    wheel: "19/20-inch forged Y-spoke",
    wheelFinishes: [
      swatch("standard", "Gloss Black", "#101011"),
      swatch("silver", "Silver", "#c3c6c9"),
      swatch("bronze", "Satin Bronze", "#64492f", 1_700),
    ],
    calipers: caliperChoices("yellow", 0),
    seats: [
      swatch("black", "Black Nappa and microfibre", "#0f0f10"),
      swatch("yellow", "Black with yellow stitching", "#4d3d0a", 500),
      swatch("red", "Red Pepper", "#7c0c10", 1_300),
      swatch("silver", "Silver Pearl", "#a5a6a6", 1_300),
    ],
    extras: [
      extra("Performance", "ceramic", "Ceramic brakes", "Shorter stops, 37 lb lighter", 8_950, {
        weightDelta: -37,
      }),
      extra(
        "Performance",
        "carbon",
        "Carbon exterior package",
        "Splitter, fins and mirrors",
        6_600,
      ),
      extra("Comfort", "bucket", "AMG Performance seats", "Heated, with side supports", 2_500),
      extra("Comfort", "audio", "Burmester surround sound", "11 speakers, 1,000 watts", 4_500),
      extra("Assistance", "lane", "Lane tracking package", "Blind-spot and lane warnings", 900),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Active aerodynamics", "Adjustable rear wing"] },
      { group: "Interior", items: ["Performance steering wheel", "Keyless start"] },
      { group: "Driving", items: ["Nine-stage traction control", "Rear-axle steering"] },
    ],
  },
  "volvo-xc60": {
    engine: { name: "T8 R-Design", detail: "Plug-in hybrid, all-wheel drive", weight: 4650 },
    otherEngines: [
      {
        id: "polestar",
        name: "T8 Polestar Engineered",
        detail: "Öhlins dampers, Akebono brakes, gold seat belts",
        price: 10_450,
        hp: 415,
        torque: 494,
        zeroSixty: 4.9,
        topSpeed: 131,
        weight: 4680,
      },
    ],
    paints: [
      paint("bursting", "Bursting Blue", "metallic", "#0a5a96", 0),
      paint("ice", "Ice White", "solid", "#e3e5e4", 0),
      paint("black-stone", "Black Stone", "solid", "#070708", 0),
      paint("fusion", "Fusion Red", "metallic", "#98090f", 645),
      paint("osmium", "Osmium Grey", "metallic", "#4b4e50", 645),
      paint("denim", "Denim Blue", "metallic", "#152f52", 645),
      paint("silver", "Bright Silver", "metallic", "#a3a7a9", 645),
      paint("crystal", "Crystal White", "pearl", "#dfe0dc", 645),
    ],
    roofs: roofs(900),
    glass: privacyGlass(350),
    wheel: "22-inch multi-spoke",
    wheelFinishes: [
      swatch("standard", "Black, diamond cut", "#8b8c8e"),
      swatch("black", "Gloss Black", "#0b0b0c", 800),
      swatch("bronze", "Satin Bronze", "#64492f", 1_000),
    ],
    seats: [
      swatch("charcoal", "Charcoal Nappa", "#141415"),
      swatch("blond", "Blond", "#b8ab98"),
      swatch("amber", "Amber", "#7c4a20"),
      swatch("maroon", "Maroon Brown", "#3c211a"),
    ],
    extras: [
      extra("Comfort", "air", "Air suspension", "Four-corner, with adjustable height", 1_800),
      extra("Comfort", "climate", "Climate package", "Heated wheel and rear seats", 750),
      extra("Comfort", "audio", "Bowers & Wilkins sound", "15 speakers, 1,100 watts", 3_200),
      extra("Assistance", "advanced", "Advanced package", "Head-up display, 360° camera", 1_700),
      extra("Assistance", "pilot", "Pilot Assist", "Steering help up to 80 mph", 1_000),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["LED “Thor’s Hammer” lights", "Panoramic roof"] },
      { group: "Interior", items: ["Sport seats", "9-inch touchscreen", "Seats five"] },
      { group: "Safety", items: ["City Safety braking", "Blind-spot information"] },
    ],
  },
  "porsche-718-spyder": {
    engine: { name: "Six-speed manual", detail: "4.0-litre flat-six", weight: 3206 },
    otherEngines: [
      {
        id: "pdk",
        name: "Seven-speed PDK",
        detail: "Dual-clutch automatic",
        price: 3_730,
        hp: 414,
        torque: 317,
        zeroSixty: 3.7,
        topSpeed: 186,
        weight: 3271,
      },
    ],
    paints: [
      paint("racing-yellow", "Racing Yellow", "solid", "#f2a800", 0),
      paint("white", "White", "solid", "#e4e4e0", 0),
      paint("black", "Black", "solid", "#060607", 0),
      paint("guards-red", "Guards Red", "solid", "#b8060e", 0),
      paint("gt-silver", "GT Silver", "metallic", "#a4a7a8", 650),
      paint("gentian", "Gentian Blue", "metallic", "#102d63", 650),
      paint("miami", "Miami Blue", "solid", "#0088ae", 2_580),
      paint("python", "Python Green", "solid", "#4c9410", 2_580),
      paint("crayon", "Crayon", "solid", "#a9aaa4", 2_580),
    ],
    glass: [],
    wheel: "20-inch forged split-spoke",
    wheelFinishes: [
      swatch("standard", "Satin Aurum", "#a58a68"),
      swatch("silver", "Silver", "#c3c6c9"),
      swatch("black", "Satin Black", "#0b0b0c", 0),
    ],
    seats: [
      swatch("black", "Black leather and Alcantara", "#101011"),
      swatch("red", "Black and Garnet Red", "#4c0b10", 560),
      swatch("silver", "Black with silver stitching", "#494b4d", 560),
    ],
    extras: [
      extra("Performance", "ceramic", "Ceramic composite brakes", "50% lighter discs", 8_000, {
        weightDelta: -39,
      }),
      extra("Performance", "chrono", "Chrono Package", "Lap timing and Track Precision app", 320),
      extra("Comfort", "bucket", "Full bucket seats", "Carbon fibre shell, 26 lb lighter", 5_200, {
        weightDelta: -26,
      }),
      extra("Comfort", "audio", "BOSE surround sound", "10 speakers, 505 watts", 990),
      extra("Assistance", "cruise", "Cruise control", "Holds your chosen speed", 330),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Lightweight fabric roof", "Bi-xenon headlights"] },
      { group: "Interior", items: ["Sports seats Plus", "Fabric door pulls"] },
      { group: "Driving", items: ["Locking rear differential", "Sports exhaust"] },
    ],
  },
  "mclaren-720s": {
    engine: { name: "720S", detail: "4.0-litre twin-turbo V8, rear-wheel drive", weight: 3128 },
    otherEngines: [
      {
        id: "performance",
        name: "720S Performance",
        detail: "Carbon fibre intakes, sports exhaust, Alcantara",
        price: 10_360,
        hp: 710,
        torque: 568,
        zeroSixty: 2.8,
        topSpeed: 212,
        weight: 3118,
      },
      {
        id: "luxury",
        name: "720S Luxury",
        detail: "Nappa leather, powered and heated seats",
        price: 11_930,
        hp: 710,
        torque: 568,
        zeroSixty: 2.8,
        topSpeed: 212,
        weight: 3150,
      },
    ],
    paints: [
      paint("silica", "Silica White", "pearl", "#d6d9db", 0),
      paint("onyx", "Onyx Black", "solid", "#070708", 0),
      paint("storm", "Storm Grey", "metallic", "#474b4f", 2_000),
      paint("blade", "Blade Silver", "metallic", "#a0a4a7", 2_000),
      paint("vermillion", "Vermillion Red", "metallic", "#a60a0e", 4_350),
      paint("aurora", "Aurora Blue", "metallic", "#0a3fa8", 4_350),
      paint("papaya", "Papaya Spark", "pearl", "#dd6200", 4_350),
      paint("mantis", "Mantis Green", "metallic", "#4f9a08", 4_350),
    ],
    glass: privacyGlass(900),
    wheel: "19/20-inch forged ten-spoke",
    wheelFinishes: [
      swatch("standard", "Black, diamond cut", "#77787a"),
      swatch("black", "Stealth Black", "#0b0b0c", 1_600),
      swatch("bronze", "Satin Bronze", "#64492f", 1_900),
    ],
    calipers: caliperChoices("yellow", 1_290),
    seats: [
      swatch("black", "Jet Black Alcantara", "#0f0f10"),
      swatch("orange", "Black and McLaren Orange", "#8a3a08", 1_200),
      swatch("grey", "Black and Areia", "#8c867c", 1_200),
    ],
    extras: [
      extra("Performance", "track", "Track telemetry", "Lap times with three cameras", 3_880),
      extra(
        "Performance",
        "carbon",
        "Carbon exterior pack",
        "Splitter, sills and diffuser",
        8_880,
        {
          weightDelta: -20,
        },
      ),
      extra("Comfort", "lift", "Vehicle lift", "Raises the nose for ramps and kerbs", 2_770),
      extra("Comfort", "audio", "Bowers & Wilkins sound", "12 speakers", 4_620),
      extra("Assistance", "camera", "360° park assist", "Cameras and sensors all round", 5_110),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Dihedral doors", "Active rear wing", "LED headlights"] },
      { group: "Interior", items: ["Folding driver display", "8-inch touchscreen"] },
      { group: "Driving", items: ["Proactive Chassis Control II", "Ceramic brakes"] },
    ],
  },
  "chevrolet-camaro-ss": {
    engine: { name: "SS automatic", detail: "6.2-litre V8, eight-speed automatic", weight: 3760 },
    otherEngines: [
      {
        id: "manual",
        name: "SS manual",
        detail: "6.2-litre V8, six-speed manual",
        price: 0,
        hp: 455,
        torque: 455,
        zeroSixty: 4.3,
        topSpeed: 165,
        weight: 3685,
      },
    ],
    paints: [
      paint("hyper-blue", "Hyper Blue", "metallic", "#0077b3", 0),
      paint("summit", "Summit White", "solid", "#e4e5e4", 0),
      paint("black", "Black", "solid", "#070708", 0),
      paint("red-hot", "Red Hot", "solid", "#b4060c", 0),
      paint("silver-ice", "Silver Ice", "metallic", "#a6a9ab", 0),
      paint("nightfall", "Nightfall Grey", "metallic", "#454a4e", 0),
      paint("crush", "Crush Orange", "solid", "#d64404", 395),
      paint("krypton", "Krypton Green", "metallic", "#4d9a12", 395),
    ],
    roofs: roofs(700),
    glass: privacyGlass(300),
    wheel: "20-inch forged five-spoke",
    wheelFinishes: [
      swatch("standard", "Satin Black", "#1b1a19"),
      swatch("silver", "Silver", "#c3c6c9"),
      swatch("bronze", "Satin Bronze", "#64492f", 700),
    ],
    calipers: caliperChoices("red", 595),
    seats: [
      swatch("black", "Jet Black", "#101011"),
      swatch("adrenaline", "Adrenaline Red", "#7e0c10", 500),
      swatch("ash", "Medium Ash Grey", "#7d7f82"),
      swatch("ceramic", "Ceramic White", "#c9c8c3", 500),
    ],
    extras: [
      extra("Performance", "ride", "Magnetic Ride Control", "Adjusts 1,000 times a second", 1_695),
      extra("Performance", "exhaust", "Dual-mode exhaust", "Loud when you want it", 895),
      extra("Comfort", "recaro", "RECARO front seats", "Heated, with deep side supports", 1_595),
      extra("Comfort", "roof", "Power sunroof", "Tilts and slides", 900),
      extra("Assistance", "camera", "Rear camera mirror", "Wider view behind you", 450),
    ],
    standardEquipment: [
      { group: "Exterior", items: ["Black bonnet", "Rear spoiler", "LED light signature"] },
      { group: "Interior", items: ["Heated and cooled front seats", "8-inch touchscreen"] },
      { group: "Driving", items: ["Launch control", "Brembo brakes", "Driver mode selector"] },
    ],
  },
};

export const realCars: Catalog[] = cars
  .filter((c) => c.id in details)
  .map((c) => realCar(c.id, details[c.id]));
