# Design 2: background prompts for Nano Banana

The page currently runs on code-drawn stand-ins. Each prompt below replaces one of them.
Save the files in `build/design-2/assets/` under the names given. Stills are enough: the page can add the slow drift and grain.

## How to run them
1. Paste the **style line** first, then one slot prompt, as a single prompt.
2. Make `hero` first. Once you like it, attach it as a reference image to every other prompt so the set matches.
3. Use the highest resolution offered. Section images 16:9, card images 4:5, portrait 4:5.
4. Reject any result with text, a recognisable object, a face, hard focus, or a bright lower third.

## Style line (start of every prompt)
> Abstract macro photograph, extremely out of focus, shot wide open on a vintage lens. Near-black background (#0b0b0b). Light only in burnt ember orange (#cc6437), warm bone white (#edebe7) and a little cold slate blue. Soft chromatic fringing on the brightest edges, fine 35mm film grain, deep shadows, at least half the frame almost black. No text, no logos, no people, no recognisable objects, no purple, no neon.

## Sections (16:9)
| File | Prompt |
|---|---|
| `hero` | Two overlapping petals of warm light seen through curved glass on the left third, one crisp glowing edge and one long soft falloff. A faint cold slate haze on the far right. The centre of the frame is empty and dark. |
| `story` | Slow smoke lit from one side, its edges catching ember and bone light on the far left and far right. A wide vertical column of pure black through the middle. |
| `about` | A dark hill line at dusk reduced to soft layers, one low band of ember light behind the furthest ridge, slate sky above. Quiet, wide, still. |
| `workshop-plc` | Ember light refracted through vertical ribbed glass, each rib bending the light into a tapered blade. Brightest left of centre, the right 45 percent almost black. |
| `workshop-siemens` | Molten metal seams glowing under a dark crust, badly out of focus. Brightest on the right, the left 45 percent almost black. |
| `close` | Heavy folded silk in slate and charcoal, one bone-white crease right of centre and a dull ember glow in the lower left corner. The centre stays dark. |

## Technical events (4:5, keep the bottom third almost black)
| File | Prompt |
|---|---|
| `code-craze` | Thin glowing ember veins spreading through black rock, like heat finding a path. |
| `prompt-clash` | Two beams of warm light meeting behind ribbed glass, one bone white, one ember. |
| `quiz-arena` | Large defocused stage lights, round bokeh discs in ember and bone, overlapping in the dark. |
| `tech-guess` | Black ink marbling in oil with fine copper lines and a trace of slate. |
| `paper-presentation` | Edges of stacked paper lit from behind, dissolved into soft horizontal bands of bone light. |

## Non-technical events (4:5, keep the bottom third almost black)
| File | Prompt |
|---|---|
| `treasure-hunt` | Lantern light in fog behind a dark ridge, one warm pool with everything else lost. |
| `uno-showdown` | One curved sheet of light flipping through the air, a sharp ember rim on a dark disc. |
| `chess` | Two columns of smoke, one bone and one charcoal, leaning towards each other without touching. |
| `twin-tactics` | Two folds of slate silk running in parallel, with one bone highlight shared between them. |
| `quizzard` | Swirling liquid copper and black ink caught mid-spin, with a small bright spark near the top. |

## Portrait placeholder (4:5)
| File | Prompt |
|---|---|
| `portrait` | Replace "no people" in the style line for this one. A featureless head and shoulders in complete silhouette, strongly out of focus, with a thin ember rim light on one side and a warm glow behind. No facial features, not a real person. |
