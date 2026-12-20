import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const panel = readFileSync(resolve(root, 'worker/panel.html'), 'utf8');
const logic = readFileSync(resolve(root, 'worker/logic.mjs'), 'utf8');
const output = resolve(root, 'dist/server/index.js');
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, `const panelHtml = ${JSON.stringify(panel)};\n${logic}`);
const hosting = resolve(root, 'dist/.openai/hosting.json');
mkdirSync(dirname(hosting), { recursive: true });
writeFileSync(hosting, readFileSync(resolve(root, '.openai/hosting.json')));
console.log('Built Worker and embedded panel UI.');
