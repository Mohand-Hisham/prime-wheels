import { useState } from "react";
import { Search, X } from "lucide-react";
import type { Build, SectionId } from "@/lib/configurator/build";
import { resolveBuild } from "@/lib/configurator/build";
import {
  batteries,
  calipers,
  drivetrains,
  extras,
  finishLabels,
  glass,
  paints,
  roofs,
  seats,
  trims,
  wheelFinishes,
  wheels,
  type PaintFinish,
} from "@/lib/configurator/options";
import { recipeFor } from "@/lib/configurator/renders";
import type { ViewId } from "@/lib/configurator/views";
import { CarPicture } from "./CarPicture";
import { Card, CardList, ExtraToggle, Group, SwatchRow, optionPrice } from "./controls";

export type Update = (patch: Partial<Build>, section: SectionId) => void;
type Props = { build: Build; update: Update };

/** The first view is where a change in this card shows best. The others will do as well. */
export const sectionViews: Record<SectionId, ViewId[]> = {
  model: ["front", "side", "rear", "top", "nose", "tail"],
  paint: ["front", "side", "rear", "top", "nose", "tail", "wheel"],
  roof: ["top", "side"],
  wheels: ["wheel", "side"],
  interior: ["seats", "driver", "cabin"],
  extras: [],
};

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
  return (
    <Card id="model" title="Drivetrain and battery">
      <Group title="Model">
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
    </Card>
  );
}

function PaintCard({ build, update }: Props) {
  const { paint } = resolveBuild(build);
  return (
    <Card id="paint" title="Exterior colours">
      {(Object.keys(finishLabels) as PaintFinish[]).map((finish) => {
        const options = paints.filter((p) => p.finish === finish);
        return (
          <Group
            key={finish}
            title={finishLabels[finish]}
            price={options[0].price}
            value={paint.finish === finish ? paint.name : undefined}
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
      <Group title="Design">
        <CardList
          name="wheel"
          options={wheels.map((w) => ({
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
      <Group title="Wheel colour" price={r.wheelFinish.price} value={r.wheelFinish.name}>
        <SwatchRow
          name="wheelFinish"
          kind="gloss"
          options={wheelFinishes}
          selected={build.wheelFinish}
          onSelect={(wheelFinish) => update({ wheelFinish }, "wheels")}
        />
      </Group>
      <Group title="Brake calipers" price={r.caliper.price} value={r.caliper.name}>
        <SwatchRow
          name="caliper"
          kind="paint"
          options={calipers}
          selected={build.caliper}
          onSelect={(caliper) => update({ caliper }, "wheels")}
        />
      </Group>
    </Card>
  );
}

function RoofCard({ build, update }: Props) {
  const r = resolveBuild(build);
  return (
    <Card id="roof" title="Roof and glass">
      <Group title="Roof and bonnet insert">
        <CardList
          name="roof"
          options={roofs}
          selected={build.roof}
          onSelect={(roof) => update({ roof }, "roof")}
        />
      </Group>
      <Group title="Glass" price={r.glass.price} value={r.glass.name}>
        <SwatchRow
          name="glass"
          kind="glass"
          options={glass}
          selected={build.glass}
          onSelect={(id) => update({ glass: id }, "roof")}
        />
      </Group>
    </Card>
  );
}

function InteriorCard({ build, update }: Props) {
  const r = resolveBuild(build);
  return (
    <Card id="interior" title="Interior colours and material">
      <Group title="Leather" price={r.seat.price} value={r.seat.name}>
        <SwatchRow
          name="seat"
          kind="leather"
          options={seats}
          selected={build.seat}
          onSelect={(seat) => update({ seat }, "interior")}
        />
        <p className="mt-3 text-sm text-muted-foreground">
          Seat sides, dashboard, door panels and steering wheel.
        </p>
      </Group>
      <Group title="Seat centres" price={r.trim.price} value={r.trim.name}>
        <SwatchRow
          name="trim"
          kind="trim"
          options={trims}
          selected={build.trim}
          onSelect={(trim) => update({ trim }, "interior")}
        />
      </Group>
    </Card>
  );
}

function ExtrasCard({ build, update }: Props) {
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

type SingleKey = Exclude<keyof Build, "extras">;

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

const catalogue: Entry[] = [
  ...single("drivetrain", "Drivetrain", "model", drivetrains),
  ...single("battery", "Battery", "model", batteries),
  ...single(
    "paint",
    "Exterior colour",
    "paint",
    paints.map((p) => ({ ...p, detail: `${finishLabels[p.finish]} paint color` })),
  ),
  ...single("wheel", "Wheels", "wheels", wheels),
  ...single("wheelFinish", "Wheel colour", "wheels", wheelFinishes),
  ...single("caliper", "Brake calipers", "wheels", calipers),
  ...single("roof", "Roof", "roof", roofs),
  ...single("glass", "Glass", "roof", glass),
  ...single("seat", "Leather", "interior", seats),
  ...single("trim", "Seat centres", "interior", trims),
  ...extras.map(
    (e): Entry => ({
      key: e.id,
      category: e.group,
      name: e.name,
      words: `${e.group} ${e.name} ${e.detail}`.toLowerCase(),
      price: e.price,
      section: "extras",
      chosen: (b) => b.extras.includes(e.id),
      patch: (b) => ({ extras: toggled(b.extras, e.id) }),
    }),
  ),
];

function Results({ query, build, update }: Props & { query: string }) {
  const terms = query.toLowerCase().trim().split(/\s+/);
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
