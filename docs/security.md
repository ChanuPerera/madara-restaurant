# Website security notes

The full runbook (console steps, staff management) lives in the CMS repo: `docs/security.md`.

## Headers (`vercel.json`)

- **Content-Security-Policy** on every page except `/__/auth/*` (Firebase's sign-in pages, proxied
  from `madara-40289.firebaseapp.com`). Allowed third parties: Firebase/Google APIs, Google sign-in
  (`apis.google.com`), reCAPTCHA (App Check), Google Maps embeds, images from any `https:` source.
  `script-src` keeps `'unsafe-inline'` because the static export inlines Next.js bootstrap scripts.
- **Permissions-Policy** turns off camera, microphone, location, payment and sensors.
- **HSTS** with `includeSubDomains`; **COOP** `same-origin-allow-popups` (Google sign-in popup).

Adding a new script, iframe, font host or API? Add its origin to the CSP in `vercel.json`,
or the browser will block it.

## Firebase App Check

Loaded only with the Christmas tree (`src/components/festive/xmas-tree/treeApi.ts`), so the rest
of the site never downloads reCAPTCHA. Off until `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` is set on Vercel.
The reCAPTCHA badge is hidden (`globals.css`); the tree's sign-in card shows Google's notice instead.
Only **Authentication** should be enforced in App Check; menu pages read Firestore without it.

## Dependencies

Next.js 15.5.31 (patched). Remaining audit items need major upgrades (Next 16, Firebase 13) and
don't affect the browser: PostCSS inside Next (build-time only) and gRPC (server-only Firestore).
