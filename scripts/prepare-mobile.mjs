/* Copies static web app files into ./www for Capacitor Android & iOS builds */
import { cpSync, mkdirSync, rmSync } from 'fs';
import { join, resolve } from 'path';

const root = resolve(process.cwd());
const out = join(root, 'www');
const entries = ['index.html', 'manifest.webmanifest', 'sw.js', 'styles', 'src', 'icons'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const item of entries) {
  cpSync(join(root, item), join(out, item), { recursive: true });
}

console.log('Prepared ./www bundle for Capacitor (iOS & Android).');
