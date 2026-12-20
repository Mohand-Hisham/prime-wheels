import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, Check, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getCar, formatPrice, cars } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cars/$carId")({
  loader: ({ params }) => {
    const car = getCar(params.carId);
    if (!car) throw notFound();
    return { car };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.car.name} — PrimeWheels` },
          { name: "description", content: loaderData.car.description },
          { property: "og:title", content: `${loaderData.car.name} — PrimeWheels` },
          { property: "og:description", content: loaderData.car.description },
          { property: "og:image", content: loaderData.car.image },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-6 py-32 text-center">
      <h1 className="font-display text-3xl font-bold">Vehicle not found</h1>
      <Link to="/browse" className="mt-6 inline-block text-primary underline">Back to atelier</Link>
    </div>
  ),
  errorComponent: () => <div className="p-12 text-center text-muted-foreground">Something went wrong.</div>,
  component: CarPage,
});

function CarPage() {
  const { car } = Route.useLoaderData();
  const { addToCart, inCart, isFavorite, toggleFavorite } = useStore();

  const onAdd = () => {
    addToCart(car.id);
    toast.success(`${car.name} added to your cart`);
  };

  const related = cars.filter((c) => c.id !== car.id).slice(0, 3);

  return (
    <div>
      <div className="mx-auto max-w-7xl px-6 pt-10">
        <Link to="/browse" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Back to atelier
        </Link>
      </div>

      <section className="relative mt-10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-6">
          <div className="relative aspect-[16/9] overflow-hidden rounded-sm border border-border bg-card">
            <img src={car.image} alt={car.name} className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/40 to-transparent p-10">
              <div className="label-eyebrow">{car.brand} · {car.category}</div>
              <h1 className="mt-3 font-display text-5xl font-extrabold md:text-7xl">{car.name}</h1>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_400px]">
        <div>
          <div className="label-eyebrow">Technical Prowess</div>
          <h2 className="mt-3 font-display text-3xl font-bold">A study in equilibrium.</h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">{car.description}</p>

          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border md:grid-cols-4">
            <Spec label="HP" value={car.specs.hp} />
            <Spec label="0–60" value={`${car.specs.zeroSixty}s`} />
            <Spec label="Range" value={`${car.specs.range}mi`} />
            <Spec label="Top Speed" value={`${car.specs.topSpeed}mph`} />
          </div>

          <div className="mt-10">
            <div className="label-eyebrow">Patron Experience</div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[
                "Open Sky Glass Roof",
                "Premium Audio Suite",
                "Onboard EV Diagnostics",
                "Bespoke Leather Trim",
                "Heated Performance Seats",
                "Concierge Delivery",
              ].map((f) => (
                <div key={f} className="flex items-center gap-3 rounded-sm border border-border bg-card p-4 text-sm">
                  <Check className="h-4 w-4 text-primary" /> {f}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-sm border border-border bg-card p-8">
            <div className="label-eyebrow">Investment</div>
            <div className="mt-2 font-display text-4xl font-bold">{formatPrice(car.price)}</div>
            <p className="mt-2 text-xs text-muted-foreground">Excludes destination & options. Delivery in 6–10 weeks.</p>

            <button
              onClick={onAdd}
              disabled={inCart(car.id)}
              className="mt-6 w-full rounded-sm bg-primary py-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[var(--shadow-glow)] disabled:opacity-60"
            >
              {inCart(car.id) ? "In your cart" : "Add to Cart"}
            </button>
            <button
              onClick={() => toggleFavorite(car.id)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-sm border border-border py-3 font-mono text-xs uppercase tracking-widest hover:border-primary"
            >
              <Heart className={cn("h-4 w-4", isFavorite(car.id) && "fill-primary text-primary")} />
              {isFavorite(car.id) ? "Saved" : "Save to Favorites"}
            </button>

            <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
              <Row label="Configuration" value="Performance" />
              <Row label="Warranty" value="8 yr / 100k mi" />
              <Row label="Charging" value="350 kW DC" />
            </div>
          </div>
        </aside>
      </section>

      <section className="mx-auto mt-32 max-w-7xl px-6">
        <div className="label-eyebrow">More from the atelier</div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {related.map((c) => (
            <Link
              key={c.id}
              to="/cars/$carId"
              params={{ carId: c.id }}
              className="group overflow-hidden rounded-sm border border-border bg-card transition-colors hover:border-primary/60"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="font-display font-bold">{c.name}</div>
                <div className="font-mono text-sm">{formatPrice(c.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-card p-6">
      <div className="label-eyebrow">{label}</div>
      <div className="mt-2 font-display text-3xl font-bold">{value}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}
