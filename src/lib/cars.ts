import hero from "@/assets/hero-ephantom.jpg";
import sapphire from "@/assets/car-sapphire.jpg";
import taycan from "@/assets/car-taycan.jpg";
import neuron from "@/assets/car-neuron.jpg";
import plaid from "@/assets/car-plaid.jpg";
import folgore from "@/assets/car-folgore.jpg";

export type Car = {
  id: string;
  name: string;
  tagline: string;
  brand: string;
  category: "Sedan" | "Coupe" | "SUV" | "Hypercar";
  price: number;
  image: string;
  specs: { hp: number; zeroSixty: number; range: number; topSpeed: number };
  description: string;
  badge?: string;
};

export const cars: Car[] = [
  {
    id: "e-phantom",
    name: "E-Phantom Equilibrium",
    tagline: "Limited Series Release",
    brand: "Kinetic",
    category: "Hypercar",
    price: 248000,
    image: hero,
    specs: { hp: 1020, zeroSixty: 1.92, range: 480, topSpeed: 248 },
    description:
      "The convergence of architectural minimalism and raw electric force. Hand-assembled in our Atelier, limited to 250 units worldwide.",
    badge: "Flagship",
  },
  {
    id: "air-sapphire",
    name: "Air Sapphire Edition",
    tagline: "Executive Performance",
    brand: "Kinetic",
    category: "Sedan",
    price: 145000,
    image: sapphire,
    specs: { hp: 540, zeroSixty: 3.4, range: 412, topSpeed: 168 },
    description:
      "A thoroughbred grand tourer. Aerodynamic profile, 540 horsepower, and a cabin lined in milled aluminum.",
    badge: "In Stock",
  },
  {
    id: "taycan-turbo-gt",
    name: "Taycan Turbo GT",
    tagline: "Track-bred precision",
    brand: "Apex",
    category: "Coupe",
    price: 162000,
    image: taycan,
    specs: { hp: 760, zeroSixty: 2.2, range: 280, topSpeed: 190 },
    description:
      "Engineered on the Nürburgring. Active aero, torque vectoring, and a carbon monocoque shell.",
  },
  {
    id: "neuron-gt",
    name: "Neuron GT",
    tagline: "Architectural minimalism",
    brand: "Kinetic",
    category: "Hypercar",
    price: 142500,
    image: neuron,
    specs: { hp: 820, zeroSixty: 2.4, range: 480, topSpeed: 195 },
    description:
      "A sculptural object that happens to move. The Neuron pairs ultra-light composites with neural ride dynamics.",
    badge: "New",
  },
  {
    id: "model-s-plaid",
    name: "Model S Plaid",
    tagline: "Vivid red velocity",
    brand: "Vector",
    category: "Sedan",
    price: 89990,
    image: plaid,
    specs: { hp: 1020, zeroSixty: 1.99, range: 396, topSpeed: 200 },
    description:
      "Tri-motor architecture paired with intelligent cooling. Daily driver discipline with track-day capability.",
  },
  {
    id: "granturismo-folgore",
    name: "GranTurismo Folgore",
    tagline: "Pearl crossover GT",
    brand: "Maranello",
    category: "SUV",
    price: 190000,
    image: folgore,
    specs: { hp: 760, zeroSixty: 2.7, range: 280, topSpeed: 202 },
    description:
      "Italian heritage, electrified. Three permanent-magnet motors, 800V architecture, bespoke leather throughout.",
  },
];

export const getCar = (id: string) => cars.find((c) => c.id === id);

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
