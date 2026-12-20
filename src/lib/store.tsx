import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type State = {
  cart: string[]; // car ids
  favorites: string[];
};

type Ctx = State & {
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  toggleFavorite: (id: string) => void;
  clearCart: () => void;
  isFavorite: (id: string) => boolean;
  inCart: (id: string) => boolean;
};

const StoreCtx = createContext<Ctx | null>(null);
const KEY = "primewheels.store.v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ cart: [], favorites: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const value: Ctx = {
    ...state,
    addToCart: (id) => setState((s) => (s.cart.includes(id) ? s : { ...s, cart: [...s.cart, id] })),
    removeFromCart: (id) => setState((s) => ({ ...s, cart: s.cart.filter((x) => x !== id) })),
    toggleFavorite: (id) =>
      setState((s) => ({
        ...s,
        favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id],
      })),
    clearCart: () => setState((s) => ({ ...s, cart: [] })),
    isFavorite: (id) => state.favorites.includes(id),
    inCart: (id) => state.cart.includes(id),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
