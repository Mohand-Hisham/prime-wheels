import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — Ardenne" },
      { name: "description", content: "Questions about a car, a build or charging." },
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
        Ask us about a car, a build or charging at home. For a test drive or an offer,{" "}
        <Link
          to="/contact-dealer"
          className="text-foreground underline underline-offset-4 hover:text-highlight"
        >
          contact a dealer
        </Link>
        .
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
          toast.success("Thanks. This is a demo, so your message was not sent to anyone.");
        }}
        className="mt-10 space-y-4 rounded-lg bg-secondary p-7"
      >
        <Field label="Name" required />
        <Field label="Email" type="email" required />
        <label className="block">
          <span className="label-eyebrow">Topic</span>
          <select className="mt-1 w-full rounded-md border border-input bg-background px-3 py-3 text-sm">
            <option>Choosing a car</option>
            <option>Building a car</option>
            <option>Contacting a dealer</option>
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
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-3 text-sm outline-none focus:border-highlight"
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
        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-3 text-sm outline-none focus:border-highlight"
      />
    </label>
  );
}
