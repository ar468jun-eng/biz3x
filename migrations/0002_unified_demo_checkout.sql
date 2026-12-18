-- Biz3X unified demo checkout schema (Sandbox)
CREATE TABLE IF NOT EXISTS demo_sites (
  demo_id TEXT PRIMARY KEY,
  origin TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS paypal_products (
  product_key TEXT PRIMARY KEY,
  paypal_product_id TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS checkout_orders (
  id TEXT PRIMARY KEY,
  demo_id TEXT NOT NULL REFERENCES demo_sites(demo_id),
  origin TEXT NOT NULL,
  customer_email TEXT,
  customer_name TEXT,
  paypal_subscription_id TEXT UNIQUE,
  paypal_plan_id TEXT,
  currency TEXT NOT NULL DEFAULT 'USD',
  one_time_total TEXT NOT NULL,
  monthly_total TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'CREATED',
  cart_json TEXT NOT NULL,
  receipt_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS checkout_order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES checkout_orders(id),
  item_key TEXT NOT NULL,
  item_name TEXT NOT NULL,
  billing_type TEXT NOT NULL CHECK (billing_type IN ('ONE_TIME','MONTHLY')),
  amount TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS checkout_change_requests (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES checkout_orders(id),
  old_monthly_total TEXT NOT NULL,
  new_monthly_total TEXT NOT NULL,
  new_cart_json TEXT NOT NULL,
  paypal_subscription_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_checkout_orders_demo ON checkout_orders(demo_id, created_at);
CREATE INDEX IF NOT EXISTS idx_checkout_items_order ON checkout_order_items(order_id);
