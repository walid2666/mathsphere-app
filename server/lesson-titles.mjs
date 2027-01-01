// The names of all lessons of a country in one small file, so that the app finds the lesson of a photographed page without loading every year.
//   node server/lesson-titles.mjs        writes www/lessons/titles/<country>.js (publish.py runs it: never edit those files by hand)
// { year key: [name of the year, [[unit, [lesson, ...]], ...] for each term] }; a name = [Arabic, English]; the place in the list is the place in the lesson file.
import fs from 'node:fs'; import { join } from 'node:path';

const LESSONS = join(import.meta.dirname, '../www/lessons'), OUT = join(LESSONS, 'titles');
const name = n => (typeof n === 'string' ? [n, n] : [n?.ar || n?.en || '', n?.en || n?.ar || '']).map(t => t.replace(/[\u200e\u200f\u2066-\u2069]/g, '').trim());

fs.mkdirSync(OUT, { recursive: true });
for (const country of ['eg', 'sa', 'kw', 'ae', 'qa']) {
  const years = {};
  for (const file of fs.readdirSync(join(LESSONS, country)).sort()) {
    if (file === 'index.js') continue;
    const key = file.slice(0, -3), window = {}; new Function('window', fs.readFileSync(join(LESSONS, country, file), 'utf8'))(window);
    const year = country === 'eg' ? window.MWK_LESSONS_EG[key] : window.MWK_LESSONS_C[country][key];
    years[key] = [name(year.name), ...year.terms.map(term => (term.units || []).map(unit => [name(unit.name), (unit.lessons || []).map(lesson => name(lesson.title))]))];
  }
  fs.writeFileSync(join(OUT, country + '.js'), `(window.MWK_TITLES = window.MWK_TITLES || {}).${country} = ${JSON.stringify(years)};\n`);
}
