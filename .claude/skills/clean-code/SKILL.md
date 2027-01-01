---
name: clean-code
description: The project's coding rule - a fix replaces the faulty code and is never stacked on top - and where the readable source is. Use before fixing a bug, adding a feature or refactoring anything in www/*.js, server/ or the solver, and always before touching www/solver.js.
---
# Clean code

## The rule
A fix goes into the function that is wrong and REPLACES the old lines. Forbidden:
- a new file or block that wraps an older function (`const old = Solver.run; Solver.run = …`);
- a later CSS block that overrides an earlier one: change the earlier one;
- a special case for one problem, lesson or phone where the general cause can be repaired;
- leaving the old version, a dead switch or an unused file behind.

A file that only ADDS something listens instead: `Solver.on`, `Adv.on`, `App.on`, `App.onBack`. The list of events stands beside each of them (`src/solver/base/events.js` in the source, `www/app.js`).

## Where to edit
| Code | Edit |
|---|---|
| `www/solver.js` (solver, curriculum and exam screens, tools, games) | NEVER here. It is built from `src/solver` in the private repository `mathsphere-source` |
| The readers of typed problems, drawings, children's pictures, solution pages, tutor, typesetting: `www/sv*.js`, `www/kid*.js`, `www/tutor-core.js`, `tutor-text.js`, `mathfmt.js`, `arn.js`, `notation.js` | NEVER here. Built one for one from `src/app/<folder>/<same name>.js` in `mathsphere-source`. The full list: `files` in `server/tests/solver-build.json` |
| `www/svplan.js` | `server/plan.js`, then `node server/tests/sync.mjs` |
| The drawing check in `www/kidask.js` | `server/worker.js`, then `node build.mjs` in `mathsphere-source` |
| Every other file in `www/` and `server/` | here, by hand |

## Changing a built file
1. Attach `mathsphere-source` to the session. Its `main` holds only an old archive: the working branch is named in memory note `readable-source.md`. Its README is the map of the folders; read that instead of guessing.
2. Change `src/solver` or `src/app`, then `npm ci` and `node build.mjs <path of mathsphere-app>`. Do not change the pinned versions.
3. Compare old and new in a browser with the test there that fits the screen (`screen`, `lessons`, `exams`, `photos`, `drawings`, `shell`, `files`, `texts`). A tidy-up must show no difference; a fix only the intended one.
4. Commit and push BOTH repositories. Otherwise the next build removes your fix.

## How to work
- Find the cause first: who calls it, who else changes it (`grep` for the name in `www/` AND in the private source). Repair it once, where all callers pass.
- Write names that say what a thing is, short functions, a comment only for the reason.
- Keep a tidy-up and a change of behaviour in separate commits.
- Every repaired fault gets a test in `server/tests` or the private `tests/` that fails on the old code.
- Before the commit read your own diff once: what can be deleted now?
- This repository is public: no key, trial code, personal detail, saved real solution or book page.

Then `publish-update`.
