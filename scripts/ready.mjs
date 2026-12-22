// Prints what still blocks publishing, and fails while there is anything.
import { openChecks } from '../src/open-checks.ts';

if (openChecks.length === 0) {
  console.log('Ready to publish: no open checks.');
} else {
  console.log(`Not ready to publish. Open checks: ${openChecks.length}`);
  for (const { id, needs } of openChecks) console.log(`- ${id}: ${needs}`);
  process.exitCode = 1;
}
