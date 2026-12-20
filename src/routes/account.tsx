import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { cars, formatPrice } from "@/lib/cars";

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
      <div className="label-eyebrow">Patron</div>
      <h1 className="mt-3 font-display text-5xl font-bold">Alexander G.</h1>
      <p className="mt-2 text-muted-foreground">Member since 2024 · Modena, Italy</p>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <Stat label="Saved Configurations" value={favorites.length} />
        <Stat label="In Cart" value={cart.length} />
        <Stat label="Loyalty Tier" value="Equilibrium" />
      </div>

      <div className="mt-12 rounded-sm border border-border bg-card p-8">
        <div className="label-eyebrow">Recently viewed</div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {cars.slice(0, 3).map((c) => (
            <Link key={c.id} to="/cars/$carId" params={{ carId: c.id }} className="overflow-hidden rounded-sm border border-border">
              <img src={c.image} alt={c.name} className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between p-3">
                <div className="font-display font-bold">{c.name}</div>
                <div className="font-mono text-xs">{formatPrice(c.price)}</div>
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
    <div className="rounded-sm border border-border bg-card p-6">
      <div className="label-eyebrow">{label}</div>
      <div className="mt-2 font-display text-3xl font-bold">{value}</div>
    </div>
  );
}
