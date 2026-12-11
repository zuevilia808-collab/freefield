// Открыть окна Chrome Freefield для ручного входа: каждое окно — в своём профиле Chrome (= свой аккаунт Google),
// с вкладками нужных сайтов. Пока идёт вход, уборка Freefield окна и вкладки не закрывает (файл .login-hold).
//   node open-logins.mjs 1:arena,flow,krea 2:arena,tripo  [--hours 2]
//   node open-logins.mjs --release      — снять удержание (вход закончен)
// Пароли и коды вводит сам пользователь; скрипт только открывает страницы.
import fs from 'node:fs';
import {openWindow, profileDirOf, LOGIN_HOLD_FILE} from './bridge.js';

const google = home => 'https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(home);
export const LOGIN_URLS = {
  arena: 'https://arena.ai/video',
  flow: google('https://flow.google.com/'),
  vids: google('https://docs.google.com/videos'),
  dola: 'https://www.dola.com/chat/',
  krea: 'https://www.krea.ai/3d',
  tripo: 'https://studio.tripo3d.ai/',
  hunyuan: 'https://hy3d.tencent.ai/',
  hf: 'https://huggingface.co/login',
};

const args = process.argv.slice(2);
if (args.includes('--release')) { fs.rmSync(LOGIN_HOLD_FILE, {force: true}); console.log('удержание снято'); process.exit(0); }
const hi = args.indexOf('--hours');
const hours = hi >= 0 ? Number(args[hi + 1]) || 2 : 2;
const plan = args.filter((a, i) => /^\d+:/.test(a) && i !== hi + 1).map(a => {
  const [p, list] = a.split(':');
  return {p: +p, sites: list.split(',').filter(Boolean)};
});
if (!plan.length) { console.log('пример: node open-logins.mjs 1:arena,flow 2:krea'); process.exit(1); }
const bad = plan.flatMap(x => x.sites).filter(s => !LOGIN_URLS[s]);
if (bad.length) { console.log('неизвестные сайты:', bad.join(', '), '— есть:', Object.keys(LOGIN_URLS).join(', ')); process.exit(1); }

fs.writeFileSync(LOGIN_HOLD_FILE, String(Date.now() + hours * 3600e3));
for (const {p, sites} of plan) {
  openWindow(profileDirOf(p), sites.map(s => LOGIN_URLS[s]));
  console.log(`аккаунт ${p} (${profileDirOf(p)}): ${sites.join(', ')}`);
  await new Promise(r => setTimeout(r, 2500));   // окна по очереди — Chrome не путает профили
}
console.log(`окна и вкладки не закрываются ${hours} ч (или до node open-logins.mjs --release)`);
