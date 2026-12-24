import * as THREE from "three";
import type { PaintFinish } from "@/lib/configurator/options";

type FinishRecipe = {
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  flakes: number;
  iridescence: number;
};

/**
 * Real car paint is a coloured base, a layer of metal flakes and a clear lacquer on top.
 * Each finish sets how much of each layer shows.
 */
const finishes: Record<PaintFinish, FinishRecipe> = {
  solid: {
    metalness: 0,
    roughness: 0.45,
    clearcoat: 1,
    clearcoatRoughness: 0.045,
    flakes: 0,
    iridescence: 0,
  },
  metallic: {
    metalness: 0.82,
    roughness: 0.36,
    clearcoat: 1,
    clearcoatRoughness: 0.045,
    flakes: 0.22,
    iridescence: 0,
  },
  pearl: {
    metalness: 0.45,
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    flakes: 0.12,
    iridescence: 0.75,
  },
  matte: {
    metalness: 0.5,
    roughness: 0.52,
    clearcoat: 0.2,
    clearcoatRoughness: 0.6,
    flakes: 0.06,
    iridescence: 0,
  },
};

export function applyFinish(material: THREE.MeshPhysicalMaterial, finish: PaintFinish) {
  const r = finishes[finish];
  material.metalness = r.metalness;
  material.roughness = r.roughness;
  material.clearcoat = r.clearcoat;
  material.clearcoatRoughness = r.clearcoatRoughness;
  material.normalScale.setScalar(r.flakes);
  material.iridescence = r.iridescence;
}

/** 2x2 twill weave, drawn once so no extra texture has to be downloaded. */
export function carbonTexture() {
  const cells = 8;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cell = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const warp = (x + y) % 4 < 2;
      const g = warp
        ? ctx.createLinearGradient(x * cell, 0, (x + 1) * cell, 0)
        : ctx.createLinearGradient(0, y * cell, 0, (y + 1) * cell);
      const [edge, mid] = warp ? ["#17181a", "#4a4d52"] : ["#050506", "#1b1c1f"];
      g.addColorStop(0, edge);
      g.addColorStop(0.5, mid);
      g.addColorStop(1, edge);
      ctx.fillStyle = g;
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export type CarMaterials = ReturnType<typeof createCarMaterials>;

/** Our own materials for every part the buyer can change, keyed by the names in the car file. */
export function createCarMaterials(source: Map<string, THREE.MeshStandardMaterial>) {
  const flakes = source.get("Paint 1 Carmine")?.normalMap ?? null;
  const base = { side: THREE.DoubleSide, envMapIntensity: 1 };

  const paint = new THREE.MeshPhysicalMaterial({
    ...base,
    normalMap: flakes,
    iridescenceIOR: 1.45,
    iridescenceThicknessMinimum: 260,
    iridescenceThicknessMaximum: 420,
  });
  const gloss = new THREE.MeshPhysicalMaterial({
    ...base,
    color: "#060607",
    roughness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const carbonMap = carbonTexture();
  carbonMap.repeat.set(48, 48);
  const carbon = new THREE.MeshPhysicalMaterial({
    ...base,
    map: carbonMap,
    metalness: 0.35,
    roughness: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    ...base,
    metalness: 0,
    roughness: 0,
    transparent: true,
    depthWrite: false,
    envMapIntensity: 1.1,
  });
  const rim = new THREE.MeshPhysicalMaterial({ ...base, metalness: 0.95, roughness: 0.24 });
  const rimAccent = new THREE.MeshStandardMaterial({
    ...base,
    color: "#d5d7d9",
    metalness: 1,
    roughness: 0.14,
  });
  const caliper = new THREE.MeshPhysicalMaterial({
    ...base,
    roughness: 0.4,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });

  const adopt = (name: string) => {
    const m = source.get(name)?.clone() ?? new THREE.MeshStandardMaterial();
    m.side = THREE.DoubleSide;
    return m;
  };
  const leather = adopt("Interior 3 Carmine");
  leather.roughness = 0.55;
  const weave = adopt("Interior 2");
  weave.roughness = 0.8;
  const headlight = adopt("Headlight");
  const brakelight = adopt("Brakelight");
  const disc = adopt("Disc");
  disc.metalness = 1;
  disc.roughness = 0.38;

  const tyreSide = adopt("Tireside");
  tyreSide.aoMap = null;
  tyreSide.roughness = 0.62;
  const tyreTread = adopt("Tiretread");
  tyreTread.aoMap = null;
  tyreTread.roughness = 0.78;
  if (tyreTread.normalMap) {
    tyreTread.normalMap = tyreTread.normalMap.clone();
    tyreTread.normalMap.repeat.set(1, 1);
    tyreTread.normalMap.offset.set(0, 0);
  }

  return {
    tyreSide,
    tyreTread,
    paint,
    gloss,
    carbon,
    glass,
    rim,
    rimAccent,
    caliper,
    leather,
    weave,
    headlight,
    brakelight,
    disc,
  };
}
