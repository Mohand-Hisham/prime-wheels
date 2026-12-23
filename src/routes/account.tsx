import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { cars, formatPrice, fullName } from "@/lib/cars";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Account — PrimeWheels" },
      { name: "description", content: "Your PrimeWheels account." },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { cart, favorites } = useStore();
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-5xl font-semibold">Alexander G.</h1>
      <p className="mt-2 text-muted-foreground">Member since 2024 · Modena, Italy</p>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <Stat label="Favorites" value={favorites.length} />
        <Stat label="In your cart" value={cart.length} />
        <Stat label="Cars bought" value={0} />
      </div>

      <div className="mt-16">
        <h2 className="text-2xl font-semibold">Recently viewed</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {cars.slice(1, 4).map((c) => (
            <Link key={c.id} to="/cars/$carId" params={{ carId: c.id }} className="group">
              <img
                src={c.image}
                alt={fullName(c)}
                className="aspect-[3/2] w-full rounded-lg object-cover"
              />
              <div className="flex items-center justify-between gap-3 pt-3">
                <div className="font-semibold">{fullName(c)}</div>
                <div className="text-sm tabular-nums">{formatPrice(c.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-secondary p-6">
      <div className="label-eyebrow">{label}</div>
      <div className="mt-2 text-3xl font-semibold">{value}</div>
    </div>
  );
}
