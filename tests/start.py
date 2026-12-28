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
if good and os.environ.get('DURING'): good = subprocess.run(os.environ['DURING'], shell=True).returncode == 0
p.terminate() if p.poll() is None else None
try: p.wait(30)
except subprocess.TimeoutExpired: p.kill(); p.wait()
# the launcher on Windows has already ended, so close the browser itself and make sure the next test meets a new one
if os.name == 'nt': subprocess.run(['powershell', '-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.Name -ne 'powershell.exe' -and $_.CommandLine -like '*" + os.path.basename(prof) + "*' } | ForEach-Object { Write-Host $_.ExecutablePath; Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } "])
for _ in range(20):
    try: get.open('http://127.0.0.1:9555/json/version', timeout=2); time.sleep(1)
    except Exception: break
else: good = False; print('old browser is still running')
sys.exit(not good)
