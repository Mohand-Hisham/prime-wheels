import { useId, useRef, useState, type ReactNode } from "react";
import {
  channels,
  check,
  wishes,
  type Channel,
  type Enquiry,
  type Problems,
  type Wish,
} from "@/lib/enquiry";
import { cn } from "@/lib/utils";

const input =
  "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-3 text-base outline-none transition-colors focus:border-highlight focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-highlight aria-invalid:border-destructive";

const choice =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-input bg-background px-3.5 py-2.5 font-medium transition-colors hover:border-foreground has-aria-invalid:border-destructive has-checked:border-foreground has-checked:shadow-[inset_0_0_0_1px_var(--color-foreground)]";

const tick = "h-5 w-5 shrink-0 cursor-pointer accent-foreground";

/** The questions a dealer needs answered. `onSubmit` only runs once every answer is usable. */
export function EnquiryForm({
  value,
  onChange,
  onSubmit,
}: {
  value: Enquiry;
  onChange: (next: Enquiry) => void;
  onSubmit: () => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [tried, setTried] = useState(false);
  const id = useId();
  // Nobody is told about a mistake before they have tried to send the form.
  const problems: Problems = tried ? check(value) : {};
  const count = Object.keys(problems).length;

  const set = <K extends keyof Enquiry>(key: K, next: Enquiry[K]) =>
    onChange({ ...value, [key]: next });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = check(value);
    if (!Object.keys(found).length) return onSubmit();
    setTried(true);
    // The fields are marked as wrong on the next render.
    requestAnimationFrame(() =>
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(),
    );
  };

  /** Ties a field to its message, for screen readers and for the red border. */
  const status = (key: keyof Enquiry, hint?: string) => ({
    "aria-invalid": problems[key] ? true : undefined,
    "aria-describedby":
      [hint, problems[key] && `${id}-${key}-problem`].filter(Boolean).join(" ") || undefined,
  });
  const problem = (key: keyof Enquiry) =>
    problems[key] && (
      <p id={`${id}-${key}-problem`} className="mt-1.5 text-sm text-destructive">
        {problems[key]}
      </p>
    );

  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      aria-label="Contact a dealer"
      className="space-y-9 rounded-lg bg-secondary p-5 sm:p-8"
    >
      <p className="text-sm text-muted-foreground">
        This is a practice project. You can try the form, but nothing you type is sent or saved.
      </p>

      <Group title="What would you like?" note="Choose one or more.">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {(Object.keys(wishes) as Wish[]).map((w) => (
            <label key={w} className={choice}>
              <input
                type="checkbox"
                checked={value.wishes.includes(w)}
                onChange={(e) =>
                  set(
                    "wishes",
                    e.target.checked ? [...value.wishes, w] : value.wishes.filter((x) => x !== w),
                  )
                }
                {...status("wishes")}
                className={tick}
              />
              {wishes[w]}
            </label>
          ))}
        </div>
        {problem("wishes")}
      </Group>

      <Group title="How can the dealer reach you?">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`${id}-name`} label="Name">
            <input
              id={`${id}-name`}
              value={value.name}
              onChange={(e) => set("name", e.target.value)}
              required
              autoComplete="name"
              {...status("name")}
              className={input}
            />
            {problem("name")}
          </Field>
          <Field id={`${id}-email`} label="Email">
            <input
              id={`${id}-email`}
              type="email"
              value={value.email}
              onChange={(e) => set("email", e.target.value)}
              required
              autoComplete="email"
              {...status("email")}
              className={input}
            />
            {problem("email")}
          </Field>
        </div>
        <fieldset className="mt-5">
          <legend className="text-sm font-medium">Best way to reach you</legend>
          <div className="mt-1.5 grid gap-2.5 sm:grid-cols-3">
            {(Object.keys(channels) as Channel[]).map((c) => (
              <label key={c} className={choice}>
                <input
                  type="radio"
                  name={`${id}-channel`}
                  checked={value.channel === c}
                  onChange={() => set("channel", c)}
                  className={tick}
                />
                {channels[c]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-5">
          <Field id={`${id}-phone`} label="Phone" optional={value.channel === "email"}>
            <input
              id={`${id}-phone`}
              type="tel"
              value={value.phone}
              onChange={(e) => set("phone", e.target.value)}
              required={value.channel !== "email"}
              autoComplete="tel"
              {...status("phone")}
              className={input}
            />
            {problem("phone")}
          </Field>
        </div>
      </Group>

      <Group title="Which dealer?">
        <Field id={`${id}-place`} label="City or postcode">
          <input
            id={`${id}-place`}
            value={value.place}
            onChange={(e) => set("place", e.target.value)}
            required
            {...status("place", `${id}-place-hint`)}
            className={input}
          />
          {problem("place")}
        </Field>
        <p id={`${id}-place-hint`} className="mt-1.5 text-sm text-muted-foreground">
          The dealer closest to it would answer you.
        </p>
      </Group>

      <Group title="Your message">
        <Field id={`${id}-message`} label="Message" optional={!value.wishes.includes("question")}>
          <textarea
            id={`${id}-message`}
            value={value.message}
            onChange={(e) => set("message", e.target.value)}
            required={value.wishes.includes("question")}
            rows={5}
            {...status("message")}
            className={cn(input, "block resize-y")}
          />
          {problem("message")}
        </Field>
      </Group>

      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={value.consent}
            onChange={(e) => set("consent", e.target.checked)}
            required
            {...status("consent")}
            className={cn(tick, "mt-0.5")}
          />
          <span>I agree that the dealer may use these details to answer this request.</span>
        </label>
        {problem("consent")}

        <button
          type="submit"
          className="mt-5 h-12 w-full rounded-md bg-primary px-8 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
        >
          Send request
        </button>
        <p role="status" className={cn("text-sm text-destructive", count > 0 && "mt-3")}>
          {count > 0 &&
            (count === 1
              ? "1 answer still needs your attention."
              : `${count} answers still need your attention.`)}
        </p>
      </div>
    </form>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xl font-semibold tracking-tight">{title}</legend>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function Field({
  id,
  label,
  optional,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
    </div>
  );
}
