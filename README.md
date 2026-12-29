# Apex Moto — Mobile app (TP 5)

React Native + Expo (JavaScript) client for the existing **Apex Moto** shop. It talks to the **existing**
Express/MongoDB backend in `../ecommerce-backend` — no new backend, no new database, no mock data, no fake login.
The website (`../moto-shop`) and the backend were not modified.

## Features
| TP 5 requirement | Where |
|---|---|
| Login & Registration | `src/screens/LoginScreen.jsx`, `RegisterScreen.jsx` → `POST /api/auth/login`, `/api/auth/register` |
| Products list (dynamic API data) | `src/screens/ProductsScreen.jsx` → `GET /api/products` (search, 12 categories, sort, in-stock filter, pull-to-refresh) |
| Product details | `src/screens/ProductDetailsScreen.jsx` → `GET /api/products/:id` |
| Shopping cart | `src/screens/CartScreen.jsx` (quantity, remove, discount codes `RIDE10` / `WELCOME250`, totals) |
| JWT auth + protected requests | `src/api/client.js` adds `Authorization: Bearer <JWT>` to every request; token kept in `expo-secure-store`; expiry/401 → automatic sign-out |
| Axios | `src/api/*` |
| Loading / network / failed requests | `StateViews` (loading, error + retry, empty), friendly messages for offline, timeout, 400/401/404/409/429/5xx |
| Navigation | React Navigation: auth stack ↔ bottom tabs (Shop / Cart / Account) + details screen |
| Android via Expo Go | Expo SDK 58, no custom native code |

Design reuses the website's tokens (black / charcoal / red, Barlow & Barlow Condensed) and its 27 motorcycle photos.

**Cart note:** the backend has no cart/order endpoints and the website keeps its cart in `localStorage`, so the
mobile cart is also stored on the device (per user). Product prices/stock always come from the API.

## Run it
1. **Start the backend** (needs MongoDB):
   ```bash
   cd ecommerce-backend
   npm install
   cp .env.example .env      # set MONGO_URI and JWT_SECRET
   npm run seed              # 26 motorcycles
   npm run dev               # http://localhost:3000
   ```
2. **Start the app** (phone and computer on the same Wi-Fi):
   ```bash
   cd moto-mobile
   npm install
   npx expo start
   ```
   Scan the QR code with **Expo Go** on Android. The app derives the API address from the Expo dev server
   (`http://<your-computer-ip>:3000/api`). Allow port 3000 through the computer's firewall.
3. Different address? Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL=http://192.168.1.20:3000/api`, then restart with `npx expo start -c`.
   Android emulator uses `10.0.2.2` automatically.

Notes: the backend limits login to 5 attempts / 15 min per IP; the JWT lasts 1 h (`JWT_EXPIRES_IN`), after which the app signs out and asks you to log in again.

## Tests
```bash
npm test                       # 37 unit tests (cart maths, filters, validation, JWT, API error mapping)
npm run smoke                  # exercises the REAL backend with the app's exact calls (register, login, products, 401)
npm run smoke -- http://192.168.1.20:3000/api
npm run bundle:android         # confirms the Android bundle compiles
```
`tests/contract/stubServer.js` is a **test double** of the documented API (same routes/status codes/shapes, rows from `seed.js`)
used only to drive the UI in automated browser tests when MongoDB is unavailable. The app never uses it.

## Structure
```
App.js                 fonts + providers
src/api/               axios client, auth, products
src/context/           Auth, Products, Cart state
src/components/        Button, TextField, ProductCard, Chip, Rating, StateViews, Toast, ...
src/screens/           Login, Register, Products, ProductDetails, Cart, Account
src/navigation/        AppNavigator
src/utils/             cart logic, catalog filters, validation, jwt, format
tests/                 unit + contract stub
```

## Not included
No checkout/orders (not in TP 5 and no backend endpoint), no wishlist, no create/edit/delete products (those protected endpoints exist but the website has no UI for them either).
