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
