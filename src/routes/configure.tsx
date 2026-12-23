import { ClientOnly, createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Camera,
  Car as CarIcon,
  CarFront,
  CircleDot,
  DoorOpen,
  LifeBuoy,
  Lightbulb,
  Link2,
  Moon,
  Sun,
  ArrowUpFromLine,
} from "lucide-react";
import { toast } from "sonner";
import poster from "@/assets/pw-one.jpg";
import { formatPrice } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import {
  buildToParams,
  parseBuild,
  priceLines,
  resolveBuild,
  technicalData,
  totalPrice,
  type Build,
} from "@/lib/configurator/build";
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
import { isInside, viewLabels, type ViewId } from "@/lib/configurator/views";
import {
  CardList,
  ExtraToggle,
  Group,
  SwatchRow,
  WheelIcon,
  optionPrice,
} from "@/components/configurator/controls";
import type { CarViewerHandle } from "@/components/configurator/CarViewer";

// WebGL only exists in the browser, so three.js is kept out of the server bundle.
const CarViewer = import.meta.env.SSR
  ? () => null
  : lazy(() => import("@/components/configurator/CarViewer"));

export const Route = createFileRoute("/configure")({
  // The whole build lives in the URL, so any configuration can be shared or bookmarked.
  validateSearch: (search: Record<string, unknown>): Record<string, string> =>
    buildToParams(parseBuild(search)),
  head: () => ({
    meta: [
      { title: "Build your PW One in 3D — PrimeWheels" },
      {
        name: "description",
        content:
          "Choose the drivetrain, paint, wheels, interior and extras of your PW One, and see every change on a 3D car.",
      },
      { property: "og:image", content: poster },
    ],
  }),
  component: ConfigurePage,
});

const steps = [
  { id: "model", label: "Model", view: "front" },
  { id: "exterior", label: "Exterior", view: "front" },
  { id: "wheels", label: "Wheels", view: "wheel" },
  { id: "interior", label: "Interior", view: "seats" },
  { id: "extras", label: "Extras", view: "rear" },
  { id: "summary", label: "Summary", view: "front" },
] as const satisfies { id: string; label: string; view: ViewId }[];

type StepId = (typeof steps)[number]["id"];

const viewIcons: Record<ViewId, typeof CarIcon> = {
  front: CarFront,
  side: CarIcon,
  rear: CarIcon,
  top: ArrowUpFromLine,
  wheel: CircleDot,
  seats: Armchair,
  driver: LifeBuoy,
};

function ConfigurePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { addBuildToCart } = useStore();
  const build = useMemo(() => parseBuild(search), [search]);

  const [step, setStep] = useState<StepId>("model");
  const [camera, setCamera] = useState<{ view: ViewId; nudge: number }>({
    view: "front",
    nudge: 0,
  });
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const [night, setNight] = useState(false);
  const viewer = useRef<CarViewerHandle>(null);
  const panel = useRef<HTMLDivElement>(null);

  const lookFrom = useCallback(
    (view: ViewId) => setCamera((c) => ({ view, nudge: c.nudge + 1 })),
    [],
  );

  const update = (patch: Partial<Build>, view?: ViewId) => {
    if (view && view !== camera.view) lookFrom(view);
    void navigate({
      to: "/configure",
      search: buildToParams({ ...build, ...patch }),
      replace: true,
      resetScroll: false,
    });
  };

  const goTo = (id: StepId) => {
    setStep(id);
    lookFrom(steps.find((s) => s.id === id)!.view);
    panel.current?.scrollTo({ top: 0 });
  };

  const index = steps.findIndex((s) => s.id === step);
  const next = steps[index + 1];
  const previous = steps[index - 1];
  const data = technicalData(build);
  const total = totalPrice(build);

  const addToCart = () => {
    addBuildToCart(build, viewer.current?.snapshot(640, 427) ?? null);
    toast.success("Your PW One is in the cart");
    void navigate({ to: "/checkout" });
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied. It opens exactly this build.");
    } catch {
      toast.error("Could not copy the link. Copy it from the address bar instead.");
    }
  };

  const savePicture = () => {
    const url = viewer.current?.snapshot(1920, 1280);
    if (!url) return toast.error("The 3D view has to load before you can save a picture.");
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-pw-one.jpg";
    a.click();
  };

  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_26rem] xl:grid-cols-[minmax(0,1fr)_29rem]">
      <h1 className="sr-only">Build your PW One</h1>

      {/* 3D view */}
      <section
        aria-label="Your car"
        className={cn(
          "sticky top-16 z-20 h-[44dvh] overflow-hidden lg:relative lg:top-0 lg:h-full",
          night ? "bg-[#15181c] text-white" : "bg-[#e6e8eb]",
        )}
      >
        <ClientOnly fallback={<img src={poster} alt="" className="h-full w-full object-cover" />}>
          <Suspense fallback={<img src={poster} alt="" className="h-full w-full object-cover" />}>
            <CarViewer
              build={build}
              view={camera.view}
              nudge={camera.nudge}
              doorsOpen={doorsOpen}
              lightsOn={lightsOn}
              mode={night ? "night" : "day"}
              poster={poster}
              handle={viewer}
            />
          </Suspense>
        </ClientOnly>

        <dl
          className={cn(
            "pointer-events-none absolute left-6 top-6 hidden gap-8 transition-opacity lg:flex xl:left-10 xl:top-8 xl:gap-12",
            (isInside(camera.view) || camera.view === "wheel") && "opacity-0",
          )}
        >
          <Figure value={data.hp} unit="hp" label="Power" />
          <Figure value={data.zeroSixty.toFixed(1)} unit="s" label="0–60 mph" />
          <Figure value={data.topSpeed} unit="mph" label="Top speed" />
          <Figure value={data.range} unit="mi" label="Range" />
        </dl>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 lg:p-6 xl:px-10">
          <Toolbar label="Camera position">
            {(Object.keys(viewLabels) as ViewId[]).map((v) => {
              const Icon = viewIcons[v];
              return (
                <ToolButton
                  key={v}
                  active={camera.view === v}
                  onClick={() => lookFrom(v)}
                  label={viewLabels[v]}
                >
                  <Icon className={cn("h-[18px] w-[18px]", v === "rear" && "-scale-x-100")} />
                  <span className="hidden 2xl:inline">{viewLabels[v]}</span>
                </ToolButton>
              );
            })}
          </Toolbar>
          <Toolbar label="Car and studio">
            <ToolButton
              active={doorsOpen}
              onClick={() => setDoorsOpen((v) => !v)}
              label={doorsOpen ? "Close doors" : "Open doors"}
              toggle
            >
              <DoorOpen className="h-[18px] w-[18px]" />
            </ToolButton>
            <ToolButton
              active={lightsOn}
              onClick={() => setLightsOn((v) => !v)}
              label={lightsOn ? "Turn lights off" : "Turn lights on"}
              toggle
            >
              <Lightbulb className="h-[18px] w-[18px]" />
            </ToolButton>
            <ToolButton
              active={night}
              onClick={() => setNight((v) => !v)}
              label={night ? "Day studio" : "Night studio"}
              toggle
            >
              {night ? (
                <Sun className="h-[18px] w-[18px]" />
              ) : (
                <Moon className="h-[18px] w-[18px]" />
              )}
            </ToolButton>
          </Toolbar>
        </div>
      </section>

      {/* Options */}
      <section className="relative z-10 flex min-h-0 flex-col bg-background lg:border-l lg:border-border">
        <nav
          aria-label="Configuration steps"
          className="sticky top-[calc(4rem+44dvh)] z-20 overflow-x-auto border-b border-border bg-background [scrollbar-width:none] lg:static lg:shrink-0"
        >
          <ol className="flex min-w-max justify-between px-3 lg:px-5">
            {steps.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goTo(s.id)}
                  aria-current={step === s.id ? "step" : undefined}
                  className={cn(
                    "border-b-2 px-1 py-4 text-sm sm:px-2.5 transition-colors",
                    step === s.id
                      ? "border-highlight font-semibold text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div ref={panel} className="flex-1 px-5 pb-10 pt-5 lg:min-h-0 lg:overflow-y-auto lg:px-7">
          {step === "model" && <ModelStep build={build} update={update} />}
          {step === "exterior" && <ExteriorStep build={build} update={update} />}
          {step === "wheels" && <WheelsStep build={build} update={update} />}
          {step === "interior" && <InteriorStep build={build} update={update} />}
          {step === "extras" && <ExtrasStep build={build} update={update} />}
          {step === "summary" && (
            <SummaryStep build={build} onShare={share} onSavePicture={savePicture} onEdit={goTo} />
          )}
        </div>

        <div className="sticky bottom-0 z-20 flex items-center justify-between gap-4 border-t border-border bg-background px-5 py-4 lg:static lg:shrink-0 lg:px-7">
          <div>
            <div className="text-xs text-muted-foreground">Total price</div>
            <div className="text-xl font-semibold tabular-nums" aria-live="polite">
              {formatPrice(total)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {previous && (
              <button
                type="button"
                onClick={() => goTo(previous.id)}
                aria-label={`Back to ${previous.label.toLowerCase()}`}
                className="grid h-12 w-12 place-items-center rounded-md border border-input transition-colors hover:border-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            {next ? (
              <button
                type="button"
                onClick={() => goTo(next.id)}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
              >
                {next.label} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={addToCart}
                className="h-12 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
              >
                Add to cart
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function Figure({ value, unit, label }: { value: string | number; unit: string; label: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm opacity-70">{label}</dt>
      <dd className="text-3xl font-semibold tracking-tight tabular-nums xl:text-4xl">
        {value}
        <span className="ml-1 text-base font-normal tracking-normal">{unit}</span>
      </dd>
    </div>
  );
}

function Toolbar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-0.5 rounded-lg bg-background p-1 text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12),0_8px_24px_-8px_rgb(0_0_0/0.18)]"
    >
      {children}
    </div>
  );
}

function ToolButton({
  active,
  onClick,
  label,
  toggle,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  /** On/off switch, as opposed to one choice out of several. */
  toggle?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={toggle ? undefined : active}
      className={cn(
        "flex h-9 min-w-[1.9rem] items-center justify-center gap-2 rounded-md px-1.5 text-sm sm:min-w-9 sm:px-2 transition-colors lg:h-10 lg:min-w-10",
        active ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

type StepProps = { build: Build; update: (patch: Partial<Build>, view?: ViewId) => void };

const named = (o: { name: string; price: number }) => `${o.name}, ${optionPrice(o.price)}`;

function ModelStep({ build, update }: StepProps) {
  return (
    <>
      <Group title="Drivetrain">
        <CardList
          name="drivetrain"
          options={drivetrains.map((d) => ({
            ...d,
            detail: `${d.detail}. ${d.hp} hp, 0–60 in ${d.zeroSixty.toFixed(1)} s`,
          }))}
          selected={build.drivetrain}
          onSelect={(drivetrain) => update({ drivetrain })}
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
          onSelect={(battery) => update({ battery })}
        />
      </Group>
    </>
  );
}

function ExteriorStep({ build, update }: StepProps) {
  const r = resolveBuild(build);
  return (
    <>
      <Group title="Paint" value={named(r.paint)}>
        <div className="space-y-5">
          {(Object.keys(finishLabels) as PaintFinish[]).map((finish) => (
            <div key={finish}>
              <div className="mb-2.5 text-sm text-muted-foreground">{finishLabels[finish]}</div>
              <SwatchRow
                name="paint"
                options={paints.filter((p) => p.finish === finish)}
                selected={build.paint}
                onSelect={(paint) => update({ paint })}
              />
            </div>
          ))}
        </div>
      </Group>
      <Group title="Roof and bonnet insert">
        <CardList
          name="roof"
          options={roofs}
          selected={build.roof}
          onSelect={(roof) => update({ roof }, "top")}
        />
      </Group>
      <Group title="Glass" value={named(r.glass)}>
        <SwatchRow
          name="glass"
          options={glass}
          selected={build.glass}
          onSelect={(id) => update({ glass: id }, "side")}
        />
      </Group>
    </>
  );
}

function WheelsStep({ build, update }: StepProps) {
  const r = resolveBuild(build);
  return (
    <>
      <Group title="Wheel design">
        <CardList
          name="wheel"
          options={wheels.map((w) => ({ ...w, icon: <WheelIcon design={w.design} /> }))}
          selected={build.wheel}
          onSelect={(wheel) => update({ wheel })}
        />
      </Group>
      <Group title="Wheel finish" value={named(r.wheelFinish)}>
        <SwatchRow
          name="wheelFinish"
          options={wheelFinishes}
          selected={build.wheelFinish}
          onSelect={(wheelFinish) => update({ wheelFinish })}
        />
      </Group>
      <Group title="Brake calipers" value={named(r.caliper)}>
        <SwatchRow
          name="caliper"
          options={calipers}
          selected={build.caliper}
          onSelect={(caliper) => update({ caliper })}
        />
      </Group>
    </>
  );
}

function InteriorStep({ build, update }: StepProps) {
  const r = resolveBuild(build);
  return (
    <>
      <Group title="Leather" value={named(r.seat)}>
        <SwatchRow
          name="seat"
          options={seats}
          selected={build.seat}
          onSelect={(seat) => update({ seat })}
        />
        <p className="mt-4 text-sm text-muted-foreground">
          Seat bolsters, dashboard, door cards and steering wheel.
        </p>
      </Group>
      <Group title="Seat centres" value={named(r.trim)}>
        <SwatchRow
          name="trim"
          options={trims}
          selected={build.trim}
          onSelect={(trim) => update({ trim })}
        />
      </Group>
    </>
  );
}

function ExtrasStep({ build, update }: StepProps) {
  const toggle = (id: string) =>
    update({
      extras: build.extras.includes(id)
        ? build.extras.filter((x) => x !== id)
        : [...build.extras, id],
    });
  return (
    <>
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
                  onChange={() => toggle(e.id)}
                />
              ))}
          </div>
        </Group>
      ))}
    </>
  );
}

function SummaryStep({
  build,
  onShare,
  onSavePicture,
  onEdit,
}: {
  build: Build;
  onShare: () => void;
  onSavePicture: () => void;
  onEdit: (step: StepId) => void;
}) {
  const data = technicalData(build);
  const lines = priceLines(build);
  const technical: [string, string][] = [
    ["Power", `${data.hp} hp`],
    ["Torque", `${data.torque} lb-ft`],
    ["0–60 mph", `${data.zeroSixty.toFixed(1)} s`],
    ["Top speed", `${data.topSpeed} mph`],
    ["Range", `${data.range} mi`],
    ["Charging, 10–80%", `${data.chargeMinutes} min`],
    ["Peak charging", `${data.chargeKw} kW`],
    ["Weight", `${data.weight.toLocaleString("en-US")} lb`],
  ];
  return (
    <>
      <h2 className="pt-2 text-2xl font-semibold">Your {resolveBuild(build).drivetrain.name}</h2>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onShare}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-input text-sm font-medium transition-colors hover:border-foreground"
        >
          <Link2 className="h-4 w-4" /> Copy link
        </button>
        <button
          type="button"
          onClick={onSavePicture}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-input text-sm font-medium transition-colors hover:border-foreground"
        >
          <Camera className="h-4 w-4" /> Save picture
        </button>
      </div>

      <h3 className="mt-9 text-base font-semibold">Technical data</h3>
      <dl className="mt-3 grid grid-cols-2 gap-x-6">
        {technical.map(([label, value]) => (
          <div key={label} className="border-t border-border py-3">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex items-baseline justify-between">
        <h3 className="text-base font-semibold">Your choices</h3>
        <button
          type="button"
          onClick={() => onEdit("model")}
          className="text-sm text-highlight underline-offset-4 hover:underline"
        >
          Change
        </button>
      </div>
      <dl className="mt-3 text-sm">
        {lines.map((l) => (
          <div key={l.label + l.value} className="flex gap-4 border-t border-border py-3">
            <div className="min-w-0 flex-1">
              <dt className="text-muted-foreground">{l.label}</dt>
              <dd className="mt-0.5 font-medium">{l.value}</dd>
            </div>
            <dd className="shrink-0 tabular-nums">
              {l.price === 0 ? "Included" : formatPrice(l.price)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">
        The PW One is a concept made for this demo. Prices and performance are fictional.{" "}
        <Link to="/support" className="text-highlight underline-offset-4 hover:underline">
          Ask a question
        </Link>
      </p>
    </>
  );
}
