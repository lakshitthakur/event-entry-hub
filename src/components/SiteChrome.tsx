import { Link } from "@tanstack/react-router";
import { CATEGORIES } from "@/lib/format";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link to="/" className="font-display text-3xl tracking-wide text-foreground">
          FRONT<span className="text-primary">ROW</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium uppercase tracking-wide text-muted-foreground md:flex">
          <Link to="/events" className="transition-colors hover:text-foreground">
            All events
          </Link>
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              to="/events"
              search={{ category }}
              className="transition-colors hover:text-foreground"
            >
              {category}
            </Link>
          ))}
        </nav>
        <Link
          to="/events"
          className="ml-auto rounded-md bg-primary px-4 py-2 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
        >
          Find tickets
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl tracking-wide">
            FRONT<span className="text-primary">ROW</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Official tickets to live music, sport, theatre and comedy across Australia.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold uppercase tracking-wide">Browse</p>
          <ul className="space-y-1 text-muted-foreground">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link to="/events" search={{ category }} className="hover:text-foreground">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm text-muted-foreground">
          <p className="mb-2 font-semibold uppercase tracking-wide text-foreground">Help</p>
          <p>Ticket delivery, refunds and access bookings are handled by our support team.</p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Frontrow Ticketing. Demo site.
      </div>
    </footer>
  );
}
