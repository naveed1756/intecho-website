# RULES.md: project rules

## Workflow
1. Theme (palette, style, fonts, section layouts) → 2. basic framework → 3. polish one section at a time.
- Build one page or section per task. For anything beyond a small edit, write a plan of 10 lines or fewer and wait for approval.
- Log every change in CHANGELOG.md and every design decision in DESIGN.md.

## Content and features
- Content comes from CONTENT.md (inventory of the old site). 2027 dates, schedule, prizes and rules are still missing.
- **No Google Forms** for registration. The new registration flow is still to be decided.
- **No MIT 50% offer popup** for now.

## Folder layout
- `misc/`: designs, references and other non-build content. Never put build code here.
- Root: the site build, plus CONTENT.md, DESIGN.md, RULES.md and CHANGELOG.md.

## Assets
- Graphics in code first (SVG, CSS, Three.js). Images in WebP or AVIF. GLBs under ~5 MB.
- Screenshots only at 390 px and 1440 px.
