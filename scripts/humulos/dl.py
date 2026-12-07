import os, sys, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
lst, out = sys.argv[1], sys.argv[2]
urls = open(lst).read().split()
def one(u):
    p = os.path.join(out, re.sub(r'^https?://humulos\.com/digimon/images/', '', u))
    if os.path.exists(p) and os.path.getsize(p) > 0: return 'skip'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30) as r:
                open(p, 'wb').write(r.read()); time.sleep(0.1); return 'ok'
        except urllib.error.HTTPError as e:
            if e.code == 404: return '404 ' + u
            time.sleep(2)
        except Exception:
            time.sleep(2)
    return 'fail ' + u
with ThreadPoolExecutor(6) as ex:
    res = list(ex.map(one, urls))
bad = [r for r in res if r not in ('ok', 'skip')]
print('ok', res.count('ok'), 'skip', res.count('skip'), 'bad', len(bad)); print('\n'.join(bad[:40]))
