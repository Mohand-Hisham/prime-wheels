import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import heroImage from "@/assets/porsche-911-gt3.jpg";
import buildImage from "@/assets/pw-one.jpg";
import { brands, cars, categories, formatPrice, getCar, maxCarPrice } from "@/lib/cars";
import { BASE_PRICE } from "@/lib/configurator/options";
import { CarCard } from "@/components/CarCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PrimeWheels — Modern performance and luxury cars" },
      {
        name: "description",
        content:
          "Browse, compare and order modern cars from Porsche, BMW, Audi, Tesla and more, or build your own in 3D.",
      },
    ],
  }),
  component: Index,
});

const featured = [
  "bmw-m5",
  "tesla-model-3",
  "audi-rs7",
  "mercedes-amg-gt-r",
  "volvo-xc60",
  "porsche-718-spyder",
]
  .map((id) => getCar(id)!)
  .filter(Boolean);

const priceSteps = [50_000, 100_000, 150_000, 200_000, maxCarPrice];

function Index() {
  const [brand, setBrand] = useState("");
  const [maxPrice, setMaxPrice] = useState(maxCarPrice);
  const [q, setQ] = useState("");
  const navigate = Route.useNavigate();

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void navigate({
      to: "/browse",
      search: {
        q: q.trim() || undefined,
        brand: brand || undefined,
        maxPrice: maxPrice === maxCarPrice ? undefined : maxPrice,
      },
    });
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <img
          src={heroImage}
          alt="White Porsche 911 GT3 parked below a snowy mountain ridge"
          width={1800}
          height={1200}
          fetchPriority="high"
          className="h-[78dvh] min-h-[30rem] w-full object-cover object-[50%_70%]"
        />
        {/* Shades only the sky behind the headline. */}
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/10 to-transparent to-60%" />
        <div className="absolute inset-x-0 top-0 mx-auto max-w-7xl px-6 pt-14 text-white md:pt-20">
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] md:text-7xl">
            Find the car you keep thinking about
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/browse"
              className="inline-flex h-12 items-center rounded-md bg-white px-6 text-sm font-semibold text-black transition-colors hover:bg-white/85"
            >
              See all {cars.length} cars
            </Link>
            <Link
              to="/configure"
              className="inline-flex h-12 items-center rounded-md bg-black px-6 text-sm font-semibold transition-colors hover:bg-black/80"
            >
              Build your own in 3D
            </Link>
          </div>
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
            <span className="sr-only">Search by brand or model</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by brand or model"
              className="h-14 w-full bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </label>
          <SelectField label="Brand" value={brand} onChange={setBrand}>
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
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

      {/* Configurator */}
      <section className="mt-24 bg-[#e6e8eb]">
        <div className="mx-auto grid max-w-[100rem] items-center lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="px-6 py-14 lg:py-20 lg:pl-16 xl:pl-28">
            <h2 className="text-4xl font-semibold md:text-5xl">Build it before you buy it</h2>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Walk around the PW One in 3D, open the doors and sit inside. Change the paint, wheels,
              brakes and leather, and see the price and performance update as you go.
            </p>
            <Link
              to="/configure"
              className="group mt-8 inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              Start building
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">From {formatPrice(BASE_PRICE)}</p>
          </div>
          <Link to="/configure" tabIndex={-1} aria-hidden className="block">
            <img
              src={buildImage}
              alt=""
              loading="lazy"
              width={1800}
              height={1200}
              className="aspect-[3/2] w-full object-cover lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]"
            />
          </Link>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-6 pt-24">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-4xl font-semibold md:text-5xl">Popular right now</h2>
          <Link
            to="/browse"
            className="hidden items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline md:inline-flex"
          >
            All cars <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>
      </section>

      {/* Body styles */}
      <section className="mx-auto max-w-7xl px-6 pt-24">
        <h2 className="text-2xl font-semibold">Shop by body style</h2>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {categories.map((c) => {
            const count = cars.filter((car) => car.category === c).length;
            return (
              <li key={c}>
                <Link
                  to="/browse"
                  search={{ category: c }}
                  className="group flex items-center justify-between py-5 text-xl font-medium transition-colors hover:text-highlight"
                >
                  {c}
                  <span className="flex items-center gap-4 text-sm font-normal text-muted-foreground">
                    {count} {count === 1 ? "car" : "cars"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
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
