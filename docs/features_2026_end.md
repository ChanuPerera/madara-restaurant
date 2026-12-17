# features_2026_end: Festive season backlog

Ideas proposed for the Christmas 2026 → New Year 2027 season that were **not** built in the
first festive release. Pick them up later (they also adapt well to Avurudu in April).

## Already shipped (christmas_2026 branch), for reference

- Santa hat on the logo (`ModernNavbar`, classic `Navbar`), festive favicon (`public/icon-festive.svg`)
- Gold-foil shimmer on accent headings (`html.festive` + `.text-gradient-gold`/`.text-gradient-orange`/`.festive-foil`)
- Site-wide snowfall using the real snowflake artwork (`src/assets/seasonal/christmas/snowflake.webp`)
- Santa's sleigh riding right to left along the bottom of the screen every 22-38 s, dropping glowing
  golden stars that fade out after 3 s (`FestiveSky.tsx`)
- Removed after review: hero-only snowfall, twinkling fairy lights under the navbar
- Countdown to Christmas Eve → New Year, fireworks burst at New Year midnight (Sri Lanka time)
- Steam rising from the hero dish (year-round)

How it is switched on: `src/lib/festive.ts`. Automatically active **1 Dec to 6 Jan** (Asia/Colombo),
override with `NEXT_PUBLIC_FESTIVE=on|off`. QA query params: `?festive=on`,
`?festive_now=2026-12-31T23:59:50+05:30`, `?fireworks=1`, `?santa=1`.

---

## 1. Seasonal theme layer (foundation)

- **Firestore-driven toggle**: a `config/seasonal` doc such as
  `{ active: true, theme: "christmas", until: "2027-01-06" }`, so the team can switch the festive
  look on/off or change the theme without a redeploy (currently date-based + env var only).
- **Festive palette overlay**: CSS variables (deep green `#14532d`, cranberry `#9f1239`, gold `#ca8a04`)
  layered over `modern-light` and `classic-dark` instead of a third full theme.
- **Holly sprig** variant as an alternative to the Santa hat.

## 2. Christmas / New Year's Eve dinner page (highest ROI)

- Route like `/christmas/` or `/new-year/`: set menu, price per pax, seating time slots.
- WhatsApp "Reserve" CTA with a pre-filled message (date, pax, slot).
- `Event` JSON-LD schema to rank for "christmas dinner near me / Homagama".
- Ship at least a week before the date so Google can index it.

## 3. Festive catering packages

- "Seasonal" filter in `CateringMenuExplorer` (office year-end parties, family Christmas lunches).
- Pre-select a "Christmas Party" package in `ModernQuickQuote`.

## 4. Holiday offers in `OfferBannerSlider`

- New festive slides (component already supports promo codes and a `Gift` icon).
- Load slides from Firestore so offers change without a deploy.

## 5. Advent "daily deal" calendar

- 24 doors; only today's door opens (date-gated client side), deals loaded from Firestore.
- Door-open reveal animation; shareable for social. A shorter "12 days of Madara" variant also works.

## 6. Gift vouchers

- "Buy a Madara gift voucher" flow via WhatsApp.
- Animated voucher card that can be downloaded / shared as an image.

## 7. Holiday opening-hours banner

- Clear notice for special hours / closures on 24, 25 and 31 Dec (the classic theme already has an
  announcement bar; the modern theme needs one).

## 8. Reuse for Avurudu (April)

- Same seasonal layer with a Sinhala & Tamil New Year theme (kokis/kevum motifs, auspicious-time
  countdown) so the work pays off twice a year.

## Performance guardrails (keep these for any of the above)

- No large CSS `blur()` / `backdrop-filter` on big areas (slow on iOS Safari).
- Animate only `transform` / `opacity`; one `<canvas>` instead of many DOM particles.
- Pause animations off-screen / in hidden tabs; respect `prefers-reduced-motion`.
- Lazy-load anything heavy (see `fireworks.ts`, which is imported only when it plays).
- Re-check mobile Lighthouse (baseline after `perf_optimize`: 82) before merging.
