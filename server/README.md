# MathSphere maths server

A small Cloudflare Worker between the app and the Claude API. The app sends a job (`read`, `solve`, `translate`, `homework`), never a prompt, so the server cannot be used as a free general chatbot.

- **Key:** `ANTHROPIC_API_KEY` is a Worker secret typed into Cloudflare. It is never in this repository or in the app.
- **Closed by default:** with `OPEN = "0"` only callers with the `X-Trial` header equal to the `TRIAL_CODE` secret are served.
- **Models:** Haiku 5.5 for reading and ordinary problems; Sonnet 5.6 for proofs, geometry, calculus, long word problems and drawings (`isHard`), and once more when Haiku returns nothing usable.
- **Maths only:** the reading step marks questions that clearly belong to another subject; they are left out before solving and counted in `other`, so the app can say so. Mechanics and statistics count as maths, and so does anything doubtful.
- **Money:** before each call the most it can cost is set aside; at `DAY_USD` or `MONTH_USD` the service answers `paused`. `DAY_USD` × 31 stays under the monthly API credit, whichever day the billing month starts. `RAISED` ("15@2027-01-31") lifts the day limit up to and including that day; `MONTH_USD` still stops it.
- **Per phone and day:** `PHOTOS_DAY`, `ITEMS_DAY`, `HARD_DAY` (after it, hard problems go to Haiku). The device number can be faked, so `IP_DAY` and the money limits are the real protection.
- **Ratings:** `POST /v1/rate` takes `{id, n, q, c, w}`: a random number made for that one rating, 1 to 10, the problem's text and, if the student wrote it, what was wrong with the solution (300 characters) and a first name. Works while `OPEN` is 0. No device number or address is kept with it; e-mails, links and phone numbers are cut out; kept for a year. `/ratings#code` shows them; only the code's hash (`RATE_HASH`) is on the server.
- **Privacy:** apart from ratings, no photo or text is stored or logged. Kept for one day: the app's random device number, a salted code of the address, and counts.

Test (no Claude account, no cost): `node test.mjs` with `wrangler` installed; it runs the Worker locally against a fake Claude.
`GET /health`; `GET /v1/usage` with `X-Trial` shows this month's spending.
