// Makes the exported cars small enough for the web: fewer triangles, WebP textures, meshopt.
// Needs: npm install @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Use:   node slim.mjs work/audi-rs7-full.glb ../../public/models/audi-rs7.glb "credit line" [triangles]
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(pathToFileURL(`${process.cwd()}/`));
const load = (name) => import(pathToFileURL(require.resolve(name)));
const { NodeIO } = await load("@gltf-transform/core");
const { ALL_EXTENSIONS } = await load("@gltf-transform/extensions");
const { dedup, prune, weld, simplifyPrimitive, textureCompress, meshopt } = await load(
  "@gltf-transform/functions",
);
const { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = await load("meshoptimizer");
const sharp = (await load("sharp")).default;
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);

const [, , input, output, credit, budget = "300000"] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "meshopt.encoder": MeshoptEncoder,
  "meshopt.decoder": MeshoptDecoder,
});
const doc = await io.read(input);
const root = doc.getRoot();
root.getAsset().copyright = credit;
await doc.transform(weld());

const prims = root.listMeshes().flatMap((m) => m.listPrimitives());
const count = (p) => p.getIndices().getCount() / 3;
const total = prims.reduce((n, p) => n + count(p), 0);
// The eye goes to the paint and the wheels first, so those keep more of their detail.
const weight = (p) => (/^(paint|glass|lens)/.test(p.getMaterial().getName()) ? 2.4 : 1);
const share = Number(budget) / prims.reduce((n, p) => n + count(p) * weight(p), 0);
for (const p of prims) {
  const ratio = Math.min(1, share * weight(p));
  if (ratio < 1) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error: Number(process.env.ERROR ?? 0.004) });
}
const after = prims.reduce((n, p) => n + count(p), 0);

await doc.transform(
  // Not the materials: the app tells them apart by name, even where two look the same.
  dedup({ propertyTypes: ["Accessor", "Mesh", "Texture"] }),
  // The empty nodes mark where the wheels go.
  prune({ keepAttributes: true, keepLeaves: true }),
  textureCompress({ encoder: sharp, targetFormat: "webp", quality: 80 }),
  meshopt({ encoder: MeshoptEncoder, level: "high", quantizePosition: 14, quantizeNormal: 10 }),
);
await io.write(output, doc);
console.log(
  output,
  Math.round(total),
  "->",
  Math.round(after),
  "triangles,",
  statSync(output).size,
  "bytes",
);
