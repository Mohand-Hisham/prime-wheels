export type ViewId = "front" | "side" | "rear" | "top" | "wheel" | "seats" | "driver";

export const viewLabels: Record<ViewId, string> = {
  front: "Front",
  side: "Side",
  rear: "Rear",
  top: "Above",
  wheel: "Wheel",
  seats: "Seats",
  driver: "Driver's view",
};

export const isInside = (view: ViewId) => view === "seats" || view === "driver";
