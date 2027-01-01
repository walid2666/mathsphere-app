// The model of a problem is written once, in server/plan.js; the app reads the same text as www/svplan.js.   node server/tests/sync.mjs [--check]
import fs from 'node:fs'; import { join } from 'node:path'; import { faults } from './built.mjs';
const R = join(import.meta.dirname, '../..'), src = fs.readFileSync(join(R, 'server/plan.js'), 'utf8'), out = join(R, 'www/svplan.js'), names = [...src.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
export const text = '// Made from server/plan.js by server/tests/sync.mjs: change it there, never here.\n(function () {\n\'use strict\';\n' + src.replace(/^export /gm, '') + '\nwindow.MWPlan = { ' + names.join(', ') + ' };\n})();\n';
// The check of a drawing is written once too, in server/worker.js; build.mjs of mathsphere-source puts it into www/kidask.js (see built.mjs).
if (process.argv.includes('--check')) { const bad = faults(R); if (bad.length) { console.log(bad.join('\n')); process.exit(1); } }
if (process.argv.includes('--check')) { const same = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === text; console.log(same ? 'ok: www/svplan.js is server/plan.js' : 'www/svplan.js is not the text of server/plan.js: run node server/tests/sync.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(out, text); console.log('www/svplan.js written');
