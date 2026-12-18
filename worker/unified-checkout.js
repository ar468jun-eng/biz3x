const PAYPAL_API = "https://api-m.sandbox.paypal.com";
const CATALOG = {
  websites: {
    basic: { name: "Basic one-page website", amount: 39900 },
    five_page: { name: "5-page website", amount: 119900 },
    ten_page: { name: "10-page website", amount: 249900 },
    ecommerce: { name: "E-commerce website", amount: 299900 },
    redesign: { name: "Website redesign", amount: 29900 }
  },
  monthly: {
    growth_support: { name: "Growth Support", amount: 59900 },
    hosting: { name: "Website hosting", amount: 4900 },
    ads_management: { name: "Ads Management", amount: 9900 }
  }
};

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json", ...headers }
});
const money = cents => (cents / 100).toFixed(2);
const uuid = () => crypto.randomUUID();

async function paypalToken(env) {
  const auth = btoa(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_CLIENT_SECRET);
  const r = await fetch(PAYPAL_API + "/v1/oauth2/token", {
    method: "POST",
    headers: { authorization: "Basic " + auth, "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials"
  });
  const d = await r.json();
  if (!r.ok || !d.access_token) throw new Error("PayPal Sandbox authentication failed");
  return d.access_token;
}
async function paypal(env, token, path, body, key = uuid()) {
  const r = await fetch(PAYPAL_API + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      authorization: "Bearer " + token,
      "content-type": "application/json",
      prefer: "return=representation",
      "paypal-request-id": key
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const d = await r.json();
  if (!r.ok) {
    console.error("PayPal API failure", r.status, d);
    throw new Error("PayPal Sandbox request failed (" + r.status + ")");
  }
  return d;
}
async function getDemo(env, origin, demoId) {
  return env.DB.prepare("SELECT * FROM demo_sites WHERE origin = ? AND demo_id = ? AND active = 1")
    .bind(origin, demoId).first();
}
function calculateCart(input) {
  const websiteKey = input.websitePackage || null;
  const website = websiteKey ? CATALOG.websites[websiteKey] : null;
  if (websiteKey && !website) throw new Error("Invalid website package");
  const ads = input.adsManagement === true;
  const items = [{
    key: "growth_support", name: CATALOG.monthly.growth_support.name,
    billing: "MONTHLY", cents: 59900
  }];
  if (website) items.push({ key: websiteKey, name: website.name, billing: "ONE_TIME", cents: website.amount });
  if (website) items.push({ key: "hosting", name: CATALOG.monthly.hosting.name, billing: "MONTHLY", cents: 4900 });
  if (ads) items.push({ key: "ads_management", name: CATALOG.monthly.ads_management.name, billing: "MONTHLY", cents: 9900 });
  const oneTime = items.filter(x => x.billing === "ONE_TIME").reduce((n, x) => n + x.cents, 0);
  const monthly = items.filter(x => x.billing === "MONTHLY").reduce((n, x) => n + x.cents, 0);
  return { items, oneTime, monthly, websiteKey, ads };
}
async function productId(env, token) {
  const saved = await env.DB.prepare("SELECT paypal_product_id FROM paypal_products WHERE product_key = 'biz3x_services'").first();
  if (saved?.paypal_product_id) return saved.paypal_product_id;
  const p = await paypal(env, token, "/v1/catalogs/products", {
    name: "Biz3X Business Services",
    description: "Biz3X website, operations and digital growth services",
    type: "SERVICE",
    category: "SOFTWARE",
    home_url: "https://biz3x.pages.dev/"
  });
  await env.DB.prepare("INSERT OR IGNORE INTO paypal_products (product_key, paypal_product_id) VALUES ('biz3x_services', ?)")
    .bind(p.id).run();
  const canonical = await env.DB.prepare("SELECT paypal_product_id FROM paypal_products WHERE product_key = 'biz3x_services'").first();
  return canonical.paypal_product_id;
}
async function createPlanAndSubscription(env, token, origin, demo, cart, orderId, setupFee) {
  const product = await productId(env, token);
  const plan = await paypal(env, token, "/v1/billing/plans", {
    product_id: product,
    name: "Biz3X monthly services " + orderId.slice(0, 8),
    description: "Consolidated monthly services. Itemised order " + orderId,
    billing_cycles: [{
      frequency: { interval_unit: "MONTH", interval_count: 1 },
      tenure_type: "REGULAR",
      sequence: 1,
      total_cycles: 0,
      pricing_scheme: { fixed_price: { value: money(cart.monthly), currency_code: "USD" } }
    }],
    payment_preferences: {
      auto_bill_outstanding: true,
      ...(setupFee > 0 ? {
        setup_fee: { value: money(setupFee), currency_code: "USD" },
        setup_fee_failure_action: "CANCEL"
      } : {}),
      payment_failure_threshold: 2
    }
  });
  const activate = await paypal(env, token, "/v1/billing/plans/" + plan.id + "/activate", {});
  const subscription = await paypal(env, token, "/v1/billing/subscriptions", {
    plan_id: plan.id,
    custom_id: orderId,
    application_context: {
      brand_name: "Biz3X",
      locale: "en-US",
      shipping_preference: "NO_SHIPPING",
      user_action: "SUBSCRIBE_NOW",
      payment_method: { payer_selected: "PAYPAL", payee_preferred: "IMMEDIATE_PAYMENT_REQUIRED" },
      return_url: origin + "/payment-status?order=" + encodeURIComponent(orderId),
      cancel_url: origin + "/payment-status?cancelled=1&order=" + encodeURIComponent(orderId)
    }
  });
  return { plan, subscription };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = {
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, environment: "sandbox", live_payments: false, database: true });
      } catch { return json({ ok: false, environment: "sandbox", live_payments: false, database: false }, 503); }
    }
    try {
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);
      const input = await request.json();
      const demo = await getDemo(env, origin, String(input.demoId || ""));
      if (!demo) return json({ error: "Demo site is not registered for checkout" }, 403, headers);
      const token = await paypalToken(env);

      if (url.pathname === "/api/demo-checkout/create") {
        const cart = calculateCart(input.cart || {});
        const orderId = uuid();
        const receipt = {
          currency: "USD",
          items: cart.items.map(i => ({ name: i.name, billing: i.billing, amount: money(i.cents) })),
          one_time_due_today: money(cart.oneTime),
          recurring_monthly: money(cart.monthly),
          note: "Growth Support is mandatory. Hosting is included when a website package is selected. Advertising spend is paid separately to the advertising platform."
        };
        await env.DB.prepare(`
          INSERT INTO checkout_orders
          (id, demo_id, origin, paypal_plan_id, currency, one_time_total, monthly_total, status, cart_json, receipt_json)
          VALUES (?, ?, ?, '', 'USD', ?, ?, 'CREATING', ?, ?)
        `).bind(orderId, demo.demo_id, origin, money(cart.oneTime), money(cart.monthly),
          JSON.stringify(input.cart || {}), JSON.stringify(receipt)).run();

        const created = await createPlanAndSubscription(env, token, origin, demo, cart, orderId, cart.oneTime);
        const approval = created.subscription.links?.find(l => l.rel === "approve");
        if (!approval) throw new Error("PayPal approval link was not returned");
        await env.DB.prepare(`
          UPDATE checkout_orders SET paypal_subscription_id = ?, paypal_plan_id = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
        `).bind(created.subscription.id, created.plan.id, created.subscription.status, orderId).run();
        for (const item of cart.items) {
          await env.DB.prepare(`
            INSERT INTO checkout_order_items (id, order_id, item_key, item_name, billing_type, amount)
            VALUES (?, ?, ?, ?, ?, ?)
          `).bind(uuid(), orderId, item.key, item.name, item.billing, money(item.cents)).run();
        }
        return json({
          orderId, subscriptionId: created.subscription.id, planId: created.plan.id,
          approvalUrl: approval.href, receipt, status: created.subscription.status,
          environment: "sandbox"
        }, 200, headers);
      }

      if (url.pathname === "/api/demo-checkout/verify") {
        const orderId = String(input.orderId || "");
        const order = await env.DB.prepare("SELECT * FROM checkout_orders WHERE id = ? AND demo_id = ? AND origin = ?")
          .bind(orderId, demo.demo_id, origin).first();
        if (!order?.paypal_subscription_id) return json({ error: "Checkout order not found" }, 404, headers);
        const remote = await paypal(env, token, "/v1/billing/subscriptions/" + encodeURIComponent(order.paypal_subscription_id));
        if (remote.id !== order.paypal_subscription_id || remote.custom_id !== order.id || remote.plan_id !== order.paypal_plan_id) {
          return json({ error: "PayPal subscription verification failed" }, 400, headers);
        }
        const status = remote.status;
        if (status !== "ACTIVE") return json({ status, paid: false, message: "PayPal has not confirmed an active subscription yet." }, 200, headers);
        const tx = await paypal(env, token, "/v1/billing/subscriptions/" + encodeURIComponent(remote.id) + "/transactions?start_time=2020-01-01T00:00:00.000Z&end_time=2035-01-01T00:00:00.000Z");
        const setup = Number(order.one_time_total);
        const setupPaid = setup === 0 || (tx.transactions || []).some(t =>
          t.status === "COMPLETED" && Number(t.amount_with_breakdown?.gross_amount?.value || t.amount?.value || 0) >= setup
        );
        if (!setupPaid) return json({ status, paid: false, message: "Subscription is active, but the initial setup payment has not yet been verified." }, 200, headers);
        await env.DB.prepare("UPDATE checkout_orders SET status = 'ACTIVE', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .bind(orderId).run();
        return json({
          orderId, subscriptionId: remote.id, status: "ACTIVE", paid: true,
          customerEmail: remote.subscriber?.email_address || null,
          nextBillingTime: remote.billing_info?.next_billing_time || null,
          receipt: JSON.parse(order.receipt_json)
        }, 200, headers);
      }

      if (url.pathname === "/api/demo-checkout/change") {
        const orderId = String(input.orderId || "");
        const order = await env.DB.prepare("SELECT * FROM checkout_orders WHERE id = ? AND demo_id = ? AND origin = ? AND status = 'ACTIVE'")
          .bind(orderId, demo.demo_id, origin).first();
        if (!order?.paypal_subscription_id) return json({ error: "Active subscription not found" }, 404, headers);
        const cart = calculateCart(input.cart || {});
        const oldMonthly = Number(order.monthly_total);
        const newMonthly = cart.monthly;
        if (oldMonthly === newMonthly) return json({ changed: false, message: "Monthly total is unchanged." }, 200, headers);
        const newOrderId = uuid();
        const created = await createPlanAndSubscription(env, token, origin, demo, cart, newOrderId, 0);
        // PayPal revise requires buyer re-consent. This request creates a zero-setup
        // replacement plan; caller must present the returned approval URL and only
        // update local service entitlements after PayPal confirms the revision.
        const revised = await paypal(env, token, "/v1/billing/subscriptions/" + encodeURIComponent(order.paypal_subscription_id) + "/revise", {
          plan_id: created.plan.id,
          application_context: {
            brand_name: "Biz3X",
            user_action: "CONTINUE",
            return_url: origin + "/payment-status?change=" + encodeURIComponent(orderId),
            cancel_url: origin + "/payment-status?change_cancelled=1&order=" + encodeURIComponent(orderId)
          }
        });
        const approval = revised.links?.find(l => l.rel === "approve");
        await env.DB.prepare(`
          INSERT INTO checkout_change_requests (id, order_id, old_monthly_total, new_monthly_total, new_cart_json, paypal_subscription_id)
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(newOrderId, orderId, money(oldMonthly), money(newMonthly), JSON.stringify(input.cart || {}), order.paypal_subscription_id).run();
        return json({ approvalUrl: approval?.href || null, revised: true, monthlyTotal: money(newMonthly), note: "Customer approval is required before the new amount takes effect." }, 200, headers);
      }

      return json({ error: "Route not found" }, 404, headers);
    } catch (error) {
      console.error("Unified checkout error", error);
      return json({ error: error.message || "Checkout failed" }, 502, headers);
    }
  }
};
