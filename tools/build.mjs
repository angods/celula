import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';
import { REVISION } from 'three';

await build({
  entryPoints: ['three-entry.js'],
  outfile: '../lib/three-bundle.js',
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2020',
  legalComments: 'inline',
  banner: {
    js: `/*! three.js r${REVISION}, MIT · LICENSE-three.txt · Generado con npm run build en tools/ */`,
  },
});
await copyFile('node_modules/three/LICENSE', '../lib/LICENSE-three.txt');
