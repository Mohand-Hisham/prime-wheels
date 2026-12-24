import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { brands, cars, categories, fullName, maxCarPrice, powertrains } from "@/lib/cars";
import { CarCard } from "@/components/CarCard";

type Search = {
  q?: string;
  brand?: string;
  category?: string;
  maxPrice?: number;
  power?: string;
  build?: boolean;
};

export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    brand: typeof s.brand === "string" ? s.brand : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    maxPrice: typeof s.maxPrice === "number" ? s.maxPrice : Number(s.maxPrice) || undefined,
    power: typeof s.power === "string" ? s.power : undefined,
    build: s.build === true || undefined,
  }),
  head: () => ({
    meta: [
      { title: "All cars — PrimeWheels" },
      {
        name: "description",
        content:
          "Every car we sell, from the Mini Cooper S to the McLaren 720S. Filter by brand, body style and price.",
      },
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
      const q = search.q.trim().toLowerCase();
      list = list.filter((c) => `${fullName(c)} ${c.powertrain}`.toLowerCase().includes(q));
    }
    if (search.brand) list = list.filter((c) => c.brand === search.brand);
    if (search.category) list = list.filter((c) => c.category === search.category);
    if (search.power) list = list.filter((c) => c.powertrain === search.power);
    if (search.maxPrice) list = list.filter((c) => c.price <= (search.maxPrice as number));
    if (search.build) list = list.filter((c) => c.buildable);
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "power") list.sort((a, b) => b.specs.hp - a.specs.hp);
    return list;
  }, [search, sort]);

  const setSearch = (patch: Partial<Search>) =>
    navigate({ search: (prev: Search) => ({ ...prev, ...patch }) });

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-5xl font-semibold md:text-6xl">All cars</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "car matches" : "cars match"}. Filter by
            brand, body style, powertrain or price.
          </p>
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          aria-label="Sort by"
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:w-auto"
        >
          <option value="new">Recommended</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="power">Most powerful</option>
        </select>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-8 rounded-lg bg-secondary p-6 lg:sticky lg:top-24 lg:self-start">
          <FilterGroup title="Brand">
            {brands.map((b) => (
              <Check
                key={b}
                label={b}
                checked={search.brand === b}
                onChange={(v) => setSearch({ brand: v ? b : undefined })}
              />
            ))}
          </FilterGroup>
          <FilterGroup title="Body style">
            {categories.map((c) => (
              <Check
                key={c}
                label={c}
                checked={search.category === c}
                onChange={(v) => setSearch({ category: v ? c : undefined })}
              />
            ))}
          </FilterGroup>
          <FilterGroup title="Powertrain">
            {powertrains.map((p) => (
              <Check
                key={p}
                label={p}
                checked={search.power === p}
                onChange={(v) => setSearch({ power: v ? p : undefined })}
              />
            ))}
          </FilterGroup>
          <FilterGroup title="Price up to">
            <input
              type="range"
              aria-label="Highest price"
              min={35000}
              max={maxCarPrice}
              step={5000}
              value={search.maxPrice ?? maxCarPrice}
              onChange={(e) => setSearch({ maxPrice: Number(e.target.value) })}
              className="w-full accent-[var(--highlight)]"
            />
            <div className="mt-2 text-sm tabular-nums text-muted-foreground">
              ${(search.maxPrice ?? maxCarPrice).toLocaleString()}
            </div>
          </FilterGroup>
          <FilterGroup title="Made to order">
            <Check
              label="Build your own"
              checked={!!search.build}
              onChange={(v) => setSearch({ build: v || undefined })}
            />
          </FilterGroup>
          <button
            onClick={() => navigate({ search: {} })}
            className="w-full rounded-md border border-input py-2.5 text-sm font-semibold hover:border-foreground"
          >
            Clear filters
          </button>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-12 text-center text-muted-foreground">
              No cars match those filters.
              <Link to="/browse" className="ml-2 text-highlight underline">
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
              {filtered.map((c) => (
                <CarCard key={c.id} car={c} />
              ))}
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
      <div className="mb-3 text-sm font-semibold">{title}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--highlight)]"
      />
      {label}
    </label>
  );
}
