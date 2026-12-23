import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import { cars, formatPrice, fullName } from "@/lib/cars";
import { buildName, buildToParams, resolveBuild, type Build } from "@/lib/configurator/build";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — PrimeWheels" },
      { name: "description", content: "Review your order and complete your reservation." },
    ],
  }),
  component: CheckoutPage,
});

/** The choices that matter most, in one line. */
function describe(build: Build) {
  const r = resolveBuild(build);
  const photo = r.catalog.source === "photo";
  return [
    photo && r.drivetrain.name,
    r.paint.name,
    photo ? `${r.wheelFinish.name} wheels` : r.wheel.name,
    r.roof?.id === "black" && photo && "Gloss black roof",
    r.seat && (photo ? r.seat.name : `${r.seat.name} leather`),
    r.battery?.name,
    ...r.extras.map((e) => e.name),
  ]
    .filter(Boolean)
    .join(", ");
}

function CheckoutPage() {
  const { cart, removeFromCart, clearCart, cartPrice, builds } = useStore();
  const [placed, setPlaced] = useState(false);
  const items = cart.map((id) => cars.find((c) => c.id === id)!).filter(Boolean);
  const subtotal = items.reduce((s, c) => s + cartPrice(c.id), 0);
  const fees = items.length ? 2400 : 0;
  const total = subtotal + fees;

  const place = (e: React.FormEvent) => {
    e.preventDefault();
    setPlaced(true);
    clearCart();
    toast.success("Order placed. This is a demo, so nothing was charged.");
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-highlight">
          <Check className="h-7 w-7" />
        </div>
        <h1 className="mt-8 text-4xl font-semibold">Order placed</h1>
        <p className="mt-4 text-muted-foreground">
          Thank you. This is a demo store, so no payment was taken and no car is on its way.
        </p>
        <Link
          to="/browse"
          className="mt-10 inline-block rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground"
        >
          See all cars
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="text-4xl font-semibold">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">Pick a car, or build your own.</p>
        <Link
          to="/browse"
          className="mt-8 inline-block rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground"
        >
          See all cars
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-5xl font-semibold">Your order</h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_440px]">
        <div>
          {items.map((c) => (
            <div
              key={c.id}
              className="flex gap-5 border-t border-border py-6 first:border-0 first:pt-0"
            >
              <img
                src={builds[c.id]?.image || c.image}
                alt={fullName(c)}
                className="aspect-[3/2] w-32 self-start rounded-md object-cover sm:w-52"
              />
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="text-lg font-semibold">
                    {builds[c.id] ? buildName(builds[c.id].build) : fullName(c)}
                  </div>
                  {builds[c.id] ? (
                    <>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {describe(builds[c.id].build)}
                      </div>
                      <Link
                        to="/configure"
                        search={buildToParams(builds[c.id].build)}
                        className="mt-2 inline-block text-sm text-highlight underline-offset-4 hover:underline"
                      >
                        Edit build
                      </Link>
                    </>
                  ) : (
                    <div className="mt-1 text-sm text-muted-foreground">
                      {c.year} · {c.category} · {c.powertrain}
                    </div>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="font-semibold tabular-nums">{formatPrice(cartPrice(c.id))}</div>
                  <button
                    onClick={() => removeFromCart(c.id)}
                    className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-xs hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={place}
          className="space-y-6 rounded-lg bg-secondary p-7 lg:sticky lg:top-24 lg:self-start"
        >
          <div>
            <h2 className="mb-1 text-lg font-semibold">Payment</h2>
            <p className="mb-5 text-sm text-muted-foreground">
              Demo only. Do not enter a real card.
            </p>
            <Field label="Full name" required />
            <Field label="Email" type="email" required />
            <Field label="Card number" required placeholder="•••• •••• •••• 4242" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Expiry" placeholder="MM / YY" required />
              <Field label="CVC" placeholder="123" required />
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row label="Delivery and paperwork" value={formatPrice(fees)} />
            <Row label="Total" value={formatPrice(total)} bold />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-primary py-4 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/85"
          >
            Place order
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="mb-3 block">
      <span className="label-eyebrow">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-3 text-sm outline-none transition-colors focus:border-highlight"
      />
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div
      className={
        "flex justify-between " + (bold ? "text-lg font-semibold pt-3 border-t border-border" : "")
      }
    >
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
