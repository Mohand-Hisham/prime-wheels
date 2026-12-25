import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** The film at the top of the home page. It has no sound, and can be paused. */
export function HeroVideo({ className }: { className: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // React leaves "muted" out of the page it sends, and browsers only start silent films.
    el.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Some phones refuse while saving power. The still picture stays, with the play button.
      el.play().catch(() => {});
    }
  }, []);

  const toggle = () => {
    const el = video.current;
    if (el?.paused) void el.play().catch(() => {});
    else el?.pause();
  };

  return (
    <>
      <video
        ref={video}
        poster="/film/911-targas.jpg"
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Two classic Porsche 911 Targas on a country road, filmed from a drone"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={className}
      >
        <source src="/film/911-targas-phone.mp4" type="video/mp4" media="(max-width: 639px)" />
        <source src="/film/911-targas.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause the film" : "Play the film"}
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black sm:right-6 sm:top-6"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
    </>
  );
}
