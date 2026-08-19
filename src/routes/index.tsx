import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { EventCard } from "@/components/EventCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { listEvents } from "@/lib/events.functions";
import { CATEGORIES, formatDate, formatPrice } from "@/lib/format";

const allEventsQuery = queryOptions({
  queryKey: ["events", "all"],
  queryFn: () => listEvents({ data: {} }),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Frontrow — Tickets to Live Music, Sport, Theatre & Comedy" },
      {
        name: "description",
        content:
          "Buy official tickets to concerts, sport, theatre and comedy across Australia. Browse upcoming events and seating options on Frontrow.",
      },
      { property: "og:title", content: "Frontrow — Live Event Tickets" },
      {
        property: "og:description",
        content: "Official tickets to concerts, sport, theatre and comedy across Australia.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(allEventsQuery),
  component: Home,
});

function Home() {
  const { data: events } = useSuspenseQuery(allEventsQuery);
  const featured = events.filter((e) => e.featured);
  const hero = featured[0] ?? events[0];
  const onSaleSoon = events.slice(0, 8);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {hero && (
        <section className="relative">
          <img
            src={hero.image_url ?? "/images/event-concert.jpg"}
            alt={hero.title}
            width={1280}
            height={720}
            className="h-[62vh] min-h-[380px] w-full object-cover"
          />
          <div className="absolute inset-0 hero-overlay" />
          <div className="absolute inset-x-0 bottom-0">
            <div className="mx-auto max-w-6xl px-4 pb-10">
              <span className="rounded-full bg-highlight px-3 py-1 text-xs font-semibold uppercase tracking-widest text-highlight-foreground">
                On sale now
              </span>
              <h1 className="mt-4 max-w-3xl text-5xl leading-none sm:text-7xl">{hero.title}</h1>
              <p className="mt-2 text-lg text-muted-foreground">
                {formatDate(hero.starts_at)} · {hero.venue}, {hero.city}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/events/$slug"
                  params={{ slug: hero.slug }}
                  className="rounded-md bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Buy tickets
                </Link>
                <span className="text-sm text-muted-foreground">
                  From {formatPrice(hero.from_price)}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-3 sm:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              to="/events"
              search={{ category }}
              className="rounded-lg border border-border bg-surface px-4 py-5 text-center font-display text-2xl tracking-wide transition-colors hover:border-primary hover:text-primary"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="text-4xl">Featured events</h2>
          <Link to="/events" className="text-sm font-semibold uppercase tracking-wide text-primary">
            See all
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-4xl">Coming up</h2>
        <div className="mt-6 divide-y divide-border rounded-xl border border-border bg-surface">
          {onSaleSoon.map((event) => (
            <Link
              key={event.id}
              to="/events/$slug"
              params={{ slug: event.slug }}
              className="flex flex-wrap items-center gap-4 px-4 py-4 transition-colors hover:bg-accent"
            >
              <span className="w-40 text-sm font-semibold uppercase tracking-wide text-highlight">
                {formatDate(event.starts_at)}
              </span>
              <span className="flex-1 min-w-[12rem] text-lg font-semibold">{event.title}</span>
              <span className="text-sm text-muted-foreground">
                {event.venue}, {event.city}
              </span>
              <span className="text-sm font-semibold">From {formatPrice(event.from_price)}</span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
