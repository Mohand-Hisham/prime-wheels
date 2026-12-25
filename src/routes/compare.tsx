import { createFileRoute } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { cars, formatPrice, fullName, getCar, type Car } from "@/lib/cars";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare cars — Ardenne" },
      {
        name: "description",
        content:
          "Put up to four cars next to each other and compare power, speed, range and price.",
      },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const [selected, setSelected] = useState<string[]>([
    "porsche-911-turbo-s",
    "porsche-taycan-turbo-s",
    "porsche-panamera-turbo",
  ]);
  const [picking, setPicking] = useState(false);

  const list = selected.map((id) => getCar(id)!).filter(Boolean) as Car[];
  const columns = gridColumns(list.length);
  const remove = (id: string) => setSelected((s) => s.filter((x) => x !== id));
  const add = (id: string) => {
    setSelected((s) => (s.includes(id) || s.length >= 4 ? s : [...s, id]));
    setPicking(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-5xl font-semibold md:text-6xl">Compare cars</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Put up to four cars next to each other and compare power, speed, range and price.
      </p>

      <div
        className="mt-12 overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Comparison table"
      >
        <div className="grid" style={{ gridTemplateColumns: columns }}>
          <div />
          {list.map((c) => (
            <div key={c.id} className="relative pr-6">
              <button
                onClick={() => remove(c.id)}
                className="absolute right-8 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-background hover:bg-secondary"
                aria-label={`Remove ${fullName(c)}`}
              >
                <X className="h-4 w-4" />
              </button>
              <div className="aspect-[3/2] overflow-hidden rounded-md">
                <img src={c.image} alt={fullName(c)} className="h-full w-full object-cover" />
              </div>
              <div className="mt-3 font-semibold">{fullName(c)}</div>
              <div className="text-sm tabular-nums text-muted-foreground">
                {formatPrice(c.price)}
              </div>
            </div>
          ))}
          {list.length < 4 && (
            <div>
              {picking ? (
                <div className="rounded-md border border-border bg-card p-3">
                  <div className="mb-2 px-3 text-sm font-semibold">Add a car</div>
                  <div className="space-y-1">
                    {cars
                      .filter((c) => !selected.includes(c.id))
                      .map((c) => (
                        <button
                          key={c.id}
                          onClick={() => add(c.id)}
                          className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                        >
                          {fullName(c)}
                        </button>
                      ))}
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setPicking(true)}
                  className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border text-muted-foreground transition-colors hover:border-foreground"
                >
                  <Plus className="h-5 w-5" />
                  <span className="text-sm font-semibold">Add a car</span>
                </button>
              )}
            </div>
          )}
        </div>

        {list.length > 0 && (
          <div className="mt-8 border-t border-border">
            <Row label="Power" values={list.map((c) => `${c.specs.hp} hp`)} />
            <Row label="0–60 mph" values={list.map((c) => `${c.specs.zeroSixty.toFixed(1)} s`)} />
            <Row label="Torque" values={list.map((c) => `${c.specs.torque} lb-ft`)} />
            <Row label="Top speed" values={list.map((c) => `${c.specs.topSpeed} mph`)} />
            <Row label="Powertrain" values={list.map((c) => c.powertrain)} />
            <Row
              label="Electric range"
              values={list.map((c) => (c.range ? `${c.range} mi` : "–"))}
            />
            <Row label="Body style" values={list.map((c) => c.category)} />
            <Row label="Year" values={list.map((c) => String(c.year))} />
            <Row label="Price" values={list.map((c) => formatPrice(c.price))} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Cards and table rows use the same columns, with room for the "add" tile until four are picked. */
const gridColumns = (count: number) =>
  `9rem repeat(${count}, minmax(13rem, 1fr))${count < 4 ? " minmax(11rem, 1fr)" : ""}`;

function Row({ label, values }: { label: string; values: string[] }) {
  const columns = gridColumns(values.length);
  return (
    <div
      className="grid items-center border-b border-border last:border-0"
      style={{ gridTemplateColumns: columns }}
    >
      <div className="py-4 pr-4 text-sm text-muted-foreground">{label}</div>
      {values.map((v, i) => (
        <div key={i} className="py-4 pr-6 text-lg font-medium tabular-nums">
          {v}
        </div>
      ))}
    </div>
  );
}
