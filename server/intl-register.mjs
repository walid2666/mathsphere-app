// International education inside Egypt: from the shared register and lesson files to what the app reads.
//   node server/intl-register.mjs [--check] [--from <folder>] [--preview <folder>]
// --check: only checks. --preview: a copy for looking at, with every year that has a file, ready or not.
// In: register/systems.json, register/schools.json, lessons/<c>/<k>.json, exams/<c>/<k>.json (format: FORMAT.md beside them).
// Out: packs/<c>/<k>.<kind>.<hash>.json (outside www: a phone fetches a year when its pupil opens it), www/intl/eg.js, eg-schools.js, eg-titles.js.
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ID = /^[a-z0-9-]+$/;
const MIN_PRACTICE = 50; // exercises in a unit

const fail = (bad, where, what) => bad.push(where + ": " + what);
const pair = (name) => ({
  ar: name.ar,
  en: name.en,
  ...(name.fr ? { fr: name.fr } : {}),
});
const isPair = (value, lang) =>
  !!value &&
  typeof value === "object" &&
  !!value.ar &&
  !!(value[lang] || value.en);

// every { ar: … } inside a lesson also has the language of the curriculum
function missingLanguage(node, lang, path = "") {
  if (!node || typeof node !== "object") {
    return [];
  }
  if (!Array.isArray(node) && "ar" in node) {
    return node[lang] == null || node.ar == null ? [path] : [];
  }
  return Object.entries(node).flatMap(([key, value]) =>
    missingLanguage(value, lang, path + "/" + key),
  );
}

export function checkLessons(data, c, k) {
  const bad = [];
  const lang = data.lang || "en";
  const ids = new Set();
  if (data.cc !== c || data.key !== k) {
    fail(bad, c + "/" + k, `cc and key say ${data.cc}/${data.key}`);
  }
  if (!isPair(data.name, lang)) {
    fail(bad, c + "/" + k, "the year has no name in both languages");
  }
  (data.terms || []).forEach((term, ti) =>
    (term.units || []).forEach((unit, ui) => {
      const where = `${c}/${k} term ${ti + 1} unit ${ui + 1}`;
      if (!isPair(unit.name, lang)) {
        fail(bad, where, "no name in both languages");
      }
      if (unit.branch && !(data.branches || {})[unit.branch]) {
        fail(bad, where, `unknown branch ${unit.branch}`);
      }
      const count = (unit.lessons || []).reduce(
        (sum, lesson) => sum + (lesson.practice || []).length,
        0,
      );
      if (count < MIN_PRACTICE) {
        fail(
          bad,
          where,
          `${count} exercises, at least ${MIN_PRACTICE} are wanted`,
        );
      }
      (unit.lessons || []).forEach((lesson) => {
        if (!lesson.id || !lesson.id.startsWith(c + "-" + k + "-")) {
          fail(bad, where, `lesson id ${lesson.id}`);
        }
        if (ids.has(lesson.id)) {
          fail(bad, where, `lesson id twice: ${lesson.id}`);
        }
        ids.add(lesson.id);
        if (!(lesson.sections || []).length) {
          fail(bad, lesson.id, "no explanation");
        }
        (lesson.practice || []).forEach((item, i) => {
          if ((item.q == null && item.t == null) || item.a == null) {
            fail(
              bad,
              lesson.id,
              `exercise ${i + 1} has no question or no answer`,
            );
          }
        });
        [...(lesson.practice || []), ...quizItems(lesson.quiz || [])].forEach(
          (item, i) => {
            if (item.ch && !(item.ok >= 0 && item.ok < item.ch.length)) {
              fail(
                bad,
                lesson.id,
                `question ${i + 1}: the right choice is not among the choices`,
              );
            }
          },
        );
        missingLanguage(lesson, lang).forEach((path) =>
          fail(bad, lesson.id, `one language is missing at ${path}`),
        );
      });
    }),
  );
  if (!ids.size) {
    fail(bad, c + "/" + k, "no lessons");
  }
  Object.keys(data.acts || {}).forEach(
    (id) =>
      ids.has(id) ||
      fail(bad, c + "/" + k, `activity for an unknown lesson ${id}`),
  );
  return bad;
}

export function checkRegister(register) {
  const bad = [];
  const places = new Set();
  register.systems.forEach((system) => {
    if (!ID.test(system.id) || !isPair(system.name, "en")) {
      fail(bad, "system " + system.id, "id or name");
    }
    system.stages.forEach((stage) =>
      stage.years.forEach((year) => {
        if (
          !ID.test(year.id) ||
          !isPair(year.name, "en") ||
          !/^\d+(-\d+)?$/.test(year.age || "")
        ) {
          fail(bad, system.id + "." + year.id, "id, name or age");
        }
        year.tracks.forEach((track) => {
          const id = [system.id, year.id, track.id].join(".");
          if (
            !ID.test(track.id) ||
            !isPair(track.name, "en") ||
            !track.cur ||
            !ID.test(track.cur.c) ||
            !ID.test(track.cur.k)
          ) {
            fail(bad, id, "id, name or cur");
          }
          if (places.has(id)) {
            fail(bad, id, "twice");
          }
          places.add(id);
          if (track.ready && !/^\d{4}-\d\d-\d\d$/.test(track.reviewed || "")) {
            fail(bad, id, "ready without the date of its review");
          }
          if (
            track.ready &&
            (system.appOff || track.status === "NOT VERIFIED")
          ) {
            fail(
              bad,
              id,
              "ready, but the system is switched off or the track is not verified",
            );
          }
        });
      }),
    );
  });
  return bad;
}

// what a pupil's phone needs of the register: only the tracks of `open`
const forApp = (register, open) =>
  register.systems
    .map(({ id, name, flag, lang, stages }) => ({
      id,
      name: pair(name),
      flag,
      lang,
      stages: stages
        .map((stage) => ({
          id: stage.id,
          name: pair(stage.name),
          years: stage.years
            .map((year) => ({
              id: year.id,
              name: pair(year.name),
              age: year.age,
              tracks: year.tracks
                .filter((track) => open(stages, id, year, track))
                .map(trackForApp),
            }))
            .filter((year) => year.tracks.length),
        }))
        .filter((stage) => stage.years.length),
    }))
    .filter((system) => system.stages.length);
const trackForApp = ({ id, name, board, cert, spec, cur, tiers }) => ({
  id,
  name: pair(name),
  board,
  ...(cert ? { cert: pair(cert) } : {}),
  ...(spec ? { spec: { code: spec.code, version: spec.version } } : {}),
  cur,
  ...(tiers && tiers.length ? { tiers } : {}),
});

const BOARDS = { cie: "Cambridge", edx: "Pearson Edexcel", oxa: "OxfordAQA" };
const schoolsForApp = (schools, systems) =>
  schools
    .filter((school) => school.status === "confirmed")
    .map(({ name, gov, city, app, appAll, alsoNational, systems: list }) => ({
      name,
      gov,
      city,
      ...(app ? { app: appAll || [app] } : {}), // its names in schools/eg.js
      ...(alsoNational ? { national: 1 } : {}),
      systems: list
        .filter(({ s }) => systems.some((system) => system.id === s))
        .map(({ s, diff, boards }) => ({
          s,
          ...(diff ? { diff } : {}),
          ...(boards && boards.length
            ? { boards: boards.map((id) => BOARDS[id] || id) }
            : {}),
        })),
    }))
    .filter((school) => school.systems.length);

// a unit's own test becomes a paper of the exam screen, where every unit test of the app is taken, marked and kept
const TITLES = {
  en: [
    "Unit tests",
    "Choose the correct answer",
    "Answer and show your working",
  ],
  fr: [
    "Tests par unité",
    "Choisis la bonne réponse",
    "Réponds en rédigeant ta solution",
  ],
};
export function unitTests(lessons, c, k) {
  const lang = TITLES[lessons.lang] ? lessons.lang : "en";
  const title = (ar, n) => ({ ar, [lang]: TITLES[lang][n] });
  return lessons.terms
    .map((term, ti) => {
      const id = `${c}-${k}-t${ti + 1}`;
      const units = term.units.map(
        (unit, ui) => unit.test && testPaper(unit, `${id}-u${ui + 1}`, title),
      );
      return {
        id: id + "-units",
        term: ti + 1,
        name: title("اختبارات الوحدات", 0),
        exams: [],
        units: units.map((unit) => unit || null),
      };
    })
    .filter((paper) => paper.units.some(Boolean));
}
function testPaper({ test }, id, title) {
  let n = 0;
  const part = (kind, heading, items) => ({
    kind,
    title: heading,
    items: items.map((item) => testItem(item, ++n)),
  });
  const choice = test.items.filter((item) => item.ch);
  const written = test.items.filter((item) => !item.ch);
  return {
    id,
    title: test.title,
    minutes: test.minutes,
    total: test.total,
    ...(test.calculator ? { calculator: true } : {}),
    parts: [
      choice.length
        ? part("mcq", title("اختر الإجابة الصحيحة", 1), choice)
        : null,
      written.length
        ? part("essay", title("أجب مع توضيح خطوات الحل", 2), written)
        : null,
    ].filter(Boolean),
  };
}
const testItem = ({ q, t, ch, ok, a, why, marks, steps, fig, level, tier }, n) => ({
  n,
  marks: marks || 1,
  q: t || q,
  ...(fig ? { fig } : {}),
  ...(level ? { level } : {}),
  ...(tier ? { tier } : {}),
  ...(ch
    ? { type: "mcq", choices: ch, answer: ok, why }
    : { type: "essay", steps: stepMarks(steps || [], marks || 1), answer: a }),
});

// the short test of a lesson: a list of exercises, also where the file holds it as a small exam with parts
export const quizItems = (quiz) =>
  Array.isArray(quiz)
    ? quiz
    : quiz.parts.flatMap((part) =>
        part.items.map(
          ({ type, q, choices, answer, why, steps, fig, level, tier }) => ({
            k: type === "mcq" ? "mcq" : "solve",
            t: q,
            ...(fig ? { fig } : {}),
            ...(level ? { level } : {}),
            ...(tier ? { tier } : {}),
            ...(type === "mcq"
              ? { ch: choices, ok: answer, a: choices[answer], why }
              : { steps: steps || [], a: answer }),
          }),
        ),
      );

// the pupil marks a written answer step by step: marks that the file does not spread go one to a step, the rest to the last
const stepMarks = (steps, marks) =>
  steps.some((step) => step.marks)
    ? steps
    : steps.map((step, i) => ({
        ...step,
        marks:
          i === steps.length - 1
            ? Math.max(0, marks - i)
            : i < marks - 1
              ? 1
              : 0,
      }));

const namePair = (name, lang) => [name.ar, name.en || name[lang]];
const titlesOf = (data) => [
  namePair(data.name, data.lang),
  ...data.terms.map((term) =>
    term.units.map((unit) => [
      namePair(unit.name, data.lang),
      unit.lessons.map((lesson) => namePair(lesson.title, data.lang)),
    ]),
  ),
];

function main() {
  const args = process.argv.slice(2);
  const option = (name) =>
    args.includes(name) ? args[args.indexOf(name) + 1] : null;
  const from = option("--from") || "/mnt/project-files/intl-eg";
  const preview = option("--preview");
  const out = preview || join(dirname(fileURLToPath(import.meta.url)), "..");
  const read = (file) => JSON.parse(readFileSync(join(from, file), "utf8"));
  const has = (file) => existsSync(join(from, file));
  const register = read("register/systems.json");
  const schools = has("register/schools.json")
    ? read("register/schools.json").schools
    : [];

  const bad = checkRegister(register);
  const data = {};
  const wanted = (_, system, year, track) => {
    const file = `lessons/${track.cur.c}/${track.cur.k}.json`;
    return (
      (preview ? has(file) : track.ready) &&
      !register.systems.find(({ id }) => id === system).appOff
    );
  };
  const systems = forApp(register, wanted);
  const curricula = new Map(
    systems
      .flatMap((system) =>
        system.stages.flatMap((stage) =>
          stage.years.flatMap((year) => year.tracks.map(({ cur }) => cur)),
        ),
      )
      .map((cur) => [cur.c + "/" + cur.k, cur]),
  );
  curricula.forEach(({ c, k }, id) => {
    if (!has(`lessons/${id}.json`)) {
      return fail(bad, id, "ready, but there is no lesson file");
    }
    const lessons = read(`lessons/${id}.json`);
    bad.push(...checkLessons(lessons, c, k));
    (lessons.terms || []).forEach((term) =>
      term.units.forEach((unit) =>
        unit.lessons.forEach((lesson) => {
          if ((lessons.acts || {})[lesson.id]) {
            lesson.acts = lessons.acts[lesson.id]; // the lesson page finds the activities in the lesson itself
          }
        }),
      ),
    );
    delete lessons.acts;
    const exams = has(`exams/${id}.json`)
      ? read(`exams/${id}.json`)
      : { key: k, cc: c, lang: lessons.lang, name: lessons.name, papers: [] };
    exams.papers.push(...unitTests(lessons, c, k));
    data[id] = { lessons, ...(exams.papers.length ? { exams } : {}) };
    lessons.terms.forEach((term, ti) =>
      term.units.forEach((unit, ui) => {
        // the questions are in the exam file; the unit only says that it has a test
        unit.test = exams.papers.some(
          (paper) => paper.term === ti + 1 && paper.units && paper.units[ui],
        )
          ? 1
          : undefined;
        unit.lessons.forEach((lesson) => {
          lesson.quiz = lesson.quiz && quizItems(lesson.quiz);
        });
      }),
    );
  });
  // while the lessons are being written, their faults are reported but do not stop the preview
  bad.forEach((line) => console.log("✗ " + line));
  console.log(
    `${systems.length} systems, ${curricula.size} years with lessons, ${schools.length} schools in the register, ${bad.length} faults`,
  );
  if (args.includes("--check") || (bad.length && !preview)) {
    process.exit(bad.length ? 1 : 0);
  }

  const packs = {};
  const keep = new Set();
  Object.entries(data).forEach(([id, kinds]) => {
    packs[id] = {};
    Object.entries(kinds).forEach(([kind, content]) => {
      const text = JSON.stringify(content);
      const hash = createHash("sha256").update(text).digest("hex");
      const file = `packs/${id}.${kind}.${hash.slice(0, 12)}.json`;
      mkdirSync(dirname(join(out, file)), { recursive: true });
      writeFileSync(join(out, file), text);
      keep.add(file);
      packs[id][kind] = [hash, Buffer.byteLength(text)];
    });
  });
  const write = (name, global, value) => {
    mkdirSync(join(out, "www/intl"), { recursive: true });
    writeFileSync(
      join(out, "www/intl", name),
      `window.${global} = ${JSON.stringify(value)};\n`,
    );
  };
  write("eg.js", "MWK_INTL", { asOf: register.asOf, systems, packs });
  write("eg-schools.js", "MWK_INTL_SCHOOLS", schoolsForApp(schools, systems));
  write(
    "eg-titles.js",
    "MWK_INTL_TITLES",
    Object.fromEntries(
      Object.entries(data).map(([id, { lessons }]) => [id, titlesOf(lessons)]),
    ),
  );
  cleanPacks(out, keep);
}

// The version before this one stays: a phone that has not updated yet still asks for it. Older ones go.
function cleanPacks(out, keep) {
  const listFile = join(out, "packs/versions.json");
  const versions = existsSync(listFile)
    ? JSON.parse(readFileSync(listFile, "utf8"))
    : [];
  const now = [...keep].sort();
  const next =
    JSON.stringify(versions[0]) === JSON.stringify(now)
      ? versions
      : [now, ...versions].slice(0, 2);
  const needed = new Set(next.flat());
  if (!existsSync(join(out, "packs"))) {
    return;
  }
  readdirSync(join(out, "packs"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .forEach(({ name }) =>
      readdirSync(join(out, "packs", name)).forEach((file) => {
        if (!needed.has(`packs/${name}/${file}`)) {
          rmSync(join(out, "packs", name, file));
        }
      }),
    );
  writeFileSync(listFile, JSON.stringify(next, null, 1) + "\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
