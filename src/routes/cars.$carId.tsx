import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, Plus } from "lucide-react";
import { toast } from "sonner";
import { getCar, formatPrice, cars, fullName, type Car } from "@/lib/cars";
import { catalogOf, isBuildable, posterOf } from "@/lib/configurator/catalog";
import { licenceUrl, photosOf, type Photo } from "@/lib/photos";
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
          { title: `${fullName(loaderData.car)} — Ardenne` },
          { name: "description", content: loaderData.car.description },
          { property: "og:title", content: `${fullName(loaderData.car)} — Ardenne` },
          { property: "og:description", content: loaderData.car.description },
          { property: "og:image", content: loaderData.car.image },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-6 py-32 text-center">
      <h1 className="text-3xl font-semibold">We could not find that car</h1>
      <p className="mt-3 text-muted-foreground">It may have been removed from the site.</p>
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
  const { addToSelection, isSelected, isFavorite, toggleFavorite } = useStore();
  const fav = isFavorite(car.id);

  const onAdd = () => {
    addToSelection(car.id);
    toast.success(`${fullName(car)} is in your selection`);
  };

  const others = cars.filter((c) => c.id !== car.id);
  const related = [
    ...others.filter((c) => c.line === car.line),
    ...others.filter((c) => c.line !== car.line),
  ].slice(0, 3);

  const facts: [string, string][] = [
    ["Year", String(car.year)],
    ["Body", car.category],
    ["Powertrain", car.powertrain],
    ...(car.range ? ([["Electric range", `${car.range} mi`]] as [string, string][]) : []),
    ["Torque", `${car.specs.torque} lb-ft`],
  ];

  const quiet =
    "inline-flex h-12 grow items-center justify-center gap-2 whitespace-nowrap rounded-md border border-input px-3 text-sm font-semibold transition-colors hover:border-foreground";

  return (
    <div>
      <div className="relative">
        <Gallery key={car.id} car={car} />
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

          {isBuildable(car.id) && <BuildTeaser car={car} />}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg bg-secondary p-7">
            <div className="text-sm text-muted-foreground">List price in {car.year}</div>
            <div className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
              {formatPrice(car.price)}
            </div>

            <Link
              to="/contact-dealer"
              search={{ car: car.id }}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              Contact dealer
            </Link>
            {isBuildable(car.id) && (
              <Link
                to="/configure"
                search={{ car: car.id }}
                className="mt-2.5 flex h-12 w-full items-center justify-center rounded-md border border-foreground text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
              >
                Build your own
              </Link>
            )}
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {isSelected(car.id) ? (
                <Link to="/contact-dealer" className={quiet}>
                  <Check className="h-4 w-4" /> In your selection
                </Link>
              ) : (
                <button type="button" onClick={onAdd} className={quiet}>
                  <Plus className="h-4 w-4" /> Add to selection
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleFavorite(car.id)}
                aria-pressed={fav}
                className={quiet}
              >
                <Heart className={cn("h-4 w-4", fav && "fill-destructive text-destructive")} />
                {fav ? "Saved" : "Save"}
              </button>
            </div>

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

      {/* On phones the price box is far down the page, so its main action stays in reach here. */}
      <div className="sticky bottom-0 z-30 mt-16 flex items-center justify-between gap-4 border-t border-border bg-background px-4 py-3 sm:px-6 lg:hidden">
        <div>
          <div className="font-medium tabular-nums">{formatPrice(car.price)}</div>
          <div className="text-xs text-muted-foreground">List price in {car.year}</div>
        </div>
        <Link
          to="/contact-dealer"
          search={{ car: car.id }}
          className="inline-flex h-12 items-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
        >
          Contact dealer
        </Link>
      </div>
    </div>
  );
}

/** The photographs of a car: one large, the others underneath to pick from. */
function Gallery({ car }: { car: Car }) {
  const photos = photosOf(car.id);
  const [current, setCurrent] = useState(0);
  const photo: Photo = photos[current];
  return (
    <>
      <img
        src={photo.src}
        alt={photo.alt || fullName(car)}
        width={1800}
        height={1200}
        className="h-[58dvh] min-h-80 w-full bg-muted object-cover object-[50%_62%] lg:h-[72dvh]"
      />
      {(photos.length > 1 || photo.by) && (
        <div className="mx-auto mt-3 flex max-w-7xl flex-wrap items-start justify-between gap-x-8 gap-y-3 px-6">
          {photos.length > 1 && (
            <div className="flex gap-2.5">
              {photos.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`Photo ${i + 1}: ${p.alt}`}
                  aria-pressed={i === current}
                  className="h-14 w-[5.25rem] overflow-hidden rounded-md outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-foreground sm:h-20 sm:w-[7.5rem]"
                >
                  <img src={p.src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {photo.by && (
            <p className="text-xs text-muted-foreground">
              Photo by{" "}
              <a href={photo.page} className="underline underline-offset-2 hover:text-foreground">
                {photo.by}
              </a>
              ,{" "}
              <a
                href={licenceUrl(photo.licence!)}
                className="underline underline-offset-2 hover:text-foreground"
              >
                {photo.licence}
              </a>
            </p>
          )}
        </div>
      )}
    </>
  );
}

function BuildTeaser({ car }: { car: Car }) {
  const catalog = catalogOf(car.id);
  return (
    <div className="group relative mt-14 grid items-center gap-6 rounded-lg bg-secondary p-5 sm:grid-cols-2">
      <img
        src={posterOf(catalog)}
        alt=""
        loading="lazy"
        className="aspect-video w-full rounded-md object-cover"
      />
      <div>
        <h2 className="text-2xl font-semibold">Make it yours</h2>
        <p className="mt-2 text-muted-foreground">
          {catalog.paints.length} colours, {catalog.wheels.length} wheel designs and{" "}
          {catalog.extras.length} extras to choose from.
        </p>
        <Link
          to="/configure"
          search={{ car: car.id }}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
        >
          <span aria-hidden className="absolute inset-0 rounded-lg" />
          Build your own
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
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
