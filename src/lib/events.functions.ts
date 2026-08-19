import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const url = process.env["SUPABASE_URL"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const EVENT_COLUMNS =
  "id, slug, title, subtitle, category, venue, city, starts_at, image_url, from_price, status, featured";

export type EventSummary = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: string;
  venue: string;
  city: string;
  starts_at: string;
  image_url: string | null;
  from_price: number;
  status: string;
  featured: boolean;
};

export const listEvents = createServerFn({ method: "GET" })
  .inputValidator(
    (
      input:
        | { category?: string | undefined; city?: string | undefined; search?: string | undefined }
        | undefined,
    ) => input ?? {},
  )
  .handler(async ({ data }) => {
    const supabase = publicClient();
    let query = supabase.from("events").select(EVENT_COLUMNS).order("starts_at", { ascending: true });

    if (data.category) query = query.eq("category", data.category);
    if (data.city) query = query.eq("city", data.city);
    if (data.search) query = query.ilike("title", `%${data.search}%`);

    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return (rows ?? []) as unknown as EventSummary[];
  });

export const getEventBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const supabase = publicClient();
    const { data: event, error } = await supabase
      .from("events")
      .select(`${EVENT_COLUMNS}, description`)
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!event) return null;

    const { data: tickets, error: ticketError } = await supabase
      .from("ticket_types")
      .select("id, name, description, price, available, sort_order")
      .eq("event_id", (event as { id: string }).id)
      .order("sort_order", { ascending: true });
    if (ticketError) throw new Error(ticketError.message);

    return {
      event: event as unknown as EventSummary & { description: string | null },
      ticketTypes: (tickets ?? []) as unknown as {
        id: string;
        name: string;
        description: string | null;
        price: number;
        available: number;
        sort_order: number;
      }[],
    };
  });
