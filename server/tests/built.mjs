// Files of www/ that are BUILT from the private repository mathsphere-source (node build.mjs there): says which of them were changed by hand, and whether the drawing check
// inside www/kidask.js is the one that server/worker.js has now. The fingerprints are in solver-build.json.   import { faults } from './built.mjs'
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const sha = t => createHash('sha256').update(t).digest('hex');
export const drawingCheck = worker => {
  const end = '\n  return false;\n}\n', i = worker.indexOf('/* a function of x written');
  return worker.slice(i, worker.indexOf(end, worker.indexOf("case 'flow'", i)) + end.length);
};
export function faults(root) {
  const list = JSON.parse(fs.readFileSync(join(root, 'server/tests/solver-build.json'), 'utf8'));
  const out = Object.entries(list.files).filter(([f, print]) => !fs.existsSync(join(root, 'www', f)) || sha(fs.readFileSync(join(root, 'www', f))) !== print).map(([f]) => `www/${f} is not the built file: change it in mathsphere-source and run node build.mjs`);
  if (sha(drawingCheck(fs.readFileSync(join(root, 'server/worker.js'), 'utf8'))) !== list.drawingCheck) out.push('the drawing check in server/worker.js changed: run node build.mjs in mathsphere-source, so that www/kidask.js has it too');
  return out;
}
