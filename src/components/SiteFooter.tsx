import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-28 bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="text-lg font-bold tracking-[0.2em]">PRIMEWHEELS</div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Modern performance and luxury cars, and one you can build yourself.
          </p>
        </div>
        <FooterCol
          title="Explore"
          links={[
            ["All cars", "/browse"],
            ["Build your own", "/configure"],
            ["Compare", "/compare"],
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
          maker. Photos from Unsplash. 3D car adapted from{" "}
          <a
            href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Car Concept
          </a>{" "}
          by Eric Chadwick, Darmstadt Graphics Group,{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="underline underline-offset-2 hover:text-foreground"
          >
            CC BY 4.0
          </a>
          .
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
