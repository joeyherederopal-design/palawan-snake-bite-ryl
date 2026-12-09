# 🐍 Palawan Snake Bite: Report Your Local Experience on Snakes

**RYL** — **R**eport **Y**our **L**ocal Experience on Snakes. An
**offline-first PWA** (installable web app) for snakebite first aid, snake
identification, and emergency response — built exclusively for **Palawan,
Philippines**, using the SnakeBite911 concept as the design pattern.

> RYL is named after the developer's son, RYL — and the name doubles as the
> app's core emergency advice: when you call for help, **report your location**.

**Live:** `https://<your-username>.github.io/palawan-snake-bite-ryl/`

## What's inside

| Tab | Contents |
|---|---|
| 🆘 Emergency | Tap-to-call 911 hero, "get to a hospital now" banner, the **no-antivenom-in-Palawan** alert |
| 🩹 First Aid | 9-step wizard + "What NOT to do" list |
| 🐍 Snakes | 35 Palawan taxa (SAKA Mountaineering photo catalog) with medically significant species flagged |
| 📞 Directory | Sagip Palawan (PDRRMO) 165 + 23 municipalities: MDRRMO → Hospital → RHU → backup (BFP/PNP) |
| 🏥 Hospitals | Provincial hospital network — none stock antivenom |

## Key facts baked into the content

- **Antivenom is NOT available in Palawan.** Hospitals stabilise (airway /
  intubation, fluids, wound care) and refer. Fast transport is decisive.
- *Ophiophagus bungarus* is the current name of the king cobra (formerly
  *O. hannah*; Das et al. 2024).
- Response chain priority: **MDRRMO / Sagip Palawan rescue → hospital**.
  BFP/PNP are backup contacts only.
- All phone numbers carry source + verified provenance
  (`data/emergency_contacts.json`). **Numbers are never invented.**

## Editing content

Everything lives in `data/*.json` — edit and commit:

- `palawan_snakes.json` — species guide
- `aid_steps.json` — first-aid wizard + avoid list
- `emergency_contacts.json` — the emergency directory (sources + verified flags)
- `hospitals.json` — hospital network

> ⚠️ After changing data or code, bump the cache version in `sw.js`
> (`palawan-ryl-v1` → `v2`) so returning visitors get the update.

## Credits & branding

- **App icon/logo:** cartoonized *Naja sumatrana* (Sumatran spitting cobra)
  emblem — designed from a personal photo by **-=pagong=-**, taken in Palawan
- **Footnote logo & identity:** **-=pagong=-** (appears at the bottom of
  every screen)
- Species catalog: **SAKA Mountaineering** ("03 SNAKES OF PALAWAN",
  -=joey=-)
- Content authorities: **Philippine Toxinology Society (PhiTonS)**,
  **Provincial Health Office Palawan**
- Emergency numbers: Provincial Government of Palawan, City Government of
  Puerto Princesa, LGU websites (compiled 2026-12-07)

**Disclaimer:** Quick-reference tool — not a substitute for professional
medical care. Content is under review (SAKA → PHO → PhiTonS) before release.
