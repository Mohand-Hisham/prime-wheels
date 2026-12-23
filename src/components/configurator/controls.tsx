import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/cars";
import type { PaintFinish } from "@/lib/configurator/options";

export const optionPrice = (price: number) =>
  price === 0 ? "Included" : `+ ${formatPrice(price)}`;

export function Group({
  title,
  value,
  children,
}: {
  title: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="border-t border-border py-7 first:border-0 first:pt-2">
      <legend className="float-left mb-4 flex w-full items-baseline justify-between gap-4">
        <span className="text-base font-semibold">{title}</span>
        {value && (
          <span className="text-right text-sm text-muted-foreground" aria-live="polite">
            {value}
          </span>
        )}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function shade(color: string, finish?: PaintFinish) {
  // A small paint chip: highlight at the top left, falling into shade, tighter for glossy finishes.
  const light =
    finish === "matte" ? 0.16 : finish === "metallic" || finish === "pearl" ? 0.6 : 0.38;
  const spread = finish === "matte" ? 75 : finish === "metallic" ? 55 : 42;
  return {
    backgroundColor: color,
    backgroundImage: `radial-gradient(circle at 32% 26%, rgb(255 255 255 / ${light}), transparent ${spread}%), linear-gradient(150deg, transparent 45%, rgb(0 0 0 / 0.32))`,
  };
}

export function SwatchRow({
  name,
  options,
  selected,
  onSelect,
}: {
  name: string;
  options: { id: string; name: string; color: string; price: number; finish?: PaintFinish }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer" title={o.name}>
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={selected === o.id}
            onChange={() => onSelect(o.id)}
            aria-label={`${o.name}, ${optionPrice(o.price)}`}
            className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <span
            aria-hidden
            style={shade(o.color, o.finish)}
            className="block h-12 w-12 rounded-full ring-1 ring-black/15 ring-inset outline-2 outline-offset-[3px] outline-transparent transition-[outline-color] peer-checked:outline-highlight peer-hover:outline-input peer-checked:peer-hover:outline-highlight peer-focus-visible:outline-highlight"
          />
        </label>
      ))}
    </div>
  );
}

export function CardList({
  name,
  options,
  selected,
  onSelect,
}: {
  name: string;
  options: { id: string; name: string; detail: string; price: number; icon?: ReactNode }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-2.5">
      {options.map((o) => (
        <label
          key={o.id}
          className="flex cursor-pointer items-center gap-4 rounded-lg border border-border p-4 transition-colors hover:border-input has-checked:border-highlight has-checked:bg-accent/60 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight"
        >
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={selected === o.id}
            onChange={() => onSelect(o.id)}
            className="sr-only"
          />
          {o.icon}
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
    <label className="flex cursor-pointer items-start gap-4 rounded-lg border border-border p-4 transition-colors hover:border-input has-checked:border-highlight has-checked:bg-accent/60 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight">
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border",
          checked ? "border-highlight bg-highlight text-white" : "border-input",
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

/** Simple line drawings of the three wheel faces. */
export function WheelIcon({ design }: { design: "blade" | "aero" | "mesh" }) {
  const count = { blade: 5, aero: 7, mesh: 15 }[design];
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden className="h-14 w-14 shrink-0">
      <circle r="47" className="fill-foreground" />
      <circle r="37" className={design === "aero" ? "fill-input" : "fill-foreground/80"} />
      <circle r="37" className="fill-none stroke-input" strokeWidth="3" />
      {Array.from({ length: count }, (_, i) => {
        const rotate = `rotate(${(i * 360) / count})`;
        if (design === "aero")
          return (
            <path
              key={i}
              d="M0 -17 Q10 -20 15 -30 Q8 -34 1 -33 Q5 -26 0 -17Z"
              transform={rotate}
              className="fill-foreground"
            />
          );
        return (
          <path
            key={i}
            d={design === "mesh" ? "M0 -5 L5 -36 M0 -5 L-5 -36" : "M-2 -6 L-7 -36 M2 -6 L7 -36"}
            transform={rotate}
            className="stroke-input"
            strokeWidth={design === "mesh" ? 1.6 : 4}
          />
        );
      })}
      <circle r="7" className="fill-input" />
    </svg>
  );
}
