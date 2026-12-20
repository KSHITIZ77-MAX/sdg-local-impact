# Water Finder - SDG 6 Clean Water and Sanitation

Web Technology (BIT60124) Assignment 1. A single-page website that helps residents find drinking water sources in their area. It lists 15 surveyed sources (F1-F15) with location, type, availability, hours, price, treatment, testing status and two photos each.

**Live site:** https://kshitiz77-max.github.io/sdg-local-impact/
**Repository:** https://github.com/KSHITIZ77-MAX/sdg-local-impact

## Technology
HTML5, CSS3, vanilla JavaScript (ES6+), JSON and localStorage. No frameworks or libraries.

## Features
- Three dropdown filters: Search by Tole, Water Source, Availability (combined with AND)
- Keyword search, price sorting, saved favourites (localStorage)
- Add / update form with validation (saved in the browser only)
- Photo gallery with thumbnails and lightbox, two photos per source
- Two bar charts: price comparison and number of sources per tole
- Dark mode, remembered between visits
- Shareable filtered links, for example `?tole=Raitar&type=Public%20Tap&availability=Everyday`

## Project structure
| Path | Purpose |
|---|---|
| `index.html`, `style.css`, `script.js` | Page, design and behaviour |
| `data.json` | The 15 water-source records |
| `images/` | Hero and SDG photos; `F1/` to `F15/` hold two photos per source |
| `data-collection/` | Survey data (Excel) and photos (Word) |
| `screenshots/` | Reference and evidence screenshots |
| `NETWORK.md`, `AI_LOG.md`, `HOW_IT_WORKS.md`, `sources.md` | Documentation |

## Run locally
`fetch()` needs a web server. In VS Code use the Live Server extension, or run `python -m http.server` in this folder and open http://localhost:8000.

## Data notes
- All records come from the student's own survey on 18-19 December 2026.
- Availability keeps the recorded wording; the dropdown maps "7 days a week" to Everyday and "Every alternate day in a week" to Every alternate day a week.
- Monthly prices are shown as unlimited quantity. One jar is 20 litres.
- Testing status is shown as recorded (No or Unknown). The site does not claim any water is certified safe.
