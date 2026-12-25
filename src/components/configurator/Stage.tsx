import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Columns2,
  DoorOpen,
  Expand,
  Images,
  Lightbulb,
  Rotate3d,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { defaultBuild, type Build } from "@/lib/configurator/build";
import { catalogOf, posterOf } from "@/lib/configurator/catalog";
import { modelOf } from "@/lib/configurator/models";
import { recipeFor, scenesOf, viewsOf } from "@/lib/configurator/renders";
import { scenes, views, type SceneId, type ViewId } from "@/lib/configurator/views";
import { cn } from "@/lib/utils";
import { CarPicture } from "./CarPicture";

// WebGL only exists in the browser, so three.js is kept out of the server bundle.
const CarViewer = import.meta.env.SSR ? () => null : lazy(() => import("./CarViewer"));

export type StageMode = "picture" | "compare" | "spin";

type Props = {
  build: Build;
  view: ViewId;
  onView: (view: ViewId) => void;
  scene: SceneId;
  onScene: (scene: SceneId) => void;
};

const labelOf = (view: ViewId) => views.find((v) => v.id === view)!.label;

export function Stage({ build, view, onView, scene, onScene }: Props) {
  const [mode, setMode] = useState<StageMode>("picture");
  const [adjusting, setAdjusting] = useState(false);
  const [large, setLarge] = useState(false);
  const inside = !!views.find((v) => v.id === view)?.inside;

  // The cabin is only shown in one place.
  const canAdjust = mode === "spin" || !inside;

  const pick = (next: ViewId) => {
    if (mode === "spin") setMode("picture");
    onView(next);
  };

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#cfccc6] lg:rounded-3xl">
        {mode === "spin" ? (
          <Spin build={build} scene={scene} />
        ) : (
          <Picture build={build} view={view} scene={scene} compare={mode === "compare"} />
        )}

        <div className="absolute bottom-2 left-2 z-20 flex max-w-[calc(100%-1rem)] items-end gap-2 lg:bottom-4 lg:left-4">
          <div className="relative">
            {adjusting && canAdjust && (
              <ScenePicker
                build={build}
                scene={scene}
                onScene={onScene}
                onClose={() => setAdjusting(false)}
              />
            )}
            <div
              role="group"
              aria-label="Picture"
              className="flex items-center gap-0.5 rounded-lg bg-black/45 p-0.5 text-white backdrop-blur-md sm:p-1"
            >
              <Tool
                label="Adjust scene"
                active={adjusting && canAdjust}
                disabled={!canAdjust}
                onClick={() => setAdjusting((v) => !v)}
                expanded={adjusting}
              >
                <Images />
              </Tool>
              <Tool
                label="Before/After"
                active={mode === "compare"}
                onClick={() => setMode((m) => (m === "compare" ? "picture" : "compare"))}
              >
                <Columns2 />
              </Tool>
              <Tool
                label="360° view"
                active={mode === "spin"}
                onClick={() => {
                  setAdjusting(false);
                  setMode((m) => (m === "spin" ? "picture" : "spin"));
                }}
              >
                <Rotate3d />
              </Tool>
              <span aria-hidden className="mx-1 h-5 w-px bg-white/35" />
              <Tool
                label="Full screen"
                iconOnly
                disabled={mode === "spin"}
                onClick={() => setLarge(true)}
              >
                <Expand />
              </Tool>
            </div>
          </div>
        </div>
      </div>

      <Strip build={build} view={mode === "spin" ? null : view} scene={scene} onView={pick} />

      {large && (
        <Lightbox
          build={build}
          view={view}
          scene={scene}
          onView={onView}
          onClose={() => setLarge(false)}
        />
      )}
    </div>
  );
}

function Tool({
  label,
  active,
  disabled,
  iconOnly,
  expanded,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  iconOnly?: boolean;
  expanded?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={iconOnly || expanded !== undefined ? undefined : !!active}
      aria-expanded={expanded}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-md px-2 text-sm sm:h-9 sm:px-2.5 transition-colors hover:bg-white/15 disabled:pointer-events-none disabled:opacity-45 [&_svg]:h-4 [&_svg]:w-4 sm:[&_svg]:h-[18px] sm:[&_svg]:w-[18px]",
        active && "bg-white text-black hover:bg-white",
      )}
    >
      {children}
      {!iconOnly && <span className="hidden sm:inline">{label}</span>}
    </button>
  );
}

/** The render at its real proportions, with an optional slider against the standard car. */
function Picture({
  build,
  view,
  scene,
  compare,
}: {
  build: Build;
  view: ViewId;
  scene: SceneId;
  compare?: boolean;
}) {
  const [split, setSplit] = useState(50);
  const full = useMemo(() => recipeFor(build, scene, view), [build, scene, view]);
  const small = useMemo(() => recipeFor(build, scene, view, true), [build, scene, view]);
  const standard = useMemo(
    () => recipeFor(defaultBuild(build.car), scene, view),
    [build.car, scene, view],
  );
  const cabin =
    !compare && views.find((v) => v.id === view)?.inside && catalogOf(build.car).cabinFrom;
  const isPoster =
    scene === scenesOf(catalogOf(build.car))[0].id &&
    view === "front" &&
    JSON.stringify(build) === JSON.stringify(defaultBuild(build.car));

  return (
    <>
      {/* Sent with the page, so there is a picture before any script has run. */}
      <img
        src={posterOf(catalogOf(build.car))}
        alt=""
        width={1600}
        height={900}
        fetchPriority="high"
        className={cn("absolute inset-0 h-full w-full object-cover", !isPoster && "hidden")}
      />
      <CarPicture
        recipe={full}
        preview={small}
        width={1600}
        height={900}
        label={`Your car, ${labelOf(view).toLowerCase()}`}
        className="absolute inset-0"
      />
      {cabin && (
        <span className="absolute left-3 top-3 rounded-md bg-black/45 px-2.5 py-1 text-xs text-white backdrop-blur-md lg:left-5 lg:top-5">
          Colours shown in a {catalogOf(cabin).name}
        </span>
      )}
      {compare && (
        <>
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
            <CarPicture
              recipe={standard}
              width={1600}
              height={900}
              label="The standard car"
              className="absolute inset-0"
            />
          </div>
          <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1 text-xs font-medium lg:left-5 lg:top-5">
            Standard
          </span>
          <span className="absolute right-3 top-3 rounded-md bg-white px-2.5 py-1 text-xs font-medium lg:right-5 lg:top-5">
            Your build
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Move between the standard car and your build"
            className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
          />
          <span
            aria-hidden
            style={{ left: `${split}%` }}
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white peer-focus-visible:bg-highlight"
          >
            <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-md">
              <Columns2 className="h-4 w-4" />
            </span>
          </span>
        </>
      )}
    </>
  );
}

/** Live 3D, for walking around the car, opening the doors and sitting inside. */
function Spin({ build, scene }: { build: Build; scene: SceneId }) {
  const night = !!scenes.find((s) => s.id === scene)?.dark;
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [lightsOn, setLightsOn] = useState(night);
  const [inside, setInside] = useState(false);
  const catalog = catalogOf(build.car);
  const hasCabin = !catalog.cabinFrom && viewsOf(catalog).some((v) => v.inside);
  const poster = posterOf(catalog);
  const still = <img src={poster} alt="" className="h-full w-full object-cover" />;
  return (
    <div className={cn("absolute inset-0", night ? "bg-[#15181c]" : "bg-[#e6e8eb]")}>
      <ClientOnly fallback={still}>
        <Suspense fallback={still}>
          <CarViewer
            build={build}
            inside={inside}
            doorsOpen={doorsOpen}
            lightsOn={lightsOn}
            scene={scene}
            poster={poster}
          />
        </Suspense>
      </ClientOnly>
      <div
        role="group"
        aria-label="Car"
        className="absolute right-2 top-2 flex gap-0.5 rounded-lg bg-black/45 p-1 text-white backdrop-blur-md lg:right-4 lg:top-4"
      >
        {hasCabin && (
          <Tool label={inside ? "Go outside" : "Sit inside"} onClick={() => setInside((v) => !v)}>
            <Rotate3d />
          </Tool>
        )}
        {modelOf(build.car).doors && (
          <Tool label="Doors open" active={doorsOpen} onClick={() => setDoorsOpen((v) => !v)}>
            <DoorOpen />
          </Tool>
        )}
        <Tool label="Lights on" active={lightsOn} onClick={() => setLightsOn((v) => !v)}>
          <Lightbulb />
        </Tool>
      </div>
    </div>
  );
}

function ScenePicker({
  build,
  scene,
  onScene,
  onClose,
}: {
  build: Build;
  scene: SceneId;
  onScene: (scene: SceneId) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <fieldset className="absolute bottom-full left-0 z-20 mb-2 w-max max-w-[calc(100vw-3rem)] rounded-xl bg-background p-4 text-foreground shadow-[0_12px_40px_-8px_rgb(0_0_0/0.35)]">
      <legend className="sr-only">Place</legend>
      <div className="flex gap-3">
        {scenesOf(catalogOf(build.car)).map((s) => (
          <label key={s.id} className="relative w-24 cursor-pointer sm:w-28">
            <input
              type="radio"
              name="scene"
              checked={scene === s.id}
              onChange={() => onScene(s.id)}
              className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <CarPicture
              recipe={recipeFor(build, s.id, "front", true)}
              width={224}
              height={126}
              className="aspect-video rounded-lg outline-2 outline-offset-2 outline-transparent peer-checked:outline-foreground peer-focus-visible:outline-highlight"
            />
            <span className="mt-2 block text-center text-xs sm:text-sm">{s.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Strip({
  build,
  view,
  scene,
  onView,
}: {
  build: Build;
  view: ViewId | null;
  scene: SceneId;
  onView: (view: ViewId) => void;
}) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = row.current;
    const item = list?.querySelector<HTMLElement>("[aria-current=true]");
    if (!list || !item) return;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [view]);
  return (
    <ul
      ref={row}
      aria-label="Views"
      className="relative mt-2 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] lg:mt-3 lg:gap-2.5"
    >
      {viewsOf(catalogOf(build.car)).map((v) => (
        <li key={v.id} className="w-[4.75rem] shrink-0 lg:w-auto lg:min-w-[4.5rem] lg:flex-1">
          <button
            type="button"
            title={v.label}
            aria-label={v.label}
            aria-current={view === v.id}
            onClick={() => onView(v.id)}
            className={cn(
              "block w-full overflow-hidden rounded-lg outline-2 outline-offset-2 transition-[outline-color]",
              view === v.id ? "outline-foreground" : "outline-transparent hover:outline-input",
            )}
          >
            <CarPicture
              recipe={recipeFor(build, scene, v.id, true)}
              width={320}
              height={180}
              className="aspect-[16/10] bg-secondary"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Lightbox({
  build,
  view,
  scene,
  onView,
  onClose,
}: {
  build: Build;
  view: ViewId;
  scene: SceneId;
  onView: (view: ViewId) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const all = viewsOf(catalogOf(build.car));
  const index = all.findIndex((v) => v.id === view);
  const step = (by: number) => onView(all[(index + by + all.length) % all.length].id);

  useEffect(() => {
    // Closing here as well would fire onClose when React re-runs effects in development.
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const s = scroller.current;
    if (zoomed && s)
      s.scrollTo((s.scrollWidth - s.clientWidth) / 2, (s.scrollHeight - s.clientHeight) / 2);
  }, [zoomed]);

  const round =
    "grid h-11 w-11 place-items-center rounded-full bg-white text-black shadow-md transition-colors hover:bg-white/85";
  return (
    <dialog
      ref={dialog}
      aria-label={`${labelOf(view)}, large picture`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#111315] text-white"
    >
      <div ref={scroller} className="grid h-full w-full overflow-auto">
        <div
          className={cn(
            "relative m-auto aspect-video",
            zoomed ? "w-[190vw] max-md:w-[320vw]" : "w-[min(100vw,177.78dvh)]",
          )}
        >
          <Picture build={build} view={view} scene={scene} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setZoomed((z) => !z)}
        aria-label={zoomed ? "Zoom out" : "Zoom in"}
        className={cn(round, "absolute left-4 top-4")}
      >
        {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className={cn(round, "absolute right-4 top-4")}
      >
        <X className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => step(-1)}
        aria-label="Previous picture"
        className={cn(round, "absolute left-4 top-1/2 -translate-y-1/2")}
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => step(1)}
        aria-label="Next picture"
        className={cn(round, "absolute right-4 top-1/2 -translate-y-1/2")}
      >
        <ArrowRight className="h-5 w-5" />
      </button>
      <span className="absolute bottom-4 right-4 rounded-full bg-white px-3.5 py-1.5 text-sm tabular-nums text-black">
        {index + 1} / {all.length}
      </span>
    </dialog>
  );
}
