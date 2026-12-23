import { wheelGeometry, tyreGeometry } from "../../src/components/configurator/wheels";
import fs from "fs";
const out: Record<string, unknown> = {};
const put = (n: string, g: any) => {
  const f = g;
  out[n] = {
    p: Array.from(f.attributes.position.array),
    n: Array.from(f.attributes.normal.array),
    uv: f.attributes.uv ? Array.from(f.attributes.uv.array) : null,
    i: f.index ? Array.from(f.index.array) : null,
  };
};
for (const d of ["aero", "mesh"] as const) {
  const w = wheelGeometry(d)!;
  put(d + "_face", w.face);
  put(d + "_accent", w.accent);
}
const t = tyreGeometry();
put("tyre_side", t.side);
put("tyre_tread", t.tread);
fs.writeFileSync(process.argv[2], JSON.stringify(out));
