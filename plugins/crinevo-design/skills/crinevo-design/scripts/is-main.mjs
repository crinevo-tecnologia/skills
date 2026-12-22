// Tells whether a module is the script being run. Compares real paths, because skills are often installed as
// symlinks: argv keeps the linked path while import.meta.url points at the target.
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function isMain(moduleUrl) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}
