# Session progress

## 2026-12-15

- Initialized the local main branch and built the dependency-free web app.
- Added seven season summaries, 32 starter dossiers, and 54 curated relationship ties.
- Added a searchable character index, relationship threads and bar chart, and scenario controls with browser-local persistence.
- Ran `./init.sh --check`. All four automated checks passed. The localhost page, stylesheet and all three app modules returned HTTP 200.
- In the browser, confirmed seven timeline entries, filtered the index to Paige, opened her dossier, and followed a thread to Sheldon. Changing Sheldon’s type to ISFJ and family stability to +1 moved the Mary tie from 87 to 100. Reload kept the score and reset restored 87.
- The episode audit remains open. Follow the research protocol to derive verified appearance counts across the seven seasons, include one-time appearances, and complete the eligible dossiers with episode evidence.

## Expanded episode archive

- Built episode files for all 141 episodes from TVmaze. Cross-checked 115 against TMDB and credited individual recap sources for additional appearances.
- The index has 506 profiles, including 77 recurring dossiers and 84 story ties. Added a shared-episode graph so one-off entries and recurring profiles with sparse story evidence can be explored through published credits.
- Cached 463 local and attributable images, including character stills and labeled performer portraits. Checked and corrected young Sheldon’s photo and removed overlapping cards from the busiest board view.
- Verified all eight automated checks. Browser checks covered recurring and single-episode filters, Paige’s loaded character photo, the shared-credit view, episode links from a dossier, season and finale selection, and scenario persistence and reset.
- The app is running locally on port 4173. The footage-level audit remains open because the published source records cannot establish every off-screen-credited or uncredited appearance.

## Local network access

- Added an optional `MEDFORD_HOST` bind address and documented LAN startup.
- Started the server on port 4173 using the Mac’s Wi-Fi interface. Opened the board at that address and selected Paige Swanson’s dossier in the browser. Verification used the host Mac.
- All eight automated checks passed.

## GitHub Pages

- Published the repository as [socheek-del/medford-files](https://github.com/socheek-del/medford-files) and deployed the app through GitHub Actions. All eight tests passed in the build.
- Verified the [public site](https://socheek-del.github.io/medford-files/) in the browser by opening Paige Swanson’s dossier and confirming its portrait loaded under the repository URL.

## Mobile layout

- Added phone-width navigation, touch-sized controls, and a paginated connection board that fits the viewport.
- GitHub Pages run 49446637014 built and deployed the update. Verified 320 and 390 pixel viewports without horizontal overflow, board pagination, opening a dossier, episode files, and character search on the live site.
- Updated AGENTS.md to require deploying and checking project changes on GitHub Pages.
