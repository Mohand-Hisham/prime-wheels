/** Pictures of the cars in the shop. The first one of each car is its main picture. */
export type Photo = {
  src: string;
  alt: string;
  /** Who took it, for photos that need a credit. The others are from Unsplash. */
  by?: string;
  licence?: keyof typeof licences;
  /** Where the photo comes from. */
  page?: string;
};

type Entry = Omit<Photo, "src"> & { file: string };

const files = import.meta.glob<string>("/src/assets/cars/*.jpg", {
  eager: true,
  import: "default",
});

const licences = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

const photos: Record<string, Entry[]> = {
  "porsche-911-gt3": [
    { file: "porsche-911-gt3", alt: "Porsche 911 GT3 on a snowy pass in the Alps" },
  ],
  "audi-rs7": [{ file: "audi-rs7", alt: "White Audi RS 7 on a mountain road at sunset" }],
  "mclaren-720s": [{ file: "mclaren-720s", alt: "White McLaren 720S in front of a wooden lodge" }],
  "volvo-xc60": [{ file: "volvo-xc60", alt: "Blue Volvo XC60 in a harvested field" }],
  "porsche-718-spyder": [
    { file: "porsche-718-spyder", alt: "Yellow Porsche 718 Spyder with the roof down" },
  ],
  "tesla-model-3": [{ file: "tesla-model-3", alt: "White Tesla Model 3 below green hills" }],
  "bmw-m5": [{ file: "bmw-m5", alt: "White BMW M5 driving past palm trees" }],
  "mercedes-amg-gt-r": [{ file: "mercedes-amg-gt-r", alt: "Matte grey Mercedes-AMG GT R" }],
  "chevrolet-camaro-ss": [
    { file: "chevrolet-camaro-ss", alt: "Blue Chevrolet Camaro in the desert at sunset" },
  ],
  "pagani-zonda": [
    {
      file: "pagani-zonda",
      alt: "Silver Pagani Zonda C12 on the grass at Chantilly",
      by: "Y. Leclercq",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Pagani_Zonda_C12.jpg",
    },
  ],
  "mini-cooper-s": [
    {
      file: "mini-cooper-s",
      alt: "1964 Austin Mini Cooper S on a race track",
      by: "Dave Hamster",
      licence: "CC BY 2.0",
      page: "https://commons.wikimedia.org/wiki/File:1964_Austin_Mini_Cooper_S.jpg",
    },
  ],
  // No free photograph of these yet, so they show a studio picture made with the build page.
  "nissan-gt-r": [{ file: "nissan-gt-r", alt: "Dark grey Nissan GT-R in a studio" }],
  "volvo-s90": [{ file: "volvo-s90", alt: "Black Volvo S90 in a studio" }],
  "mercedes-e-class": [{ file: "mercedes-e-class", alt: "White Mercedes-Benz E 350 in a studio" }],
  "honda-e": [{ file: "honda-e", alt: "Yellow Honda e in a studio" }],
};

export const licenceUrl = (name: keyof typeof licences) => licences[name];

/** Photos that have to name their photographer. */
export const creditedPhotos = Object.values(photos)
  .flat()
  .filter((p) => p.by);

export const photosOf = (carId: string): Photo[] =>
  photos[carId].map(({ file, ...rest }) => ({
    ...rest,
    src: files[`/src/assets/cars/${file}.jpg`],
  }));
