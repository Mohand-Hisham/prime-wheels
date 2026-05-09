import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { type Car, formatPrice } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CarCard({ car }: { car: Car }) {
  const { isFavorite, toggleFavorite } = useStore();
  const fav = isFavorite(car.id);
  return (
    <Link
      to="/cars/$carId"
      params={{ carId: car.id }}
      className="group relative block overflow-hidden rounded-sm border border-border/60 bg-card transition-all hover:border-primary/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={car.image}
          alt={car.name}
          loading="lazy"
          width={1280}
          height={800}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {car.badge && (
          <span className="absolute left-4 top-4 rounded-sm border border-border/80 bg-background/80 px-2 py-1 font-mono text-[10px] uppercase tracking-widest backdrop-blur">
            {car.badge}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(car.id);
          }}
          aria-label="Toggle favorite"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-border/60 bg-background/70 backdrop-blur transition-colors hover:border-primary"
        >
          <Heart className={cn("h-4 w-4", fav && "fill-primary text-primary")} />
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <div className="label-eyebrow">{car.brand} · {car.category}</div>
            <h3 className="mt-1 font-display text-xl font-bold">{car.name}</h3>
          </div>
          <div className="font-mono text-sm">{formatPrice(car.price)}</div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border/60 pt-4 text-xs">
          <Stat label="HP" value={car.specs.hp} />
          <Stat label="0–60" value={`${car.specs.zeroSixty}s`} />
          <Stat label="Range" value={`${car.specs.range}mi`} />
        </div>
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="label-eyebrow">{label}</div>
      <div className="mt-1 font-mono text-sm">{value}</div>
    </div>
  );
}
