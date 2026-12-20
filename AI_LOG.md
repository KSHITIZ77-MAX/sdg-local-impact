# AI Log

**Tool:** Claude (Anthropic) | **Dates:** 19-20 Dec 2026

## The 5 most important prompts and what I did with each answer
| # | Prompt (summary) | What I did with the answer |
|---|---|---|
| 1 | A long master prompt: build a single-page "Water Finder" site for SDG 6 using only HTML, CSS, vanilla JS, JSON and localStorage, with search, filters, sorting, favourites, add/update form, photo gallery with lightbox and a bar graph. | Used the generated `index.html`, `style.css`, `script.js` and `data.json` as my base. Ran it locally with Live Server and read the code. |
| 2 | Uploaded my Excel survey, Word file and reference photos, and told it my rules: 1 unit = 1,000 litres, monthly price means unlimited quantity, keep prices unchanged. | Checked `data.json` against my Excel, record by record, to make sure nothing was invented. |
| 3 | Revision prompt with my updated 15 records and new photo names: three dropdown filters (Tole, Water Source, Availability), dark mode, shareable filter URLs, tole bar chart, NETWORK.md notes. | Replaced my files with the updated ones. Tested every dropdown combination, Reset, dark mode after refresh and a shared URL. Asked for "Pandit gaun" to be added to the Tole list because two records use it. |
| 4 | Sent screenshots of my photo folders and asked why photos were not showing. | The code was changed to read `images/F1/` ... `images/F15/`. I renamed my files and re-tested all 15 cards. |
| 5 | Told it a jar is 20 litres, as recorded in my survey. | The chart and form were updated to show price per 20-litre jar. I checked the numbers by hand. |

## A place where the AI was wrong or unhelpful
The first version looked for photos named like `images/F1-image1.jpg`, but my photos were in folders F1 to F15 with different names. Every card showed "Photo not added yet". I found the problem by looking at my folder names in VS Code and opening the browser Network tab, which showed the file paths the browser could not find. The code was then changed twice: first to read the F folders, then to accept the `.jpg.jpg` double extension my files had. [Add anything else you noticed that was wrong.]

## A feature I wrote or rewrote myself
Search and Filter Feature
The website includes an interactive search and filter section with three dropdown menus: Search by Tole, Water Source, and Availability. Users can select a particular location (e.g., Raitar or Galmati), water-source type (Jar Water or Public Tap), and availability (Everyday or Every Alternate Day a Week) to find relevant water sources. Each dropdown works independently, and users can also combine multiple filters to narrow down their search results. All dropdowns are set to All by default, and a reset button allows users to clear their selections and view all available water sources again.

This feature makes it easier for users to find information about local water sources quickly and efficiently.

## Notes
- I can explain the code using `HOW_IT_WORKS.md`.
- Claude tested the filters, URL sharing, dark mode and form in a simulated browser. I tested the real site, photos and GitHub Pages myself.
