---
name: publish-update
description: How a change to MathSphere reaches the phones. Use before publishing or merging any change under www/ or server/, releasing an APK, deploying the maths server (Cloudflare Worker), or rolling a version back.
---
# Publishing an update

Merging to `main` is the release: phones read `update.json` from `main`. This repository is public. Folders, keys and the deploy route are in the project's memory: `skills-paths.md`, `android-build.md`, `live-updates.md`. Never write them here.

## Order
1. **Start from the newest `main`.** Fetch now and again just before the merge. Do not use a clone made before 2026-12-29: the history was rewritten and an old clone brings deleted files back.
2. **Another thread about to publish?** Agree who goes first. The second merges `main`, then repeats steps 3 to 6.
3. **Build and sync what is generated** (never edit the results by hand):
   - `www/solver.js` and the files named in `server/tests/solver-build.json` come from the private source: see the `clean-code` skill. `publish.py` refuses one that was edited by hand.
   - `www/svplan.js`: `node server/tests/sync.mjs`.
4. **Test what you touched**, then run the release gate once, last: `cd server && npm install && npm test`. It is free and takes some minutes. `server/tests/guard.mjs` lists the files it protects; if one of them changed, step 5 refuses to go on without it.
   - A problem that stops the gate is looked at, never deleted from the list.
   - Random tests use a new seed each run. A red seed is a real fault: repeat it with the same seed and fix it.
   - The gate does not cover `style.css`, lessons or exams. Look at those screens, in Arabic and in English.
5. **Sign and number it:** run `publish.py <next web number>` from the Android source folder. It writes `?v=`, the file hashes and the signature. Phones refuse an unsigned `update.json`, so never edit that file by hand. The next number is `web` in the newest `main` plus one.
6. Commit, push, open the PR, merge. If `main` moved meanwhile, take it in, take its `update.json` and go back to step 3.
7. **Check that it is live:** `update.json` on raw.githubusercontent.com shows the new number (cached for about 5 minutes).

## The server
- The Worker is three modules: `server/worker.js` (main), `engine.js`, `plan.js`. Deploy all three from the same commit, after the gate.
- First compare the live files with `main` (SHA-256). If they differ, someone deployed something else: find out before you overwrite it.
- Replace the content only, so that secrets, variables and stored data stay. Afterwards compare SHA-256 again and open `/health`.
- Phones still on the old pages talk to the new server: old requests must keep working.
- Changing a limit, opening the service or any run with the real AI costs money: it needs the owner's yes, with the price said first. Tests use the imitated model.

## An APK
Only when Java or the manifest changed. Follow `android-build.md`; the version code must rise.

## Rules
- Publish few, large updates: every release makes phones download again.
- Each new feature gets a «جديد» badge (`MWNew`) and an entry in `www/guide-text.js`.
- Light on the phone: no timer or render loop that runs while nothing is touched or visible.
- Going back: revert, then publish under the NEXT number (a phone never goes to a lower one). A version the gate accepted before needs no new run. Return the Worker to its matching version too. Full backup: memory note `backup-restore.md`.

## Report
Say the web number, whether the server was deployed, what was tested, and what was not (usually: a real phone).
