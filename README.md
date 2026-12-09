# 🐍 Snake Bite — Palawan
### Report Your Local Snake Bite Experience

**RYL** — **R**eport **Y**our **L**ocal Snake Bite Experience. An
**offline-first PWA** (installable web app) for snakebite first aid, snake
identification, and emergency response — built exclusively for **Palawan,
Philippines**, using the SnakeBite911 concept as the design pattern.

> RYL is named after the developer's son, RYL — and the name doubles as the
> app's core emergency advice: when you call for help, **report your location**.
> The logo is a friendly *Naja sumatrana* (Sumatran spitting cobra) in front of
> **Mt. Maruyog, Brooke's Point** — the developer's hometown.

**Live:** `https://joeyherederopal-design.github.io/palawan-snake-bite-ryl/`

> 📁 All files sit at the repo root **on purpose** — no folders — so anyone can
> update the app with GitHub's web uploader without path mistakes.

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
  (`emergency_contacts.json`). **Numbers are never invented.**

## Editing content

All content lives in five root-level JSON files — edit on github.com (✏️) and commit:

- `palawan_snakes.json` — species guide
- `aid_steps.json` — first-aid wizard + avoid list
- `emergency_contacts.json` — the emergency directory (sources + verified flags)
- `hospitals.json` — hospital network
- `hotlines.json` — quick hotlines

> ⚠️ After changing data or code, bump the cache version in `sw.js`
> (`palawan-ryl-v2` → `v3`) so returning visitors get the update.

## Credits & branding

- **App logo:** friendly *Naja sumatrana* (Sumatran spitting cobra) with
  **Mt. Maruyog, Brooke's Point** silhouette — designed from a personal photo
  by **-=pagong=-**
- **Footnote identity:** **-=pagong=-** (bottom of every screen)
- Species catalog: **SAKA Mountaineering** ("03 SNAKES OF PALAWAN", -=joey=-)
- Content authorities: **Philippine Toxinology Society (PhiTonS)**,
  **Provincial Health Office Palawan**
- Emergency numbers: Provincial Government of Palawan, City Government of
  Puerto Princesa, LGU websites (compiled 2026-12-07)

**Disclaimer:** Quick-reference tool — not a substitute for professional
medical care. Content is under review (SAKA → PHO → PhiTonS) before release.

## 📝 Field Reports (research data collection)

The Report tab collects **snakebite incident** and **snake sighting** reports (date, GPS,
municipality, species, symptoms, first aid, treatment, outcome, photo) — the epidemiological
data DOH currently lacks for Palawan. Reports are stored **on the device only** (localStorage)
until the user taps **Share** (Web Share → email/cloud/Messenger as JSON) or **Download**
(JSON / CSV). Photos are downscaled to ≤1024px JPEG. Nothing is uploaded automatically.
Wire to a Google Form / PhiTonS endpoint later — the export schema (`exportVersion: 1`) is ready.

## 📷 Updating a species photo

Photos live at the root as `sp-<species-id>.jpg` (e.g. `sp-naja_miolepis.jpg`) and are credited
per species in `palawan_snakes.json` (`photo` + `photoCredit` fields). To replace one:
1. Add/replace the file on github.com (✏️ Add file → Upload), keeping the exact filename.
2. Edit that species' `photoCredit` in `palawan_snakes.json` (photographer + permission).
3. To hide a wrong photo: set `"photo": null` — the app then shows "Photo needed".
Users can also tap **"📷 Submit a photo"** on any species card: it opens the Sighting form
pre-filled with that species (photo + GPS + contact), so contributions arrive with provenance.
