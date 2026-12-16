# DESIGN.md: INTECHO'27

Single source of truth for look and feel. Update this file whenever a design decision is made.

## Status
**Design 3 chosen by naveed (2026-12-11).** Round 2 is built to their notes and waits for sign-off. Designs 1 and 2 stay as references.

## Direction
- Minimal, premium, **light theme first**. Dark mode optional later.
- Signature: small **isometric 3D dioramas** per event, in a **hard-edged low-poly** style: flat facets, fine machined edges, a very faint pixel grain. No rounded, clay-like or cartoon shapes (naveed, 2026-12-11).
- **Figures:** tall, slim and faceless, in plain clothes. One or two per scene, none where a scene works without them.
- Each diorama has a subtle idle animation and a mini interaction (hover or click).
- Everything outside the 3D is restrained and premium: refined type, generous space, subtle scroll effects.

## 3D asset pipeline
- Built procedurally in Three.js from tapered blocks, low-sided cylinders and cut slabs, with flat shading, matte materials and one shared palette.
- naveed makes concept sheets in Nano Banana (front, side and top views). Claude rebuilds each one in code.
- Image-to-3D tools (Tripo, Meshy, Hunyuan3D) only for an occasional one-off prop.
- Downloaded GLBs stay under ~5 MB.

## References
- misc/designs/DESIGN_1.md: "Phantom" style reference (lavender pastel, pill shapes, weight-350 type, mascot inside headlines). Added by naveed and not yet confirmed as the base.
- Style refs: messenger.abeto.co, bruno-simon.com, Codrops ULTRAGRID desk scene.

## Old site (intecho.in): do not repeat
Dark neon-red glow, Syne/Inter defaults, centred stock hero, identical card carousels with clip-art icons, emoji tiers, popup on load.

## Design 3: "One signal, ten events" (chosen)
Built in `build/design-3`. The first version is kept in `build/design-3-v1` for comparison.
- **Idea:** the signal is a path of square tiles. Scrolling sends a wave along it: each tile rises, turns tomato, then settles to pale pink and bone. Each scene ripples and reacts when the wave arrives.
- **Order:** opening page, hero, valve, technical events, non-technical events, workshops, passes, team, photos, sponsors, contact, close. The path visits each event group once, not each event.
- **Layout:** a fixed Three.js canvas sits behind the page. Text pins on one side while the scene holds on the other, alternating sides. Event pages put the name at the top and the facts at the foot. On mobile the scene is on top and the text below.
- **Opening page:** a dark ink floor of large faint squares, no 3D, in exactly the grid the page later breaks into. A tomato signal runs across it tile by tile as a digital pulse (low, high, low) and leaves a darker trail. Off-white INTECHO 2027 across the full width, "National level technical symposium" and "It starts with a signal." Ten squares fill in as a timer (about 3 seconds), then the poster breaks into shrinking squares and the 3D wordmark stands up. Scroll, click or any key skips it. Direct links skip it entirely.
- **Navbar:** no bar and no background. Logo at left, five small links at right, a small tomato square under the current one. "Menu" opens a full sheet on mobile.
- **Event stops:** no event is highlighted over another. Each group has one floor and two round arrow buttons (next is tomato). Pressing one folds the current scene down and builds the next one piece by piece from the floor up, with a small overshoot, while the text and background tint change. Order is set in `EVENT_STOPS` in `src/data.js`.
- **Events without a scene:** the event list is not final, so Prompt Clash, Tech Guess, Paper Presentation, Twin Tactics and Quizzard share one stand-in (`pending` in `src/stations.js`): a frame, a barrier and a block being lowered. To give an event its own scene, add it to `SCENES`.
- **Palette:** ink `#1b2b26`, muted text `#4a5b55`, bone `#f4f5f2`, stone `#d5dad6`. Tomato `#ee4e2c` is the only strong accent. Steel `#7396ab`, ochre `#d3a046` and sage `#7d9c88` appear only in small details. Backgrounds are muted tints per scene (`STOPS` in `src/main.js`); the close is dark ink `#17231f`.
- **Type:** Mona Sans Variable (self-hosted), normal width. Headings 420 weight, -0.038em, up to 6rem. Body 17 px. Sentence case, short plain copy, no jokes.
- **Phone layout (up to 900 px):** the scene comes first. Words sit in one compact block at the bottom (about 280 to 320 px tall) and the camera fits the scene's real outline into the space above it (`frameMobile` in `src/main.js`), refitting when the browser's address bar comes or goes. Long lists become strips that swipe sideways with the next item peeking in: workshops, the ten events on the pass page (two rows), team roles (three rows). Passes are three small cards in a row. Swiping over an event scene works like the arrows. Opening page: INTECHO on one line, 2027 filling the width below it.
- **Fees and teams:** each event shows its fee and team size (Solo, Team of 3, Team of 2–4) in its facts, in More info and on the registration card. Values live in `ENTRY` in `src/data.js` (placeholders until confirmed).
- **Team members on the card:** events with a range get square size buttons (selected fills ink). Every member, the registrant included as Member 1, gets the same six fields (full name, college, department, year, email, phone), entered one at a time, switched with small round arrows (next is tomato) under "Member 2 of 4"; square dots fill in as each is complete, and Register jumps to the first incomplete one.
- **Pass registration:** Reserve opens one card for the whole pass. The pass events are numbered steps (left column; a row of squares on phones; done fills ink, current has a tomato outline). Each event takes its own details and team size; the main button reads "Next: <event>" and only moves on once this event is complete, Back keeps what was typed, the last step reads "Reserve <pass>". Fee shows "Included in pass".
- **Register:** the main button on every event (Register, then text links Add to pass and More info) and on each workshop. Opens a card in the More info style (`#reg`) with the form; team member fields follow the event's team size. Nothing is sent yet: fee, payment and the backend are still to be decided.
- **Button press:** buttons squash and spring back (GSAP elastic, about 0.6 s). No colour fill or particles (both tried and dropped). Off with reduced motion.
- **Team:** one figure on each of the 9 pedestals (hair from `look` in `TEAM`; the selected one waves and its pedestal lifts and turns tomato). 3 × 3 grid of large square portraits in their own colours, about two thirds of the window high, with the heading on one line. They never move or change size. Pointing at one brings four tomato corner marks that glide from photo to photo, like a camera finding focus, and the name and role slide up in a plate inside the photo; leaving lets go and the pedestals go dark. Phones: 5 columns, one person always picked by tap, name and role on the line above. Photos are square crops in `public/team/`, named after the first name in `TEAM`, with every head about the same size. No greyscale or colour filters on people.
- **Sponsors:** a stepped stand drawn in CSS 3D (faces extruded up and to the right), pinned while you scroll and built step by step. Plaques carry the same square pixel grain as the 3D surfaces (`public/grain.png`, 4 px cells) on the coloured frame only (the label panel is plain and sits slightly below the frame, so the frame reads as a small raised ridge) and a muted colour per tier: title gold on the top step, associates silver in the middle, partners pale blue at the front. Each plaque has a light label panel with the logo and the name under it. Each step is a row of small cubes; clicking the stand, or the stand finishing its build, sends a tomato ripple through the cubes like the scene floors. Placeholders (Sponsor 1 to 8) live in `SPONSORS` in `src/data.js`; real logos go in `public/sponsors/`. (A version on the 3D path was tried and dropped.)
- **Sponsor logos:** the stand shows the eight INTECHO'26 sponsors (title, associate, supporting) with their real logos, cut out of their backgrounds, and the name small underneath. Replace them in `SPONSORS` when the 2027 ones are confirmed.
- **Photo wall ("Last year, still echoing."):** pinned; scrolling down moves a 35 x 7 strip of square tiles sideways. The signal path runs through it as a square wave with the photos above and below. Each column jumps up in tomato as it comes into view, then settles as path, blank tile or a piece of a photo that sharpens from coarse blocks. Event and alumni photos are mixed, no filter. Caption: a short label in a notch cut out of the photo's lower left corner. Tapping a photo opens it large with arrows. Twelve places (`SLOTS` in `src/photos.js`), pictures and captions in `PHOTOS` in `src/data.js`, files in `public/photos/`; drawn figures stand in until a file is set. Keep it light for phones: never one big canvas, redraw only moving columns, and change nothing on `body` while scrolling over it. Save real photos at about 1400 px wide WebP.
- **Contact:** a plain light section before the close, no 3D. Five people in hairline rows (role, name, number; the whole row calls), email and Instagram at left.
- **School events:** a short note under the about text.
- **Scroll bar:** hidden. On the right edge, one short segment per section; the current one grows and fills in tomato, passed ones fill in ink (white on the dark finale).
- **Location:** a tomato map pin bobs beside the tower in the last scene; it and the Directions link open Google Maps for MIT Chromepet in a new tab.
- **More info card:** one overlay (`#info`) for every event: facts, coordinators, about, rounds, rules, judging and prizes. Empty bars until the events are final.
- **Shape:** squares and 1 px hairlines. Round shapes only on the arrow and close buttons. Markers, checkboxes and the slider thumb are squares. Buttons are solid ink with a 3 px radius; secondary actions are underlined text.
- **Idle figures:** each one drifts between four key poses over about 25 to 35 seconds (`idle` lists in `src/stations.js`): shading the eyes, hand to chin, hands on hips, checking a card.
- **Short screens:** sizes follow window height too, so headings stay clear of the navbar on laptops about 700 px high.
- **Motion:** long ease-outs, no bounce and no confetti. Reduced motion is supported.
- **3D code:** `src/kit.js` (materials, figures, lettering, event objects), `src/stations.js` (scenes), `src/world.js` (camera, tiles). Still parts are merged per group. Quality steps down by itself on slow machines.
- **IEA:** the real IEA logo replaces the INTECHO mark in the navbar and the favicon. IEA is named on the opening page, in the hero and about copy, and in the closing line under the contact links (logo plus "© 2027 Instrumentation Engineers Association, MIT Campus, Anna University."). No personal credit for the site.
- **Logo:** the new IEA mark (gear, IEA, valve, signal line) with the wording below it cropped off, cut out of its white background. The dark version is used on light scenes; on the dark closing scene, in the open mobile menu and in the footer line, a light version (black parts turned to fog white, red kept). The original is kept in `misc/brand/iea-logo-2027-original.png`.
- **No text selection** on buttons, links styled as buttons, the navbar, headings, labels, step lists, chips and other controls, so taps and double-clicks never highlight words. Body copy, contact details and form inputs stay selectable.
- **Event scenes:** one per 2027 event. CodeSpector reuses the Code Craze desk, UNO keeps its cards. New: TechTender (auction podium, gavel, motor on a stand, bid paddles), Prompt Clash (kiosk prompt that builds a cube stack), Volt Stakes (circuit board, lamp, credit chips bet on it), Law Breakers (light and heavy cube dropped together by a ruler), Tech Imposter (ring of five, a pointer that lands on the tomato one), Bluff (placards flip to reveal one true), TechHint (board of struck-out words, gesturing player), Aptitude Rush (pip tiles falling down a board). Scenes for dropped events (Quiz Arena, Chess, Treasure Hunt) stay in `stations.js` unused.
- **More info:** theme, entry, duration, date and venue, the real about text and rounds. Coordinators, rules and judging stay as grey bars until they are known.
- **Placeholders:** March 2027 date, event copy, team sizes and durations, sponsors (2026 list). "Reserve" books nothing.

## Design 2 preview (build/design-2, not chosen yet)
Based on misc/designs/DESIGN_2.md (Ciridae). Approved as a dark exception to the light-first direction, 2026-12-10.
- Colour: void #0b0b0b, charcoal #272a2a, one bone section #edebe7. Ember #cc6437 only as hairlines (in the blurred backgrounds it appears as light).
- Type: Barlow Condensed 400 uppercase (all labels and headings), Inter for prose, Roboto Mono only in the news bar. Section headings go up to 52 px, above the reference's 32 px.
- Symbol: placeholder IEA mark, a gauge dial of four star points with an ember needle. In the hero the needle follows the cursor; in the header it reads scroll progress.
- Connecting idea: every event and workshop symbol is made of the same parts (stars, hairlines, one ember line), so the mark can morph into any of them.
- Events: rows of one wide and four narrow cards that widen on hover or tap. Passes light one star per included event.
- No cube characters. Backgrounds are code-drawn stand-ins; naveed will replace them using the prompts in build/design-2/BACKGROUNDS.md.

## Design 1 preview (build/design-1, not chosen yet)
Based on misc/designs/DESIGN_1.md (Phantom). Light, with aubergine sections for rhythm.
- Colour: paper #fdfcfe, lavender #e2dffe, aubergine #3c315b, buttercream #ffffc4, blush #ffdadc. Periwinkle #ab9ff2 for the header button. Deeper tints of the same hues only inside the 3D. Muted text is #655c80, because the reference's fog grey is too faint at small sizes.
- Type: Inter variable (self-hosted) at weight 350 throughout, -0.025em, up to 96 px.
- Shape: pills for controls, 32 to 40 px radii on panels, no shadows in the UI.
- Mascot: an antenna cube buddy replaces the O in INTECHO (hero) and Chromepet (footer).
- 3D: one character kit (`src/kit.js`), recoloured and re-hatted for the whole cast. Every scene idles, reacts to hover and answers a click. One shared renderer draws only the scenes on screen.
- Signature moment: the desk lamp switches the hero from day to dusk.
- Passes: events added from the cards fill slots and suggest Silver, Gold or Diamond. No registration behind it.
- Scroll: about text inks in word by word, scenes turn slightly, the dark panel widens, workshop machines speed up. All off under reduced motion.
