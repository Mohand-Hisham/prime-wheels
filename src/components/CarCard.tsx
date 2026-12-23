import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { type Car, formatPrice, fullName } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CarCard({ car }: { car: Car }) {
  const { isFavorite, toggleFavorite } = useStore();
  const fav = isFavorite(car.id);
  return (
    <article className="group relative">
      <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-muted">
        <img
          src={car.image}
          alt={fullName(car)}
          loading="lazy"
          width={1800}
          height={1200}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {car.badge && (
          <span className="absolute left-4 top-4 rounded-md bg-background px-2.5 py-1 text-xs font-semibold">
            {car.badge}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">
            <Link to="/cars/$carId" params={{ carId: car.id }}>
              {/* Stretches the link over the whole card. */}
              <span aria-hidden className="absolute inset-0 rounded-lg" />
              {fullName(car)}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {car.year} · {car.category} · {car.powertrain}
          </p>
        </div>
        <div className="shrink-0 text-right font-semibold tabular-nums">
          {car.configurable && (
            <span className="mr-1 text-sm font-normal text-muted-foreground">from</span>
          )}
          {formatPrice(car.price)}
        </div>
      </div>
      <p className="mt-2 text-sm tabular-nums text-muted-foreground">
        {car.specs.hp} hp, 0–60 in {car.specs.zeroSixty.toFixed(1)} s, {car.specs.topSpeed} mph
      </p>
      <button
        type="button"
        onClick={() => toggleFavorite(car.id)}
        aria-pressed={fav}
        aria-label={`Save ${fullName(car)}`}
        className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-background transition-transform hover:scale-105"
      >
        <Heart className={cn("h-[18px] w-[18px]", fav && "fill-destructive text-destructive")} />
      </button>
    </article>
  );
}
