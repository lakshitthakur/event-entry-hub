import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getEventBySlug } from "@/lib/events.functions";
import { formatDate, formatPrice, formatTime } from "@/lib/format";

const eventQuery = (slug: string) =>
  queryOptions({
    queryKey: ["event", slug],
    queryFn: async () => {
      const result = await getEventBySlug({ data: { slug } });
      if (!result) throw notFound();
      return result;
    },
  });

export const Route = createFileRoute("/events/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(eventQuery(params.slug)),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Event unavailable — Frontrow" }, { name: "robots", content: "noindex" }],
      };
    }
    const { event } = loaderData;
    const title = `${event.title} — ${event.venue}, ${event.city} | Frontrow`;
    const description = `Tickets for ${event.title} at ${event.venue}, ${event.city} on ${formatDate(event.starts_at)}. From ${formatPrice(event.from_price)}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  errorComponent: () => (
    <div className="p-10 text-center text-muted-foreground">This event couldn't be loaded.</div>
  ),
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <p className="text-muted-foreground">We couldn't find that event.</p>
      <Link to="/events" className="mt-4 inline-block font-semibold text-primary">
        Browse all events
      </Link>
    </div>
  ),
  component: EventDetail,
});

function EventDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(eventQuery(slug));
  const { event, ticketTypes } = data;

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="relative">
        <img
          src={event.image_url ?? "/images/event-concert.jpg"}
          alt={event.title}
          width={1280}
          height={720}
          className="h-[46vh] min-h-[300px] w-full object-cover"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-6xl px-4 pb-8">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary-foreground">
              {event.category}
            </span>
            <h1 className="mt-3 text-5xl leading-none sm:text-6xl">{event.title}</h1>
            {event.subtitle && <p className="mt-1 text-lg text-muted-foreground">{event.subtitle}</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Fact label="Date" value={formatDate(event.starts_at)} />
            <Fact label="Doors" value={formatTime(event.starts_at)} />
            <Fact label="Venue" value={`${event.venue}, ${event.city}`} />
          </div>
          <h2 className="mt-10 text-3xl">About this event</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{event.description}</p>

          <h2 className="mt-10 text-3xl">Good to know</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Mobile tickets are delivered instantly after purchase.</li>
            <li>Accessible seating and companion cards available on request.</li>
            <li>Maximum eight tickets per customer for this event.</li>
          </ul>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-24">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Tickets</p>
          <p className="mt-1 text-3xl font-semibold">From {formatPrice(event.from_price)}</p>
          <ul className="mt-5 space-y-3">
            {ticketTypes.map((ticket) => (
              <li
                key={ticket.id}
                className="rounded-lg border border-border bg-background p-4 transition-colors hover:border-primary"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{ticket.name}</span>
                  <span className="font-semibold text-highlight">{formatPrice(ticket.price)}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{ticket.description}</p>
                <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
                  {ticket.available > 0 ? `${ticket.available} available` : "Sold out"}
                </p>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="mt-5 w-full rounded-md bg-primary px-4 py-3 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
          >
            Select tickets
          </button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Checkout coming soon in this demo.
          </p>
        </aside>
      </div>

      <SiteFooter />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
