import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, Check, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getCar, formatPrice, cars, fullName } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { CarCard } from "@/components/CarCard";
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
          { title: `${fullName(loaderData.car)} — PrimeWheels` },
          { name: "description", content: loaderData.car.description },
          { property: "og:title", content: `${fullName(loaderData.car)} — PrimeWheels` },
          { property: "og:description", content: loaderData.car.description },
          { property: "og:image", content: loaderData.car.image },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-6 py-32 text-center">
      <h1 className="text-3xl font-semibold">We could not find that car</h1>
      <p className="mt-3 text-muted-foreground">It may have been sold or removed.</p>
      <Link
        to="/browse"
        className="mt-6 inline-block text-highlight underline-offset-4 hover:underline"
      >
        See all cars
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="p-12 text-center text-muted-foreground">
      This page did not load. Refresh to try again.
    </div>
  ),
  component: CarPage,
});

function CarPage() {
  const { car } = Route.useLoaderData();
  const { addToCart, inCart, isFavorite, toggleFavorite } = useStore();
  const fav = isFavorite(car.id);

  const onAdd = () => {
    addToCart(car.id);
    toast.success(`${fullName(car)} is in your cart`);
  };

  const others = cars.filter((c) => c.id !== car.id);
  const related = [
    ...others.filter((c) => c.category === car.category),
    ...others.filter((c) => c.category !== car.category),
  ].slice(0, 3);

  const facts: [string, string][] = [
    ["Year", String(car.year)],
    ["Body", car.category],
    ["Powertrain", car.powertrain],
    ...(car.range ? ([["Electric range", `${car.range} mi`]] as [string, string][]) : []),
    ["Torque", `${car.specs.torque} lb-ft`],
  ];

  return (
    <div>
      <div className="relative">
        <img
          src={car.image}
          alt={fullName(car)}
          width={1800}
          height={1200}
          className="h-[58dvh] min-h-80 w-full object-cover object-[50%_62%] lg:h-[68dvh]"
        />
        <Link
          to="/browse"
          className="absolute left-4 top-4 inline-flex h-10 items-center gap-2 rounded-md bg-background px-4 text-sm font-medium transition-colors hover:bg-secondary sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-4 w-4" /> All cars
        </Link>
      </div>

      <section className="mx-auto mt-10 grid max-w-7xl gap-12 px-6 lg:mt-14 lg:grid-cols-[1fr_380px]">
        <div>
          <h1 className="text-5xl font-semibold md:text-6xl">{fullName(car)}</h1>
          <p className="mt-3 text-xl text-muted-foreground">{car.tagline}</p>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-y border-border py-7">
            <Spec label="Power" value={car.specs.hp} unit="hp" />
            <Spec label="0–60 mph" value={car.specs.zeroSixty.toFixed(1)} unit="s" />
            <Spec label="Top speed" value={car.specs.topSpeed} unit="mph" />
          </dl>

          <p className="mt-10 max-w-2xl text-lg leading-relaxed">{car.description}</p>

          <h2 className="mt-12 text-2xl font-semibold">What you get</h2>
          <ul className="mt-5 grid gap-x-10 gap-y-3.5 sm:grid-cols-2">
            {car.highlights.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-highlight" /> {f}
              </li>
            ))}
          </ul>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg bg-secondary p-7">
            <div className="text-sm text-muted-foreground">Price from</div>
            <div className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
              {formatPrice(car.price)}
            </div>
            {car.priceNote && <p className="mt-2 text-sm text-muted-foreground">{car.priceNote}</p>}

            <Link
              to="/configure"
              search={{ car: car.id }}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              Build yours
            </Link>
            {!car.concept && (
              <button
                type="button"
                onClick={onAdd}
                disabled={inCart(car.id)}
                className="mt-2.5 h-12 w-full rounded-md border border-foreground text-sm font-semibold transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-55"
              >
                {inCart(car.id) ? "In your cart" : "Add to cart"}
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(car.id)}
              aria-pressed={fav}
              className="mt-2.5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md border border-input text-sm font-semibold transition-colors hover:border-foreground"
            >
              <Heart className={cn("h-4 w-4", fav && "fill-destructive text-destructive")} />
              {fav ? "Saved" : "Save"}
            </button>

            <dl className="mt-7 space-y-3 border-t border-border pt-6 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </section>

      <section className="mx-auto mt-28 max-w-7xl px-6">
        <h2 className="text-3xl font-semibold">You might also like</h2>
        <div className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-3">
          {related.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Spec({ label, value, unit }: { label: string; value: string | number; unit: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-sm text-muted-foreground">{label}</dt>
      <dd className="text-3xl font-semibold tracking-tight tabular-nums md:text-5xl">
        {value}
        <span className="ml-1 text-base font-normal tracking-normal md:text-lg">{unit}</span>
      </dd>
    </div>
  );
}
