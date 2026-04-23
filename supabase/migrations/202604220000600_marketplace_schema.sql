-- ═══════════════════════════════════════════════════
-- IMKON Savdo Bozori — Database Schema
-- Phase H Migration
-- ═══════════════════════════════════════════════════

CREATE SCHEMA IF NOT EXISTS marketplace;

-- ── Product Categories ───────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL,
  emoji TEXT,
  parent_id UUID REFERENCES marketplace.categories(id),
  sort_order INT DEFAULT 0,
  product_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Products ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL,
  description JSONB,
  category_id UUID REFERENCES marketplace.categories(id),
  seller_id UUID,
  price_uzs BIGINT,
  price_discounted BIGINT,
  images JSONB,
  specifications JSONB,
  suitable_disabilities TEXT[],
  medical_grade BOOLEAN DEFAULT FALSE,
  requires_prescription BOOLEAN DEFAULT FALSE,
  warranty_months INT,
  weight_kg NUMERIC(6,2),
  dimensions TEXT,
  in_stock BOOLEAN DEFAULT TRUE,
  stock_count INT DEFAULT 0,
  rating NUMERIC(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Sellers ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  business_name TEXT NOT NULL,
  business_type TEXT,
  description JSONB,
  logo_url TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  website_url TEXT,
  location TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  specialties TEXT[],
  delivery_available BOOLEAN DEFAULT TRUE,
  warranty_default_months INT,
  product_count INT DEFAULT 0,
  rating NUMERIC(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Reviews ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES marketplace.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  body TEXT,
  pros TEXT[],
  cons TEXT[],
  verified_purchase BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Custom Requests ──────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.custom_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  category_id UUID REFERENCES marketplace.categories(id),
  description TEXT,
  specifications JSONB,
  attachments JSONB,
  budget_min BIGINT,
  budget_max BIGINT,
  status TEXT DEFAULT 'pending',
  assigned_seller_id UUID REFERENCES marketplace.sellers(id),
  response_notes JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  responded_at TIMESTAMPTZ
);

-- ── Cart Items ───────────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.cart_items (
  user_id UUID NOT NULL,
  product_id UUID REFERENCES marketplace.products(id) ON DELETE CASCADE,
  quantity INT DEFAULT 1,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

-- ── Wishlist Items ───────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.wishlist_items (
  user_id UUID NOT NULL,
  product_id UUID REFERENCES marketplace.products(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

-- ── Orders ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS marketplace.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  total_uzs BIGINT,
  status TEXT DEFAULT 'pending',
  shipping_address JSONB,
  items JSONB,
  payment_method TEXT,
  tracking_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ
);

-- ══════════════════════════════════════════════════
-- RLS POLICIES
-- ══════════════════════════════════════════════════

ALTER TABLE marketplace.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.custom_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories" ON marketplace.categories FOR SELECT USING (true);
CREATE POLICY "Anyone can view products" ON marketplace.products FOR SELECT USING (true);
CREATE POLICY "Anyone can view sellers" ON marketplace.sellers FOR SELECT USING (true);
CREATE POLICY "Anyone can view reviews" ON marketplace.reviews FOR SELECT USING (true);

CREATE POLICY "Users view own requests" ON marketplace.custom_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create requests" ON marketplace.custom_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users view own cart" ON marketplace.cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users add to cart" ON marketplace.cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update cart" ON marketplace.cart_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users remove from cart" ON marketplace.cart_items FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users view own wishlist" ON marketplace.wishlist_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users add to wishlist" ON marketplace.wishlist_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users remove from wishlist" ON marketplace.wishlist_items FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users view own orders" ON marketplace.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create orders" ON marketplace.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users write reviews" ON marketplace.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ══════════════════════════════════════════════════
-- INDEXES
-- ══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_mk_products_category ON marketplace.products(category_id);
CREATE INDEX IF NOT EXISTS idx_mk_products_seller ON marketplace.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_mk_products_price ON marketplace.products(price_uzs);
CREATE INDEX IF NOT EXISTS idx_mk_products_featured ON marketplace.products(featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_mk_reviews_product ON marketplace.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_mk_reviews_user ON marketplace.reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_mk_requests_user ON marketplace.custom_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_mk_requests_status ON marketplace.custom_requests(status);
CREATE INDEX IF NOT EXISTS idx_mk_cart_user ON marketplace.cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_mk_wishlist_user ON marketplace.wishlist_items(user_id);
CREATE INDEX IF NOT EXISTS idx_mk_orders_user ON marketplace.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_mk_orders_status ON marketplace.orders(status);
