import { useMemo, type ReactNode } from "react";
import { Check } from "lucide-react";
import { formatPrice } from "@/lib/cars";
import type { PaintFinish } from "@/lib/configurator/options";
import { chipRecipe } from "@/lib/configurator/renders";
import { cn } from "@/lib/utils";
import { CarPicture } from "./CarPicture";

export const optionPrice = (price: number) => (price === 0 ? "$0" : formatPrice(price));

/** One white card in the long list of options. */
export function Card({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-label={title}
      className="scroll-mt-40 rounded-2xl bg-background p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.03),0_4px_24px_rgb(0_0_0/0.09)] sm:p-6 lg:rounded-3xl"
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** A titled set of choices inside a card, with its price and the name of the current choice. */
export function Group({
  title,
  price,
  value,
  children,
}: {
  title: string;
  price?: number;
  value?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="mt-6">
      <legend className="text-[0.9375rem]">
        <span className="font-semibold">{title}</span>
        {price !== undefined && (
          <span className="ml-2.5 text-muted-foreground tabular-nums">{optionPrice(price)}</span>
        )}
      </legend>
      {value !== undefined && (
        <p className="min-h-6 text-[0.9375rem]" aria-live="polite">
          {value}
        </p>
      )}
      <div className="mt-2.5">{children}</div>
    </fieldset>
  );
}

type ChipKind = "paint" | "leather" | "trim" | "gloss" | "glass";

function Chip({ kind, color, finish }: { kind: ChipKind; color: string; finish?: PaintFinish }) {
  const recipe = useMemo(
    () =>
      kind === "glass"
        ? null
        : chipRecipe({
            kind: kind === "leather" || kind === "trim" ? kind : "paint",
            color,
            finish: kind === "gloss" ? "metallic" : finish,
          }),
    [kind, color, finish],
  );
  if (!recipe)
    return (
      <span
        aria-hidden
        className="block h-full w-full"
        style={{
          background: `linear-gradient(135deg, rgb(255 255 255 / 0.75) 0 18%, transparent 18.5% 30%, rgb(255 255 255 / 0.35) 30.5% 36%, transparent 36.5%), ${color}`,
        }}
      />
    );
  return <CarPicture recipe={recipe} width={176} height={176} className="h-full w-full" />;
}

export function SwatchRow({
  name,
  kind,
  options,
  selected,
  onSelect,
}: {
  name: string;
  kind: ChipKind;
  options: { id: string; name: string; color: string; price: number; finish?: PaintFinish }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,5.25rem))] gap-2.5">
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer" title={o.name}>
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={selected === o.id}
            onChange={() => onSelect(o.id)}
            aria-label={`${o.name}, ${optionPrice(o.price)}`}
            className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          />
          <span
            aria-hidden
            style={{ backgroundColor: o.color }}
            className="block aspect-square overflow-hidden rounded-xl outline-2 outline-offset-2 outline-transparent transition-[outline-color] peer-checked:outline-foreground peer-hover:outline-input peer-checked:peer-hover:outline-foreground peer-focus-visible:outline-highlight"
          >
            <Chip kind={kind} color={o.color} finish={o.finish} />
          </span>
        </label>
      ))}
    </div>
  );
}

const cardStyle =
  "flex cursor-pointer items-center gap-4 rounded-xl border border-border p-4 transition-colors hover:border-foreground/40 has-checked:border-foreground has-checked:shadow-[inset_0_0_0_1px_var(--color-foreground)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight";

export function CardList({
  name,
  options,
  selected,
  onSelect,
}: {
  name: string;
  options: { id: string; name: string; detail: string; price: number; picture?: ReactNode }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-2.5">
      {options.map((o) => (
        <label key={o.id} className={cn(cardStyle, !!o.picture && "p-2.5 pr-4")}>
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={selected === o.id}
            onChange={() => onSelect(o.id)}
            className="sr-only"
          />
          {o.picture}
          <span className="min-w-0 flex-1">
            <span className="block font-medium">{o.name}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{o.detail}</span>
          </span>
          <span className="shrink-0 text-sm tabular-nums">{optionPrice(o.price)}</span>
        </label>
      ))}
    </div>
  );
}

export function ExtraToggle({
  name,
  detail,
  price,
  checked,
  onChange,
}: {
  name: string;
  detail: string;
  price: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className={cn(cardStyle, "items-start")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border",
          checked ? "border-foreground bg-foreground text-background" : "border-input",
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{name}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{detail}</span>
      </span>
      <span className="shrink-0 text-sm tabular-nums">{optionPrice(price)}</span>
    </label>
  );
}
