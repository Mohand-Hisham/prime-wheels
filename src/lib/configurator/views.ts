/** Camera positions, in the order they appear under the picture. */
export const views = [
  { id: "front", label: "Front three-quarter", inside: false },
  { id: "wheel", label: "Wheel", inside: false },
  { id: "side", label: "Side", inside: false },
  { id: "rear", label: "Rear three-quarter", inside: false },
  { id: "top", label: "From above", inside: false },
  { id: "nose", label: "Front", inside: false },
  { id: "tail", label: "Rear", inside: false },
  { id: "driver", label: "Driver's view", inside: true },
] as const;

export type ViewId = (typeof views)[number]["id"];

/**
 * Where the car can stand. The names are also the folder names under /renders. Each car has the
 * ones it was rendered in, and the first of those is where it is shown when the page opens.
 */
export const scenes = [
  { id: "coast", label: "Coast road", dark: false },
  { id: "harbour", label: "Harbour at dusk", dark: true },
  { id: "day", label: "Courtyard", dark: false },
  { id: "night", label: "Courtyard at night", dark: true },
  { id: "studio", label: "Studio", dark: false },
] as const;

export type SceneId = (typeof scenes)[number]["id"];
