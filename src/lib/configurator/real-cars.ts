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
      paint("solid-red", "Solid Red", "solid", "#a80810", 0),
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
