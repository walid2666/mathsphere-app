---
name: solution-drawings
description: How drawings inside solved problems are made, checked and repaired in MathSphere. Use when a drawing is missing, wrong, cut off or badly coloured, when adding a new kind of drawing, or before editing kidask.js, kiddraw.js, kidstep.js, svfig.js, svgraph.js, svdraw.js, server/plan.js or the draw task of worker.js. For pictures in lessons use lesson-content.
---
# Drawings in solutions

A drawing is right when the pupil SEES the correct picture beside the right step. A test, a state or a prompt that says "complete" is no proof.

## Where things are
| Part | File |
|---|---|
| What the problem orders, drawings without AI, measuring the result | `server/plan.js` (`demands`, `build`, `look`/`verify`, `unmet`) |
| The AI's drawing job: schema, prompt, check of its data | `server/worker.js` (`SCHEMA.draw`, `P.draw`, `mustDraw`, `drawOK`) |
| Data to SVG, one function per kind | `www/kidask.js` (`M`), more kinds in `www/svfig.js` (`A.M.<kind>`) |
| Function graphs | `www/svgraph.js` measures, `kidask.js` draws |
| Helper figures worked out from the numbers | `www/svdraw.js` |
| Primary: in the steps / ready pictures / the readers | `www/kidstep.js` / `www/kiddraw.js` / `www/kidpics.js` with the files named in `www/kidorder.js` |

The `www/kid*.js` and `www/sv*.js` files are BUILT: edit `src/app/drawing`, `src/app/primary` or `src/app/page` in the private repository `mathsphere-source`, then `node build.mjs` there (skill `clean-code`). `www/svplan.js` is a copy of `server/plan.js` (`node server/tests/sync.mjs`); the check inside `www/kidask.js` comes from `server/worker.js` with the same `node build.mjs`.

## A fault
1. Reproduce it with the same problem, language, year and screen. Reasons of each stage: `MWKidStep.log()` in the browser.
2. Find the stage that failed: order not understood, data wrong, our check refused good data, the renderer, or the place on the page. So far the AI's data were almost always right and our own check or renderer was wrong.
3. Repair the general cause in that stage and replace the faulty lines. No exception for one problem or one object.
4. Add the case, with random numbers and wordings, to the test of that stage in `server/tests`, so that the gate stops it if it returns. It must fail on the old code.
5. Try many unseen problems of the same family and look at every picture.

## A new kind
It needs all of these, or it fails silently: the name in `SCHEMA.draw`, its description in the prompt, its rule in `drawOK`, its function in `M`, its measuring in `plan.js`, a random test. Prefer `build` (without AI) when the data are clear; what is not understood for certain is left to the AI, never half drawn.

## What a right drawing is
- The thing decides the shape: round cake = equal sectors, chocolate = grid, rope = strip, glass = levels.
- Colours named in the problem win over the theme; parts without a colour stay white; the key comes from the same data.
- Every length, angle and count stands in the problem or its solution. Nothing invented, and no result shown before its step.
- One drawing for each possible case. A figure the pupil may choose is the one the solution chose.
- An ordered drawing is never silently missing, and never replaced by words or another picture. If it fails: a note and a retry button.

## Tests
While working, only the one you need, for example `node server/tests/plan.mjs 7 40`, with several seeds. `plan` = drawings without AI, `shape` = things and fractions, `compose` and `grid` = areas, `graph` = functions, `draw` = helper figures, `page` and `screen` = the real page, handwriting and files. Each file's first lines say how to run it. Then the gate (`publish-update`).

Look at the picture in Arabic and English, light and dark, on a 360 px screen, and in the PDF and Word file. Runs with the real AI cost money: only with the owner's yes.

Report the count looked at, right and wrong, and for each fault: live, fixed but not live, or open.

History and test kits: memory notes `drawing-engine-540.md`, `diagram-engine.md`, `drawing-shapes.md`, `request-engine.md`, `kid-step-drawings.md`.
