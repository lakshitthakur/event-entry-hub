CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  category text NOT NULL,
  venue text NOT NULL,
  city text NOT NULL,
  starts_at timestamptz NOT NULL,
  description text,
  image_url text,
  from_price numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'on_sale',
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.events TO anon;
GRANT SELECT ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Events are publicly viewable" ON public.events FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.ticket_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price numeric(10,2) NOT NULL,
  available integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ticket_types TO anon;
GRANT SELECT ON public.ticket_types TO authenticated;
GRANT ALL ON public.ticket_types TO service_role;
ALTER TABLE public.ticket_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ticket types are publicly viewable" ON public.ticket_types FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX events_category_idx ON public.events (category);
CREATE INDEX events_starts_at_idx ON public.events (starts_at);
CREATE INDEX ticket_types_event_idx ON public.ticket_types (event_id);

INSERT INTO public.events (slug, title, subtitle, category, venue, city, starts_at, description, image_url, from_price, status, featured) VALUES
('midnight-echo-arena-tour','Midnight Echo','The Neon Skyline Tour','Concerts','Qudos Bank Arena','Sydney', now() + interval '34 days','Midnight Echo bring their sold-out Neon Skyline production to Australia for six arena nights, backed by a full string section and a 360-degree light rig.','/images/event-concert.jpg',89.90,'on_sale',true),
('grand-final-showdown','Grand Final Showdown','Premiership Decider 2026','Sport','Melbourne Cricket Ground','Melbourne', now() + interval '58 days','The season comes down to eighty minutes. Reserved seating across all levels, with premium options in the members'' wings.','/images/event-sport.jpg',145.00,'on_sale',true),
('phantom-of-the-harbour','Phantom of the Harbour','A new staging of the classic','Theatre','Sydney Opera House','Sydney', now() + interval '21 days','A bold new production reimagined for the harbour stage, featuring a 28-piece orchestra and Olivier-winning design.','/images/event-theatre.jpg',79.00,'on_sale',true),
('laugh-riot-live','Laugh Riot Live','Australia''s biggest comedy gala','Comedy','Hamer Hall','Melbourne', now() + interval '12 days','Twelve of the sharpest comics on the circuit, one night, no filter. Hosted live with surprise guests each show.','/images/event-comedy.jpg',59.50,'on_sale',false),
('violet-hour','The Violet Hour','Intimate album launch','Concerts','The Tivoli','Brisbane', now() + interval '9 days','A stripped-back launch show for the new record, limited to 1,200 tickets.','/images/event-concert.jpg',64.00,'on_sale',false),
('brass-city-festival','Brass City Festival','Three stages, one weekend','Concerts','Riverstage','Brisbane', now() + interval '76 days','Two days of live music across three stages with local and international acts.','/images/event-festival.jpg',119.00,'on_sale',true),
('national-cup-semi-final','National Cup Semi Final','Knockout football','Sport','Allianz Stadium','Sydney', now() + interval '27 days','Win or go home. General admission and reserved seating available.','/images/event-sport.jpg',45.00,'on_sale',false),
('summer-test-match','Summer Test Match','Day 1 to Day 5 passes','Sport','Adelaide Oval','Adelaide', now() + interval '101 days','Five days of test cricket under the Adelaide lights. Day passes and full series passes available.','/images/event-sport.jpg',35.00,'on_sale',false),
('a-doll-house-reimagined','A Doll''s House, Reimagined','Limited season','Theatre','Her Majesty''s Theatre','Melbourne', now() + interval '40 days','A searing four-week season with a cast of six and a rotating stage.','/images/event-theatre.jpg',72.00,'on_sale',false),
('the-nutcracker-2026','The Nutcracker','The National Ballet','Theatre','Arts Centre','Melbourne', now() + interval '130 days','The beloved festive ballet returns with new choreography and live orchestra.','/images/event-theatre.jpg',68.00,'on_sale',false),
('stand-up-sessions','Stand Up Sessions','Weekly showcase','Comedy','Enmore Theatre','Sydney', now() + interval '5 days','A rotating line-up of five comics every Thursday night.','/images/event-comedy.jpg',34.00,'on_sale',false),
('electric-fields-nye','Electric Fields NYE','See in the new year','Concerts','Sidney Myer Music Bowl','Melbourne', now() + interval '160 days','An open-air new year celebration with headline sets until 2am and midnight fireworks.','/images/event-festival.jpg',129.00,'presale',false);

INSERT INTO public.ticket_types (event_id, name, description, price, available, sort_order)
SELECT e.id, t.name, t.description, ROUND(e.from_price * t.mult, 2), t.available, t.sort_order
FROM public.events e
CROSS JOIN (VALUES
  ('General Admission','Standing or unreserved seating', 1.0, 420, 1),
  ('Reserved Seating','Allocated seat in the lower bowl', 1.6, 260, 2),
  ('Premium','Best available seats plus early entry', 2.4, 90, 3),
  ('VIP Package','Premium seat, lounge access and merchandise', 3.6, 24, 4)
) AS t(name, description, mult, available, sort_order);