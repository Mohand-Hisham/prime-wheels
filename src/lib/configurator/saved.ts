import { useCallback, useEffect, useState } from "react";
import { namesCar, parseBuild, type Build } from "./build";

// The old name of the shop: changing it would lose what visitors have saved.
const KEY = "primewheels.builds.v1";
const LIMIT = 12;

export type SavedBuild = { id: string; savedAt: number; build: Build };

function read(): SavedBuild[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((r) => r && typeof r.id === "string" && typeof r.savedAt === "number")
      .filter((r) => r.build && namesCar(r.build))
      .map((r) => ({ id: r.id, savedAt: r.savedAt, build: parseBuild(r.build) }));
  } catch {
    return [];
  }
}

/** Builds kept in this browser, newest first. */
export function useSavedBuilds() {
  const [saved, setSaved] = useState<SavedBuild[]>([]);
  useEffect(() => setSaved(read()), []);

  const write = useCallback((next: SavedBuild[]) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return false;
    }
    setSaved(next);
    return true;
  }, []);

  const save = useCallback(
    (build: Build) => {
      const same = JSON.stringify(build);
      const others = read().filter((s) => JSON.stringify(s.build) !== same);
      const entry = { id: `${Date.now()}`, savedAt: Date.now(), build };
      return write([entry, ...others].slice(0, LIMIT));
    },
    [write],
  );
  const remove = useCallback((id: string) => write(read().filter((s) => s.id !== id)), [write]);

  return { saved, save, remove };
}
