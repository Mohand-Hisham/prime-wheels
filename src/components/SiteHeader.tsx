import { Link } from "@tanstack/react-router";
import { Search, Heart, ShoppingCart, User } from "lucide-react";
import { useStore } from "@/lib/store";

export function SiteHeader() {
  const { cart, favorites } = useStore();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="font-display text-lg font-bold tracking-[0.25em]">
          PRIMEWHEELS
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <NavItem to="/browse">Browse</NavItem>
          <NavItem to="/compare">Compare</NavItem>
          <NavItem to="/support">Support</NavItem>
        </nav>
        <div className="flex items-center gap-2">
          <IconLink to="/browse" label="Search"><Search className="h-4 w-4" /></IconLink>
          <IconLink to="/favorites" label="Favorites" badge={favorites.length}><Heart className="h-4 w-4" /></IconLink>
          <IconLink to="/checkout" label="Cart" badge={cart.length}><ShoppingCart className="h-4 w-4" /></IconLink>
          <IconLink to="/account" label="Account"><User className="h-4 w-4" /></IconLink>
        </div>
      </div>
    </header>
  );
}

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      activeProps={{ className: "text-foreground" }}
      inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}
      className="relative text-sm tracking-wide transition-colors [&.active]:after:absolute [&.active]:after:-bottom-2 [&.active]:after:left-0 [&.active]:after:h-px [&.active]:after:w-full [&.active]:after:bg-primary"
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
      aria-label={label}
      className="relative grid h-9 w-9 place-items-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border hover:text-foreground"
    >
      {children}
      {badge ? (
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
