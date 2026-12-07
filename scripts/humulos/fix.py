import json, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scrape_lib as L
D = sys.argv[1]
ch = json.load(open(os.path.join(D, 'charts.json')))
cards = json.load(open(os.path.join(D, 'cards.json')))
fetched = 0
for p in ['penc']:
    for c in ch[p]['charts']:
        dom = collections.Counter(m['version'] for m in c['digimon'] if m['version']).most_common(1)[0][0]
        ids_ok = {m['id'] for m in c['digimon'] if cards['|'.join((m['id'], m['device'], m['version']))]['name']}
        for m in c['digimon']:
            if m['id'] in ids_ok or m['id'] == 'seitengokuw' and c['id'] not in ('swac', 'tbrc'):
                continue
            k = '|'.join((m['id'], m['device'], dom))
            if k not in cards:
                raw = L.get(f"https://humulos.com/digimon/php/details.php?digimon={m['id']}&device={m['device']}&version={dom}").decode()
                cards[k] = L.parse_card(raw); fetched += 1
            if cards[k]['name']:
                m['version'] = dom; ids_ok.add(m['id'])
            print(c['id'], m['id'], dom, '->', cards[k]['name'] or 'EMPTY')
json.dump(cards, open(os.path.join(D, 'cards.json'), 'w'), indent=1)
json.dump(ch, open(os.path.join(D, 'charts.json'), 'w'), indent=1)
print('fetched', fetched)
