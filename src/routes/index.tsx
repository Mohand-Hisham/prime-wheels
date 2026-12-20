import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import heroImage from "@/assets/hero-ephantom.jpg";
import { cars, formatPrice } from "@/lib/cars";
import { CarCard } from "@/components/CarCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PrimeWheels — Premium Electric Cars" },
      { name: "description", content: "Hand-assembled electric performance cars. Configure, compare, and reserve your build." },
    ],
  }),
  component: Index,
});

function Index() {
  const [brand, setBrand] = useState("All");
  const [maxPrice, setMaxPrice] = useState(300000);
  const [q, setQ] = useState("");
  const navigate = Route.useNavigate();

  const featured = cars.slice(1, 4);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/browse",
      search: { q: q || undefined, brand: brand === "All" ? undefined : brand, maxPrice },
    });
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src={heroImage}
            alt="E-Phantom Equilibrium"
            width={1920}
            height={1080}
            className="h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-32 pt-24 md:pt-40">
          <div className="label-eyebrow">Limited Series Release</div>
          <h1 className="mt-6 font-display text-6xl font-extrabold leading-[0.95] md:text-8xl">
            E-PHANTOM
            <br />
            <span className="gradient-text">EQUILIBRIUM.</span>
          </h1>

          <div className="mt-12 grid max-w-xl grid-cols-3 gap-8 border-y border-border/60 py-6">
            <HeroStat label="0–60 mph" value="1.92s" />
            <HeroStat label="Range" value="480 mi" />
            <HeroStat label="Peak Power" value="1020 hp" />
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/cars/$carId"
              params={{ carId: "e-phantom" }}
              className="group inline-flex items-center gap-3 rounded-sm bg-primary px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[var(--shadow-glow)]"
            >
              Configure your build
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/browse"
              className="inline-flex items-center gap-3 rounded-sm border border-border px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.25em] transition-colors hover:border-primary hover:text-primary"
            >
              Explore Atelier
            </Link>
          </div>
        </div>

        {/* Search bar */}
        <div className="mx-auto -mb-12 max-w-7xl px-6">
          <form
            onSubmit={onSearch}
            className="relative grid grid-cols-1 gap-4 rounded-sm border border-border bg-card/80 p-4 backdrop-blur-xl md:grid-cols-[1fr_180px_180px_auto]"
          >
            <div className="flex items-center gap-3 rounded-sm bg-background/60 px-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by model or keyword…"
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <SelectField label="Brand" value={brand} onChange={setBrand} options={["All", "Kinetic", "Apex", "Vector", "Maranello"]} />
            <SelectField
              label="Max Price"
              value={`${formatPrice(maxPrice)}`}
              onChange={(v) => setMaxPrice(Number(v.replace(/[^0-9]/g, "")) || 300000)}
              options={["$80,000", "$150,000", "$200,000", "$300,000"]}
            />
            <button
              type="submit"
              className="rounded-sm bg-primary px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Search Atelier
            </button>
          </form>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-6 pt-32">
        <div className="flex items-end justify-between">
          <div>
            <div className="label-eyebrow">Featured Inventory</div>
            <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Selected for the season.</h2>
          </div>
          <Link to="/browse" className="hidden items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground md:inline-flex">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => <CarCard key={c.id} car={c} />)}
        </div>
      </section>

      {/* Strip */}
      <section className="mx-auto mt-32 max-w-7xl px-6">
        <div className="grid gap-10 rounded-sm border border-border bg-[var(--gradient-surface)] p-12 md:grid-cols-3">
          {[
            ["01", "Hand assembled", "Each chassis is signed by the engineer who tuned it."],
            ["02", "Concierge delivery", "White-glove handover anywhere in the world."],
            ["03", "Lifetime atelier", "Annual servicing and software for the lifetime of your car."],
          ].map(([num, title, body]) => (
            <div key={num}>
              <div className="font-mono text-xs text-primary">{num}</div>
              <div className="mt-4 font-display text-xl font-bold">{title}</div>
              <p className="mt-3 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="label-eyebrow">{label}</div>
      <div className="mt-2 font-display text-3xl font-bold">{value}</div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="flex flex-col rounded-sm bg-background/60 px-4 py-2">
      <span className="label-eyebrow">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-sm outline-none"
      >
        {options.map((o) => <option key={o} value={o} className="bg-background">{o}</option>)}
      </select>
    </label>
  );
}
