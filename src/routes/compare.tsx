import { createFileRoute } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { cars, formatPrice, type Car } from "@/lib/cars";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Fleet Comparison — PrimeWheels" },
      { name: "description", content: "Cross-examine technical specifications across the PrimeWheels lineup." },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const [selected, setSelected] = useState<string[]>(["e-phantom", "neuron-gt", "model-s-plaid"]);
  const [picking, setPicking] = useState(false);

  const list = selected.map((id) => cars.find((c) => c.id === id)!).filter(Boolean) as Car[];
  const remove = (id: string) => setSelected((s) => s.filter((x) => x !== id));
  const add = (id: string) => {
    setSelected((s) => (s.includes(id) || s.length >= 4 ? s : [...s, id]));
    setPicking(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="label-eyebrow">Precision Analysis</div>
      <h1 className="mt-3 font-display text-5xl font-bold md:text-7xl">FLEET<br />COMPARISON.</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Cross-examine technical specifications across the PrimeWheels lineup. Find your optimal performance profile.
      </p>

      <div className="mt-12 overflow-x-auto">
        <div className="grid gap-4" style={{ gridTemplateColumns: `200px repeat(${list.length}, minmax(220px, 1fr)) 220px` }}>
          <div />
          {list.map((c) => (
            <div key={c.id} className="relative rounded-sm border border-border bg-card p-4">
              <button
                onClick={() => remove(c.id)}
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                aria-label="Remove"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="aspect-[4/3] overflow-hidden rounded-sm">
                <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
              </div>
              <div className="mt-3 font-display font-bold">{c.name}</div>
              <div className="font-mono text-xs text-muted-foreground">{formatPrice(c.price)}</div>
            </div>
          ))}
          {list.length < 4 && (
            <div>
              {picking ? (
                <div className="rounded-sm border border-border bg-card p-3">
                  <div className="label-eyebrow mb-2">Add vehicle</div>
                  <div className="space-y-1">
                    {cars.filter((c) => !selected.includes(c.id)).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => add(c.id)}
                        className="block w-full rounded-sm px-3 py-2 text-left text-sm hover:bg-secondary"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setPicking(true)}
                  className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Plus className="h-5 w-5" />
                  <span className="font-mono text-xs uppercase tracking-widest">Add Vehicle</span>
                </button>
              )}
            </div>
          )}
        </div>

        {list.length > 0 && (
          <div className="mt-10 overflow-hidden rounded-sm border border-border bg-card">
            <Row label="Horsepower" values={list.map((c) => `${c.specs.hp} HP`)} />
            <Row label="Acceleration (0–60)" values={list.map((c) => `${c.specs.zeroSixty}s`)} />
            <Row label="Range" values={list.map((c) => `${c.specs.range} MI`)} />
            <Row label="Top Speed" values={list.map((c) => `${c.specs.topSpeed} MPH`)} />
            <Row label="Category" values={list.map((c) => c.category)} />
            <Row label="Brand" values={list.map((c) => c.brand)} />
            <Row label="Price" values={list.map((c) => formatPrice(c.price))} />
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="grid items-center border-b border-border last:border-0" style={{ gridTemplateColumns: `200px repeat(${values.length}, minmax(220px, 1fr))` }}>
      <div className="border-r border-border bg-secondary/40 px-5 py-4 text-sm text-muted-foreground">{label}</div>
      {values.map((v, i) => (
        <div key={i} className="px-5 py-4 font-display text-lg font-bold">{v}</div>
      ))}
    </div>
  );
}
