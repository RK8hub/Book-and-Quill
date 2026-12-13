#!/usr/bin/env node
// Copies the web app build into the Astro site so it can be served at /play/.
import {cp, rm} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'dist-web');
const dest = join(root, 'site', 'public', 'play');

await rm(dest, {recursive: true, force: true});

if (process.argv.includes('--clean')) {
  console.log('[site] removed site/public/play');
} else {
  await cp(source, dest, {recursive: true});
  console.log('[site] dist-web -> site/public/play');
}
