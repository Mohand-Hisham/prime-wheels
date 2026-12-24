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
  "porsche-911-turbo-s": [
    { file: "porsche-911-turbo-s", alt: "Silver Porsche 911 Turbo S under a cloudy sky" },
    { file: "porsche-911-turbo-s-2", alt: "Red Porsche 911 Turbo S from the side" },
    { file: "porsche-911-turbo-s-3", alt: "Rear of a grey Porsche 911 Turbo S in the rain" },
  ],
  "audi-rs7": [
    { file: "audi-rs7", alt: "White Audi RS 7 on a mountain road at sunset" },
    { file: "audi-rs7-2", alt: "White Audi RS 7 from behind, next to an RS 6" },
    { file: "audi-rs7-3", alt: "Grey Audi RS 7 Sportback in a harbour" },
  ],
  "mclaren-720s": [
    { file: "mclaren-720s", alt: "White McLaren 720S in front of a wooden lodge" },
    { file: "mclaren-720s-2", alt: "Orange McLaren 720S in front of a city skyline" },
    { file: "mclaren-720s-3", alt: "Red McLaren 720S from the side" },
  ],
  "range-rover-sport": [
    { file: "range-rover-sport", alt: "Rear of a grey Range Rover Sport in a workshop" },
  ],
  "porsche-718-cayman-gt4": [
    { file: "porsche-718-cayman-gt4", alt: "Pink Porsche 718 Cayman GT4 on a rooftop car park" },
  ],
  "tesla-model-3": [
    { file: "tesla-model-3", alt: "White Tesla Model 3 below green hills" },
    { file: "tesla-model-3-2", alt: "Grey Tesla Model 3 on a hill at sunset" },
    { file: "tesla-model-3-3", alt: "White Tesla Model 3 on the motorway" },
  ],
  "bmw-m3": [
    { file: "bmw-m3", alt: "Grey BMW M3 in an autumn forest" },
    { file: "bmw-m3-2", alt: "Blue BMW M3 from above" },
    { file: "bmw-m3-3", alt: "Rear of a grey BMW M3" },
  ],
  "lamborghini-aventador": [
    { file: "lamborghini-aventador", alt: "Blue Lamborghini Aventador at night" },
    { file: "lamborghini-aventador-2", alt: "Black Lamborghini Aventador on a city street" },
    {
      file: "lamborghini-aventador-3",
      alt: "Rear of a black Lamborghini Aventador with its doors up",
    },
  ],
  "chevrolet-camaro-ss": [
    { file: "chevrolet-camaro-ss", alt: "Blue Chevrolet Camaro in the desert at sunset" },
    { file: "chevrolet-camaro-ss-2", alt: "Blue Chevrolet Camaro on a steel bridge" },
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
  "nissan-gt-r": [
    { file: "nissan-gt-r", alt: "Red Nissan GT-R overlooking the coast" },
    { file: "nissan-gt-r-2", alt: "Front of a red Nissan GT-R" },
  ],
  // No free photograph of this one yet: a road picture made with the build page.
  "volvo-s90": [{ file: "volvo-s90", alt: "Black Volvo S90 on a coast road" }],
  "mercedes-e-class": [
    {
      file: "mercedes-e-class",
      alt: "Black Mercedes-Benz E-Class driving through a city at night",
    },
  ],
  "honda-e": [{ file: "honda-e", alt: "Front of a yellow Honda e" }],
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
