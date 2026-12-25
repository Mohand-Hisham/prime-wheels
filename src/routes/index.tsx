import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import { cars, formatPrice, fullName, getCar, lines, maxCarPrice } from "@/lib/cars";
import { CarCard } from "@/components/CarCard";
import { HeroVideo } from "@/components/HeroVideo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ardenne — Porsche cars to browse and build" },
      {
        name: "description",
        content:
          "Browse, compare and build Porsche cars: 911, 718, Taycan, Panamera, Cayenne and Macan.",
      },
    ],
  }),
  component: Index,
});

const pick = (...ids: string[]) => ids.map((id) => getCar(id)!);

const hero = getCar("porsche-911-turbo-s")!;
const featured = pick(
  "porsche-911-gt3-rs",
  "porsche-taycan-turbo-s",
  "porsche-panamera-turbo",
  "porsche-718-cayman-gt4",
  "porsche-cayenne-gts-coupe",
  "porsche-911-turbo-930",
);
const electric = getCar("porsche-taycan-turbo-s")!;
const compared = pick("porsche-911-carrera-4s", "porsche-718-cayman-gt4");

const priceSteps = [60_000, 100_000, 150_000, 190_000, maxCarPrice];

function Index() {
  const [line, setLine] = useState("");
  const [maxPrice, setMaxPrice] = useState(maxCarPrice);
  const [q, setQ] = useState("");
  const navigate = Route.useNavigate();

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void navigate({
      to: "/browse",
      search: {
        q: q.trim() || undefined,
        line: line || undefined,
        maxPrice: maxPrice === maxCarPrice ? undefined : maxPrice,
      },
    });
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <HeroVideo className="h-[82dvh] min-h-[34rem] w-full object-cover object-[57%_60%] sm:object-[50%_60%]" />
        {/* Shades the sky behind the headline, and the road behind the figures. */}
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/5 via-55% to-black/65" />
        <div className="absolute inset-x-0 top-0 mx-auto max-w-7xl px-6 pt-14 text-white md:pt-20">
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] md:text-7xl">
            Find the car you keep thinking about
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/browse"
              className="inline-flex h-12 items-center rounded-md bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-white/85"
            >
              Shop all {cars.length} cars
            </Link>
            <Link
              to="/compare"
              className="inline-flex h-12 items-center rounded-md bg-black/70 px-6 text-sm font-semibold transition-colors hover:bg-black"
            >
              Compare cars
            </Link>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-10 gap-y-3 px-6 pb-20 text-white">
          <Link
            to="/cars/$carId"
            params={{ carId: hero.id }}
            className="group inline-flex flex-wrap items-center gap-x-2 text-lg font-semibold"
          >
            <span className="w-full text-sm font-normal">
              On film: classic 911 Targas. In our showroom:
            </span>
            {fullName(hero)}
            <span className="font-normal tabular-nums">{formatPrice(hero.price)}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="text-sm tabular-nums sm:text-base">
            {hero.specs.hp} hp · 0–60 in {hero.specs.zeroSixty} s · {hero.specs.topSpeed} mph
          </p>
        </div>
      </section>

      {/* Search */}
      <div className="relative z-10 mx-auto -mt-12 max-w-7xl px-6">
        <form
          onSubmit={onSearch}
          className="grid gap-3 rounded-lg bg-background p-3 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_16px_40px_-16px_rgb(0_0_0/0.25)] md:grid-cols-[1fr_200px_200px_auto]"
        >
          <label className="flex items-center gap-3 rounded-md bg-secondary px-4">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="sr-only">Search by model</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by model"
              className="h-14 w-full bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </label>
          <SelectField label="Model" value={line} onChange={setLine}>
            <option value="">All models</option>
            {lines.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </SelectField>
          <SelectField
            label="Price up to"
            value={String(maxPrice)}
            onChange={(v) => setMaxPrice(Number(v))}
          >
            {priceSteps.map((p) => (
              <option key={p} value={p}>
                {p === maxCarPrice ? "Any price" : formatPrice(p)}
              </option>
            ))}
          </SelectField>
          <button
            type="submit"
            className="h-14 rounded-md bg-primary px-8 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
          >
            Search
          </button>
        </form>
      </div>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-6 pt-24">
        <SectionTitle title="In the showroom" link="All cars" />
        <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>
      </section>

      {/* Model lines */}
      <section className="mx-auto max-w-7xl px-6 pt-28">
        <h2 className="text-4xl font-semibold md:text-5xl">Shop by model</h2>
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {lines.map((line) => {
            const inLine = cars.filter((car) => car.line === line);
            return (
              // Two are twice as wide, which fills the rows.
              <li
                key={line}
                className={cn((line === "911" || line === "Panamera") && "col-span-2")}
              >
                <Link
                  to="/browse"
                  search={{ line }}
                  className="group relative block h-52 overflow-hidden rounded-lg bg-muted md:h-72"
                >
                  <img
                    src={inLine[0].image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover object-[50%_65%] transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-black/75 to-transparent to-55%" />
                  <span className="absolute inset-x-4 bottom-4 flex items-baseline justify-between text-white md:inset-x-5">
                    <span className="text-lg font-semibold md:text-2xl">{line}</span>
                    <span className="text-sm">
                      {inLine.length} {inLine.length === 1 ? "car" : "cars"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Electric */}
      <section className="mt-28 bg-secondary">
        <div className="grid items-center lg:grid-cols-[7fr_5fr]">
          <img
            src={electric.image}
            alt=""
            loading="lazy"
            className="aspect-[3/2] w-full object-cover object-[50%_80%] lg:aspect-auto lg:h-[36rem]"
          />
          <div className="px-6 py-14 lg:px-16">
            <h2 className="text-4xl font-semibold md:text-5xl">Ready to plug in?</h2>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              The {fullName(electric)} goes {electric.range} miles on a charge and reaches 60 mph in{" "}
              {electric.specs.zeroSixty} seconds, without a sound.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/cars/$carId"
                params={{ carId: electric.id }}
                className="inline-flex h-12 items-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
              >
                See the Taycan
              </Link>
              <Link
                to="/configure"
                search={{ car: electric.id }}
                className="inline-flex h-12 items-center rounded-md border border-foreground px-6 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
              >
                Build yours
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tools */}
      <section className="mx-auto max-w-7xl px-6 pt-28">
        <h2 className="text-4xl font-semibold md:text-5xl">Take your time deciding</h2>
        <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
          <Tool
            to="/compare"
            title="Compare side by side"
            text="Put up to four cars next to each other: power, speed, range and price."
            action="Compare cars"
          >
            <div className="grid h-full grid-cols-2 gap-1">
              {compared.map((c) => (
                <img
                  key={c.id}
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover object-[60%_50%]"
                />
              ))}
            </div>
          </Tool>
          <Tool
            to="/configure"
            title="Build your own"
            text="Choose the paint, wheels and extras, look at your car from every side and see the price as you go."
            action="Start a build"
          >
            <img
              src="/renders/cars/home.jpg"
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </Tool>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ title, link }: { title: string; link: string }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <h2 className="text-4xl font-semibold md:text-5xl">{title}</h2>
      <Link
        to="/browse"
        className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline md:inline-flex"
      >
        {link} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function Tool({
  to,
  title,
  text,
  action,
  children,
}: {
  to: "/compare" | "/configure";
  title: string;
  text: string;
  action: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <div className="aspect-video overflow-hidden rounded-lg bg-muted">{children}</div>
      <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-muted-foreground">{text}</p>
      <Link
        to={to}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
      >
        {/* Stretches the link over the whole card. */}
        <span aria-hidden className="absolute inset-0 rounded-lg" />
        {action}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex h-14 flex-col justify-center rounded-md bg-secondary px-4 focus-within:outline-2 focus-within:outline-ring">
      <span className="text-xs text-muted-foreground">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="-ml-1 bg-transparent font-medium outline-none"
      >
        {children}
      </select>
    </label>
  );
}
