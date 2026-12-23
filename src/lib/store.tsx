import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getCar } from "@/lib/cars";
import { parseBuild, totalPrice, type Build } from "@/lib/configurator/build";
import { CONFIGURABLE_CAR_ID } from "@/lib/configurator/options";

type State = {
  cart: string[]; // car ids
  favorites: string[];
  /** The configured PW One in the cart, with a picture of it taken from the 3D view. */
  build: Build | null;
  buildImage: string | null;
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
const KEY = "primewheels.store.v1";
const empty: State = { cart: [], favorites: [], build: null, buildImage: null };

/** Reads saved data defensively: cars can leave the catalog between visits. */
function restore(raw: string): State {
  const saved = JSON.parse(raw) as Partial<State>;
  const known = (ids: unknown) =>
    Array.isArray(ids)
      ? ids.filter((id): id is string => typeof id === "string" && !!getCar(id))
      : [];
  return {
    cart: known(saved.cart),
    favorites: known(saved.favorites),
    build: saved.build ? parseBuild(saved.build) : null,
    buildImage: typeof saved.buildImage === "string" ? saved.buildImage : null,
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
    addBuildToCart: (build, buildImage) =>
      setState((s) => ({ ...s, build, buildImage, cart: withCar(s.cart, CONFIGURABLE_CAR_ID) })),
    removeFromCart: (id) => setState((s) => ({ ...s, cart: s.cart.filter((x) => x !== id) })),
    toggleFavorite: (id) =>
      setState((s) => ({
        ...s,
        favorites: s.favorites.includes(id)
          ? s.favorites.filter((x) => x !== id)
          : [...s.favorites, id],
      })),
    clearCart: () => setState((s) => ({ ...s, cart: [], build: null, buildImage: null })),
    isFavorite: (id) => state.favorites.includes(id),
    inCart: (id) => state.cart.includes(id),
    cartPrice: (id) =>
      id === CONFIGURABLE_CAR_ID && state.build
        ? totalPrice(state.build)
        : (getCar(id)?.price ?? 0),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
