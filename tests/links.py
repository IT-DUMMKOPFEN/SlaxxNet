"""Asks every streaming address once whether it still exists. A report, not a verdict: many services block data centres.
   usage: python3 tests/links.py"""
import concurrent.futures, pathlib, subprocess, sys, json
ROOT = pathlib.Path(__file__).resolve().parent.parent
js = "import('" + (ROOT / 'extension/lib/streaming.js').as_uri() + "').then(m=>console.log(JSON.stringify(m.STREAMING)))"
data = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout); urls = sorted({(u, n) for c in data.values() for g in c.values() for n, u in g})
def ask(x):
    r = subprocess.run(['curl', '-sL', '-o', '/dev/null', '-m', '25', '-A', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', '-w', '%{http_code} %{url_effective}', x[0]], capture_output=True, text=True); return x, r.stdout or '000', r.returncode
bad = 0
with concurrent.futures.ThreadPoolExecutor(16) as ex:
    for (u, n), out, rc in ex.map(ask, urls):
        code, end = out.split(' ', 1); mark = 'dead?' if code in ('404', '410') or rc == 6 else 'blocked' if code[0] in '045' else 'ok'
        if mark != 'ok' or end.split('/')[2].removeprefix('www.') != u.split('/')[2].removeprefix('www.'): print(f'{mark:8}{code} rc={rc} {n}: {u} -> {end[:120]}'); bad += mark == 'dead?'
print(len(urls), 'addresses,', bad, 'look dead'); sys.exit(bad > 0)
