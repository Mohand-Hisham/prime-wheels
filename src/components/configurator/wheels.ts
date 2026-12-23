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

function aeroWheel() {
  const slots = 7;
  const disc = new THREE.Shape().absarc(0, 0, 0.292, 0, Math.PI * 2, false);
  for (let i = 0; i < slots; i++) {
    const a = (i / slots) * Math.PI * 2;
    const slot = new THREE.Path();
    // Each opening sweeps with the direction of rotation and widens towards the rim.
    const outline: [number, number][] = [
      [0.135, 0.03],
      [0.19, 0.13],
      [0.235, 0.27],
      [0.262, 0.42],
      [0.268, 0.6],
      [0.258, 0.62],
      [0.236, 0.5],
      [0.205, 0.31],
      [0.165, 0.13],
    ];
    const points = outline.map(
      ([r, da]) => new THREE.Vector2(Math.cos(a + da) * r, Math.sin(a + da) * r),
    );
    slot.setFromPoints(new THREE.SplineCurve([...points, points[0]]).getPoints(40));
    disc.holes.push(slot);
  }
  const face = new THREE.ExtrudeGeometry(disc, {
    depth: 0.01,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 3,
    curveSegments: 96,
  }).translate(0, 0, 0.09);
  // The cover is modelled flat. Fanning the normals outwards makes it catch light like a dome.
  const { position, normal } = face.attributes;
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    if (normal.getZ(i) < 0.95) continue;
    n.set(position.getX(i) * 1.5, position.getY(i) * 1.5, 1).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  const ring = new THREE.TorusGeometry(0.115, 0.0022, 10, 96).translate(0, 0, 0.1045);
  return { face: merge([face, barrel()]), accent: merge([ring, hubCap(0.102)]) };
}

export type WheelGeometry = { face: THREE.BufferGeometry; accent: THREE.BufferGeometry };

const cache = new Map<Wheel["design"], WheelGeometry>();

/** Geometry for designs that are not part of the car file. "blade" ships with the model. */
export function wheelGeometry(design: Wheel["design"]): WheelGeometry | null {
  if (design === "blade") return null;
  let geometry = cache.get(design);
  if (!geometry) {
    geometry = design === "aero" ? aeroWheel() : meshWheel();
    cache.set(design, geometry);
  }
  return geometry;
}

const TYRE = { bead: 0.292, belly: 0.334, shoulder: 0.361, tread: 0.3705 };

let tyre: { side: THREE.BufferGeometry; tread: THREE.BufferGeometry } | null = null;

/** The tyres in the car file have 36 sides, which shows in close-ups. These have 160. */
export function tyreGeometry() {
  if (tyre) return tyre;
  const segments = 160;
  const lathe = (profile: [number, number][]) =>
    new THREE.LatheGeometry(
      profile.map(([r, z]) => new THREE.Vector2(r, z)),
      segments,
    ).rotateX(Math.PI / 2);

  const wall: [number, number][] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = TYRE.bead + (TYRE.shoulder - TYRE.bead) * t;
    wall.push([r, 0.112 + 0.03 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.02))]);
  }
  const [lastR, lastZ] = wall[wall.length - 1];
  const outer = lathe(wall);
  const inner = lathe(wall.map(([r, z]) => [r, -z] as [number, number]).reverse());
  const side = mergeGeometries([outer, inner]);
  // The sidewall artwork is a flat disc, so its UVs are a straight projection.
  const { position, uv } = side.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / 0.742, 0.5 - position.getY(i) / 0.742);
  }

  const crown: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const x = (i / 12) * 2 - 1;
    const drop = Math.pow(Math.abs(x), 5) * (TYRE.tread - lastR);
    crown.push([TYRE.tread - drop, -x * lastZ]);
  }
  const tread = lathe(crown);
  // Lathe UVs run around then across. The tread pattern expects across then around.
  const treadUv = tread.attributes.uv;
  for (let i = 0; i < treadUv.count; i++) {
    treadUv.setXY(i, treadUv.getY(i), treadUv.getX(i) * 34);
  }
  tyre = { side, tread };
  return tyre;
}
