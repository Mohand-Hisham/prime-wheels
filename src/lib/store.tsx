import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getCar } from "@/lib/cars";
import { namesCar, parseBuild, totalPrice, type Build } from "@/lib/configurator/build";

type State = {
  cart: string[]; // car ids
  favorites: string[];
  /** Configured cars in the cart by car id, each with a picture of the build. */
  builds: Record<string, { build: Build; image: string | null }>;
};

type Ctx = State & {
  addToCart: (id: string) => void;
  addBuildToCart: (build: Build, image: string | null) => void;
  removeFromCart: (id: string) => void;
  toggleFavorite: (id: string) => void;
  clearCart: () => void;
  isFavorite: (id: string) => boolean;
  inCart: (id: string) => boolean;
  /** What this car costs in the cart, including any options chosen in the configurator. */
  cartPrice: (id: string) => number;
};

const StoreCtx = createContext<Ctx | null>(null);
// The old name of the shop: changing it would lose what visitors have saved.
const KEY = "primewheels.store.v1";
const empty: State = { cart: [], favorites: [], builds: {} };

/** Reads saved data defensively: cars can leave the catalog between visits. */
function restore(raw: string): State {
  const saved = JSON.parse(raw) as Partial<State> & { build?: unknown; buildImage?: unknown };
  const known = (ids: unknown) =>
    Array.isArray(ids)
      ? ids.filter((id): id is string => typeof id === "string" && !!getCar(id))
      : [];
  const builds: State["builds"] = {};
  // Before the other cars could be built there was a single build, in fields of its own.
  const old = saved.build ? [{ build: saved.build, image: saved.buildImage }] : [];
  for (const entry of [...old, ...Object.values(saved.builds ?? {})]) {
    if (!entry?.build || !namesCar(entry.build as Record<string, unknown>)) continue;
    const build = parseBuild(entry.build);
    builds[build.car] = { build, image: typeof entry.image === "string" ? entry.image : null };
  }
  return {
    cart: known(saved.cart),
    favorites: known(saved.favorites),
    builds,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(empty);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(restore(raw));
    } catch {
      // Unreadable or blocked storage: start with an empty cart.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the cart still works for this visit.
    }
  }, [state, hydrated]);

  const withCar = (cart: string[], id: string) => (cart.includes(id) ? cart : [...cart, id]);

  const value: Ctx = {
    ...state,
    addToCart: (id) => setState((s) => ({ ...s, cart: withCar(s.cart, id) })),
    addBuildToCart: (build, image) =>
      setState((s) => ({
        ...s,
        builds: { ...s.builds, [build.car]: { build, image } },
        cart: withCar(s.cart, build.car),
      })),
    removeFromCart: (id) =>
      setState((s) => {
        const { [id]: _removed, ...builds } = s.builds;
        return { ...s, builds, cart: s.cart.filter((x) => x !== id) };
      }),
    toggleFavorite: (id) =>
      setState((s) => ({
        ...s,
        favorites: s.favorites.includes(id)
          ? s.favorites.filter((x) => x !== id)
          : [...s.favorites, id],
      })),
    clearCart: () => setState((s) => ({ ...s, cart: [], builds: {} })),
    isFavorite: (id) => state.favorites.includes(id),
    inCart: (id) => state.cart.includes(id),
    cartPrice: (id) =>
      state.builds[id] ? totalPrice(state.builds[id].build) : (getCar(id)?.price ?? 0),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
