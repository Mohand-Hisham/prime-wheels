import { Link } from "@tanstack/react-router";
import { Search, Heart, ShoppingCart, User } from "lucide-react";
import { useStore } from "@/lib/store";

export function SiteHeader() {
  const { cart, favorites } = useStore();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-[calc(4rem-1px)] max-w-[100rem] items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="font-bold tracking-[0.14em] sm:text-lg sm:tracking-[0.2em]">
          PRIMEWHEELS
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <NavItem to="/browse">Cars</NavItem>
          <NavItem to="/configure">Build your own</NavItem>
          <NavItem to="/compare">Compare</NavItem>
          <NavItem to="/support">Support</NavItem>
        </nav>
        <div className="flex items-center sm:gap-1">
          <Link
            to="/configure"
            className="mr-1 rounded-md px-2.5 py-2 text-sm font-semibold transition-colors hover:bg-secondary md:hidden"
          >
            Build
          </Link>
          <IconLink to="/browse" label="Search">
            <Search className="h-[18px] w-[18px]" />
          </IconLink>
          <IconLink to="/favorites" label="Favorites" badge={favorites.length}>
            <Heart className="h-[18px] w-[18px]" />
          </IconLink>
          <IconLink to="/checkout" label="Cart" badge={cart.length}>
            <ShoppingCart className="h-[18px] w-[18px]" />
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
      className="relative grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-secondary"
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
