import { createFileRoute, Link } from "@tanstack/react-router";
import { cars } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { CarCard } from "@/components/CarCard";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "Saved Configurations — PrimeWheels" },
      { name: "description", content: "Your saved PrimeWheels configurations." },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites } = useStore();
  const items = favorites.map((id) => cars.find((c) => c.id === id)!).filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="label-eyebrow">Saved Configurations</div>
      <h1 className="mt-3 font-display text-5xl font-bold md:text-6xl">Your Atelier.</h1>

      {items.length === 0 ? (
        <div className="mt-12 rounded-sm border border-dashed border-border p-16 text-center">
          <p className="text-muted-foreground">No favorites yet. Tap the heart on any vehicle to save it.</p>
          <Link to="/browse" className="mt-6 inline-block rounded-sm bg-primary px-6 py-3 font-mono text-xs uppercase tracking-widest text-primary-foreground">
            Explore Atelier
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => <CarCard key={c.id} car={c} />)}
        </div>
      )}
    </div>
  );
}
