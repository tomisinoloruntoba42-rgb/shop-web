# Shop web

The customer storefront for your shop API (React + Vite).

## Run it
1. `npm install`
2. Copy `.env.example` to `.env` and set `VITE_STORE_NAME` to your store's name.
3. Start the API (`npm run dev` in the API folder), then run `npm run dev` here.
4. Open http://localhost:5173

## What's in it
- Browse, search, filter by category and price, sort
- Product page with reviews (buyers can post one)
- Cart saved on this device, with prices and stock rechecked against the server
- Sign up, log in and recover passwords through one-time emailed reset links
- Checkout with saved addresses, paying through Paystack
- Order history, order tracking and cancelling unpaid orders
- Address book

## Admin dashboard
Log in with a staff account and choose **Admin** in the header.
- **Orders** (support, admin, super admin): open an order, move it to preparing, shipped and delivered, or refund it
- **Products** (admin, super admin): add, edit, hide and restore products, with price, stock, category and a photo (upload one, or paste a link)
- **Categories** (admin, super admin): add, rename, delete
- **Users** (admin, super admin): search, ban and unban; the super admin can also change roles

What each person sees on screen follows their role, but the API enforces the real rules on every request.

## Putting it online
Build it with `npm run build`. The finished site is the `dist` folder.
Set `VITE_API_URL` (your live API address) and `VITE_STORE_NAME` before building.
The `public/_redirects` file makes page links like /orders/abc work when someone reloads the page on Netlify.
