# Expert review of irongangfit.com (December 7, 2026)

Lenses: Bryan Eisenberg (conversion), Alex Hormozi (offer), Jonathan Goodman (fitness coach funnel), Nick Babich (UX), Brian Dean (SEO).
Pages: home, apply, kgp, guides, card, kgp-card, contact, faqs, merch, iron-gang-card, assetlibrary.
Read-only review. The top findings below were re-checked against the live site and the code.

---

## Part 1. Fix in Squarespace settings (only you can do these, about 45 minutes total)

| # | Priority | Problem | Where to fix |
|---|---|---|---|
| 1 | High | Squarespace tells Google the site is named **"Your Site Title"**. No business name, address or phone in the structured data. | Settings > Website > Site name = Iron Gang Fitness. Settings > Business Information: name, address, phone, hours exactly as on your Google Business Profile. |
| 2 | High | **Every page's title is just "Iron Gang Fitness"**, and /apply, /guides, /contact, /faqs, /merch have no search description. | Each page > gear icon > SEO. Text in the table below. |
| 3 | High | **/faqs is the untouched template**: four "This is a frequently asked question?" / "It all begins with an idea" entries, and Google can index it. | Replace with the Apply page FAQs, or disable the page. |
| 4 | High | **/contact is a dead end**: "Contact us.", email, Facebook, Instagram. No Apply button, phone or location. Its Instagram link is @josh_gangaware; every other page uses @irongangfitness. | Add: "The fastest way to start is the application. Josh reads every one and answers within two business days." + Apply button + Elev8tion Fitness, Boca Raton. Pick one Instagram handle. |
| 5 | Medium | **/home duplicates the homepage**, and the sitemap lists /home but not /. | Settings > Developer Tools > URL Mappings: `/home -> / 301` (or delete /home once / is the home page). |
| 6 | Medium | **Blank or utility pages are public and in the sitemap**: /iron-gang-card (empty), /assetlibrary. | 301 /iron-gang-card to /card. Hide /assetlibrary from search. Also hide /card and /kgp-card from search (thin pages). |
| 7 | Medium | **Merch**: template copy ("handpicked pieces that bring new energy to your space"), no link to coaching, ~40 product pages with no description, 150+ images with no alt text. | Change the intro to "Gear from the gym. Want the coaching too?" + Apply link. Either add descriptions and alt text, or hide product pages from search. |
| 8 | Medium | **Social share images** missing on /apply and /guides; on / it's the transparent logo. | Each page > Social Image: a 1200x630 photo of you coaching. KGP hero for /kgp. |
| 9 | Low | The native Squarespace header shows only Home, Login, Account. | Add Apply to the native navigation. |

### Proposed titles and descriptions

| Page | SEO title | Description |
|---|---|---|
| / | Boca Raton Strength Coach for Former Athletes \| Iron Gang | Strength coaching in Boca Raton for former athletes training around back, shoulder or knee pain. In person at Elev8tion Fitness, hybrid or online. |
| /apply | Apply for Strength Coaching in Boca Raton \| Iron Gang | Tell Coach Josh what hurts, what you have tried and how much time you have. He reads every application and replies within two business days. |
| /kgp | Golf Fitness in Boca Raton \| Killer Golf Performance | Strength and mobility training for golfers in Boca Raton. We assess how you move, then train rotation, power and durability. No swing lessons. |
| /guides | Free Low Back and Shoulder Guides \| Iron Gang Fitness | Free guides from a Boca Raton strength coach for a low back that locks up or a shoulder that won't press overhead. Pick one and get it by email. |
| /contact | Contact Iron Gang Fitness \| Strength Coach in Boca Raton | Reach Iron Gang Fitness in Boca Raton. Coach Josh Gangaware trains clients at Elev8tion Fitness and online. Email, text or apply for coaching. |
| /faqs | Strength Coaching FAQs \| Iron Gang Fitness, Boca Raton | How coaching works at Iron Gang Fitness in Boca Raton: who it's for, training around pain, in person and online options, and how to start. |
| /merch | Iron Gang Fitness Merch and Apparel | Shirts, hats and gear from Iron Gang Fitness, a strength coaching gym in Boca Raton, FL. |

---

## Part 2. Fix in the site code (I can do these)

### High
1. **No way around the site** (Babich, Goodman). Every custom header has only "Apply"; Home and Apply footers link only "Home". No page links to /kgp, /guides (except its own), /faqs, /contact or /merch. Fix: one shared footer on every page (Home, Apply, Free Guides, Golf, FAQs, Merch, Contact) and a small "Free guides" link next to Apply in the header.
2. **No option for visitors who aren't ready** (Goodman). Home's four "Where does it hurt?" cards all go to /apply; the free guides are never mentioned on Home or Apply. Fix: Shoulders and Low back cards go to the free guides; Knees and Nothing hurts stay on /apply. Add "Not ready to apply? Start with a free guide" under Home's final button and on Apply's thank-you screen (which currently sends people to Instagram).
3. **KGP never shows the coach** (Eisenberg). "Josh" appears 0 times on /kgp: no photo, credentials or reviews. Fix: coach strip before the booking section: name, M.S. Exercise Science, 17 years coaching, 30+ five-star Google reviews (linked).
4. **Lead source is thrown away** (Eisenberg). The business card links `/apply?utm_source=vcard`, but the Apply form tags every lead "website-apply". Fix: read utm_source and send it to MailerLite, so you can see which channel brings applications.
5. **The trial is only on Apply** (Hormozi). Home's final ask says nothing about the refundable trial, your strongest risk reversal. Fix: one line under Home's final button.

### Medium
6. **Apply: form is several screens down and the hero has no button.** Add "Start the application" that jumps to the form.
7. **Apply: required vs optional fields look the same.** Phone, goal, tried, experience and days are optional; nothing says so. Add "(optional)".
8. **Guides: nothing says what's inside.** Add format, length and author on each card, plus "You'll also get a few short emails from Josh. Unsubscribe anytime." (only if that's true).
9. **KGP: two equal buttons compete** ("See the details" and "Book an assessment"). Make Book the only filled button. Also: assessment price and refund terms aren't shown at the booking point.
10. **KGP card says "In person or virtual"**, but KGP sells in person and hybrid. Change to "In person or hybrid".
11. **Keyword signals** (Dean). Home's headline area never says "strength coach" or "Boca Raton"; KGP's never says "golf fitness Boca Raton". Fix the eyebrow lines above the headlines. Use www links (KGP links to irongangfit.com without www).
12. **Dashes and promise-like lines in Home and Apply copy** (19 visible dashes on Home). Two lines read as promises: "The fastest way to fix something that has not responded to anything else" and "the reason the heavy work stops hurting".

### Low
13. Home carries an old unused copy of the Apply form code. Remove it so the two can't drift apart.
14. Testimonial captions just say "Client testimonial". Add first name and problem, **only with the client's OK**.
15. Online coaching has no stated trial terms. Add one line, or leave it intentionally.

---

## Part 3. Outside the website
- **Guide follow-up emails** (Goodman). There's no evidence of a follow-up sequence after a guide download that asks for the application. KGP has one; build the same for back and shoulder (MailerLite).
- **Content that can rank** (Dean): low back pain deadlifting; shoulder pain pressing overhead; personal trainer for back pain in Boca Raton; strength training with bad knees; golf fitness for low back pain. Each should link to /apply and /guides.
- **Not checked**: whether app.irongangfit.com guides link back to /apply after someone enters their email. Worth a look by hand.
