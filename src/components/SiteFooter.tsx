import { Link } from "@tanstack/react-router";
import { creditedPhotos, licenceUrl } from "@/lib/photos";

/** Who made the 3D cars, and the model each of them made. Details in public/models/CREDITS.md. */
const modellers = [
  ["Pisano Industries", "54001647c1084605aad7525370d93bb8"],
  ["jpo1703", "de954b33bc8e4552903f98941ae41be2"],
  ["lazercar", "9462b07c10244fd4a28d86846dc9e3a9"],
  ["PolyTigr", "c8cd27c3c8cf4e2d86da031f1e98f8c8"],
  ["Peter_D", "119c5e10733142b197aa53b86f6aeb04"],
  ["Alex Murias", "814cf3f8cfd64594b1c4f96e873c3cef"],
  ["kowalski_30", "f4eaecb588254bfabf295fedfdf01775"],
  ["Andrew Deltoro", "ac20678eb5fc451a98de7ae6b42e66c7"],
  ["SeKali", "68d8ef218d7e42adbd4425dc43629705"],
  ["SeKali (GT4)", "ed3df4f78ebf49f0a1dd3cf850beba4e"],
  ["stefrolland", "981462d1149b48628fc3d8d993a3f959"],
  ["SimonStrikesBack", "2c21b97ff3dc4fc3b1ef9e4bb0164318"],
  ["David_Holiday", "bcecd9bf5ffe43d7bac744332fc12d82"],
  ["David_Holiday (Camaro)", "52a8e833445142eebd6e0cae8b72cfc6"],
];

export function SiteFooter() {
  return (
    <footer className="mt-28 bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="text-lg font-bold tracking-[0.2em]">PRIMEWHEELS</div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Performance and luxury cars worth looking forward to.
          </p>
        </div>
        <FooterCol
          title="Explore"
          links={[
            ["All cars", "/browse"],
            ["Compare", "/compare"],
            ["Build your own", "/configure"],
            ["Favorites", "/favorites"],
          ]}
        />
        <FooterCol
          title="Help"
          links={[
            ["Support", "/support"],
            ["Account", "/account"],
            ["Cart", "/checkout"],
          ]}
        />
      </div>
      <div className="mx-auto max-w-7xl border-t border-border px-6 py-6 text-xs leading-relaxed text-muted-foreground">
        <p>
          © {new Date().getFullYear()} PrimeWheels. Portfolio project, not affiliated with any car
          maker. 3D cars by{" "}
          {modellers.map(([name, model], i) => (
            <span key={model}>
              {i > 0 && (i === modellers.length - 1 ? " and " : ", ")}
              <a
                href={`https://sketchfab.com/3d-models/${model}`}
                className="underline underline-offset-2 hover:text-foreground"
              >
                {name}
              </a>
            </span>
          ))}
          , adapted under{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="underline underline-offset-2 hover:text-foreground"
          >
            CC BY 4.0
          </a>
          , and the Range Rover Sport by{" "}
          <a
            href="https://sketchfab.com/3d-models/54b717eea6ab44f9820736cbbc4dd566"
            className="underline underline-offset-2 hover:text-foreground"
          >
            K E N 3DModels
          </a>{" "}
          under{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            className="underline underline-offset-2 hover:text-foreground"
          >
            CC BY-SA 4.0
          </a>
          . 360° places from{" "}
          <a
            href="https://polyhaven.com"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Poly Haven
          </a>
          . Car photos from Unsplash, except the{" "}
          {creditedPhotos.map((p, i) => (
            <span key={p.file}>
              {i > 0 && " and the "}
              <a href={p.page} className="underline underline-offset-2 hover:text-foreground">
                {p.file === "pagani-zonda" ? "Zonda" : "Mini"}
              </a>{" "}
              by {p.by} (
              <a
                href={licenceUrl(p.licence!)}
                className="underline underline-offset-2 hover:text-foreground"
              >
                {p.licence}
              </a>
              , cropped)
            </span>
          ))}
          . The Volvo S90 is a computer picture made with our build page.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="text-sm font-semibold">{title}</div>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map(([label, to]) => (
          <li key={label}>
            <Link to={to} className="text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
