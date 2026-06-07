-- ============================================================================
-- db-requests-artisanal.sql  (DRAFT — NOT EXECUTED)
-- Feature: artisanal  •  Owner agent: artisanal/international batch
-- ----------------------------------------------------------------------------
-- public.artisan_products is the purpose-built artisanal catalog table. It is
-- currently EMPTY, so the Artisanal Marketplace page honestly shows an empty
-- state and falls back to the 2 real mk_products handicraft items. This draft
-- seeds ~8 representative artisan_products so the catalog renders real content.
--
-- IMPORTANT — review before running:
--   • artisan_products.seller_id is NOT NULL and (per RLS "Sellers manage own
--     products": auth.uid() = seller_id) is expected to be an auth user id.
--     Replace :seller_id below with a REAL seller/auth user id (e.g. the auth
--     user behind the "Hunarmand Ayollar Uyushmasi" cooperative) before
--     executing. Do NOT invent a fake uuid that has no matching account.
--   • price is bigint in UZS (so'm). currency defaults to 'UZS'.
--   • images defaults to '{}'; populate with real storage paths / URLs when
--     assets exist. Leaving it empty is fine — the UI renders a decorative
--     placeholder glyph (aria-hidden) and the title carries the meaning.
--   • No fabricated ratings/sales: artisan_products has no rating column, and
--     the UI never invents ratings.
--
-- Honesty note: titles/descriptions below are realistic but generic craft
-- descriptions, NOT attributions to specific named real people. Replace with
-- the cooperative's actual product details before going live.
-- ============================================================================

-- \set seller_id '00000000-0000-0000-0000-000000000000'  -- <- REPLACE

INSERT INTO public.artisan_products
  (seller_id, title, description, price, currency, category, craft_type, region, is_handmade, stock_quantity, is_available)
VALUES
  (:'seller_id', 'Buxoro ipak gilami (qoʻlda toʻqilgan)',
   'Anʼanaviy naqshli, tabiiy boʻyoqlar bilan qoʻlda toʻqilgan ipak gilam.',
   12500000, 'UZS', 'textiles', 'textiles', 'Buxoro', true, 1, true),

  (:'seller_id', 'Margʻilon atlas choponi',
   'Qoʻlda toʻqilgan margʻilon atlasidan tikilgan anʼanaviy chopon.',
   2800000, 'UZS', 'textiles', 'textiles', 'Margʻilon', true, 3, true),

  (:'seller_id', 'Suzani devor bezagi (50x70)',
   'Qoʻlda kashta tikilgan suzani — gulli anʼanaviy naqsh.',
   1850000, 'UZS', 'textiles', 'textiles', 'Samarqand', true, 5, true),

  (:'seller_id', 'Rishton koʻk lagʻan (klassik naqsh)',
   'Koʻk glazurli, qoʻlda boʻyalgan rishton sopoli lagʻan.',
   450000, 'UZS', 'ceramics', 'ceramics', 'Rishton', true, 8, true),

  (:'seller_id', 'Gʻijduvon kosalar toʻplami (6 dona)',
   'Anʼanaviy gʻijduvon uslubidagi qoʻlda ishlangan sopol kosalar.',
   620000, 'UZS', 'ceramics', 'ceramics', 'Gʻijduvon', true, 4, true),

  (:'seller_id', 'Kumush bilakuzuk (qoʻlda ishlangan)',
   'Anʼanaviy naqshli, qoʻlda yasalgan kumush bilakuzuk.',
   1800000, 'UZS', 'jewelry', 'jewelry', 'Samarqand', true, 6, true),

  (:'seller_id', 'Yogʻoch oʻymakorlik qutisi',
   'Xiva uslubidagi qoʻlda oʻyilgan yogʻoch qutilar.',
   980000, 'UZS', 'woodwork', 'woodwork', 'Xiva', true, 3, true),

  (:'seller_id', 'Anʼanaviy miniatyura (qoʻlda chizilgan)',
   'Qoʻlda chizilgan oʻzbek miniatyurasi — ramkali.',
   3200000, 'UZS', 'paintings', 'paintings', 'Toshkent', true, 2, true);

-- ============================================================================
-- OPTIONAL — international partners (illustrative → real)
-- ----------------------------------------------------------------------------
-- The International feature currently labels its partner list as "illustrative
-- examples" because NO partners table exists. If/when partnerships become real,
-- create a public-schema table so supabase-js can read it. DRAFT below:
--
-- CREATE TABLE IF NOT EXISTS public.international_partners (
--   id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
--   slug        text UNIQUE NOT NULL,
--   country     text NOT NULL,
--   platform    text NOT NULL,
--   partnership_type text,
--   description text,
--   status      text DEFAULT 'active',  -- active | negotiating | mou_signed
--   since       int,
--   sort_order  int DEFAULT 0,
--   created_at  timestamptz DEFAULT now()
-- );
-- ALTER TABLE public.international_partners ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY partners_public_read ON public.international_partners
--   FOR SELECT USING (true);
-- GRANT SELECT ON public.international_partners TO anon, authenticated;
--
-- Only seed REAL, verifiable partnerships — do not insert fabricated user
-- counts or "since" years as facts. Until then, the UI's "illustrative
-- examples" labelling is the honest state and requires no DB change.
-- ============================================================================
