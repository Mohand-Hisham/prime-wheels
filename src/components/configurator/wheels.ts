import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Wheel } from "@/lib/configurator/options";

const RIM_RADIUS = 0.298;

/** Pushes the middle of a flat wheel face inwards so it reads as a dished, forged wheel. */
function dish(geometry: THREE.BufferGeometry, depth: number, power = 1.6) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const r = Math.min(1, Math.hypot(p.getX(i), p.getY(i)) / RIM_RADIUS);
    p.setZ(i, p.getZ(i) - depth * Math.pow(1 - r, power));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function barrel() {
  const profile = [
    [0.262, -0.13],
    [0.29, -0.13],
    [0.29, -0.122],
    [0.262, -0.112],
    [0.255, -0.04],
    [0.262, 0.06],
    [0.276, 0.092],
    [0.283, 0.104],
    [0.29, 0.112],
    [0.299, 0.114],
    [0.302, 0.108],
    [0.3, 0.096],
  ].map(([r, z]) => new THREE.Vector2(r, z));
  return new THREE.LatheGeometry(profile, 96).rotateX(Math.PI / 2);
}

function hubCap(z: number) {
  const cap = new THREE.LatheGeometry(
    [
      [0, 0.016],
      [0.026, 0.015],
      [0.032, 0.011],
      [0.034, 0],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    48,
  ).rotateX(Math.PI / 2);
  return cap.translate(0, 0, z);
}

/** A straight spoke from one angle and radius to another. */
function bar(
  a0: number,
  a1: number,
  r0: number,
  r1: number,
  w0: number,
  w1: number,
  depth: number,
) {
  const steps = 12;
  const from = new THREE.Vector2(Math.cos(a0), Math.sin(a0)).multiplyScalar(r0);
  const to = new THREE.Vector2(Math.cos(a1), Math.sin(a1)).multiplyScalar(r1);
  const along = to.clone().sub(from).normalize();
  const across = new THREE.Vector2(-along.y, along.x);
  const left: THREE.Vector2[] = [];
  const right: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const centre = from.clone().lerp(to, t);
    const side = across.clone().multiplyScalar((w0 + (w1 - w0) * t) / 2);
    left.push(centre.clone().add(side));
    right.push(centre.clone().sub(side));
  }
  return new THREE.ExtrudeGeometry(new THREE.Shape([...right, ...left.reverse()]), {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.0045,
    bevelSegments: 4,
    curveSegments: 1,
  }).translate(0, 0, 0.098 - depth);
}

/** A tapered spoke from the hub to the rim, subdivided along its length so it can be dished. */
function spoke(angle: number, lean: number, inner: number, outer: number) {
  const steps = 10;
  const r0 = 0.04;
  const r1 = 0.29;
  const left: THREE.Vector2[] = [];
  const right: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = r0 + (r1 - r0) * t;
    const a = angle + lean * t;
    const half = (inner + (outer - inner) * t) / 2;
    const centre = new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    const side = new THREE.Vector2(-Math.sin(a), Math.cos(a)).multiplyScalar(half);
    left.push(centre.clone().add(side));
    right.push(centre.clone().sub(side));
  }
  const geometry = new THREE.ExtrudeGeometry(new THREE.Shape([...right, ...left.reverse()]), {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.0035,
    bevelSegments: 3,
    curveSegments: 1,
  });
  return geometry.translate(0, 0, 0.076);
}

function hubPlate() {
  return new THREE.CylinderGeometry(0.056, 0.06, 0.03, 48)
    .rotateX(Math.PI / 2)
    .translate(0, 0, 0.088);
}

function merge(parts: THREE.BufferGeometry[]) {
  const plain = parts.map((g) => {
    const flat = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(flat.attributes)) {
      if (name !== "position" && name !== "normal") flat.deleteAttribute(name);
    }
    flat.clearGroups();
    return flat;
  });
  return mergeGeometries(plain);
}

function meshWheel() {
  const spokes: THREE.BufferGeometry[] = [];
  const pairs = 15;
  for (let i = 0; i < pairs; i++) {
    const a = (i / pairs) * Math.PI * 2;
    spokes.push(spoke(a, 0.21, 0.013, 0.009), spoke(a, -0.21, 0.013, 0.009));
  }
  const face = dish(merge([...spokes, hubPlate()]), 0.045);
  return { face: merge([face, barrel()]), accent: hubCap(0.058) };
}

/** Wheel nuts in a ring around the centre cap. */
function nuts(z: number, count = 5) {
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + 0.5) / count) * Math.PI * 2;
    return new THREE.CylinderGeometry(0.0058, 0.0066, 0.012, 6)
      .rotateX(Math.PI / 2)
      .translate(Math.cos(a) * 0.0455, Math.sin(a) * 0.0455, z);
  });
}

/** Five broad spokes that split in two on their way to the rim. */
function fiveWheel() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    parts.push(
      bar(a, a, 0.03, 0.172, 0.05, 0.04, 0.02),
      bar(a + 0.03, a + 0.235, 0.135, 0.291, 0.026, 0.021, 0.02),
      bar(a - 0.03, a - 0.235, 0.135, 0.291, 0.026, 0.021, 0.02),
    );
  }
  const face = dish(merge([...parts, hubPlate()]), 0.05);
  return { face: merge([face, barrel()]), accent: merge([hubCap(0.053), ...nuts(0.055)]) };
}

/** Eight straight, chunky spokes: the magnesium wheel of 1960s racing. */
function eightWheel() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    parts.push(bar(a, a, 0.05, 0.268, 0.04, 0.054, 0.03));
  }
  const ring = new THREE.LatheGeometry(
    [
      [0.25, 0.062],
      [0.25, 0.092],
      [0.254, 0.097],
      [0.274, 0.099],
      [0.284, 0.099],
    ].map(([r, z]) => new THREE.Vector2(r, z)),
    96,
  ).rotateX(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.088, 0.092, 0.034, 64)
    .rotateX(Math.PI / 2)
    .translate(0, 0, 0.083);
  const face = dish(merge([...parts, ring, hub]), 0.03, 1.2);
  return { face: merge([face, barrel()]), accent: merge([hubCap(0.071), ...nuts(0.075, 4)]) };
}

export type WheelGeometry = { face: THREE.BufferGeometry; accent: THREE.BufferGeometry };

const cache = new Map<Wheel["design"], WheelGeometry>();

const builders: Partial<Record<Wheel["design"], () => WheelGeometry>> = {
  mesh: meshWheel,
  five: fiveWheel,
  eight: eightWheel,
};

/** Geometry for designs that are not part of the car file. "std" ships with the model. */
export function wheelGeometry(design: Wheel["design"]): WheelGeometry | null {
  const make = builders[design];
  if (!make) return null;
  let geometry = cache.get(design);
  if (!geometry) {
    geometry = make();
    cache.set(design, geometry);
  }
  return geometry;
}
