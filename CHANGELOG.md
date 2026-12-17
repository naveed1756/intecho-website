# CHANGELOG

## 2026-12-16
- New opening page: a dark tile floor with a tomato signal running across it, instead of plain red. Same words, timing and square transition.
- Team: new order of office bearers (Hemakanth, Vaishnavi, Gurunathan, Barath, Kathirvel, Raakesh, Manoj, Niranjana, Gayathri).
- Speed: the background colour no longer restyles the whole page on every scroll step, hidden 3D scenes cost nothing, each scene is sent to the graphics chip ahead of time, phones redraw shadows every second frame, and the font loads earlier. In a slowed-down phone test, frames over 50 ms during a full scroll fell from about 72 to between 5 and 11.

## 2026-12-15
- Updated from the 2027 brochure: event names (LawLeague, LieAbility, Card Clash-UNO, Aptrush), email, workshops, Kathirvel R as Treasurer, and a note on the school events.
- Sponsors: the INTECHO'26 sponsors with real logos. "Partner" is now "Supporting".
- New contact section with five people to call. "Contact" in the navbar leads there.
- Team: real photos of the nine office bearers, cropped so every face is the same size, in their own colours. Corner marks glide to whoever is pointed at and the name slides up inside the photo. Portraits are larger on laptops. Barath T's name corrected.
- New photo wall: twelve mixed photos on a tile strip that moves sideways with the scroll. Drawn stand-ins until the real photos arrive.
- Photo wall runs two to three times faster on phones: one small canvas per column instead of one huge one, and no page-wide style changes while the plain sections cover the 3D scene.
- Fixed: the photo wall came back empty after leaving the browser and returning.

## 2026-12-13
- New IEA logo in the navbar, footer and favicon, with a light version for the dark closing scene and the open mobile menu.
- Turned off text selection on buttons, headings, the navbar and other controls.

## 2026-12-10
- Crawled intecho.in and wrote CONTENT.md (passes, events, workshops, bearers, sponsors, contacts).
- Proposed 3 themes (Calibration Lab, Phosphor Signal, Control Room). naveed rejected them and set their own direction: light, premium, isometric rounded-cube 3D characters (see DESIGN.md).
- Decided: build 3D assets procedurally in Three.js from Nano Banana concept sheets.
- Decided: no Google Forms, no 50% offer popup.
- Added DESIGN.md, RULES.md and CHANGELOG.md.
- Built the design 3 preview in `build/design-3` (Vite, Three.js, GSAP): 3D wordmark hero, five event scenes, full event list, robot-arm workshop, pass builder, team, sponsors, bell finale. Previews in `misc/previews/`.
- Design 2 preview built in build/design-2 (static page; open index.html). Register buttons are placeholders, and event formats and blurbs are invented. Edit src/ and run `npm run build` to rebuild app.js.
- Design 1 preview built in build/design-1 (static page; open index.html): 3D desk hero with a day/dusk lamp, ten event scenes, two workshop scenes, pass builder, character class photo. Dates, logo and team portraits are placeholders, and Register buttons are mock-ups. Edit src/ and run `npm run build` to rebuild app.js. Screenshots in misc/previews/.

## 2026-12-11
- naveed chose design 3 and asked for a harder-edged, less cartoon look. Round 2 built in `build/design-3`: tall faceless figures, low-poly props with faint grain, a tile path instead of the ball and track, lighter type and plainer copy, a navbar without a background, a new all-ten-events section, and a transmitter mast for the close. First version kept in `build/design-3-v1` (port 5313).
- Design 3 round 3 (naveed: "very perfect", small changes): INTECHO 2027 opening page with a tile transition, slow idle poses for every figure, smaller events list with a frosted facts panel, pass heading clear of the navbar on short screens, icons on the email and Instagram links.
- Design 3 round 4 (naveed): events are now two path stops, technical and non-technical, walked through with arrow buttons and a bottom-to-top build effect. Removed the separate event highlights and the all-events list. Added a stand-in scene for events without one, an empty More info card for every event, and a fix for the red opening page flashing before its entry. Round 3 code was kept in `build/design-3-v2`, but on 2026-12-12 its src and index.html were overwritten with the mobile-round version by mistake.
- Design 3 mobile round (naveed's phone screenshots): every scene is fully visible on phones, text blocks shortened, pass page rebuilt with pass cards and a swipeable event strip, swipe to change event, INTECHO on one line on the opening page, layout follows the address bar.
- 2026-12-12, design 3 round 5 (naveed): Register button and form on every event and workshop, button press jiggle with a few squares on the main actions, team photo grid, sponsors as tiered raised blocks, map pin and Directions link to MIT in Google Maps. `build/design-3-v2` now holds the mobile-round version from before this round.
- 2026-12-12, round 6: button press is now a boink plus an ink-like colour spread (the squares are gone); team name and role sit on a line above the photos on laptops too; project put under git.
- 2026-12-12: removed the ink colour spread on button press at naveed's request; the boink stays.
- 2026-12-12: team updated to the 9 IEA office bearers 2026-27 from misc/dets/IEA.pdf (no staff); 3 × 3 pedestals and photo grid (5 columns on phones).
- 2026-12-12: 2027 event list (10 events) with real rounds in More info; 8 new event scenes and pass icons; dropped 2026 scenes kept unused. IEA logo in the navbar and favicon, IEA named on the intro and about, closing line at the end of the page.
- 2026-12-12: sponsors redone as a stepped 3D stand built on scroll, with placeholder sponsors and marks; native scrollbar replaced by a thin tomato progress line.
- 2026-12-12: sponsors moved onto the 3D path (stepped tile stand with the floor ripple, tier-coloured plaques raised on scroll); PATH gained a ninth point, finale is now index 8. Scroll line replaced by one segment per section.
- 2026-12-12: sponsors back to the CSS stepped stand (3D-path version dropped, PATH back to 8 points); plaques now grained and tier-coloured with the name under the logo; steps are rows of small cubes with a click ripple. Scroll dashes kept.
- 2026-12-12: sponsor tiers now muted gold, silver and pale blue; pixel grain tile matched to the 3D surface grain.
- 2026-12-12: sponsor label panels plain, frames slightly ridged.
- 2026-12-12: team pedestals each get a figure; look per member set in data.js.
- 2026-12-12: female figure variant (long hair, kurta-style top) for Vaishnavi M, Gayathri V M and Niranjana B.
- 2026-12-12: female figure reworked: kurta dropped; long hair framing the face, fringe, a plait over one shoulder, slimmer build.
- 2026-12-12: performance: the 3D scene is not drawn while the opaque sponsor section fills the screen (was ~200 draw calls a frame for nothing).
- 2026-12-12: Hosting: GitHub Pages deploy via Actions (`.github/workflows/deploy.yml`); `vite.config.js` sets base `/intecho-website/` for Pages builds. Live URL: https://naveed1756.github.io/intecho-website/
- 2026-12-13: event fees and team sizes (placeholders in ENTRY, data.js) on the event facts, More info and registration; team size picker and arrow-switched team-mate panels.
- 2026-12-13: registration asks every member the same six fields (you are Member 1 in the switcher); no blue tap highlight on phones.
- 2026-12-13: pass registration card: one event at a time with numbered steps, Next only when the event is complete.
- 2026-12-16: Hosting: site moves to custom domain intecho.live (GitHub Pages); vite `base` set to `/`.
