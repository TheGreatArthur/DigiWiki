"""Turn the Humulos charts + cards into the app dataset (index + one file per version)."""
import json, os, re, sys
from collections import OrderedDict

D, PUB = sys.argv[1], sys.argv[2]
ch = json.load(open(os.path.join(D, 'charts.json')))
cards = json.load(open(os.path.join(D, 'cards.json')))

SERIES = [
    ('original', 'Digital Monster Color', ['dmc']),
    ('pendulum', 'Pendulum Color', ['penc']),
    ('xros', 'Xros Wars 15th Edition', ['dmxw']),
    ('special', 'Special Editions', ['dmgz', 'pengz', 'dmh']),
]
PAGE_LABEL = {'dmgz': 'Godzilla 70th', 'pengz': 'Pendulum Godzilla', 'dmh': 'Monster Hunter 20th'}
COLUMN_STAGE = {'baby': 'Baby I', 'babyII': 'Baby II', 'child': 'Child', 'adult': 'Adult', 'perfect': 'Perfect',
                'ultimate': 'Ultimate', 'super': 'Super Ultimate', 'superduper': 'Super Ultimate'}
FAQ = re.compile(r'\s*\(See FAQ[^)]*\)')

images = set()


def img(url):
    if not url or url.endswith('/blank.gif') or re.search(r'/\.(gif|jpg|png)$', url):
        return None
    images.add('https:' + url if url.startswith('//') else url)
    path = '/img/' + re.sub(r'^(https?:)?//humulos\.com/digimon/images/', '', url)
    if path.endswith('.jpg') and '/art/' in path:
        path = path[:-4] + '.webp'
    return path if os.path.exists(PUB + path) else None


def stage(card_stage, column):
    m = re.match(r'Stage\s*([IVX+]*)\s*\((.*)\)', card_stage or '')
    if m and m.group(2):
        return m.group(1), m.group(2)
    if card_stage and card_stage != 'Stage ()':
        return '', card_stage
    return '', COLUMN_STAGE.get(column, '—')


def clock(v):
    m = re.match(r'(\d{1,2}):(\d{2})\s*([AP]M)?$', v.strip())
    if not m:
        return v
    h, mi, ap = int(m.group(1)), m.group(2), m.group(3)
    if ap == 'PM' and h != 12:
        h += 12
    if ap == 'AM' and h == 12:
        h = 0
    return f'{h:02d}:{mi}'


def clean_stats(stats):
    out = {}
    for k, v in stats.items():
        if not re.search(r'\d', v) or v.startswith(':'):
            continue
        k = 'DP' if k in ('Energy', 'Energy (DP)') else k
        out[k] = clock(v) if k == 'Sleep Time' else v
    return out


def merge_links(links):
    """One entry per target; duplicated targets (several Jogress options) get their reqs merged."""
    merged = OrderedDict()
    for e in links:
        reqs = [FAQ.sub('', r).strip() for r in e['reqs']]
        if e['id'] in merged:
            merged[e['id']]['reqs'] += [r for r in reqs if r not in merged[e['id']]['reqs']]
        else:
            merged[e['id']] = dict(id=e['id'], name=e['name'], reqs=reqs)
    return list(merged.values())


versions = []
for sid, sname, pages in SERIES:
    for p in pages:
        for c in ch[p]['charts']:
            mons, seen = [], set()
            for m in c['digimon']:
                card = cards.get('|'.join((m['id'], m['device'], m['version'])))
                if not card or not card['name'] or m['id'] in seen:
                    continue
                seen.add(m['id'])
                lvl, st = stage(card['stage'], m.get('column'))
                mons.append(dict(
                    id=m['id'], name=card['name'], stageLevel=lvl, stage=st,
                    attribute=card['attribute'] or None,
                    sprite=img(m['frame1'] or card['dot']), sprite2=img(m['frame2']),
                    art=img(card['art'] or m['art']),
                    stats=clean_stats(card['stats']),
                    evolvesFrom=merge_links(card['from_']), evolvesTo=merge_links(card['to']),
                ))
            title = c['title'] or c['id']
            if p in PAGE_LABEL and PAGE_LABEL[p] not in title:
                title = f'{PAGE_LABEL[p]} · {title}' if p == 'pengz' else title
            versions.append(dict(
                id=f'{p}-{c["id"]}', page=p, series=sid, name=title,
                egg=img(c['egg']), background=img(next((m['bg'] for m in c['digimon'] if m.get('bg')), None)),
                digimon=mons,
            ))

# Resolve every link to a concrete version: same chart, then a version named in the
# requirement text, then the same device page, then the same series, then anywhere.
by_version = {v['id']: {d['id']: d for d in v['digimon']} for v in versions}


def resolve(link, v):
    if link['id'] in by_version[v['id']]:
        return v['id']
    text = ' '.join(link['reqs']).lower()
    named = [o for o in versions if o['name'].lower() in text and link['id'] in by_version[o['id']]]
    for pool in (named,
                 [o for o in versions if o['page'] == v['page']],
                 [o for o in versions if o['series'] == v['series']],
                 versions):
        for o in pool:
            if link['id'] in by_version[o['id']]:
                return o['id']
    return None


unresolved = 0
for v in versions:
    for d in v['digimon']:
        for key in ('evolvesFrom', 'evolvesTo'):
            for e in d[key]:
                e['versionId'] = resolve(e, v)
                target = by_version.get(e['versionId'], {}).get(e['id'])
                e['sprite'] = target['sprite'] if target else None
                e['attribute'] = target['attribute'] if target else None
                unresolved += target is None

series_meta = []
for sid, sname, _ in SERIES:
    mons = [d for v in versions if v['series'] == sid for d in v['digimon']]
    num = lambda k: max([int(d['stats'][k]) for d in mons if d['stats'].get(k, '').isdigit()] or [0])
    series_meta.append(dict(id=sid, name=sname, maxPower=num('Power'), maxDP=num('DP')))

data_dir = os.path.join(PUB, 'data')
os.makedirs(data_dir, exist_ok=True)
index_versions = []
for v in versions:
    json.dump(dict(id=v['id'], digimon=v['digimon']), open(os.path.join(data_dir, v['id'] + '.json'), 'w'), separators=(',', ':'))
    index_versions.append(dict(id=v['id'], series=v['series'], name=v['name'], egg=v['egg'],
                               background=v['background'], icon=v['digimon'][0]['sprite'], count=len(v['digimon'])))
json.dump(dict(series=series_meta, versions=index_versions),
          open(os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'data', 'index.json'), 'w'), indent=1)
open(os.path.join(D, 'images.txt'), 'w').write('\n'.join(sorted(images)))
print('versions', len(versions), 'digimon', sum(len(v['digimon']) for v in versions), 'unresolved links', unresolved)
