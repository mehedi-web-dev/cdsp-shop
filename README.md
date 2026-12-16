CDSP Shop
A full-stack e-commerce application built with Next.js, React,
TypeScript, Tailwind CSS, Node.js, Express, and
MongoDB. The storefront supports product discovery, variants, cart,
wishlist, customer accounts, Cash on Delivery (COD) checkout, order
history, and an admin dashboard.
Live Application
- Storefront: https://cdsp-shop.vercel.app/
- Backend API: https://cdsp-shop-server.vercel.app/api
- Frontend repository: https://github.com/mehedi-web-dev/cdsp-shop
- Backend repository:
  https://github.com/mehedi-web-dev/cdsp-shop-server
Features
Storefront
- Responsive homepage, navigation, hero carousel, category sections,
  and product listings.
- Product search and category filtering.
- Product details with size and color variants where configured.
- Related product recommendations.
- Cart with variant-aware cart items and quantity management.
- Wishlist.
- Customer registration, login, account, and order history.
- Cash on Delivery (COD) checkout.
- Order details and eligible order cancellation.
- Bangladeshi Taka (৳) currency display.
Admin
- Admin-only dashboard and protected admin routes.
- Product and category management.
- Order and customer management.
- Analytics dashboard with sales KPIs, charts, top
  products/categories, and low-stock reporting.
- Manual related-product selection.
- Product image upload integration with ImgBB.
Platform
- First-party browser API path (/api/*) routed through the Next.js
  deployment to the backend.
- HttpOnly cookie-based authentication.
- Progressive Web App (PWA) manifest, icons, service worker, and
  offline fallback page.
- Public catalog caching with private/authenticated data excluded from
  service-worker caching.
Technology Stack
Frontend
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
Backend
- Node.js
- Express
- MongoDB / Mongoose
- JWT-based authentication using an HttpOnly cookie
- Zod validation
- Multer-based image upload handling
- ImgBB image hosting
Architecture
The frontend and backend are maintained in separate repositories and
deployed separately.
Browser
  |
  | https://cdsp-shop.vercel.app
  |
  +---- /api/* ----> Next.js rewrite/proxy
                         |
                         v
                 cdsp-shop-server
                         |
                         v
                    MongoDB
In production, browser-side API requests use the same-origin /api
path. The Next.js rewrite forwards those requests to the backend API.

The backend remains responsible for authentication, authorization,
validation, business rules, inventory checks, order creation, and
database access.
Local Development
Prerequisites
- Node.js (use a version compatible with the installed project
  dependencies)
- npm
- MongoDB connection for the backend
- Git
1. Clone the repositories
git clone https://github.com/mehedi-web-dev/cdsp-shop.git
git clone https://github.com/mehedi-web-dev/cdsp-shop-server.git
2. Start the backend
cd cdsp-shop-server
npm install
Create the backend .env file using the exact variable names and
configuration documented by the backend repository's .env.example or
deployment settings.

The backend requires its database connection and authentication
configuration. Keep all secrets in environment variables; never commit
.env.

Start the backend using the script defined in package.json (commonly
npm run dev).

The local backend API is expected at:
http://localhost:5000/api
3. Start the frontend
Open a second terminal:
cd cdsp-shop
npm install
Create .env.local if required by the local setup:
NEXT_PUBLIC_API_URL=http://localhost:5000/api
Start the development server:
npm run dev
The frontend is expected at:
http://localhost:3000
If the frontend is served on a different local port, ensure the
backend's allowed-origin configuration includes that exact origin.
Environment Configuration
Frontend
  Variable                            Purpose
  NEXT_PUBLIC_API_URL               Backend API base URL used by the
frontend in local development and
as a server-side fallback where
configured.
BACKEND_API_URL                   Optional server-side backend API
base URL used by the Next.js
rewrite/SSR configuration,
according to the current
application configuration.
Production browser requests use /api through the first-party proxy.
Backend
Configure the backend environment using its own .env.example and
deployment settings. Common required configuration categories include:
- MongoDB connection string.
- JWT signing secret.
- Allowed frontend/client origin.
- Cookie settings.
- ImgBB API key.
Known configuration names used by the project include:

  Variable             Purpose
  COOKIE_SAME_SITE   Cookie SameSite policy.
IMGBB_API_KEY      Server-side ImgBB upload credential.

Do not copy secrets into source code, README examples, frontend
environment variables, or Git.

For production, verify cookie attributes and allowed origins against the
deployed frontend domain.
API Overview
The backend API is mounted under /api.

Key endpoint groups include:

  Area              Example endpoints
  Health            GET /api/health
Authentication    /api/auth/*
Products          /api/products
Categories        /api/categories
Cart              /api/cart/*
Wishlist          /api/wishlist/*
Customer orders   /api/orders/*
Admin             /api/admin/*
Admin analytics   /api/admin/analytics/*

The backend enforces authorization. Hiding an admin page in the frontend
is not a substitute for backend authorization.
Authentication & Security Notes
- Authentication uses an HttpOnly cookie; application code should not
  expose JWT values to browser JavaScript.
- Public registration must not allow users to assign themselves the
  admin role.
- Admin endpoints require admin authorization.
- Customer-specific endpoints require authentication and the
  appropriate role.
- Do not cache authenticated or private API responses.
- Preserve strict origin validation and CSRF protections.
- Keep API keys and database credentials on the backend only.
- Never commit .env, .env.local, tokens, or credentials.
Payments & Orders
The current checkout flow supports Cash on Delivery (COD). No online
payment gateway is configured as part of the documented implementation.

Order totals, shipping calculations, stock validation, and order
creation must be enforced by the backend rather than trusted from
client-submitted prices.
Image Upload
Product image uploads use the backend admin upload endpoint and ImgBB.

The application has client/backend validation configured for images up
to 32 MB. However, the deployed Vercel serverless request-body limit may
restrict uploads passing through the backend/proxy to approximately 4.5
MB. Larger uploads require a separately designed direct-to-storage
signed-upload flow and must not be assumed to work through the current
proxy.

Keep IMGBB_API_KEY on the backend only.
PWA
The frontend includes: - Web app manifest at /manifest.webmanifest. -
App icons under /icons/. - Service worker at /sw.js. - Offline
fallback at /offline.

The service worker is intended to cache suitable static assets and
public catalog data while excluding authenticated/private API responses
and customer/admin pages.

Runtime service-worker registration, cache inspection, and offline
behavior should be verified in a real browser using Chrome DevTools.
Quality Checks
Run these commands from the frontend repository:
npm run lint
npm run build
For backend checks, use the scripts defined in the backend repository's
package.json.

Before deploying: 1. Verify environment variables without printing
secret values. 2. Confirm frontend and backend origins/rewrites. 3. Test
login, refresh, and logout. 4. Test customer and admin authorization. 5.
Test catalog, cart, wishlist, and COD order flows in a safe test
environment. 6. Verify private API responses are not cached. 7. Check
production logs and browser console for errors.
Deployment
- Deploy the frontend repository to Vercel.
- Deploy the backend repository separately.
- Configure the frontend's backend rewrite destination and production
  environment variables.
- Configure the backend database, allowed frontend origin, cookie
  settings, and ImgBB credential.
- Redeploy the relevant project after changing environment variables.
- Test the deployed application after each production deployment.
Current Known Limitations
- Cross-browser behavior with third-party cookie restrictions should
  be tested in Chrome, Brave, and Safari. The first-party proxy
  reduces reliance on third-party cookies, but browser compatibility
  should be confirmed.
- Production COOKIE_SAME_SITE configuration must be checked against
  the actual deployed Set-Cookie response; do not assume an
  environment-variable change has taken effect until verified.
- PWA runtime caching and offline behavior require browser-level
  verification.
- Authenticated admin pages require a valid admin session for
  end-to-end testing.
- Uploads larger than the deployed request-body limit require
  direct-to-storage uploads.
- A genuine best-selling ranking requires reliable sales-volume data;
  products should not be labelled best sellers based only on arbitrary
  catalog ordering.
Project Repositories
- Frontend: https://github.com/mehedi-web-dev/cdsp-shop
- Backend: https://github.com/mehedi-web-dev/cdsp-shop-server
CDSP Shop --- Full-stack e-commerce application.
