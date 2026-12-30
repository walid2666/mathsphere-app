# MathSphere maths server

A small Cloudflare Worker between the app and the Claude API. The app sends a job (`read`, `solve`, `translate`, `homework`), never a prompt, so the server cannot be used as a free general chatbot.

- **Key:** `ANTHROPIC_API_KEY` is a Worker secret typed into Cloudflare. It is never in this repository or in the app.
- **Closed by default:** with `OPEN = "0"` only callers with the `X-Trial` header equal to the `TRIAL_CODE` secret are served.
- **Models:** Haiku 5.5 for reading and ordinary problems; Sonnet 5.6 for proofs, geometry, calculus, long word problems and drawings (`isHard`), and once more when Haiku returns nothing usable.
- **Curriculum:** the app sends `cur: {c, y}` (country, lesson-file key). `sheets/<c>-<y>.txt` on main is fetched and cached for six hours and goes into the solve prompt without its Source line; no sheet means the short built-in lines in `COUNTRY`.
- **Maths only:** the reading step marks questions that clearly belong to another subject; they are left out before solving and counted in `other`, so the app can say so. Mechanics and statistics count as maths, and so does anything doubtful.
- **Money:** before each call the most it can cost is set aside; at `DAY_USD` or `MONTH_USD` the service answers `paused`. `DAY_USD` × 31 stays under the monthly API credit, whichever day the billing month starts. `RAISED` ("15@2027-01-31") lifts the day limit up to and including that day; `MONTH_USD` still stops it.
- **Per phone and day:** `PHOTOS_DAY`, `ITEMS_DAY`, `HARD_DAY` (after it, hard problems go to Haiku). The device number can be faked, so `IP_DAY` and the money limits are the real protection.
- **Ratings:** `POST /v1/rate` takes `{id, n, q, c, w}`: a random number made for that one rating, 1 to 10, the problem's text and, if the student wrote it, what was wrong with the solution (300 characters) and a first name. Works while `OPEN` is 0. No device number or address is kept with it; e-mails, links and phone numbers are cut out; kept for a year. `/ratings#code` shows them; only the code's hash (`RATE_HASH`) is on the server.
- **Usage statistics:** `POST /v1/use` takes the reports waiting on one phone (see `www/usage.js`): groups and counts, never a name or a number of a phone or person. Only totals are stored, one JSON row for each day, week and month, in a Durable Object of their own (`stats`), for two years. Report numbers are kept 11 days so that nothing is counted twice. Country and region come from Cloudflare; the address is not stored. `/stats#code` shows them (same code as the ratings); groups of people under 5 are not told apart. `USE_DAY` limits the reports of a day, because a report writes 3 to 5 rows and the free plan allows 100,000 a day.
- **Privacy:** apart from ratings, no photo or text is stored or logged. Kept for one day: the app's random device number, a salted code of the address, and counts.

Test (no Claude account, no cost): `node test.mjs` with `wrangler` installed; it runs the Worker locally against a fake Claude.
`GET /health`; `GET /v1/usage` with `X-Trial` shows this month's spending.  Its `sheet` is the length of the Saudi secondary 3 sheet as the server loads it: 0 means the sheets cannot be reached.
