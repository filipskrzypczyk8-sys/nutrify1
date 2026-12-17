# Nutrify AI

Mobile-first nutrition journal built with React, TypeScript, Vite and Tailwind. It is an installable PWA and works without an account using persistent browser storage.

## Run locally

```bash
npm install
npm run dev
```

Open the displayed local address. Camera access requires HTTPS or localhost. On iPhone, open the deployed HTTPS site in Safari, use **Share → Add to Home Screen**, then launch the installed app. Safari controls the exact zoom and status bar behavior; viewport restrictions cannot override all iOS accessibility settings,

## Current functionality

- Daily and historical food log, six meal sections, portion edits, meal copy, local persistence, favorites and recently used products.
- Product lookup and barcode resolution through Open Food Facts with local barcode response caching. Camera uses Barcode Detection API where available and ZXing otherwise. Manual product entry is available when the catalog has no result.
- Hydration logging, body measurements and nutrition charts based on the saved journal.
- Adult energy estimate using Mifflin–St Jeor. No calorie target or adult BMI formula is applied under age 18.
- Recipe builder and PWA offline app shell.

Food values from Open Food Facts are supplied by its community and can be missing or inaccurate. Missing fields are shown as zero; check the package label. The AI scan UI does not fabricate a result. It requires a server endpoint.

## Supabase persistence and authentication

The app currently stores records in localStorage. To enable account sign-in and cloud sync, implement the auth and synchronization layer using `@supabase/supabase-js`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then run `supabase/schema.sql` in the project SQL editor. Never put a Supabase service-role key in the browser. RLS policies are included to isolate personal rows by `auth.uid()`. Enable account deletion through a server-side function using the Supabase Admin API.

The SQL is a starting schema for the production sync layer, not a claim that cloud sync is already wired into this client.

## AI food analysis

Implement a server route accepting multipart `image`, authenticate the caller, send the image to a vision model using a server-only secret, and validate the response. Return ingredient names, estimated grams, kcal and macros, confidence and an explicit estimate flag. Configure its HTTPS URL as `VITE_AI_ENDPOINT`. The app intentionally does not include model keys or invent a nutritional estimate when the endpoint is absent.

## GitHub Pages

Push this repository to GitHub with default branch `main`, then select **Settings → Pages → GitHub Actions**. The workflow at `.github/workflows/pages.yml` builds and deploys `dist`. For a custom domain or subpath, adjust Vite `base` and the PWA `start_url`/asset paths accordingly.
