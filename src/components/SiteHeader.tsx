import { Link } from "@tanstack/react-router";
import { CarFront, Heart, Search, User } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useStore } from "@/lib/store";

export function SiteHeader() {
  const { selection, favorites } = useStore();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-[calc(4rem-1px)] max-w-[100rem] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link to="/" className="flex h-11 shrink-0 items-center">
          <Logo className="h-[17px] w-auto max-[389px]:h-3.5 sm:h-5" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <NavItem to="/browse">Cars</NavItem>
          <NavItem to="/compare">Compare</NavItem>
          <NavItem to="/configure">Build your own</NavItem>
          <NavItem to="/support">Support</NavItem>
        </nav>
        <div className="flex items-center sm:gap-1">
          <Link
            to="/browse"
            className="mr-1 rounded-md px-2.5 py-3 text-sm font-semibold transition-colors hover:bg-secondary max-[349px]:hidden md:hidden"
          >
            Cars
          </Link>
          <IconLink to="/browse" label="Search">
            <Search className="h-[18px] w-[18px]" />
          </IconLink>
          <IconLink to="/favorites" label="Favorites" badge={favorites.length}>
            <Heart className="h-[18px] w-[18px]" />
          </IconLink>
          <IconLink to="/contact-dealer" label="Your selection" badge={selection.length}>
            <CarFront className="h-5 w-5" />
          </IconLink>
          <span className="hidden sm:block">
            <IconLink to="/account" label="Account">
              <User className="h-[18px] w-[18px]" />
            </IconLink>
          </span>
        </div>
      </div>
    </header>
  );
}

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      activeProps={{ className: "text-foreground underline" }}
      inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}
      className="text-sm font-medium decoration-highlight decoration-2 underline-offset-8 transition-colors"
    >
      {children}
    </Link>
  );
}

function IconLink({
  to,
  children,
  label,
  badge,
}: {
  to: string;
  children: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      aria-label={badge ? `${label}, ${badge}` : label}
      className="relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-secondary"
    >
      {children}
      {badge ? (
        <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-highlight px-1 text-[11px] font-semibold text-white">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
