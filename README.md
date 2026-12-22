# QuickBasket Client

QuickBasket is an English-first, Bangladesh-focused grocery marketplace frontend built with Next.js, React, and TypeScript. It uses the existing green brand design and supports persisted light/dark themes.

## Features

- Customer, store manager, and admin sign-in and role-based dashboards.
- Nearby-shop discovery, product catalogue/search, categories, cart, saved addresses, and checkout.
- Server-calculated order totals, Cash on Delivery, and SSLCommerz checkout when enabled by the API.
- Customer order history, manager shop/order/inventory tools, and admin management views.
- Grocery recommendations through the backend assistant when configured.

The interface renders API-backed information. It does not treat local fixtures as live shop, inventory, order, or payment data. Shops without backend rating or delivery-estimate information are shown without invented values.

## Local development

Requirements: Node.js 20+ and the QuickBasket API running locally.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Configure:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend origin, for example `http://localhost:5000`; do not include `/api` |
| `NEXT_PUBLIC_APP_URL` | Frontend origin, for example `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Web client ID. Leave empty to hide the Google login button |

`npm run build` creates the production build, `npm start` serves it, and `npm run lint` runs ESLint.

## API integration

The client uses a centralized API client and sends the signed-in user's Bearer token to `/api` endpoints. Authentication tokens are stored in browser local storage; use HTTPS in production and never treat client-side role checks as authorization. The API remains responsible for role access, shop ownership, stock, prices, and checkout totals.

Manager sign-up creates a pending application; an admin must approve it before the manager can use protected features. Admin accounts must be provisioned outside public registration. SSLCommerz and Gemini credentials belong only in the backend environment.

## Google OAuth setup

In Google Cloud Console, create an OAuth 2.0 Web application client and add `http://localhost:3000` to Authorized JavaScript origins. Set the same client ID in `NEXT_PUBLIC_GOOGLE_CLIENT_ID` and backend `GOOGLE_CLIENT_ID`. Google login is verified server-side and creates customer-only accounts. It does not create or promote admin or manager accounts. For deployment, add the production frontend origin and set the production client ID in both environments.

## Deployment

Deploy this project to Vercel, set `NEXT_PUBLIC_API_URL` to the public API origin, and configure the backend CORS allowlist to include the deployed frontend origin. Build and verify the backend separately; this frontend does not contain API secrets or a database connection.

See the API repository README for backend environment variables, payment callbacks, MongoDB setup, and known operational limitations. No demo credentials are included; create accounts through registration and provision the first admin securely on the server side.
