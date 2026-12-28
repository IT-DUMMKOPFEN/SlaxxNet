// Compares the pretended time zone with Node's own behaviour in that zone
import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../extension/spoof/main.js', import.meta.url), 'utf8'), body = `
 const out=[]; const S=['2026-03-29T02:30:00','2026-10-25T02:30','2026-12-28','Dec 28, 2026 07:35','2026-07-01T12:00:00Z','2026/3/8 2:30','1995-12-17T03:24:00+05:30','Tue, 01 Jan 2030 00:00:00 GMT','x','2024-02-29'];
 for(const s of S){const d=new Date(s);out.push(+d,Date.parse(s),String(d),d.getTimezoneOffset(),d.getHours(),d.getDay(),d.toLocaleString('en-US'))}
 for(let i=0;i<400;i++){const d=new Date(2026,0,1+i,i%24,i*7%60,5,9);out.push(+d,d.getDate(),d.getMonth(),d.getHours());d.setMonth(d.getMonth()+3,15);out.push(+d);d.setHours(30,61);out.push(+d);d.setDate(-3);out.push(+d);d.setFullYear(1999);out.push(+d,d.toString())}
 const e=new Date(2020,1);out.push(+new Date(e),+new Date(99,0),new Date(0).toDateString(),new Date(NaN).getHours(),new Date('x').toString(),e instanceof Date,typeof Date(),Object.prototype.toString.call(e),JSON.stringify(e),e.constructor===Date,class_());
 function class_(){class X extends Date{f(){return this.getHours()}};const x=new X(2020,5,5,7);return [x.f(),x instanceof X].join()}
 console.log(JSON.stringify(out));`;
const run = (tz, code) => execFileSync(process.execPath, ['-e', code], { env: { ...process.env, TZ: tz, LANG: 'en_US.UTF-8' } }).toString();
let bad = 0;
for (const z of ['Europe/Berlin', 'America/New_York', 'Asia/Kolkata', 'Australia/Sydney', 'America/Sao_Paulo', 'UTC']) for (const from of ['Europe/Berlin', 'America/Los_Angeles']) {
  const a = JSON.parse(run(z, body)), b = JSON.parse(run(from, `globalThis.__slaxxnet={tz:'${z}'};globalThis.navigator??={userAgent:''};${src};${body}`));
  const diff = a.map((x, i) => [i, x, b[i]]).filter(x => x[1] !== x[2]); if (diff.length) { bad++; console.log('DIFF', from, '->', z, diff.length, 'of', a.length, JSON.stringify(diff.slice(0, 4))); } else console.log('ok  ', from, '->', z, a.length);
}
process.exit(bad ? 1 : 0);
