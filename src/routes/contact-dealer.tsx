import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EnquiryForm } from "@/components/EnquiryForm";
import { formatPrice, fullName, getCar, type Car } from "@/lib/cars";
import {
  buildName,
  buildToParams,
  priceLines,
  resolveBuild,
  totalPrice,
  type Build,
} from "@/lib/configurator/build";
import { isBuildable } from "@/lib/configurator/catalog";
import { channels, emptyEnquiry, wishes, type Enquiry } from "@/lib/enquiry";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Porsche's own search for a real dealer, for visitors from any country. */
const DEALER_SEARCH = "https://www.porsche.com/international/dealersearch/";

export const Route = createFileRoute("/contact-dealer")({
  // With a car the request is about that one, without it about everything in the selection.
  validateSearch: (search: Record<string, unknown>): { car?: string } =>
    typeof search.car === "string" && getCar(search.car) ? { car: search.car } : {},
  head: () => ({
    meta: [
      { title: "Contact a dealer — Ardenne" },
      {
        name: "description",
        content: "Ask a dealer for a test drive, an offer or an answer about the cars you picked.",
      },
    ],
  }),
  component: ContactDealerPage,
});

type Item = { car: Car; build: Build | null; image: string };

const itemName = ({ car, build }: Item) => (build ? buildName(build) : fullName(car));

const primary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85";
const outlined =
  "inline-flex h-12 items-center justify-center rounded-md border border-foreground px-6 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background";

function ContactDealerPage() {
  const { car: only } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { loaded, selection, builds, addToSelection, removeFromSelection } = useStore();
  // The answers stay in memory: contact details do not belong in the browser's storage.
  const [enquiry, setEnquiry] = useState<Enquiry>(emptyEnquiry);
  const [sent, setSent] = useState<Item[] | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const items = (only ? [only] : selection).flatMap((id): Item[] => {
    const car = getCar(id);
    if (!car) return [];
    return [{ car, build: builds[id]?.build ?? null, image: builds[id]?.image || car.image }];
  });
  const others = only ? selection.filter((id) => id !== only).length : 0;

  const includeOthers = () => {
    if (!only) return;
    addToSelection(only);
    void navigate({ search: {}, resetScroll: false });
    heading.current?.focus({ preventScroll: true });
  };

  const remove = (item: Item) => {
    removeFromSelection(item.car.id);
    toast(`${itemName(item)} was removed`);
    heading.current?.focus({ preventScroll: true });
  };

  if (sent) return <Confirmation items={sent} enquiry={enquiry} onEdit={() => setSent(null)} />;

  return (
    <div className="mx-auto min-h-[60dvh] max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 ref={heading} tabIndex={-1} className="text-4xl font-semibold outline-none sm:text-5xl">
        Contact a dealer
      </h1>

      {/* What is saved in this browser is only known after the page has loaded. */}
      {!loaded ? null : items.length === 0 ? (
        <>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Your selection is empty. Pick a car or build your own, then ask a dealer about it here.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/browse" className={primary}>
              See all cars
            </Link>
            <Link to="/configure" className={outlined}>
              Build your own
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Ask for a test drive, an offer or an answer to your question.
          </p>
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
            <section
              aria-labelledby="selection"
              className={cn(items.length === 1 && "lg:sticky lg:top-24 lg:self-start")}
            >
              <h2 id="selection" className="text-xl font-semibold">
                {only ? "Your car" : "Your selection"}
              </h2>
              <ul className="mt-4">
                {items.map((item) => (
                  <SelectedCar
                    key={item.car.id}
                    item={item}
                    large={items.length === 1}
                    onRemove={only ? undefined : () => remove(item)}
                  />
                ))}
              </ul>
              {others > 0 && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-secondary px-5 py-4">
                  <p className="text-sm">
                    {others === 1
                      ? "There is 1 other car in your selection."
                      : `There are ${others} other cars in your selection.`}
                  </p>
                  <button
                    type="button"
                    onClick={includeOthers}
                    className="h-11 rounded-md border border-foreground px-4 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background"
                  >
                    {others === 1 ? "Ask about both" : "Ask about all of them"}
                  </button>
                </div>
              )}
              <p className="mt-6 text-sm text-muted-foreground">
                Prices are a guide and leave out delivery, tax and registration. The dealer gives
                you the exact price.
              </p>
            </section>

            <EnquiryForm value={enquiry} onChange={setEnquiry} onSubmit={() => setSent(items)} />
          </div>
        </>
      )}
    </div>
  );
}

/** The choices that say most about a build, in one line. */
function describe(build: Build) {
  const r = resolveBuild(build);
  return [
    r.drivetrain.name,
    r.paint.name,
    `${r.wheel.name} wheels in ${r.wheelFinish.name}`,
    r.extras.length > 0 && `${r.extras.length} ${r.extras.length === 1 ? "extra" : "extras"}`,
  ]
    .filter(Boolean)
    .join(", ");
}

const Price = ({ car, build }: Item) => (
  <>
    <span className="text-sm text-muted-foreground">
      {build ? "Estimated price" : `List price in ${car.year}`}
    </span>{" "}
    <span className="font-semibold tabular-nums">
      {formatPrice(build ? totalPrice(build) : car.price)}
    </span>
  </>
);

const itemAction =
  "inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4 hover:text-highlight";

function SelectedCar({
  item,
  large,
  onRemove,
}: {
  item: Item;
  /** A car on its own gets a picture as wide as the column. */
  large: boolean;
  onRemove?: () => void;
}) {
  const { car, build, image } = item;
  const name = itemName(item);
  return (
    <li className="border-t border-border py-6 first:border-0 first:pt-0 last:pb-0">
      <div className={cn(!large && "flex gap-4 sm:gap-5")}>
        <img
          src={image}
          alt=""
          className={cn(
            "aspect-[3/2] self-start rounded-lg object-cover",
            large ? "w-full" : "w-28 shrink-0 rounded-md sm:w-48 lg:w-40 xl:w-48",
          )}
        />
        <div className={cn("min-w-0 flex-1", large && "mt-5")}>
          <h3 className={cn("font-semibold", large ? "text-2xl" : "text-lg leading-snug")}>
            {name}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {build ? describe(build) : `${car.year} · ${car.category} · ${car.powertrain}`}
          </p>
          <p className="mt-3">
            <Price {...item} />
          </p>
        </div>
      </div>
      {build && (
        <details className="group mt-4 rounded-lg border border-border">
          <summary className="flex min-h-11 items-center px-4 text-sm font-medium">
            <span className="grow">Everything in this build</span>
            <span
              aria-hidden
              className="text-lg font-normal leading-none text-muted-foreground group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <dl className="px-4 pb-3 text-sm">
            {priceLines(build).map((l) => (
              <div
                key={l.label + l.value}
                className="flex justify-between gap-6 border-t border-border py-2.5"
              >
                <dt className="text-muted-foreground">{l.label}</dt>
                <dd className="text-right">{l.value}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      <div className="mt-2 flex flex-wrap gap-x-6">
        {build ? (
          <Link to="/configure" search={buildToParams(build)} className={itemAction}>
            Edit build
          </Link>
        ) : isBuildable(car.id) ? (
          <Link to="/configure" search={{ car: car.id }} className={itemAction}>
            Build this car
          </Link>
        ) : (
          <Link to="/cars/$carId" params={{ carId: car.id }} className={itemAction}>
            See this car
          </Link>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${name}`}
            className={cn(itemAction, "hover:text-destructive")}
          >
            <Trash2 className="h-4 w-4" /> Remove
          </button>
        )}
      </div>
    </li>
  );
}

function Confirmation({
  items,
  enquiry,
  onEdit,
}: {
  items: Item[];
  enquiry: Enquiry;
  onEdit: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  const answers: [string, string][] = [
    ["You asked for", enquiry.wishes.map((w) => wishes[w]).join(", ")],
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone],
    ["Best way to reach you", channels[enquiry.channel]],
    ["Dealer near", enquiry.place],
    ["Message", enquiry.message],
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 ref={heading} tabIndex={-1} className="text-4xl font-semibold outline-none sm:text-5xl">
        Your request is complete
      </h1>
      <p className="mt-4 text-lg">
        This is a practice project, so nothing was sent to a real dealer and nobody will contact
        you. To talk to a real one, use Porsche’s own dealer search.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={DEALER_SEARCH} target="_blank" rel="noopener" className={primary}>
          Find a Porsche dealer
          <ArrowUpRight aria-hidden className="h-4 w-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <button type="button" onClick={onEdit} className={outlined}>
          Change my answers
        </button>
      </div>

      <section aria-labelledby="summary" className="mt-12 rounded-lg bg-secondary p-5 sm:p-8">
        <h2 id="summary" className="text-xl font-semibold">
          What you would have sent
        </h2>
        <ul className="mt-5 space-y-5">
          {items.map((item) => (
            <li key={item.car.id} className="flex gap-4 sm:gap-5">
              <img
                src={item.image}
                alt=""
                className="aspect-[3/2] w-28 shrink-0 self-start rounded-md object-cover sm:w-40"
              />
              <div className="min-w-0">
                <h3 className="font-semibold">{itemName(item)}</h3>
                {item.build && (
                  <p className="mt-0.5 text-sm text-muted-foreground">{describe(item.build)}</p>
                )}
                <p className="mt-1.5">
                  <Price {...item} />
                </p>
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-6">
          {answers
            .filter(([, answer]) => answer.trim())
            .map(([label, answer]) => (
              <div
                key={label}
                className="gap-6 border-t border-border py-3 sm:grid sm:grid-cols-[11rem_minmax(0,1fr)]"
              >
                <dt className="text-sm text-muted-foreground sm:pt-0.5">{label}</dt>
                <dd className="whitespace-pre-wrap break-words">{answer}</dd>
              </div>
            ))}
        </dl>
      </section>
      <p className="mt-5 text-sm text-muted-foreground">
        Your answers are only on this page and are gone when you leave it. Cars in your selection
        stay there.
      </p>
    </div>
  );
}
