"""Turn the Humulos charts + cards into the app dataset and an image download list."""
import json, os, re, sys
D, OUT, PUB = sys.argv[1], sys.argv[2], sys.argv[3]
ch = json.load(open(os.path.join(D, 'charts.json')))
cards = json.load(open(os.path.join(D, 'cards.json')))

SERIES = [
    ('original', 'Digital Monster Color', ['dmc']),
    ('pendulum', 'Pendulum Color', ['penc']),
    ('xros', 'Xros Wars 15th Edition', ['dmxw']),
    ('special', 'Special Editions', ['dmgz', 'pengz', 'dmh']),
]
PAGE_LABEL = {'dmgz': 'Godzilla 70th', 'pengz': 'Pendulum Godzilla', 'dmh': 'Monster Hunter 20th', 'dmxw': 'Xros Wars'}
def local(url):
    if not url: return None
    p = re.sub(r'^(https?:)?//humulos\.com/digimon/images/', '', url)
    return '/img/' + p

images = set()
def img(url):
    if url and not url.endswith('/blank.gif') and not re.search(r'/\.(gif|jpg|png)$', url):
        images.add('https:' + url if url.startswith('//') else url)
        path = local(url)
        if path.endswith('.jpg') and '/art/' in path: path = path[:-4] + '.webp'
        return path if os.path.exists(PUB + path) else None
    return None

def stage(s):
    m = re.match(r'Stage\s*([IVX+]*)\s*\((.*)\)', s)
    if m and m.group(2): return m.group(1), m.group(2)
    return '', s if s and s != 'Stage ()' else 'Digimon'

series_out, versions_out = [], []
for sid, sname, pages in SERIES:
    series_out.append(dict(id=sid, name=sname))
    for p in pages:
        for c in ch[p]['charts']:
            mons, seen = [], set()
            for m in c['digimon']:
                k = '|'.join((m['id'], m['device'], m['version']))
                card = cards.get(k)
                if not card or not card['name'] or m['id'] in seen: continue
                seen.add(m['id'])
                lvl, st = stage(card['stage'])
                mons.append(dict(
                    id=m['id'], name=card['name'], stageLevel=lvl, stage=st,
                    attribute=card['attribute'] or None,
                    sprite=img(m['frame1'] or card['dot']), sprite2=img(m['frame2']),
                    art=img(card['art'] or m['art']),
                    from_=card['from_'], to=card['to'],
                    stats={k: v for k, v in card['stats'].items() if re.search(r'\d', v) and not v.startswith(':')},
                ))
            ids = {x['id'] for x in mons}
            for x in mons:
                x['evolvesFrom'] = [dict(id=e['id'], name=e['name'], reqs=e['reqs'], inChart=e['id'] in ids) for e in x.pop('from_')]
                x['evolvesTo'] = [dict(id=e['id'], name=e['name'], reqs=e['reqs'], inChart=e['id'] in ids) for e in x.pop('to')]
            bg = next((m['bg'] for m in c['digimon'] if m.get('bg')), None)
            title = c['title'] or c['id']
            if p in PAGE_LABEL and sid == 'special': title = f"{PAGE_LABEL[p]} · {title}" if PAGE_LABEL[p] not in title else title
            versions_out.append(dict(
                id=f'{p}-{c["id"]}', series=sid, name=title,
                egg=img(c['egg']), background=img(bg),
                roster=[r for r in (c['roster'] or []) if '<' not in r],
                digimon=mons,
            ))
os.makedirs(OUT, exist_ok=True)
json.dump(dict(series=series_out, versions=versions_out), open(os.path.join(OUT, 'dataset.json'), 'w'), separators=(',', ':'))
open(os.path.join(D, 'images.txt'), 'w').write('\n'.join(sorted(images)))
print('versions', len(versions_out), 'digimon', sum(len(v['digimon']) for v in versions_out), 'images', len(images))
for v in versions_out: print(' ', v['id'], v['name'], len(v['digimon']), v['egg'], v['background'])
