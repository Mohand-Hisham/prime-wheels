/** Camera positions, in the order they appear under the picture. */
const renderViews = [
  { id: "front", label: "Front three-quarter", inside: false },
  { id: "wheel", label: "Wheel", inside: false },
  { id: "side", label: "Side", inside: false },
  { id: "rear", label: "Rear three-quarter", inside: false },
  { id: "top", label: "From above", inside: false },
  { id: "nose", label: "Front", inside: false },
  { id: "tail", label: "Rear", inside: false },
  { id: "driver", label: "Driver's view", inside: true },
  { id: "cabin", label: "Cabin", inside: true },
  { id: "seats", label: "Seats", inside: true },
] as const;

/** The real cars: the whole photograph, and close-ups from its full-size original. */
const photoViews = [
  { id: "front", label: "Front three-quarter", inside: false },
  { id: "nose", label: "Front", inside: false },
  { id: "wheel", label: "Wheel", inside: false },
  { id: "side", label: "Side", inside: false },
] as const;

export type ViewId = (typeof renderViews)[number]["id"];
export type View = { id: ViewId; label: string; inside: boolean };

export const viewsOf = (source: "render" | "photo"): readonly View[] =>
  source === "photo" ? photoViews : renderViews;

export const scenes = [
  { id: "courtyard", label: "Courtyard" },
  { id: "studio", label: "Studio" },
] as const;

export type SceneId = (typeof scenes)[number]["id"];
export type Setting = { scene: SceneId; night: boolean };

/** Folder names under /renders. The real cars have one scene each: the place in the photograph. */
export type RenderScene = "day" | "night" | "studio";

/** The cabin was photographed in daylight only. The studio has no time of day. */
export function renderScene(view: ViewId, setting: Setting): RenderScene {
  if (renderViews.find((v) => v.id === view)?.inside) return "day";
  if (setting.scene === "studio") return "studio";
  return setting.night ? "night" : "day";
}
