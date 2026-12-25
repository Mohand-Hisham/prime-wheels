import type { Build } from "./build";
import { resolveBuild } from "./build";
import { catalogOf, type Catalog } from "./catalog";
import manifest from "./renders.json";
import type { RoofOption } from "./options";
import { scenes, views, type SceneId, type ViewId } from "./views";

/**
 * How the photoreal pictures work
 *
 * Rendering one picture for every possible build would take hundreds of thousands of files.
 * Light adds up, though, so each view is rendered as a few layers instead: the car with black
 * paint, the same car with light grey paint, each wheel on its own, and so on. The browser
 * undoes the film curve, mixes the layers in linear light, and applies the curve again. The
 * result matches a direct render of that build, in any colour.
 *
 * scripts/renders holds the Blender scripts that produce the layers.
 */

type Box = [x0: number, y0: number, x1: number, y1: number];
/** `grey` lists the layers rendered with a darker grey than usual, to keep detail in the sun. */
type ViewEntry = { layers: Record<string, Box>; grey?: Record<string, number> };

const entries = manifest as unknown as Record<string, ViewEntry>;

export const RENDER_WIDTH = 1600;
export const RENDER_HEIGHT = 900;
/** Reflectance of the light grey used for the reference layers, unless a layer has its own. */
export const REFERENCE = 0.7;

export const layerNames = [
  "base",
  "paint",
  "paint2",
  "paintBase",
  "mask",
  "wheel",
  "caliper",
  "caliperBase",
  "roof",
  "leather",
  "trim",
  "privacy",
] as const;
export type LayerSlot = (typeof layerNames)[number];

export type Layer = {
  url: string;
  box: Box;
  map: [sx: number, sy: number, ox: number, oy: number];
  grey?: number;
};

export type Recipe = {
  key: string;
  layers: Partial<Record<LayerSlot, Layer>>;
  paint: Rgb;
  /** Share of the second paint layer. Pearl paint sits halfway between solid and metallic. */
  blend: number;
  roof: RoofOption["surface"];
  caliper: Rgb;
  leather: Rgb;
  trim: Rgb;
};

export type Rgb = [number, number, number];

export function linear(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
}

/** Which layer files a build needs, by the name of the slot the shader reads them from. */
function slotsFor(build: Build, available: Record<string, unknown>) {
  const r = resolveBuild(build);
  const { finish } = r.paint;
  const slots: Partial<Record<LayerSlot, string>> = {
    base: "base",
    // Inside, the paint only shows at the edges, so there is one paint layer for every finish.
    paint: finish !== "pearl" && finish in available ? finish : "solid",
    paint2: finish === "pearl" ? "metallic" : undefined,
    paintBase: finish === "matte" ? "mattebase" : undefined,
    mask: "mask",
    wheel: `${r.wheel.design}-${r.wheelFinish.id}`,
    caliper: `${r.wheel.design}-caliper`,
    caliperBase: `${r.wheel.design}-silver`,
    roof: r.roof?.surface,
    leather: "leather",
    trim: "trim",
    privacy: r.glass?.id === "privacy" ? "privacy" : undefined,
  };
  return Object.entries(slots).filter(
    (e): e is [LayerSlot, string] => !!e[1] && (e[1] in available || e[1] === "mask"),
  );
}

const FULL: Box = [0, 0, 1, 1];
const NONE: Rgb = [0, 0, 0];

/**
 * The views from inside are exposed for a dark cabin, so upholstery comes out brighter there than
 * in the other pictures. This evens it out.
 */
const CABIN_LIGHT: Partial<Record<ViewId, number>> = { driver: 0.42, seats: 0.42 };

function coloursOf(build: Build, view: ViewId) {
  const r = resolveBuild(build);
  const light = CABIN_LIGHT[view] ?? 1;
  const upholstery = (hex: string) => linear(hex).map((c) => c * light) as Rgb;
  return {
    paint: linear(r.paint.color),
    blend: r.paint.finish === "pearl" ? 0.5 : 0,
    roof: r.roof?.surface ?? "body",
    caliper: r.caliper ? linear(r.caliper.color) : NONE,
    leather: r.seat ? upholstery(r.seat.color) : NONE,
    trim: r.trim ? upholstery(r.trim.color) : NONE,
  };
}

const isInside = (view: ViewId) => !!views.find((v) => v.id === view)?.inside;

const folderOf = ({ carId, cabinFrom = carId }: Catalog, scene: SceneId, view: ViewId) =>
  `cars/${isInside(view) ? cabinFrom : carId}/${scene}/${view}`;

/** The places this car can be shown in, which is wherever it was rendered from every side. */
export const scenesOf = (catalog: Catalog) => {
  const outside = viewsOf(catalog).filter((v) => !v.inside);
  return scenes.filter((s) => outside.every((v) => folderOf(catalog, s.id, v.id) in entries));
};

/** The views this car has. Not every 3D model has a cabin that is good enough to sit in. */
export const viewsOf = (catalog: Catalog) =>
  views.filter((v) => scenes.some((s) => folderOf(catalog, s.id, v.id) in entries));

/** The cabin is only shown in one place, whatever the others are set to. */
const sceneFor = (catalog: Catalog, scene: SceneId, view: ViewId) =>
  [scene, ...scenes.map((s) => s.id)].find((s) => folderOf(catalog, s, view) in entries) ?? scene;

/** Everything the compositor needs to draw a build. `small` reads the preview-size atlas. */
export function recipeFor(build: Build, scene: SceneId, view: ViewId, small = false): Recipe {
  const catalog = catalogOf(build.car);
  const folder = folderOf(catalog, sceneFor(catalog, scene, view), view);
  const entry = entries[folder];
  if (!entry) throw new Error(`No renders for ${folder}`);
  const names = Object.keys(entry.layers);
  const hasMask = ["carbon", "white", "std-black"].some((n) => n in entry.layers);
  const layers: Recipe["layers"] = {};

  for (const [slot, name] of slotsFor(build, entry.layers)) {
    const isMask = name === "mask";
    const grey = entry.grey?.[name];
    if (isMask && !hasMask) continue;
    if (small) {
      const rows = names.length + 1;
      const row = isMask ? names.length : names.indexOf(name);
      layers[slot] = {
        url: `/renders/${folder}/thumb.webp`,
        box: FULL,
        map: [1, 1 / rows, 0, row / rows],
        grey,
      };
    } else {
      const [x0, y0, x1, y1] = isMask ? [0, 0, RENDER_WIDTH, RENDER_HEIGHT] : entry.layers[name];
      const [w, h] = [(x1 - x0) / RENDER_WIDTH, (y1 - y0) / RENDER_HEIGHT];
      layers[slot] = {
        url: `/renders/${folder}/${name}.webp`,
        box: [x0 / RENDER_WIDTH, y0 / RENDER_HEIGHT, x1 / RENDER_WIDTH, y1 / RENDER_HEIGHT],
        map: [1 / w, 1 / h, -x0 / RENDER_WIDTH / w, -y0 / RENDER_HEIGHT / h],
        grey,
      };
    }
  }

  const colours = coloursOf(build, view);
  const urls = Object.values(layers).map((l) => l.url);
  return { key: JSON.stringify([folder, small, urls, colours]), layers, ...colours };
}

const strip = (url: string, rows: number, row: number): Layer => ({
  url,
  box: FULL,
  map: [1, 1 / rows, 0, row / rows],
});

type Chip = { kind: "paint" | "leather" | "trim"; color: string; finish?: string };

/** A close-up of a painted crease or a piece of upholstery, for the option swatches. */
export function chipRecipe({ kind, color, finish }: Chip): Recipe {
  const url = `/renders/swatch/${kind}.webp`;
  const layers: Recipe["layers"] = {};
  if (kind === "paint") {
    const row = (n: number) => strip(url, 5, n);
    layers.base = row(0);
    layers.paint = row(finish === "metallic" ? 2 : finish === "matte" ? 3 : 1);
    if (finish === "pearl") layers.paint2 = row(2);
    if (finish === "matte") layers.paintBase = row(4);
  } else {
    layers.base = strip(url, 2, 0);
    layers.paint = strip(url, 2, 1);
  }
  return {
    key: `chip-${kind}-${color}-${finish}`,
    layers,
    paint: linear(color),
    blend: finish === "pearl" ? 0.5 : 0,
    roof: "body",
    caliper: NONE,
    leather: NONE,
    trim: NONE,
  };
}
