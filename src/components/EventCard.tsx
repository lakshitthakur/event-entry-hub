import { Link } from "@tanstack/react-router";
import type { EventSummary } from "@/lib/events.functions";
import { formatDate, formatPrice } from "@/lib/format";

export function EventCard({ event }: { event: EventSummary }) {
  return (
    <Link
      to="/events/$slug"
      params={{ slug: event.slug }}
      className="group block overflow-hidden rounded-xl border border-border bg-surface transition-transform duration-200 hover:-translate-y-1 hover:lift"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={event.image_url ?? "/images/event-concert.jpg"}
          alt={event.title}
          loading="lazy"
          width={1280}
          height={720}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 card-overlay" />
        <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
          {event.category}
        </span>
        {event.status === "presale" && (
          <span className="absolute right-3 top-3 rounded-full bg-highlight px-3 py-1 text-xs font-semibold uppercase tracking-wider text-highlight-foreground">
            Presale
          </span>
        )}
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-highlight">
          {formatDate(event.starts_at)}
        </p>
        <h3 className="text-2xl leading-tight text-foreground">{event.title}</h3>
        <p className="text-sm text-muted-foreground">
          {event.venue}, {event.city}
        </p>
        <p className="pt-2 text-sm font-semibold text-foreground">
          From {formatPrice(event.from_price)}
        </p>
      </div>
    </Link>
  );
}
