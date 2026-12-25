// Makes the exported cars small enough for the web: fewer triangles, WebP textures, meshopt.
// Needs: npm install @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
// Use:   node slim.mjs work/porsche-macan-s-full.glb ../../public/models/porsche-macan-s.glb "credit line" [triangles besides paint and glass]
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

const [, , input, output, credit, budget = "220000"] = process.argv;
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
// Reflections show the smallest dent, so paint and glass may hardly change shape. The rest shares the budget.
const shiny = (p) => /^(paint|glass|lens)/i.test(p.getMaterial().getName());
const bodywork = prims.filter(shiny).reduce((n, p) => n + count(p), 0);
const rest = prims.filter((p) => !shiny(p));
const share = Number(budget) / rest.reduce((n, p) => n + count(p), 0);
for (const p of prims) {
  const [ratio, error] = shiny(p)
    ? [Math.min(1, 250000 / bodywork), 0.00004]
    : [Math.min(1, share), 0.004];
  if (ratio < 1) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error });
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
