import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 mt-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="font-display text-lg font-bold tracking-[0.25em]">PRIMEWHEELS</div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            A house of electric performance. Hand-assembled in Modena. Delivered worldwide.
          </p>
        </div>
        <FooterCol title="Explore" links={[["Models", "/browse"], ["Compare", "/compare"], ["Favorites", "/favorites"]]} />
        <FooterCol title="Help" links={[["Support", "/support"], ["Account", "/account"], ["Checkout", "/checkout"]]} />
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PrimeWheels. All rights reserved.
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="label-eyebrow">{title}</div>
      <ul className="mt-4 space-y-2 text-sm">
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
