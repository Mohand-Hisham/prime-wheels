import { createFileRoute, Link } from "@tanstack/react-router";
import { cars } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { CarCard } from "@/components/CarCard";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "Favorites — PrimeWheels" },
      { name: "description", content: "The cars you have saved." },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites } = useStore();
  const items = favorites.map((id) => cars.find((c) => c.id === id)!).filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-5xl font-semibold md:text-6xl">Favorites</h1>

      {items.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-border p-16 text-center">
          <p className="text-muted-foreground">
            Nothing saved yet. Tap the heart on any car to keep it here.
          </p>
          <Link
            to="/browse"
            className="mt-6 inline-block rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground"
          >
            See all cars
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>
      )}
    </div>
  );
}
