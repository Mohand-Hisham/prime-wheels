import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — Kinetic Atelier" },
      { name: "description", content: "Concierge support for owners and prospective patrons." },
    ],
  }),
  component: SupportPage,
});

function SupportPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="label-eyebrow">Concierge</div>
      <h1 className="mt-3 font-display text-5xl font-bold">Support.</h1>
      <p className="mt-4 text-muted-foreground">Speak with a Kinetic specialist. We respond within one business hour.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
          toast.success("Message received. A specialist will reach out shortly.");
        }}
        className="mt-10 space-y-4 rounded-sm border border-border bg-card p-8"
      >
        <Field label="Name" required />
        <Field label="Email" type="email" required />
        <label className="block">
          <span className="label-eyebrow">Topic</span>
          <select className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm">
            <option>Pre-purchase consultation</option>
            <option>Service & maintenance</option>
            <option>Charging</option>
            <option>Other</option>
          </select>
        </label>
        <label className="block">
          <span className="label-eyebrow">Message</span>
          <textarea required rows={5} className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
        <button
          type="submit"
          disabled={sent}
          className="rounded-sm bg-primary px-6 py-3 font-mono text-xs uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {sent ? "Sent" : "Send Message"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="label-eyebrow">{label}</span>
      <input {...props} className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" />
    </label>
  );
}
