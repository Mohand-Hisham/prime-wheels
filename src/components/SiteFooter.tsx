import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/Logo";
import { creditedPhotos, licenceUrl } from "@/lib/photos";

/** Who made the 3D cars, and the model each of them made. Details in public/models/CREDITS.md. */
const modellers = [
  ["SeKali", "68d8ef218d7e42adbd4425dc43629705"],
  ["SeKali (718)", "ed3df4f78ebf49f0a1dd3cf850beba4e"],
  ["890244234", "dbc39a3eb046493fbaedba80b06ba30d"],
  ["Lionsharp Studios", "8568d9d14a994b9cae59499f0dbed21e"],
  ["martin002", "875072396ef541e3b106152e6dea6978"],
  ["David_Holiday", "37406df07eba477e898806606ccfeb5e"],
  ["Kapi9526", "6c8fe385b7d047a0a3290521a5c84bf9"],
  ["tonielpro520 (Cayenne)", "5bae7080e6e14151a8f74b14573fd8cb"],
  ["tonielpro520 (Macan)", "14e73d3348d44fabb01ced4aa60c7db6"],
];

export function SiteFooter() {
  return (
    <footer className="mt-28 bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo className="h-6 w-auto" />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Porsche cars worth looking forward to.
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
            ["Contact a dealer", "/contact-dealer"],
            ["Support", "/support"],
            ["Account", "/account"],
          ]}
        />
      </div>
      <div className="mx-auto max-w-7xl border-t border-border px-6 py-6 text-xs leading-relaxed text-muted-foreground">
        <p>
          © {new Date().getFullYear()} Ardenne. Portfolio project, not affiliated with Porsche. 3D
          cars by{" "}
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
          , and the 911 Carrera 4S by{" "}
          <a
            href="https://sketchfab.com/3d-models/d01b254483794de3819786d93e0e1ebf"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Lionsharp Studios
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
          . Some car photos are from Unsplash. The others are by{" "}
          {creditedPhotos.map((p, i) => (
            <span key={p.file}>
              {i > 0 && (i === creditedPhotos.length - 1 ? " and " : ", ")}
              <a href={p.page} className="underline underline-offset-2 hover:text-foreground">
                {p.by}
              </a>{" "}
              (
              <a
                href={licenceUrl(p.licence!)}
                className="underline underline-offset-2 hover:text-foreground"
              >
                {p.licence}
              </a>
              )
            </span>
          ))}
          , cropped, with number plates blurred. The film is “
          <a
            href="https://commons.wikimedia.org/wiki/File:Two_Porsche_911_Targa_driving_as_viewed_from_FPV_drone.webm"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Two Porsche 911 Targa driving as viewed from FPV drone
          </a>
          ” by SE FPV (
          <a
            href="https://creativecommons.org/licenses/by/3.0/"
            className="underline underline-offset-2 hover:text-foreground"
          >
            CC BY 3.0
          </a>
          ), shortened, slowed down and cropped, with number plates blurred.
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
