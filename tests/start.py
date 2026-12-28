"""Starts a finished package and checks that Helium really runs the SlaxxNet extension.
   usage: python tests/start.py <program> [more arguments]"""
import json, os, subprocess, sys, tempfile, time, urllib.request
ID = 'ddjpiigghfpfbmgcidkeepfbpgbohnkc'; version = json.load(open(os.path.join(os.path.dirname(__file__), '../extension/manifest.json'), encoding='utf-8'))['version']
prof = tempfile.mkdtemp(); p = subprocess.Popen(sys.argv[1:] + ['--user-data-dir=' + prof, '--remote-debugging-port=9555', '--no-first-run'])
get = urllib.request.build_opener(urllib.request.ProxyHandler({})); seen, good = [], False
for _ in range(60):
    time.sleep(1)
    try:
        seen = json.load(get.open('http://127.0.0.1:9555/json', timeout=3)); browser = json.load(get.open('http://127.0.0.1:9555/json/version', timeout=3))
        if any(ID in t['url'] for t in seen): good = True; break
    except Exception: pass
print([(t['type'], t['title'], t['url'][:70]) for t in seen]); print('SlaxxNet', version, browser['Browser'] if seen else 'did not start', '->', 'ok' if good else 'FAILED')
p.terminate() if p.poll() is None else None
if os.name == 'nt': subprocess.run('wmic process where "CommandLine like \'%remote-debugging-port=9555%\'" call terminate', shell=True, capture_output=True)
sys.exit(not good)
