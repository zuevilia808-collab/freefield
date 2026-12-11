// Где Freefield видел вход, а где нет — по последним проверкам (.state.json), без открытия сайтов.
//   node login-report.mjs          — таблица
//   node login-report.mjs --plan   — готовая строка для open-logins.mjs (только сайты с «НЕТ» и «?»)
// «?» — Freefield этот сайт в этом аккаунте ещё не открывал.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const s = JSON.parse(fs.readFileSync(path.join(HERE, '.state.json'), 'utf8'));
const accts = {1: s, ...(s.profiles || {})};
const SITES = ['flow', 'arena', 'dola', 'vids'], SITES3D = ['tripo', 'hunyuan', 'krea', 'hf'];
const mark = v => v === true ? 'да' : v === false ? 'НЕТ' : '?';
const plan = [];
console.log('акк | ' + [...SITES, ...SITES3D].map(x => x.padEnd(7)).join(' '));
for (const [p, a] of Object.entries(accts).sort((x, y) => x[0] - y[0])) {
  const row = [...SITES.map(k => a.login?.[k]?.ok), ...SITES3D.map(k => a.site3d?.[k]?.login)];
  console.log(String(p).padStart(3) + ' | ' + row.map(v => mark(v).padEnd(7)).join(' '));
  const need = [...SITES, ...SITES3D].filter((k, i) => row[i] !== true && k !== 'dola');
  if (need.length) plan.push(`${p}:${need.join(',')}`);
}
if (process.argv.includes('--plan')) console.log('\nnode open-logins.mjs ' + plan.join(' '));
