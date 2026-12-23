import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { Bookmark, Camera, FolderOpen, Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import poster from "@/assets/pw-one-stage.jpg";
import { getCompositor, type Crop } from "@/components/configurator/compositor";
import { CarPicture } from "@/components/configurator/CarPicture";
import { Card } from "@/components/configurator/controls";
import { OptionCards, sectionViews, type Update } from "@/components/configurator/OptionCards";
import { Stage } from "@/components/configurator/Stage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/cars";
import {
  buildToParams,
  parseBuild,
  priceLines,
  priceSplit,
  resolveBuild,
  technicalData,
  totalPrice,
  type Build,
  type SectionId,
} from "@/lib/configurator/build";
import { standardEquipment } from "@/lib/configurator/options";
import { RENDER_HEIGHT, RENDER_WIDTH, recipeFor } from "@/lib/configurator/renders";
import { useSavedBuilds } from "@/lib/configurator/saved";
import { renderScene, type Setting, type ViewId } from "@/lib/configurator/views";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/configure")({
  // The whole build lives in the URL, so any configuration can be shared or bookmarked.
  validateSearch: (search: Record<string, unknown>): Record<string, string> =>
    buildToParams(parseBuild(search)),
  head: () => ({
    meta: [
      { title: "Build your PW One — PrimeWheels" },
      {
        name: "description",
        content:
          "Choose the drivetrain, paint, wheels, interior and extras of your PW One, and see every change on the car.",
      },
      { property: "og:image", content: poster },
    ],
  }),
  component: ConfigurePage,
});

/** A 3:2 cut-out of the front view with the whole car in it. */
const CART_CROP: Crop = [0.02, 0, 0.84375, 1];

/** A JPEG of the build, or null if the pictures are not available. */
async function photograph(
  build: Build,
  view: ViewId,
  setting: Setting,
  width: number,
  crop: Crop = [0, 0, 1, 1],
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * crop[3] * RENDER_HEIGHT) / (crop[2] * RENDER_WIDTH));
  try {
    const compositor = getCompositor();
    if (!compositor) return null;
    await compositor.draw(recipeFor(build, renderScene(view, setting), view), canvas, crop);
    return canvas.toDataURL("image/jpeg", 0.9);
  } catch {
    return null;
  }
}

function ConfigurePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { addBuildToCart } = useStore();
  const build = useMemo(() => parseBuild(search), [search]);
  const [view, setView] = useState<ViewId>("front");
  const [setting, setSetting] = useState<Setting>({ scene: "courtyard", night: false });
  const [dialog, setDialog] = useState<"data" | "load" | null>(null);
  const [adding, setAdding] = useState(false);
  const { saved, save, remove } = useSavedBuilds();

  const model = resolveBuild(build).drivetrain.name;
  const total = totalPrice(build);

  const open = useCallback(
    (next: Build) =>
      navigate({
        to: "/configure",
        search: buildToParams(next),
        replace: true,
        resetScroll: false,
      }),
    [navigate],
  );

  const update: Update = (patch, section) => {
    const good = sectionViews[section];
    if (good.length && !good.includes(view)) setView(good[0]);
    void open({ ...build, ...patch });
  };

  const goTo = (section: SectionId | "summary") =>
    document.getElementById(section)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  const addToCart = async () => {
    setAdding(true);
    addBuildToCart(
      build,
      await photograph(build, "front", { scene: "courtyard", night: false }, 780, CART_CROP),
    );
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

  const savePicture = async () => {
    const url = await photograph(build, view, setting, RENDER_WIDTH);
    if (!url) return void toast.error("The picture could not be made. Try again in a moment.");
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-pw-one.jpg";
    a.click();
  };

  const saveBuild = () =>
    save(build)
      ? toast.success("Build saved in this browser")
      : toast.error("This browser does not allow saving. Copy the link instead.");

  const plain =
    "inline-flex h-11 items-center gap-2.5 rounded-lg px-3 text-[0.9375rem] transition-colors hover:bg-secondary lg:px-4";

  return (
    <div className="mx-auto max-w-[100rem] px-3 pb-24 sm:px-6">
      {/* Actions and price */}
      <div className="flex items-center justify-between gap-3 py-2 lg:sticky lg:top-16 lg:z-30 lg:bg-background lg:py-4">
        <div className="flex">
          <button type="button" onClick={saveBuild} className={plain}>
            <Bookmark className="h-5 w-5" />
            <span>
              Save<span className="hidden sm:inline"> configuration</span>
            </span>
          </button>
          <button type="button" onClick={() => setDialog("load")} className={plain}>
            <FolderOpen className="h-5 w-5" />
            <span>
              Load<span className="hidden sm:inline"> build</span>
            </span>
          </button>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-end gap-2 border-t border-border bg-background px-4 py-3 lg:static lg:border-0 lg:p-0">
          <div className="mr-auto lg:mr-4 lg:border-l lg:border-border lg:pl-4">
            <div className="font-medium tabular-nums" aria-live="polite" data-testid="total">
              {formatPrice(total)}
            </div>
            <div className="text-xs text-muted-foreground">Before delivery</div>
          </div>
          <button
            type="button"
            onClick={() => goTo("summary")}
            className="h-12 rounded-lg bg-[#d8d9db] px-4 font-medium transition-colors hover:bg-[#c9cacd] sm:px-6"
          >
            Summary
          </button>
          <button
            type="button"
            onClick={addToCart}
            disabled={adding}
            className="h-12 rounded-lg bg-black px-4 font-medium text-white transition-colors hover:bg-black/80 disabled:opacity-60 sm:px-6"
          >
            Add to cart
          </button>
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-7 xl:grid-cols-[minmax(0,1fr)_29rem]">
        <section
          aria-label="Your car"
          className="sticky top-16 z-20 -mx-3 self-start bg-background px-3 pb-1 pt-1 sm:-mx-6 sm:px-6 lg:top-[9.25rem] lg:mx-0 lg:px-0"
        >
          <Stage
            build={build}
            view={view}
            onView={setView}
            setting={setting}
            onSetting={setSetting}
          />
        </section>

        <div className="mt-4 min-w-0 space-y-5 lg:mt-0 lg:pr-1">
          <div>
            <h1 className="flex flex-wrap items-center gap-x-2.5 text-3xl font-normal lg:text-[2rem]">
              {model}
              <span className="rounded-full bg-secondary px-2.5 py-1 text-sm tracking-normal">
                2027
              </span>
            </h1>
            <button
              type="button"
              onClick={() => setDialog("data")}
              className="mt-1.5 text-[0.9375rem] underline underline-offset-4 hover:text-highlight"
            >
              Technical data and standard equipment
            </button>
          </div>
          <OptionCards build={build} update={update} />
          <Summary
            build={build}
            onEdit={goTo}
            onShare={share}
            onSavePicture={savePicture}
            onData={() => setDialog("data")}
          />
        </div>
      </div>

      <Dialog open={dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-h-[88dvh] max-w-[min(94vw,46rem)] overflow-y-auto rounded-2xl p-6 sm:p-8">
          {dialog === "load" ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">Your saved builds</DialogTitle>
                <DialogDescription>They are kept in this browser only.</DialogDescription>
              </DialogHeader>
              {saved.length === 0 && (
                <p className="py-8 text-center text-muted-foreground">
                  Nothing saved yet. Close this window and press “Save configuration”.
                </p>
              )}
              <ul className="grid gap-4 sm:grid-cols-2">
                {saved.map((s) => {
                  const r = resolveBuild(s.build);
                  return (
                    <li
                      key={s.id}
                      className="relative overflow-hidden rounded-xl border border-border"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          void open(s.build);
                          setDialog(null);
                        }}
                        className="block w-full text-left transition-colors hover:bg-secondary"
                      >
                        <CarPicture
                          recipe={recipeFor(s.build, "day", "front", true)}
                          width={320}
                          height={180}
                          className="aspect-video bg-secondary"
                        />
                        <span className="block p-4">
                          <span className="block font-medium">{r.drivetrain.name}</span>
                          <span className="block text-sm text-muted-foreground">
                            {r.paint.name}, {r.wheel.name}
                          </span>
                          <span className="mt-1 block text-sm tabular-nums">
                            {formatPrice(totalPrice(s.build))}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(s.id)}
                        aria-label={`Delete ${r.drivetrain.name} in ${r.paint.name}`}
                        className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-md hover:bg-border"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{model}</DialogTitle>
                <DialogDescription>
                  Technical data for the options you have chosen. The PW One is a concept made for
                  this demo, so its figures and prices are fictional.
                </DialogDescription>
              </DialogHeader>
              <TechnicalData build={build} />
              <h3 className="mt-4 text-lg font-semibold">Standard equipment</h3>
              <div className="grid gap-6 sm:grid-cols-3">
                {standardEquipment.map((g) => (
                  <div key={g.group}>
                    <h4 className="font-medium">{g.group}</h4>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                      {g.items.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TechnicalData({ build }: { build: Build }) {
  const data = technicalData(build);
  const rows: [string, string][] = [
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
    <dl className="grid grid-cols-2 gap-x-6">
      {rows.map(([label, value]) => (
        <div key={label} className="border-t border-border py-3">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Summary({
  build,
  onEdit,
  onShare,
  onSavePicture,
  onData,
}: {
  build: Build;
  onEdit: (section: SectionId) => void;
  onShare: () => void;
  onSavePicture: () => void;
  onData: () => void;
}) {
  const lines = priceLines(build);
  const { base, equipment, total } = priceSplit(build);
  const button =
    "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-foreground text-sm font-medium transition-colors hover:bg-foreground hover:text-background";
  return (
    <Card id="summary" title="Summary">
      <div className="mt-5">
        <TechnicalData build={build} />
        <button
          type="button"
          onClick={onData}
          className="text-sm underline underline-offset-4 hover:text-highlight"
        >
          See standard equipment
        </button>
      </div>

      <h3 className="mt-8 font-semibold">Selected equipment</h3>
      <dl className="mt-3 text-[0.9375rem]">
        {lines.map((l) => (
          <div key={l.label + l.value} className="flex gap-4 border-t border-border py-3">
            <div className="min-w-0 flex-1">
              <dt className="text-sm text-muted-foreground">{l.label}</dt>
              <dd className="font-medium">{l.value}</dd>
            </div>
            <dd className="shrink-0 text-right">
              <span className="block tabular-nums">
                {l.price === 0 ? "Standard" : formatPrice(l.price)}
              </span>
              <button
                type="button"
                onClick={() => onEdit(l.section)}
                aria-label={`Change ${l.label.toLowerCase()}`}
                className="text-sm underline underline-offset-4 hover:text-highlight"
              >
                Change
              </button>
            </dd>
          </div>
        ))}
      </dl>

      <dl className="mt-4 space-y-2 rounded-xl bg-secondary p-5">
        <div className="flex justify-between">
          <dt>Base price</dt>
          <dd className="tabular-nums">{formatPrice(base)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Price for equipment</dt>
          <dd className="tabular-nums">{formatPrice(equipment)}</dd>
        </div>
        <div className="flex justify-between border-t border-input pt-3 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(total)}</dd>
        </div>
      </dl>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onShare} className={button}>
          <Link2 className="h-4 w-4" /> Copy link
        </button>
        <button type="button" onClick={onSavePicture} className={button}>
          <Camera className="h-4 w-4" /> Save picture
        </button>
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        The PW One is a concept made for this demo. Prices and performance are fictional.{" "}
        <Link to="/support" className="underline underline-offset-4 hover:text-highlight">
          Ask a question
        </Link>
      </p>
    </Card>
  );
}
