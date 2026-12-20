import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import { cars, formatPrice } from "@/lib/cars";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Secure Checkout — PrimeWheels" },
      { name: "description", content: "Review your order and complete your reservation." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { cart, removeFromCart, clearCart } = useStore();
  const [placed, setPlaced] = useState(false);
  const items = cart.map((id) => cars.find((c) => c.id === id)!).filter(Boolean);
  const subtotal = items.reduce((s, c) => s + c.price, 0);
  const fees = items.length ? 2400 : 0;
  const total = subtotal + fees;

  const place = (e: React.FormEvent) => {
    e.preventDefault();
    setPlaced(true);
    clearCart();
    toast.success("Order confirmed. A concierge will contact you within 24 hours.");
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-primary">
          <Check className="h-7 w-7" />
        </div>
        <h1 className="mt-8 font-display text-4xl font-bold">Order confirmed.</h1>
        <p className="mt-4 text-muted-foreground">Thank you. Your concierge will contact you within 24 hours to schedule your fitting and delivery.</p>
        <Link to="/browse" className="mt-10 inline-block rounded-sm bg-primary px-6 py-3 font-mono text-xs uppercase tracking-widest text-primary-foreground">
          Continue browsing
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="font-display text-4xl font-bold">Your cart is empty.</h1>
        <p className="mt-3 text-muted-foreground">Find a vehicle that moves you.</p>
        <Link to="/browse" className="mt-8 inline-block rounded-sm bg-primary px-6 py-3 font-mono text-xs uppercase tracking-widest text-primary-foreground">
          Explore Atelier
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="label-eyebrow">Step 02 — Review</div>
      <h1 className="mt-3 font-display text-5xl font-bold">Review Order.</h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_440px]">
        <div className="space-y-4">
          {items.map((c) => (
            <div key={c.id} className="flex gap-5 rounded-sm border border-border bg-card p-4">
              <img src={c.image} alt={c.name} className="h-28 w-40 rounded-sm object-cover" />
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="label-eyebrow">{c.brand}</div>
                  <div className="font-display text-lg font-bold">{c.name}</div>
                  <div className="text-sm text-muted-foreground">Performance · Bespoke spec</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="font-mono">{formatPrice(c.price)}</div>
                  <button
                    onClick={() => removeFromCart(c.id)}
                    className="inline-flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-xs hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={place} className="space-y-6 rounded-sm border border-border bg-card p-8 lg:sticky lg:top-24 lg:self-start">
          <div>
            <div className="label-eyebrow mb-3">Secure Checkout</div>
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
            <Row label="Concierge & delivery" value={formatPrice(fees)} />
            <Row label="Total" value={formatPrice(total)} bold />
          </div>

          <button
            type="submit"
            className="w-full rounded-sm bg-primary py-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[var(--shadow-glow)]"
          >
            Confirm & Place Order
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="mb-3 block">
      <span className="label-eyebrow">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary"
      />
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={"flex justify-between " + (bold ? "font-display text-lg font-bold pt-3 border-t border-border" : "")}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}
