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
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

const photos: Record<string, Entry[]> = {
  "porsche-911-turbo-s": [
    { file: "porsche-911-turbo-s", alt: "Silver Porsche 911 Turbo S under a cloudy sky" },
    { file: "porsche-911-turbo-s-2", alt: "Red Porsche 911 Turbo S from the side" },
    { file: "porsche-911-turbo-s-3", alt: "Rear of a grey Porsche 911 Turbo S in the rain" },
  ],
  "porsche-911-gt3-rs": [
    {
      file: "porsche-911-gt3-rs",
      alt: "Silver Porsche 911 GT3 RS with a carbon bonnet and gold wheels",
      by: "Will12387",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Porsche_911_991.2_GT3_RS.jpg",
    },
  ],
  "porsche-911-carrera-4s": [
    {
      file: "porsche-911-carrera-4s",
      alt: "Dark grey Porsche 911 Carrera 4S turning on a race track",
      by: "David Villarreal Fernández",
      licence: "CC BY-SA 2.0",
      page: "https://commons.wikimedia.org/wiki/File:2013_Porsche_911_Carrera_4S_(991)_(9626546987).jpg",
    },
  ],
  "porsche-911-turbo-930": [
    {
      file: "porsche-911-turbo-930",
      alt: "Green 1976 Porsche 911 Turbo with its whale-tail spoiler",
      by: "Mr.choppers",
      licence: "CC BY-SA 3.0",
      page: "https://commons.wikimedia.org/wiki/File:1976_Porsche_930_Turbo,_Emerald_Green_met,_front_left.jpg",
    },
  ],
  "porsche-taycan-turbo-s": [
    {
      file: "porsche-taycan-turbo-s",
      alt: "White Porsche Taycan Turbo S in a city street at night",
      by: "Damian B Oh",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Porsche_Taycan_Turbo_S_White_(1).jpg",
    },
  ],
  "porsche-718-spyder": [
    {
      file: "porsche-718-spyder",
      alt: "Light grey Porsche 718 Spyder with the black roof up",
      by: "Alexander Migl",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Porsche_718_Boxster_Spyder_DSC_7896.jpg",
    },
    {
      file: "porsche-718-spyder-2",
      alt: "Light grey Porsche 718 Spyder seen from the front",
      by: "Alexander Migl",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Porsche_718_Boxster_Spyder_IMG_4277.jpg",
    },
  ],
  "porsche-macan-s": [
    {
      file: "porsche-macan-s",
      alt: "Light grey Porsche Macan S with black wheels",
      by: "Vauxford",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:2019_Porsche_Macan_S_S-A_facelift_3.0_Front.jpg",
    },
  ],
  "porsche-panamera-turbo": [
    {
      file: "porsche-panamera-turbo",
      alt: "Black Porsche Panamera Turbo on a highway at dusk, seen from behind",
    },
  ],
  "porsche-718-cayman-gt4": [
    { file: "porsche-718-cayman-gt4", alt: "Pink Porsche 718 Cayman GT4 on a rooftop car park" },
    {
      file: "porsche-718-cayman-gt4-2",
      alt: "Red Porsche 718 Cayman GT4 with black stripes",
      by: "Alexander-93",
      licence: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Porsche_718_Cayman_GT4_Motorworld_Munich_1X7A0061.jpg",
    },
  ],
};

export const licenceUrl = (name: keyof typeof licences) => licences[name];

/** Photos that have to name their photographer. */
export const creditedPhotos = Object.values(photos)
  .flat()
  .filter((p) => p.by);

/** Cars we have no free photo of are shown as the picture from their own build page. */
export const photosOf = (carId: string): Photo[] =>
  photos[carId]?.map(({ file, ...rest }) => ({
    ...rest,
    src: files[`/src/assets/cars/${file}.jpg`],
  })) ?? [
    { src: `/renders/cars/${carId}/poster.jpg`, alt: "The car on a coast road, made by computer" },
  ];
