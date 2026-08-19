import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { EventCard } from "@/components/EventCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { listEvents } from "@/lib/events.functions";
import { CATEGORIES } from "@/lib/format";

type EventSearch = { category?: string | undefined; city?: string | undefined };

const eventsQuery = (search: EventSearch) =>
  queryOptions({
    queryKey: ["events", search.category ?? "all", search.city ?? "all"],
    queryFn: () => listEvents({ data: search }),
  });

export const Route = createFileRoute("/events/")({
  validateSearch: (search: Record<string, unknown>): EventSearch => ({
    category: typeof search["category"] === "string" ? search["category"] : undefined,
    city: typeof search["city"] === "string" ? search["city"] : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(eventsQuery(deps)),
  head: () => ({
    meta: [
      { title: "Browse Events — Frontrow Tickets" },
      {
        name: "description",
        content:
          "Browse every upcoming concert, sports fixture, theatre production and comedy show on sale at Frontrow.",
      },
      { property: "og:title", content: "Browse Events — Frontrow Tickets" },
      {
        property: "og:description",
        content: "Every upcoming live event on sale, filtered by category and city.",
      },
    ],
  }),
  errorComponent: () => (
    <div className="p-10 text-center text-muted-foreground">Events couldn't be loaded.</div>
  ),
  component: EventsPage,
});

function EventsPage() {
  const search = Route.useSearch();
  const { data: events } = useSuspenseQuery(eventsQuery(search));
  const cities = Array.from(new Set(events.map((e) => e.city))).sort();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-5xl">{search.category ?? "All events"}</h1>
        <p className="mt-2 text-muted-foreground">
          {events.length} event{events.length === 1 ? "" : "s"} on sale
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <FilterChip to={{ city: search.city }} active={!search.category} label="All" />
          {CATEGORIES.map((category) => (
            <FilterChip
              key={category}
              to={{ category, city: search.city }}
              active={search.category === category}
              label={category}
            />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <FilterChip to={{ category: search.category }} active={!search.city} label="All cities" />
          {cities.map((city) => (
            <FilterChip
              key={city}
              to={{ category: search.category, city }}
              active={search.city === city}
              label={city}
            />
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        {events.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground">
            No events match those filters yet.
          </p>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}

function FilterChip({
  to,
  active,
  label,
}: {
  to: EventSearch;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      to="/events"
      search={to}
      className={
        active
          ? "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          : "rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      }
    >
      {label}
    </Link>
  );
}
