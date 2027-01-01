// The model of a problem is written once, in server/plan.js; the app reads the same text as www/svplan.js.   node server/tests/sync.mjs [--check]
import fs from 'node:fs'; import { join } from 'node:path'; import { faults } from './built.mjs';
const R = join(import.meta.dirname, '../..'), read = f => fs.readFileSync(join(R, 'server', f), 'utf8'), src = read('plan.js'), out = join(R, 'www/svplan.js'), named = s => [...s.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]), names = named(src);
// a module that plan.js takes names from (chance.js) keeps its own names to itself
const inner = f => { const s = read(f), n = named(s); names.push(...n); return `const { ${n.join(', ')} } = (function () {\n${s.replace(/^import .*\n/gm, '').replace(/^export /gm, '')}\nreturn { ${n.join(', ')} };\n})();\n`; };
const bare = s => s.replace(/^[ \t]*\/\/.*\n/gm, ''); // the phone loads the code, not the notes on lines of their own
const body = src.replace(/^import \{[^}]*\} from '\.\/([\w.]+)';\n/gm, (m, f) => inner(f)).replace(/^export \{[^}]*\} from .*\n/gm, '');
export const text = '// Made from server/plan.js by server/tests/sync.mjs: change it there, never here.\n(function () {\n\'use strict\';\n' + bare(body).replace(/^export /gm, '') + '\nwindow.MWPlan = { ' + names.join(', ') + ' };\n})();\n';
// The check of a drawing is written once too, in server/worker.js; build.mjs of mathsphere-source puts it into www/kidask.js (see built.mjs).
if (process.argv.includes('--check')) { const bad = faults(R); if (bad.length) { console.log(bad.join('\n')); process.exit(1); } }
if (process.argv.includes('--check')) { const same = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === text; console.log(same ? 'ok: www/svplan.js is server/plan.js' : 'www/svplan.js is not the text of server/plan.js: run node server/tests/sync.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(out, text); console.log('www/svplan.js written');
