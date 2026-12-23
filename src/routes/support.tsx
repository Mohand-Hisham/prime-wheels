import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — PrimeWheels" },
      { name: "description", content: "Questions about a car, an order or charging." },
    ],
  }),
  component: SupportPage,
});

function SupportPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-5xl font-semibold">Support</h1>
      <p className="mt-4 text-muted-foreground">
        Ask us about a car, an order or charging at home.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
          toast.success("Message sent. This is a demo, so nobody will reply.");
        }}
        className="mt-10 space-y-4 rounded-lg bg-secondary p-7"
      >
        <Field label="Name" required />
        <Field label="Email" type="email" required />
        <label className="block">
          <span className="label-eyebrow">Topic</span>
          <select className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm">
            <option>Choosing a car</option>
            <option>Service & maintenance</option>
            <option>Charging</option>
            <option>Other</option>
          </select>
        </label>
        <label className="block">
          <span className="label-eyebrow">Message</span>
          <textarea
            required
            rows={5}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-highlight"
          />
        </label>
        <button
          type="submit"
          disabled={sent}
          className="rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-60"
        >
          {sent ? "Sent" : "Send message"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="label-eyebrow">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-highlight"
      />
    </label>
  );
}
