import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { cars } from "@/lib/cars";
import { CarCard } from "@/components/CarCard";

type Search = { q?: string; brand?: string; category?: string; maxPrice?: number };

export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    brand: typeof s.brand === "string" ? s.brand : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    maxPrice: typeof s.maxPrice === "number" ? s.maxPrice : Number(s.maxPrice) || undefined,
  }),
  head: () => ({
    meta: [
      { title: "Browse — Kinetic Atelier" },
      { name: "description", content: "Explore the complete Kinetic atelier inventory of electric hypercars, grand tourers, sedans and SUVs." },
    ],
  }),
  component: BrowsePage,
});

function BrowsePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [sort, setSort] = useState<"new" | "price-asc" | "price-desc" | "power">("new");

  const filtered = useMemo(() => {
    let list = [...cars];
    if (search.q) {
      const q = search.q.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.brand.toLowerCase().includes(q));
    }
    if (search.brand) list = list.filter((c) => c.brand === search.brand);
    if (search.category) list = list.filter((c) => c.category === search.category);
    if (search.maxPrice) list = list.filter((c) => c.price <= (search.maxPrice as number));
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "power") list.sort((a, b) => b.specs.hp - a.specs.hp);
    return list;
  }, [search, sort]);

  const setSearch = (patch: Partial<Search>) =>
    navigate({ search: (prev: Search) => ({ ...prev, ...patch }) });

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-5xl font-bold md:text-6xl">Electric Atelier.</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Browse all of our hand-assembled electric vehicles. Filter by brand, segment or price.
          </p>
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="hidden rounded-sm border border-border bg-card px-4 py-2 font-mono text-xs uppercase tracking-widest md:block"
        >
          <option value="new">Newest Arrivals</option>
          <option value="price-asc">Price · Low</option>
          <option value="price-desc">Price · High</option>
          <option value="power">Power</option>
        </select>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-8 rounded-sm border border-border bg-card p-6 lg:sticky lg:top-20 lg:self-start">
          <FilterGroup title="Brand">
            {["Kinetic", "Apex", "Vector", "Maranello"].map((b) => (
              <Check
                key={b}
                label={b}
                checked={search.brand === b}
                onChange={(v) => setSearch({ brand: v ? b : undefined })}
              />
            ))}
          </FilterGroup>
          <FilterGroup title="Category">
            {["Sedan", "Coupe", "SUV", "Hypercar"].map((c) => (
              <Check
                key={c}
                label={c}
                checked={search.category === c}
                onChange={(v) => setSearch({ category: v ? c : undefined })}
              />
            ))}
          </FilterGroup>
          <FilterGroup title="Max Price">
            <input
              type="range"
              min={50000}
              max={300000}
              step={5000}
              value={search.maxPrice ?? 300000}
              onChange={(e) => setSearch({ maxPrice: Number(e.target.value) })}
              className="w-full accent-[var(--color-primary)]"
            />
            <div className="mt-2 font-mono text-xs text-muted-foreground">
              Up to ${(search.maxPrice ?? 300000).toLocaleString()}
            </div>
          </FilterGroup>
          <button
            onClick={() => navigate({ search: {} })}
            className="w-full rounded-sm border border-border py-2 font-mono text-xs uppercase tracking-widest hover:border-primary hover:text-primary"
          >
            Reset Filters
          </button>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <div className="rounded-sm border border-dashed border-border p-12 text-center text-muted-foreground">
              No vehicles match those filters.
              <Link to="/browse" className="ml-2 text-primary underline">Reset</Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filtered.map((c) => <CarCard key={c.id} car={c} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label-eyebrow mb-3">{title}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--color-primary)]"
      />
      {label}
    </label>
  );
}
