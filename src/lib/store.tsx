import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getCar } from "@/lib/cars";
import { namesCar, parseBuild, type Build } from "@/lib/configurator/build";

type State = {
  /** The cars to ask a dealer about, by id. */
  selection: string[];
  favorites: string[];
  /** Configured cars in the selection by car id, each with a picture of the build. */
  builds: Record<string, { build: Build; image: string | null }>;
};

type Ctx = State & {
  /** False on the server and until the saved data has been read. */
  loaded: boolean;
  addToSelection: (id: string) => void;
  addBuildToSelection: (build: Build, image: string | null) => void;
  removeFromSelection: (id: string) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  isSelected: (id: string) => boolean;
};

const StoreCtx = createContext<Ctx | null>(null);
// The old name of the shop: changing it would lose what visitors have saved.
const KEY = "primewheels.store.v1";
const empty: State = { selection: [], favorites: [], builds: {} };

/** What is kept in the browser. The selection was a shopping cart once, and is still saved as one. */
type Saved = Omit<State, "selection"> & { cart: string[] };

/** Reads saved data defensively: cars can leave the catalog between visits. */
function restore(raw: string): State {
  const saved = JSON.parse(raw) as Partial<Saved> & { build?: unknown; buildImage?: unknown };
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
    selection: known(saved.cart),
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
      // Unreadable or blocked storage: start with nothing selected.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const { selection, ...rest } = state;
      const saved: Saved = { cart: selection, ...rest };
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      // Storage full or blocked: the selection still works for this visit.
    }
  }, [state, hydrated]);

  const withCar = (ids: string[], id: string) => (ids.includes(id) ? ids : [...ids, id]);

  const value: Ctx = {
    ...state,
    loaded: hydrated,
    addToSelection: (id) => setState((s) => ({ ...s, selection: withCar(s.selection, id) })),
    addBuildToSelection: (build, image) =>
      setState((s) => ({
        ...s,
        builds: { ...s.builds, [build.car]: { build, image } },
        selection: withCar(s.selection, build.car),
      })),
    removeFromSelection: (id) =>
      setState((s) => {
        const { [id]: _removed, ...builds } = s.builds;
        return { ...s, builds, selection: s.selection.filter((x) => x !== id) };
      }),
    toggleFavorite: (id) =>
      setState((s) => ({
        ...s,
        favorites: s.favorites.includes(id)
          ? s.favorites.filter((x) => x !== id)
          : [...s.favorites, id],
      })),
    isFavorite: (id) => state.favorites.includes(id),
    isSelected: (id) => state.selection.includes(id),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
