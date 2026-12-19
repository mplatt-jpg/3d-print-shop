# PrintForge — 3D Print Shop Starter

A clean, modern single-page website for selling 3D printed products.

**Live features**
- Product catalog with sample items (easy to replace with your own)
- Production-style **price calculator** (filament, machine time, electricity, labor, failure rate, loops, margin → true cost & suggested sell price)
- Shopping cart (persisted in the browser)
- Customer checkout form that records orders locally (ready to connect to email / Stripe / PayPal later)

Inspired by the pricing tools used by print farms (e.g. FarmLoop / 3D Farmers).

## Quick start

Open `index.html` in any modern browser, or host it for free:

### GitHub Pages
1. This repo is already set up.
2. Go to **Settings → Pages**.
3. Source: Deploy from branch `main` / root.
4. Your shop will be at `https://mplatt-jpg.github.io/3d-print-shop/`

### Local
```bash
# any static server works
npx serve .
# or just double-click index.html
```

## Customize

- **Products** — edit the `products` array near the top of the `<script>` in `index.html`.
- **Calculator defaults** — change the `value=` attributes on the input fields.
- **Branding** — search for `PrintForge` and the brand color tokens (`brand-500` etc.).
- **Real payments** — replace the demo checkout with Stripe Checkout, PayPal buttons, or a form that posts to your email / backend.

## Orders

Demo orders are stored in `localStorage` under the key `printforge_orders`.  
Open DevTools → Application → Local Storage to inspect them after a test checkout.

## License

MIT — do whatever you want with it.
