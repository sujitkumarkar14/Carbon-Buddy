import { cpSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoShared = resolve(scriptDir, '../../shared');
const dest = resolve(scriptDir, '../src/shared');

rmSync(dest, { recursive: true, force: true });
cpSync(repoShared, dest, { recursive: true });
