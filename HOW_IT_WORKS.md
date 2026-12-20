# How it works (viva notes)
1. **Load:** `loadRecords()` uses `fetch('data.json')`, parses it, and merges any records saved in localStorage.
2. **Render:** `cardTemplate()` builds one card per record with template literals; `renderCards()` puts them in `#grid`.
3. **Search/filter/sort:** `getFiltered()` chains `filter()` calls for keyword, Tole, Water Source and Availability. A dropdown set to "all" lets everything pass, so the filters combine with AND and never reset each other. `availabilityGroup()` maps the stored wording to Everyday / Every alternate day a week. `sort()` then orders by price; the default is original F1-F15 order.
4. **Stats:** `renderStats()` uses `reduce()` to count types, availability groups and toles.
5. **Event delegation:** one click listener on `#grid` reads `data-action` (thumb, prev, next, fav, enlarge, edit).
6. **Missing images:** the browser cannot list a folder, so `attemptsOf()` builds a list of file names to try for each photo (for example `images/F1/Pasangstore1.jpg.jpg`, `images/F1/image1.jpg`, other extensions). An `error` listener (capture phase) moves to the next name in `fixImage()`. If every name fails, a labelled placeholder is shown instead of a broken card.
7. **Lightbox:** native `<dialog>` with `showModal()`; Esc closes, arrow keys change photo.
8. **Favourites/form:** saved with `localStorage` (`wf_favourites`, `wf_records`). `validateForm()` shows errors beside fields.
9. **Price chart:** `renderChart()` builds bars with divs whose width is a percentage. Prices are grouped by unit so different units are never compared directly: jars (one jar = 20 litres), monthly prices (unlimited quantity, not converted to litres) and "Nill" sources.
10. **Tole bar chart:** `renderToleChart()` counts the displayed records per tole with `reduce()` and draws div bars.
11. **Dark mode:** the button sets `data-theme` on `<html>`; CSS variables change; the choice is saved in `localStorage` (`wf_theme`) and restored on load.
12. **Shareable URLs:** `applyUrlFilters()` reads `?tole=&type=&availability=` with `URLSearchParams` on load (invalid values are ignored); `updateUrl()` writes them back with `history.replaceState` when a dropdown changes; the Copy link button copies the address.
13. **Photos and data:** `data.json` holds 15 records (F1-F15). Each record has an `images` list with two photos, stored in `images/F1/`, `images/F2/` and so on. The record's form number decides which folder is used, so photos cannot be mixed between sources.