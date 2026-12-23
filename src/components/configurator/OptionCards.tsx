import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Build, SectionId } from "@/lib/configurator/build";
import { resolveBuild } from "@/lib/configurator/build";
import { catalogOf, type Catalog } from "@/lib/configurator/catalog";
import { finishLabels, type PaintFinish } from "@/lib/configurator/options";
import { recipeFor } from "@/lib/configurator/renders";
import type { ViewId } from "@/lib/configurator/views";
import { CarPicture } from "./CarPicture";
import { Card, CardList, ExtraToggle, Group, SwatchRow, optionPrice } from "./controls";

export type Update = (patch: Partial<Build>, section: SectionId) => void;
type Props = { build: Build; update: Update };

/** The first view is where a change in this card shows best. The others will do as well. */
const sectionViews: Record<Catalog["source"], Record<SectionId, ViewId[]>> = {
  render: {
    model: ["front", "side", "rear", "top", "nose", "tail"],
    paint: ["front", "side", "rear", "top", "nose", "tail", "wheel"],
    roof: ["top", "side"],
    wheels: ["wheel", "side"],
    interior: ["seats", "driver", "cabin"],
    extras: [],
  },
  photo: {
    model: [],
    paint: ["front", "nose", "wheel", "side"],
    roof: ["side", "front"],
    wheels: ["wheel"],
    interior: [],
    extras: [],
  },
};

export const viewsFor = (section: SectionId, build: Build) =>
  sectionViews[catalogOf(build.car).source][section];

/** Where the front wheel sits in the studio close-up, for the pictures of the wheel designs. */
const WHEEL_CROP: [number, number, number, number] = [0.29, 0.1, 0.43, 0.78];

const toggled = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export function OptionCards({ build, update }: Props) {
  const [query, setQuery] = useState("");
  return (
    <>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search equipment options"
          aria-label="Search equipment options"
          className="h-13 w-full rounded-lg border border-input bg-secondary pl-12 pr-12 outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md hover:bg-border"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {query.trim() ? (
        <Results query={query} build={build} update={update} />
      ) : (
        <>
          <PaintCard build={build} update={update} />
          <WheelsCard build={build} update={update} />
          <RoofCard build={build} update={update} />
          <InteriorCard build={build} update={update} />
          <ModelCard build={build} update={update} />
          <ExtrasCard build={build} update={update} />
        </>
      )}
    </>
  );
}

function ModelCard({ build, update }: Props) {
  const { source, drivetrains, batteries } = catalogOf(build.car);
  const photo = source === "photo";
  return (
    <Card id="model" title={photo ? "Version and engine" : "Drivetrain and battery"}>
      <Group title={photo ? "Version" : "Model"}>
        <CardList
          name="drivetrain"
          options={drivetrains.map((d) => ({
            ...d,
            detail: `${d.detail}. ${d.hp} hp, 0–60 mph in ${d.zeroSixty.toFixed(1)} s`,
          }))}
          selected={build.drivetrain}
          onSelect={(drivetrain) => update({ drivetrain }, "model")}
        />
      </Group>
      {batteries.length > 0 && (
        <Group title="Battery">
          <CardList
            name="battery"
            options={batteries.map((b) => ({
              ...b,
              detail: `${b.detail}. 10 to 80% in ${b.chargeMinutes} min at up to ${b.chargeKw} kW`,
            }))}
            selected={build.battery}
            onSelect={(battery) => update({ battery }, "model")}
          />
        </Group>
      )}
    </Card>
  );
}

function PaintCard({ build, update }: Props) {
  const { paint, catalog } = resolveBuild(build);
  return (
    <Card id="paint" title="Exterior colours">
      {(Object.keys(finishLabels) as PaintFinish[]).map((finish) => {
        const options = catalog.paints.filter((p) => p.finish === finish);
        if (!options.length) return null;
        const chosen = paint.finish === finish;
        return (
          <Group
            key={finish}
            title={finishLabels[finish]}
            price={chosen ? paint.price : Math.min(...options.map((o) => o.price))}
            value={chosen ? paint.name : undefined}
          >
            <SwatchRow
              name="paint"
              kind="paint"
              options={options}
              selected={build.paint}
              onSelect={(id) => update({ paint: id }, "paint")}
            />
          </Group>
        );
      })}
    </Card>
  );
}

function WheelsCard({ build, update }: Props) {
  const r = resolveBuild(build);
  return (
    <Card id="wheels" title="Wheels">
      {r.catalog.source === "photo" ? (
        <p className="mt-2 text-[0.9375rem] text-muted-foreground">{r.wheel.name}</p>
      ) : (
        <Group title="Design">
          <CardList
            name="wheel"
            options={r.catalog.wheels.map((w) => ({
              ...w,
              picture: (
                <CarPicture
                  recipe={recipeFor({ ...build, wheel: w.id }, "studio", "wheel", true)}
                  crop={WHEEL_CROP}
                  width={192}
                  height={192}
                  className="h-24 w-24 shrink-0 rounded-lg bg-secondary"
                />
              ),
            }))}
            selected={build.wheel}
            onSelect={(wheel) => update({ wheel }, "wheels")}
          />
        </Group>
      )}
      <Group title="Wheel colour" price={r.wheelFinish.price} value={r.wheelFinish.name}>
        <SwatchRow
          name="wheelFinish"
          kind="gloss"
          options={r.catalog.wheelFinishes}
          selected={build.wheelFinish}
          onSelect={(wheelFinish) => update({ wheelFinish }, "wheels")}
        />
      </Group>
      {r.caliper && (
        <Group title="Brake calipers" price={r.caliper.price} value={r.caliper.name}>
          <SwatchRow
            name="caliper"
            kind="paint"
            options={r.catalog.calipers}
            selected={build.caliper}
            onSelect={(caliper) => update({ caliper }, "wheels")}
          />
        </Group>
      )}{" "}
    </Card>
  );
}

function RoofCard({ build, update }: Props) {
  const { catalog, roof, glass } = resolveBuild(build);
  if (!roof && !glass) return null;
  return (
    <Card id="roof" title={roof ? "Roof and glass" : "Glass"}>
      {roof && (
        <Group title={catalog.source === "photo" ? "Roof" : "Roof and bonnet insert"}>
          <CardList
            name="roof"
            options={catalog.roofs}
            selected={build.roof}
            onSelect={(id) => update({ roof: id }, "roof")}
          />
        </Group>
      )}
      {glass && (
        <Group
          title={catalog.source === "photo" ? "Side windows" : "Glass"}
          price={glass.price}
          value={glass.name}
        >
          <SwatchRow
            name="glass"
            kind="glass"
            options={catalog.glass}
            selected={build.glass}
            onSelect={(id) => update({ glass: id }, "roof")}
          />
        </Group>
      )}
    </Card>
  );
}

function InteriorCard({ build, update }: Props) {
  const { catalog, seat, trim } = resolveBuild(build);
  const photo = catalog.source === "photo";
  return (
    <Card id="interior" title="Interior colours and material">
      {seat && (
        <Group title={photo ? "Seats and trim" : "Leather"} price={seat.price} value={seat.name}>
          <SwatchRow
            name="seat"
            kind="leather"
            options={catalog.seats}
            selected={build.seat}
            onSelect={(id) => update({ seat: id }, "interior")}
          />
          <p className="mt-3 text-sm text-muted-foreground">
            {photo
              ? "Added to your order. The pictures show the outside of the car."
              : "Seat sides, dashboard, door panels and steering wheel."}
          </p>
        </Group>
      )}
      {trim && (
        <Group title="Seat centres" price={trim.price} value={trim.name}>
          <SwatchRow
            name="trim"
            kind="trim"
            options={catalog.trims}
            selected={build.trim}
            onSelect={(id) => update({ trim: id }, "interior")}
          />
        </Group>
      )}
    </Card>
  );
}

function ExtrasCard({ build, update }: Props) {
  const { extras } = catalogOf(build.car);
  return (
    <Card id="extras" title="Packages and technology">
      {(["Comfort", "Assistance", "Performance"] as const).map((group) => (
        <Group key={group} title={group}>
          <div className="grid gap-2.5">
            {extras
              .filter((e) => e.group === group)
              .map((e) => (
                <ExtraToggle
                  key={e.id}
                  name={e.name}
                  detail={e.detail}
                  price={e.price}
                  checked={build.extras.includes(e.id)}
                  onChange={() => update({ extras: toggled(build.extras, e.id) }, "extras")}
                />
              ))}
          </div>
        </Group>
      ))}
    </Card>
  );
}

type Entry = {
  key: string;
  category: string;
  name: string;
  words: string;
  price: number;
  section: SectionId;
  chosen: (build: Build) => boolean;
  patch: (build: Build) => Partial<Build>;
};

type SingleKey = Exclude<keyof Build, "extras" | "car">;

function single(
  field: SingleKey,
  category: string,
  section: SectionId,
  options: { id: string; name: string; price: number; detail?: string }[],
): Entry[] {
  return options.map((o) => ({
    key: `${field}-${o.id}`,
    category,
    name: o.name,
    words: `${category} ${o.name} ${o.detail ?? ""}`.toLowerCase(),
    price: o.price,
    section,
    chosen: (b) => b[field] === o.id,
    patch: () => ({ [field]: o.id }),
  }));
}

const searchable = (c: Catalog): Entry[] => [
  ...single("drivetrain", c.source === "photo" ? "Version" : "Drivetrain", "model", c.drivetrains),
  ...single("battery", "Battery", "model", c.batteries),
  ...single(
    "paint",
    "Exterior colour",
    "paint",
    c.paints.map((p) => ({ ...p, detail: `${finishLabels[p.finish]} paint color` })),
  ),
  ...single("wheel", "Wheels", "wheels", c.wheels),
  ...single("wheelFinish", "Wheel colour", "wheels", c.wheelFinishes),
  ...single("caliper", "Brake calipers", "wheels", c.calipers),
  ...single("roof", "Roof", "roof", c.roofs),
  ...single("glass", "Glass", "roof", c.glass),
  ...single("seat", c.source === "photo" ? "Interior" : "Leather", "interior", c.seats),
  ...single("trim", "Seat centres", "interior", c.trims),
  ...c.extras.map((e): Entry => ({
    key: e.id,
    category: e.group,
    name: e.name,
    words: `${e.group} ${e.name} ${e.detail}`.toLowerCase(),
    price: e.price,
    section: "extras",
    chosen: (b) => b.extras.includes(e.id),
    patch: (b) => ({ extras: toggled(b.extras, e.id) }),
  })),
];

function Results({ query, build, update }: Props & { query: string }) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  const catalogue = useMemo(() => searchable(catalogOf(build.car)), [build.car]);
  const found = catalogue.filter((e) => terms.every((t) => e.words.includes(t)));
  return (
    <Card title={found.length === 1 ? "1 option" : `${found.length} options`}>
      {found.length === 0 && (
        <p className="mt-3 text-muted-foreground">
          Nothing matches “{query.trim()}”. Try a colour, “brakes” or “seats”.
        </p>
      )}
      <ul className="mt-2 divide-y divide-border">
        {found.map((e) => {
          const chosen = e.chosen(build);
          const fixed = chosen && e.section !== "extras";
          return (
            <li key={e.key} className="flex items-center gap-4 py-3.5">
              <div className="min-w-0 flex-1">
                <div className="text-sm text-muted-foreground">{e.category}</div>
                <div className="font-medium">{e.name}</div>
              </div>
              <span className="text-sm tabular-nums">{optionPrice(e.price)}</span>
              <button
                type="button"
                disabled={fixed}
                aria-label={`${chosen ? (fixed ? "Selected" : "Remove") : "Add"} ${e.name}`}
                onClick={() => update(e.patch(build), e.section)}
                className="h-9 w-22 rounded-md border border-foreground text-sm font-medium transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:border-border disabled:text-muted-foreground"
              >
                {chosen ? (fixed ? "Selected" : "Remove") : "Add"}
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
