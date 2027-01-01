// The international systems inside Egypt: the checks of the register and lesson files, and what stands in this version (www/intl, packs).
//   node server/tests/intl.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkLessons, checkRegister, unitTests } from '../intl-register.mjs';

const REPO = join(import.meta.dirname, '../..');
const two = text => ({ ar: 'نص ' + text, en: text });
const practice = Array.from({ length: 50 }, (_, i) => ({ q: `${i} + 1`, a: String(i + 1) }));
const lesson = (id, more) => ({ id, title: two('title'), sections: [{ h: two('h'), p: two('p') }], practice, ...more });
const year = (lessons, test) => ({
  cc: 'cie',
  key: 'y10',
  lang: 'en',
  name: two('Year 10'),
  branches: { number: two('Number') },
  terms: [{ name: two('Full year'), units: [{ no: 1, name: two('unit'), branch: 'number', lessons, test }] }],
});
const faults = lessons => checkLessons(year(lessons), 'cie', 'y10').join('\n');

assert.equal(faults([lesson('cie-y10-t1-1')]), '');
assert.match(faults([lesson('cie-y10-t1-1'), lesson('cie-y10-t1-1')]), /id twice/);
assert.match(faults([lesson('us-g9-t1-1')]), /lesson id us-g9/);
assert.match(faults([lesson('cie-y10-t1-1', { title: { ar: 'عنوان' } })]), /one language is missing at \/title/);
assert.match(faults([lesson('cie-y10-t1-1', { practice: practice.slice(0, 20) })]), /20 exercises/);
assert.match(faults([lesson('cie-y10-t1-1', { quiz: [{ k: 'mcq', t: two('q'), ch: ['1', '2'], ok: 2, a: '3' }] })]), /right choice/);
assert.match(faults([]), /no lessons/);

const register = track => ({
  systems: [
    {
      id: 'gb',
      name: two('British'),
      stages: [
        {
          id: 'ks4',
          name: two('KS4'),
          years: [
            {
              id: 'y10',
              name: two('Year 10'),
              age: '14-15',
              tracks: [{ id: 'cie-0580', name: two('IGCSE'), cur: { c: 'cie', k: 'y10' }, ...track }],
            },
          ],
        },
      ],
    },
  ],
});
assert.deepEqual(checkRegister(register({ ready: false })), []);
assert.match(checkRegister(register({ ready: true })).join(), /without the date/);
assert.match(checkRegister(register({ ready: true, reviewed: '2027-01-02', status: 'NOT VERIFIED' })).join(), /not verified/);

const tested = year([lesson('cie-y10-t1-1')], {
  title: two('Unit test'),
  minutes: 30,
  total: 5,
  items: [
    { k: 'mcq', t: two('choose'), ch: ['1', '2'], ok: 1, a: '2', marks: 1 },
    { k: 'solve', t: two('solve'), a: '7', marks: 4, steps: [{ t: two('a') }, { t: two('b') }] },
  ],
});
const [paper] = unitTests(tested, 'cie', 'y10');
assert.deepEqual(
  paper.units[0].parts.map(part => part.items.map(item => [item.n, item.type, item.marks, item.answer])),
  [[[1, 'mcq', 1, 1]], [[2, 'essay', 4, '7']]]
);
assert.deepEqual(
  paper.units[0].parts[1].items[0].steps.map(step => step.marks),
  [1, 3]
);

// this version: every pack that the app may ask for is there, unchanged, and no paused system is offered
const window = {};
const file = name => readFileSync(join(REPO, name), 'utf8');
new Function('window', file('www/intl/eg.js'))(window);
const { systems, packs } = window.MWK_INTL;
const offered = systems.flatMap(system => system.stages.flatMap(stage => stage.years.flatMap(({ tracks }) => tracks)));
assert.ok(!systems.some(({ id }) => id === 'ib'), 'IB is paused');
offered.forEach(({ cur }) => assert.ok((packs[cur.c + '/' + cur.k] || {}).lessons, `no lessons for ${cur.c}/${cur.k}`));
Object.entries(packs).forEach(([id, kinds]) =>
  Object.entries(kinds).forEach(([kind, [hash, bytes]]) => {
    const name = `packs/${id}.${kind}.${hash.slice(0, 12)}.json`;
    assert.ok(existsSync(join(REPO, name)), name + ' is missing');
    const text = file(name);
    assert.equal(createHash('sha256').update(text).digest('hex'), hash, name);
    assert.equal(Buffer.byteLength(text), bytes, name);
  })
);
console.log(`ok    international systems: ${systems.length} shown, ${offered.length} tracks, ${Object.keys(packs).length} years to download`);
