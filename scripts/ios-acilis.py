# Açılış süresi, ağ bağlantısı ve ekran görüntüsü: python3 scripts/ios-acilis.py <Tosbi.app> <ad=simülatör>...
import json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
APP, KIMLIK = sys.argv[1], 'com.digiones.tosbi'
JS = """(()=>{const b=()=>document.querySelector('main button')&&document.fonts.status==='loaded'?requestAnimationFrame(()=>requestAnimationFrame(()=>{console.log('TOSBI_HAZIR '+Date.now()+' '+Math.round(performance.now()));if(window.__adim)window.__adim()})):setTimeout(b,8);b();
window.__adim=()=>{const s=%s;let i=0;const k=()=>{if(i>=s.length){console.log('TOSBI_BITTI');return}const e=document.querySelector('[data-id="'+s[i]+'"]');if(e){i++;e.click()}setTimeout(k,700)};k()}})()"""
def kayit(dil, **ek): return json.dumps({'v': 1, 'lang': dil, 'langChosen': True, 'arabDigits': dil == 'ar', 'who': 'deniz', 'whoChosen': True, 'storySeen': True, 'stars': {'1-1': 3, '1-2': 3, '1-3': 2, '1-4': 3}, 'plays': {'1-1': 1}, 'coins': 45, 'visited': [0], **ek})
def ac(u, adimlar, k):
    e = {**os.environ, 'SIMCTL_CHILD_TOSBI_JS': JS % json.dumps(adimlar)}
    subprocess.run(['xcrun', 'simctl', 'terminate', u, KIMLIK], capture_output=True); time.sleep(.6)
    t = time.time() * 1000
    p = subprocess.Popen(['xcrun', 'simctl', 'launch', '--console-pty', u, KIMLIK, '-CapacitorStorage.tosbi.kayit', '"' + k.replace('"', '\\"') + '"'], env=e, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace')
    hazir = None; dogdu = t; son = time.time() + 25
    for l in p.stdout:
        if re.match(KIMLIK + r': \d+', l): dogdu = time.time() * 1000
        m = re.search(r'TOSBI_HAZIR (\d+) (\d+)', l)
        if m: hazir = (round(int(m[1]) - t), round(int(m[1]) - dogdu), int(m[2]))
        if 'TOSBI_BITTI' in l or time.time() > son: break
    return p, hazir
def bak(x):
    ad, u = x.split('='); subprocess.run(['xcrun', 'simctl', 'install', u, APP], check=True); time.sleep(2); s = []
    for _ in range(4):
        p, h = ac(u, [], kayit('tr')); s.append(h); p.kill()
    p, _ = ac(u, ['oyna'], kayit('tr')); time.sleep(1.5)
    pids = [l.split()[0] for l in subprocess.run(['ps', '-axo', 'pid,command'], capture_output=True, text=True).stdout.splitlines() if u in l and 'Tosbi.app/Tosbi' in l]
    ag = subprocess.run(['lsof', '-nP', '-i', '-a', '-p', ','.join(pids or ['0'])], capture_output=True, text=True).stdout.strip()
    subprocess.run(['xcrun', 'simctl', 'io', u, 'screenshot', os.path.abspath(f'cikti/ios/{ad}-harita.png')], capture_output=True); p.kill()
    return f'{ad}: açılış ms (komuttan, süreçten, sayfadan) {s} | uygulamanın ağ bağlantısı: {ag or "yok"} (pid {pids})'
with ThreadPoolExecutor(1) as h:
    for r in h.map(bak, sys.argv[2:]): print(r, flush=True)
