# St. Pete Pelicans — Sponsorship Website Gap Audit

**Audit date:** 2026-07-13
**Auditor:** Claude Code (read-only inspection — no material changes were made)
**Scope:** Sponsorship & fundraising website experience vs. the supplied requirements.

> **No code was changed for this audit.** Small fixes are proposed with the affected
> file and recommended solution, but nothing was modified. Create a git commit/backup of
> any site before approved changes are applied.

---

## Executive Summary

**Overall launch readiness: NOT READY — do not send the sponsor email yet.**

The single most important finding: **there are two different St. Pete Pelicans websites in
the codebase, with different branding, different sponsorship tiers, and different payment
processors.** Sponsors could land on either and see conflicting information.

| | **Site A — `~/st-pete-pelicans-site`** | **Site B — `~/st-pete-pelicans-national`** |
|---|---|---|
| Purpose | Organization site (whole club) | The 12U National **team** site (built for sponsorship) |
| Branding | Navy `#001f3f` / Gold `#FFA500` | Cream/ink/blue (the flyer brand) |
| Payments | **Stripe — stubbed, non-functional** (`alert()` placeholder, fake price IDs) | **Givebutter** — real link to `givebutter.com/StPetePelicans` |
| Sponsor tiers | Gold $5,000 / Silver $2,500 / Bronze $1,000 | Community $100 / Single $250 / Double $500 / Triple $1,000 / Home Run $2,500+ |
| 501(c)(3) / EIN / Parent Booster | None | Present (tax box) |
| Social links | Placeholder (`instagram.com`, `facebook.com`) | Real handles |
| Deployed / live URL | `vercel.json` present — **deployment status unconfirmed** | **Not deployed** — no live URL yet |

**Site B (the team site) is the intended sponsorship experience** and is the primary subject
of this audit. It is well-branded and has the real Givebutter link, real socials, and correct
nonprofit language — but it is **not deployed**, its **schedule/scores/news are sample
(fake) data**, and it is **missing the packet download, check-payment instructions, sponsor
levels that match your spec, and a rendered sponsor wall.**

**Neither site's tiers match the required 5-level structure** (The Single $250 → Championship
Partner $5,000+). There are currently **four different tier structures** across the project.

**Bottom line:** roughly **8 launch-blocking items** must be resolved before outreach. Most
are content/config/deployment tasks, not deep rebuilds.

---

## Launch-Blocking Issues (fix before the HTML email is sent)

1. **Two conflicting sites / no single canonical sponsorship URL.** Decide which site is THE
   sponsorship destination. If Site A is publicly deployed, its stubbed Stripe checkout,
   Gold/Silver/Bronze tiers, and placeholder socials directly contradict the Givebutter flow.
   *Files: whole of both repos; `st-pete-pelicans-site/src/app/payments/page.tsx`.*

2. **Team site is not deployed.** The email references a website, a sponsorship landing page,
   and a packet PDF — none of which have live URLs. Only the Givebutter link resolves today.
   *Action: deploy Site B (e.g., Netlify) and capture the final URLs.*

3. **Sponsorship tiers are inconsistent everywhere and do not match your spec.** Four different
   structures exist (see Sponsorship-Level Comparison). Standardize on the required 5 levels
   across the site, the email, the packet, and Givebutter.
   *Files: `st-pete-pelicans-national/data/sponsors.json`; `st-pete-pelicans-site/content/pricing.json`; the sponsor email templates; Givebutter config.*

4. **No sponsorship packet is hosted or integrated.** A packet exists on disk
   (`Desktop/St Pete Pelicans/St_Pete_Pelicans_Sponsorship_Suite/Local_Business_Sponsorship_Packet.pdf`)
   but it is not on any website, not named `St-Pete-Pelicans-Sponsorship-Packet.pdf`, and its
   tiers are from an older structure. The email's packet-download link cannot be fulfilled.

5. **Sample/fake schedule, scores, and news on the team site.** `data/schedule.json` and
   `data/news.json` contain invented opponents and results (e.g., "W 11-3 vs Sarasota Heat").
   The season record/win-% strip is computed from this fake data. Publishing fabricated results
   is a credibility and trust risk. **Replace with real data or hide those sections before launch.**

6. **No check-payment instructions anywhere** (site, packet, or email). Requirement calls for
   payee name, mailing instructions, memo guidance, who to notify, and how the receipt/logo
   flow works. Currently missing entirely.

7. **Givebutter tax-receipt / 501(c)(3) verification is still pending.** Per prior work, the
   Tax Deductibility setting had not appeared, meaning receipts may not yet carry EIN/
   deductibility language. Don't send broadly until a $1 test confirms a proper receipt.
   *External (Givebutter dashboard), not code.*

8. **Public EIN display needs confirmation.** The team site hard-codes EIN `42-3364995` in the
   tax box (`app.js` → `renderSponsors`). Confirm Parent Booster USA is comfortable with the
   EIN shown publicly; if not, remove it and offer it on request instead.

---

## High-Priority Improvements (soon; may not block launch)

- **Sponsor recognition wall is not rendered.** `data/sponsors.json` has a `currentSponsors`
  array, but `app.js` never displays it (only tiers + tax box render). No sponsor logos, links,
  or alt text yet. *File: `st-pete-pelicans-national/app.js` (`renderSponsors`), `index.html` (add a container).*
- **No social-share (Open Graph / Twitter) metadata or preview image** on the team site
  `<head>`. Links shared to Facebook/Instagram/text will show no title card or image.
  *File: `st-pete-pelicans-national/index.html`.*
- **No "custom sponsorship" or "in-kind" messaging on the site.** The email mentions custom
  options; the site sponsor section does not. Add a line + contact path.
- **Contact identity is inconsistent across properties.** Org site uses
  `thenestbattingcages@gmail.com` / `727-338-4497` / `stpetersburgpelicans.com`; sponsorship
  materials use `stpetepelicans12@gmail.com` / `(612) 964-8514` / Givebutter. Pick the sponsor-
  facing contact and use it consistently.
- **No privacy policy or terms page** on either site (requirement lists these as expected for
  credibility). At minimum add a short privacy statement.
- **Email is missing a packet link and a check-payment line.** The current sponsor email has the
  Givebutter button, socials, contact, and tax box, but no packet download and no check option.
- **No stated method to request nonprofit documentation** (e.g., "reply to request our Parent
  Booster USA group-exemption letter").
- **Broken/placeholder items on the org site** (if it is live): footer links to `/parents`
  which has no page; social links point to bare `instagram.com`/`facebook.com`; Stripe checkout
  is an `alert()` stub. *File: `st-pete-pelicans-site/src/components/Footer.tsx`, `content/settings.json`, `src/app/payments/page.tsx`.*

---

## Future Enhancements (can wait)

- Consolidate the two sites (or clearly cross-link org ↔ team).
- Sponsor logos with automatic alt text and responsive sizing on the wall.
- Google Sheet → website sync for scores/roster/sponsors.
- Automated schedule/results feed (e.g., GameChanger) instead of manual JSON.
- Photo gallery, individual player pages.
- Connect a real domain (e.g., `stpetepelicans.org`).
- Replace the external Google Fonts dependency with self-hosted fonts for reliability.
- *(A promotional/team video is explicitly NOT a launch requirement.)*

---

## Existing Features That Are Ready (team site, Site B)

- ✅ Clear, on-brand sponsorship section with headline "Sponsor the Team."
- ✅ Brief team explanation + "what funds support" copy.
- ✅ Real **Givebutter** button wired to `https://givebutter.com/StPetePelicans` (verified live).
- ✅ Real **Instagram** (`/stpetepelicans12u`) and **Facebook** links.
- ✅ Correct nonprofit language: 501(c)(3) via Parent Booster USA group exemption, with a proper
  disclaimer ("to the extent allowed by law… consult your tax advisor"). **Does not over-promise
  full deductibility** — good.
- ✅ Contact block (name, email, phone, mailing address).
- ✅ Mobile-responsive layout (verified: breakpoints in `styles.css`, mobile nav).
- ✅ Credibility indicators: season record strip, roster with real Spring 2026 stats, team leaders.
- ✅ Runs clean locally — no console errors observed; all sections render.
- ✅ Editable, maintainable **data structure** (`data/*.json`) — good foundation for sponsor data.

---

## Page-by-Page Findings

### Site B — Team Site (`~/st-pete-pelicans-national`, single-page)
- **Hero:** ✅ on-brand, logo, campaign, CTAs (Sponsor / Schedule). No OG image for sharing.
- **Season snapshot:** ⚠️ computed from **fake** games — misleading until real data is entered.
- **Schedule & Results:** ⚠️ sample opponents/scores. Replace or hide before launch.
- **Team / Roster:** ✅ real players/stats; note "stats from most recent season on file."
- **News:** ⚠️ sample posts. Replace with real updates or hide.
- **Sponsors:** ⚠️ tiers don't match spec; no packet; no check option; no custom/in-kind; sponsor
  wall data exists but isn't rendered. Tax box ✅.
- **Follow & Contact:** ✅ real socials + contact.
- **`<head>`/SEO:** ⚠️ has title + description; **missing OG/Twitter tags + preview image**.

### Site A — Org Site (`~/st-pete-pelicans-site`, multi-page Next.js)
- **/payments:** ❌ Stripe checkout is a placeholder `alert()`; fake price IDs; Gold/Silver/Bronze
  tiers conflict with sponsorship spec. Not a usable sponsorship path.
- **/contact:** ✅ has a "Sponsorship Opportunity" form option; form submission wiring unverified.
- **Footer:** ❌ `/parents` link has no page; ⚠️ placeholder social URLs.
- **Metadata (`layout.tsx`):** ✅ title/description/keywords/OG/Twitter present, but **OG/Twitter
  image not set** (card marked `summary_large_image` with no image).
- **Branding/contact:** navy/gold; `thenestbattingcages@gmail.com`; domain `stpetersburgpelicans.com`
  — all inconsistent with the sponsorship identity.

---

## Sponsorship-Level Comparison

**Required spec vs. what each source currently shows:**

| Required level | Team Site (Site B) | Org Site (Site A) | Sponsor Email | Suite packet (disk) |
|---|---|---|---|---|
| **The Single — $250** | "Single Sponsor" $250 | — | "Single" $250 | Single $250 |
| **The Double — $500** | "Double Sponsor" $500 | — | "Double" $500 | Double $500 |
| **The Triple — $1,000** | "Triple Sponsor" $1,000 | Bronze $1,000 | "Triple" $1,000 | Triple $1,000 |
| **The Grand Slam — $2,500** | "Home Run Sponsor" $2,500+ | Silver $2,500 | "Home Run" $2,500+ | Home Run $2,500 |
| **Championship Partner — $5,000+** | ❌ missing | Gold $5,000 | ❌ missing | Grand Slam $5,000 |
| *(extra / non-spec)* | Community Supporter $100 | — | Community Supporter $100 | MVP $10k, Friend (any) |

**Findings:**
- ❌ **No source matches the required 5-level structure.** Names, the top tier, and the extra
  $100 tier all differ.
- ❌ **"Grand Slam" collides:** required uses it for $2,500; the suite packet uses it for $5,000.
- ❌ **Championship Partner ($5,000+) is absent** from the team site and email.
- ⚠️ **Benefits per level** in `sponsors.json` are one-line summaries and do **not** match the
  detailed benefit lists in your spec (certificates, banner placement, spotlights, etc.).
- ❌ **Custom & in-kind** options are not presented on either site's sponsorship UI.

**Recommendation:** adopt the required 5 levels as the single source of truth and reconcile
`data/sponsors.json`, the email templates, the packet, and Givebutter to match. (Decide whether
to keep the $100 "Community Supporter" as an explicit add-on below The Single.)

---

## Link and Call-to-Action Audit

### Team site (Site B)
| Element | Destination | Status |
|---|---|---|
| Nav "Sponsor" button | `givebutter.com/StPetePelicans` | ✅ works (verified live) |
| Hero "Sponsor the Team" | `givebutter.com/StPetePelicans` | ✅ works |
| Hero "Schedule & Results" | `#schedule` anchor | ✅ works |
| Sponsors "Sponsor the Team" | `givebutter.com/StPetePelicans` | ✅ works |
| Instagram | `instagram.com/stpetepelicans12u` | ✅ works |
| Facebook | `facebook.com/61585896046016` | ✅ works |
| Contact email | `mailto:stpetepelicans12@gmail.com` | ✅ works |
| Sponsorship packet download | — | ❌ **does not exist** |
| Check-payment info | — | ❌ **does not exist** |
| Sponsor logo links (wall) | — | ❌ **not rendered** |

### Org site (Site A)
| Element | Destination | Status |
|---|---|---|
| Payments "Become a Sponsor" | Stripe (placeholder) | ❌ `alert()` stub, no real checkout |
| Footer Instagram/Facebook | `instagram.com` / `facebook.com` | ❌ placeholder |
| Footer "Parents" | `/parents` | ❌ no such page (broken) |

---

## Missing Content and Assets

- ❌ Hosted **sponsorship packet PDF** named `St-Pete-Pelicans-Sponsorship-Packet.pdf` with
  current tiers, payment (online + check) instructions, nonprofit info, contact, and a QR/link
  to Givebutter. *(A packet exists on disk but is outdated, mis-named, and not integrated.)*
- ❌ **Check-payment instructions** (payee, mailing address, memo line, who to notify, logo/receipt flow).
- ❌ **Sponsor wall rendering** + at least one real or placeholder sponsor entry with logo + alt text.
- ❌ **Open Graph / Twitter preview image** (e.g., reuse `assets/banner.png` 1200×620) + tags.
- ❌ **Custom / in-kind sponsorship** copy + contact CTA.
- ❌ **Privacy policy** (and optionally terms).
- ❌ **Real schedule / results / news** to replace sample data.
- ⚠️ **Live URLs** for homepage, landing page, and packet (site not deployed).
- ⚠️ `assets/banner.png` exists but is unused on the page (candidate for OG image).

---

## Payment and Fulfillment Gaps

**Givebutter (online path):**
- ✅ Link is correct and live.
- ⚠️ **Cannot verify from code** whether the Givebutter form collects: sponsorship level,
  business name, logo (or logo-submission instructions), website URL, contact name/email, and
  whether the optional processing-fee/tip setting is understood by sponsors. **Verify in the
  Givebutter dashboard.**
- ⚠️ **Tax-deductible receipts pending verification** (fiscally-sponsored nonprofit review). Run a
  $1 test to confirm the receipt carries EIN + disclaimer before broad outreach.
- ✅ Site language does **not** over-promise full deductibility.

**Check path:** ❌ entirely missing (see above).

**Fulfillment — what will be collected vs. still-manual:**

| Needed after a sponsor pays | Collected by Givebutter? | Gap |
|---|---|---|
| Business name | Likely (name field) | Confirm |
| Contact name / email | Yes (donor info) | — |
| Amount / date / method | Yes | — |
| Sponsorship level | Only if a field/amount maps to it | ⚠️ add a level question |
| Business **logo** | ❌ No | Must collect manually (email/form) |
| Business **website URL** | ❌ Usually no | Must collect manually |
| Social handles | ❌ No | Manual |
| Preferred public name + **permission to publish logo** | ❌ No | Manual — important for recognition |
| Special recognition notes | ❌ No | Manual |
| Receipt status / benefit-fulfillment status | Receipt: yes; fulfillment tracking: no | Track in your sponsor sheet |

**Recommendation:** add a short **post-sponsorship intake form** (Google Form) for logo, URL,
preferred name, and logo-publish permission, and track fulfillment in the existing sponsor
tracking spreadsheet. Link that form from the Givebutter confirmation and the thank-you email.

---

## Recommended Final HTML Email Links

| Link in email | Final URL | Status |
|---|---|---|
| Website homepage | `https://[PLACEHOLDER — deploy Site B]/` | ⚠️ not deployed |
| Sponsorship landing page | `https://[PLACEHOLDER]/#sponsors` (or a `/sponsor` page) | ⚠️ not deployed |
| Givebutter payment page | `https://givebutter.com/StPetePelicans` | ✅ ready |
| Sponsorship packet PDF | `https://[PLACEHOLDER]/St-Pete-Pelicans-Sponsorship-Packet.pdf` | ❌ not hosted |
| Instagram | `https://www.instagram.com/stpetepelicans12u` | ✅ ready |
| Facebook | `https://www.facebook.com/61585896046016` | ✅ ready |
| Contact email | `mailto:stpetepelicans12@gmail.com` | ✅ ready |
| Nonprofit-document request | `[PLACEHOLDER — "reply to request our Parent Booster USA group-exemption letter"]` | ❌ define process |

> The current sponsor email only contains the Givebutter button, socials, contact, and tax box.
> Once the site is deployed and the packet is hosted, add the website, landing, packet, and
> check-payment references.

---

## Final Pre-Launch Checklist

### Must complete before outreach
- [ ] Decide the **one** canonical sponsorship destination (recommend deploying Site B).
- [ ] **Standardize sponsorship tiers** to the required 5 levels across site, email, packet, Givebutter.
- [ ] **Deploy the team site** and capture live URLs (homepage, `#sponsors`, packet).
- [ ] **Host the sponsorship packet** as `St-Pete-Pelicans-Sponsorship-Packet.pdf` with current
      tiers, online + check payment, nonprofit info, contact, and a Givebutter QR/link.
- [ ] **Replace or hide** the sample schedule/scores/news (no fabricated results live).
- [ ] Add **check-payment instructions** (site + packet + email).
- [ ] **Confirm Givebutter tax-receipt/501(c)(3) verification** and run a $1 receipt test.
- [ ] **Confirm public EIN display** is approved by Parent Booster USA (or move to on-request).
- [ ] If Site A is public: deconflict it (fix stubbed Stripe, placeholder socials, broken `/parents`)
      or point it clearly to the sponsorship site.
- [ ] Reconcile the **contact identity** (which email/phone/domain sponsors should see).

### Should complete within 30 days
- [ ] Render the **sponsor recognition wall** (`currentSponsors`) with logos, links, alt text.
- [ ] Add **Open Graph/Twitter** tags + preview image (reuse `banner.png`).
- [ ] Add **custom / in-kind** sponsorship messaging + CTA.
- [ ] Add a **post-sponsorship intake form** (logo, URL, preferred name, publish permission).
- [ ] Add a short **privacy policy**; define the **nonprofit-document request** method.
- [ ] Enter the **real season schedule** and start posting real news.

### Optional future enhancements
- [ ] Consolidate/cross-link the two sites.
- [ ] Sheet→site sync; automated schedule feed; photo gallery; player pages.
- [ ] Self-host fonts; connect a real domain.

---

## Update Log — 2026-07-13 (approved changes applied to the team site)

Backed up first (git commit `1345de8`). Completed:
- ✅ **5 sponsorship levels** implemented to spec (The Single → Championship Partner $5,000+)
  with full benefit lists, on the site (`data/sponsors.json` + rendering), the **email**
  templates, and the **packet**. Custom + in-kind added.
- ✅ **Sponsorship packet built & hosted:** `St-Pete-Pelicans-Sponsorship-Packet.pdf`
  (4-page branded PDF: cover, about/funds, the 5 levels, online+check payment with a
  Givebutter **QR**, nonprofit info, contact). Site has a **Download** button (verified 200).
- ✅ **Fake schedule/scores/news hidden** behind `team.json → seasonLive:false` (kept, not
  deleted; flips back on when real data is entered).
- ✅ **Check-payment path** added to the site, the packet, and the email (payee, mailing
  address, memo, notify, logo, receipt).
- ✅ **Givebutter setup guide** written (`GIVEBUTTER_SETUP.md`) — 5 levels as amounts +
  fields to collect + fee/receipt settings (for you to apply in the dashboard).

Still open (unchanged by this pass): deploy the site to a live URL; add the live
website/packet URLs to the email; complete Givebutter 501(c)(3) verification + $1 receipt
test; confirm public EIN display with Parent Booster USA; decide the org-site (Site A) fate;
render the sponsor wall; add OG/social-share tags. The `[confirm exact payee]` note in the
packet/check block must be verified before wide distribution.

---

## Constraints Honored
- No website was rebuilt, redesigned, or re-branded.
- No functionality was removed; no payment settings modified.
- No private financial information published; no nonprofit facts invented (placeholders used).
- No broad code changes made — proposed fixes include the file and recommended solution.
- A promotional video is **not** treated as a launch requirement.
