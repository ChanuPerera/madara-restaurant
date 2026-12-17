# Decorate the Christmas Tree – promo campaign (Dec 2026)

A 3D Christmas tree section sits right after the homepage hero, during the festive season only
(1 Dec – 6 Jan, same switch as the other festive decorations).

1. The visitor signs in with Google (Firebase Authentication, popup).
2. They pick **one** decoration (red/gold bauble, star, bell, candy cane, gift box) and tap the tree
   (or the snow, for a gift) to place it.
3. One atomic Firestore write hangs the decoration on the shared tree **and** issues a promo code
   such as `XMAS26-7KQ4PZ`.
4. The code is valid on **24 Dec 2026 only**, for **food bought in store**, and expires
   **25 Dec 2026 00:01 Sri Lanka time**. Staff check and redeem codes in the CMS → **Promos** tab.

After 25 Dec 00:01 the tree stays visible (read-only) until the season ends on 7 Jan.

## Data (Firestore project `madara-40289`)

| Path | Who can read | Contents |
| --- | --- | --- |
| `xmas_tree/2026` | everyone | `{ enabled, ornaments: [{ k, t, p: [x,y,z], n }] }`: the CMS on/off switch, plus decoration type, position, optional first name. No emails, no codes. One read per visitor. |
| `xmas_promos/{uid}` | the owner + CMS staff | `uid, email, name, code, decoration, ornamentKey, season, status, createdAt, expiresAt` (+ `redeemedAt`, `redeemedBy` set by staff) |

**One code per Gmail is enforced by the security rules, not only by the UI.** The promo document id is
the Google account's uid and can only be *created*, never overwritten. A tree append is accepted only
in the same write that creates that promo document. The rules live in
`Madara-CMS/firestore.rules` and were tested in the Firestore emulator (53 cases, all passing).

## On/off switch (CMS → Promos)

The whole section is controlled by `xmas_tree/2026.enabled`, set with the switch at the top of the CMS
**Promos** page.

- **ON:** the section shows on the homepage (still only between 1 Dec and 7 Jan, Sri Lanka time).
- **OFF, missing, or unreadable:** the section is not rendered at all, and its code is not downloaded.
- The security rules also refuse new decorations and new promo codes while it is OFF. Codes already
  issued stay valid and can still be redeemed.
- Visitors pick up a change on their next page load.
- The website's check is the same single read that loads the decorations, so it adds no extra cost.

## Go-live checklist (in this order)

1. **Firestore rules.** In `Madara-CMS/firestore.rules`, replace
   `replace-with-staff-login@madararestaurant.com` in `isStaff()` with the real CMS login email(s).
   Compare with the rules currently in the Firebase Console (Firestore → Rules) to make sure nothing the
   current rules allow is lost, then publish
   (`npx firebase-tools deploy --only firestore:rules` from `Madara-CMS`, or paste into the console).
   *Why first:* once Google sign-in is on, any member of the public counts as "signed in". If the
   current rules allow CMS writes for any signed-in user, customers could edit the menu.
2. **Enable Google sign-in.** Firebase Console → Authentication → Sign-in method → Google → Enable
   (set the support email).
3. **Authorized domains.** Authentication → Settings → Authorized domains: make sure
   `madararestaurant.com` and `www.madararestaurant.com` (and any Vercel preview domain you test on)
   are listed.
4. Deploy the website and the CMS.
5. **Turn the switch ON** in CMS → Promos. It starts OFF, so nothing shows until staff turn it on.

Until step 1 is done the section still renders, but shows "0 decorations" (Firestore refuses the
read with a 403 that the page handles).

## Things to confirm

- **The offer itself.** The site says **"10% off your food bill"**. That figure is a placeholder; set
  the real offer in `src/lib/xmasTree.ts` (`XMAS_PROMO_OFFER`, English + Sinhala).
- **Any Google account is accepted** (gmail.com and Google Workspace addresses alike), as long as the
  email is verified by Google. One person with several Google accounts can get several codes; that is
  inherent to "one per Gmail".
- **Names on the tree.** By default the visitor's first name is shown when someone hovers their
  decoration. They can untick "Show my first name on the tree".

## Changing dates or the code format

The expiry and code format are written in three places that must match:

- website `src/lib/xmasTree.ts` (`XMAS_PROMO_EXPIRES_AT`, `XMAS_PROMO_VALID_FROM`, `generatePromoCode`)
- `Madara-CMS/firestore.rules` (`xmasExpiry()`: epoch ms; the `^XMAS26-…` regex; `season == '2026'`)
- `Madara-CMS/src/pages/PromosPage.tsx` (`VALID_FROM`, `EXPIRES_AT`)

## Local QA against the Firebase emulators

```bash
# Madara-CMS: start Firestore (:8089) + Auth (:9099) emulators (needs Java 21)
#   add "emulators": {"firestore": {"port": 8089}, "auth": {"port": 9099}} to firebase.json first
npx firebase-tools emulators:start --only firestore,auth --project madara-40289

# website: the build talks to the emulators and exposes a fake Google sign-in
NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run build && npx serve out
#   in the browser console: await __xmasTreeQA.signIn("someone@gmail.com", "Some One")

# CMS: create a staff user in the Auth emulator, then
VITE_FIREBASE_EMULATORS=1 npm run dev
```

The emulator switches are inlined at build time, so normal builds contain none of this code.

## Performance

- The section's code, three.js (~150 KB gzipped) and Firebase Auth are downloaded only when the
  visitor scrolls within 200 px of the tree, and never outside the festive season. Homepage first-load
  JS is unchanged (10.9 kB page / 199 kB total).
- Every visitor decoration of one type is a single instanced draw call; fairy lights are one point
  cloud; the render loop stops when the tree is off screen or the tab is hidden; reduced-motion users
  get no auto-rotation or twinkle.
