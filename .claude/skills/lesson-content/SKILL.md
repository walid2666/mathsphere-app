---
name: lesson-content
description: Rules and files for MathSphere lesson and exam content in all countries. Use before writing, correcting, translating or reviewing an explanation, example, exercise, exam question, lesson picture, figure, activity or 3D button, or when a new ministry book appears.
---
# Lessons and exams

## The files here are the source
`www/lessons/<country>/<year>.js`, `www/exams/…`, `www/lessons/acts/…` and `www/sims-map.js` are the source of truth. Never rebuild them from older generators and never rerun an old repair script: both undo later corrections. Patch with a small one-off script: read the JSON in the file, change it, write it back, and check that the diff shows only what you meant.

- Lesson: `title`, `goals {ar[], en[]}`, `sections [{h, p, f, fig, sim, ex}]`, `mistakes`, `summary`, `practice [{q, a, t, level, ch…}]`, `src`.
- Pictures, activities (`acts`) and 3D buttons (`sims-map.js`) hang on the ENGLISH section heading, and exams name lessons by title. Rename a heading or title everywhere, or its picture disappears.

## Text
- Like a teacher: everyday situation, idea, why it is true, rule, worked examples, usual mistake. 3 to 7 sections, 2 to 6 examples.
- Formal Arabic without dialect, also for small children. The English says the same thing with the same numbers.
- Compare with the pages of that country's current official book: contents, order, terms, method. Use page images, not only extracted text. Write our own wording, examples and numbers; book pages and their pictures never enter the repository.
- No book found, or last year's edition? Say so for that lesson. Do not call it checked.
- Sections in teaching order, all belonging to this lesson; goals and summary promise only what is taught.

## Notation and direction
- `www/notation.js` is the one table of digits, letters and direction per country and year. Follow it in the Arabic strings; English strings use 0-9 and Latin letters.
- Write plain text; `www/mathfmt.js` typesets it. A display fault is repaired there, never with tricks in the lesson data.
- Traps: bracket a fraction's parts, `(sin 4x)/(sin 3x)`; a ratio is `7 : 3`; avoid a number followed by a colon and another number in Arabic prose.

## Exercises and exams
- At least 50 different exercises in every lesson. The same question with another name or wording is a repeat.
- They fit the lesson, the year and its method, go from easy to hard, and every one has a full question and an answer in both languages.
- Work out every answer again, independently. In multiple choice exactly one choice is right.
- `q` is what the offline solver reads: try it. If the solver cannot do it, give the item a `#` id as the neighbouring items do.

## Pictures and figures
- The picture shows the same things, numbers, colours and comparison as the text beside it. "Another example" as a caption is no excuse. No fitting picture = no picture.
- In figures a named colour uses the fixed classes (`kr` red, `kb` blue, `ky` yellow, `kg` green…, see `.ls-fig` in `style.css`); `ln`, `fl`, `dt` follow the theme. Rows and charts are drawn left to right with `m: 1`, which mirrors them in Arabic.
- Read the WHOLE explanation against the picture with your own eyes. Headings, counts and scripts do not prove a match.

## Before saying done
1. Run the repeat and count check (path in memory note `skills-paths.md`): no repeats, no lesson under 50.
2. Open the changed lessons in the app, Arabic and English, and look: direction, fractions, pictures, answers.
3. Say exactly what was read by eye, what only by script, and what was not checked. The owner must not be the one who finds the faults.

Then `publish-update`. Country details: memory notes `curriculum-*.md`, `gulf-*.md`, `picture-text-match.md`, `english-matches-arabic.md`, `maths-typesetting.md`, `practice-repeats-jan1.md`.
