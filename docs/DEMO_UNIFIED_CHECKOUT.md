# Biz3X customer-demo unified checkout

## Commercial rules
- Growth Support is mandatory at $599/month for every checkout.
- Ads Management is optional at $99/month. Advertising spend is excluded and paid to the ad platform.
- A selected website package is optional and is a one-time charge. Website redesign is $499; recommend it to customers who want to refresh their design and improve their digital presence, but do not require it.
- Website hosting is mandatory at $49/month whenever a Biz3X website package is selected.
- The customer sees a line-item breakdown, one-time due-today amount, recurring monthly amount, applicable taxes, and next billing date before authorising payment.
- All selected monthly services must be represented by one consolidated subscription. Later additions/removals update that subscription; do not create another subscription.

## Architecture
- Checkout UI lives on each customer's demo website, not on biz3x.pages.dev.
- PayPal's approved checkout UI may open in a PayPal popup/window from the demo site's checkout button.
- Prices and eligible combinations are authoritative on the server. Ignore client-supplied amounts.
- Register each demo hostname and demo ID server-side. CORS must validate the registered origin; never use wildcard CORS.
- Store a snapshot of each order's line items, one-time total, recurring total, customer, demo ID, PayPal order/capture IDs, subscription ID, billing state, and audit events.
- Verify all payment and subscription states server-to-server with PayPal before marking paid/active.
- Use idempotency keys and webhook reconciliation to prevent duplicate captures/subscriptions.
- Sandbox only until explicit approval for Live mode.

## Current integration status
The reusable React cart UI is a first implementation artifact. It does not yet call a payment endpoint and must not be represented as a working checkout. The existing Worker is legacy: it creates a separate one-time order and per-service subscriptions, and its return/cancel URLs are hardcoded to one demo. It must be redesigned before enabling payment.
