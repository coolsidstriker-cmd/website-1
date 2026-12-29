# NOCTURN storefront (Next.js + Tailwind + Printify)

Streetwear storefront that shows the products from your Printify shop automatically.
Without a token it shows sample products so you can preview the design immediately.

## Run it on Windows
1. Install **Node.js LTS** (20.9 or newer) from https://nodejs.org, then close and reopen your terminal.
2. Open PowerShell inside this folder (in File Explorer click the address bar, type `powershell`, press Enter).
3. `npm install`
4. `npm run setup`  → paste your Printify API token when asked (it creates `.env.local` for you).
   - Token: Printify → Account → Connections → API tokens (permissions: `shops.read`, `products.read`).
   - Or create `.env.local` yourself containing one line: `PRINTIFY_API_TOKEN=your_token_here`
5. `npm run dev` → open http://localhost:3000

After changing `.env.local`, stop the server (Ctrl+C) and run `npm run dev` again.

## Good to know
- Products appear within ~1 minute of being published (visible + at least one enabled variant).
- Check the raw data at http://localhost:3000/api/products
- Rebrand: `lib/site.ts`. Colours/fonts: `app/globals.css`, `app/fonts.ts`.
- Checkout is not connected yet (Printify doesn't take payments) — add Stripe or similar.
- Troubleshooting: `npm.ps1 cannot be loaded` → run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.
  Port in use → `npm run dev -- -p 3001`.
- Never share or commit your token (`.env.local` is git-ignored).

