import { useEffect, useRef, useState } from "react";
import type { Recipe } from "@/lib/configurator/renders";
import { cn } from "@/lib/utils";
import { getCompositor, type Crop } from "./compositor";

type Props = {
  recipe: Recipe;
  /** Preview-size version, shown at once while the full picture downloads. */
  preview?: Recipe;
  crop?: Crop;
  width: number;
  height: number;
  /** Leave out for pictures that sit next to their own label. */
  label?: string;
  className?: string;
  onReady?: () => void;
};

/** A picture of a build, mixed from its layers. Changes fade from the old picture to the new. */
export function CarPicture({
  recipe,
  preview,
  crop,
  width,
  height,
  label,
  className,
  onReady,
}: Props) {
  const main = useRef<HTMLCanvasElement>(null);
  const ghost = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ recipe, preview, crop, onReady });
  latest.current = { recipe, preview, crop, onReady };
  const drawn = useRef(false);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const cropKey = crop?.join();

  useEffect(() => {
    const canvas = main.current;
    const old = ghost.current;
    const compositor = getCompositor();
    if (!canvas || !old) return;
    if (!compositor) return setState("failed");
    let current = true;

    const fade = () => {
      if (!drawn.current) return;
      old.getContext("2d")!.drawImage(canvas, 0, 0);
      old.style.transition = "none";
      old.style.opacity = "1";
      // Reading the layout makes the browser apply the line above before the fade starts.
      void old.offsetWidth;
      old.style.transition = "opacity 320ms ease";
      old.style.opacity = "0";
    };
    const show = (r: Recipe) => {
      fade();
      if (!compositor.drawNow(r, canvas, latest.current.crop)) return false;
      drawn.current = true;
      return true;
    };

    void (async () => {
      const { recipe: full, preview: small } = latest.current;
      let previewed = false;
      try {
        const loaded = compositor.prepare(full);
        // Fast connections and repeat visits skip the preview.
        const quick = await Promise.race([
          loaded.then(() => true),
          new Promise<boolean>((done) => setTimeout(() => done(false), 60)),
        ]);
        if (!quick && small) {
          // A missing preview is no reason to give up on the full picture.
          await Promise.race([compositor.prepare(small).catch(() => loaded), loaded]);
          if (current && show(small)) {
            previewed = true;
            setState("ready");
          }
          await loaded;
        }
        await loaded;
        if (!current) return;
        if (!show(full)) {
          await compositor.prepare(full);
          if (current) show(full);
        }
        setState("ready");
        latest.current.onReady?.();
      } catch (error) {
        console.warn("Could not load this picture:", error);
        if (!current || previewed) return;
        // Leaving the previous picture up would show the wrong car.
        setState(small && show(small) ? "ready" : "failed");
      }
    })();
    return () => {
      current = false;
    };
  }, [recipe.key, cropKey]);

  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("relative overflow-hidden", className)}
    >
      <canvas
        ref={main}
        width={width}
        height={height}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-300",
          state !== "ready" && "opacity-0",
        )}
      />
      <canvas
        ref={ghost}
        width={width}
        height={height}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
      />
      {state === "failed" && label && (
        <p className="absolute inset-x-4 bottom-4 mx-auto w-fit rounded-lg bg-background px-4 py-2 text-sm">
          This picture could not be loaded. You can still choose every option.
        </p>
      )}
    </div>
  );
}
