import re, json, sys, html, os
d = sys.argv[1]
pages = ['dmc', 'penc', 'dmxw', 'dmgz', 'pengz', 'dmh']
out = {}
for p in pages:
    s = open(os.path.join(d, p + '.html')).read()
    title = re.search(r'<title>(.*?)</title>', s).group(1)
    parts = re.split(r'<div id="([a-z0-9_]+)_anchor" class="anchor ([^"]*)">', s)
    charts = []
    for i in range(1, len(parts), 3):
        cid, cls, body = parts[i], parts[i + 1], parts[i + 2]
        h4 = re.search(r'<h4[^>]*>(.*?)</h4>', body)
        egg = re.search(r'class="digitama"><img src="([^"]+)"', body)
        roster = re.search(r'Roster for:(.*?)</p>', body, re.S)
        mons = []
        cols = [(c.start(), c.group(1)) for c in re.finditer(r'class="([a-zA-Z]+) column', body)]
        for m in re.finditer(r"digimonDetailsUnified\('([^']+)','([^']*)','([^']*)'\)(.*?)(?=digimonDetailsUnified|$)", body, re.S):
            seg = m.group(4)
            f2 = re.search(r'data-src="([^"]*/frame2/[^"]+)"', seg)
            f1 = re.search(r'frame1Container[^>]*><img[^>]*data-src="([^"]+)"', seg)
            art = re.search(r'class="art[^"]*"[^>]*data-src="([^"]+)"', seg)
            bg = re.search(r"background-image:url\('([^']+)'\)", seg)
            name = re.search(r'title="([^"]+)"', seg)
            col = next((c for pos, c in reversed(cols) if pos < m.start()), None)
            mons.append(dict(id=m.group(1), device=m.group(2), version=m.group(3),
                             name=html.unescape(name.group(1)) if name else None,
                             frame1=f1 and f1.group(1), frame2=f2 and f2.group(1),
                             art=art and art.group(1), bg=bg and bg.group(1), column=col))
        charts.append(dict(id=cid, cls=cls, title=h4 and re.sub('<[^>]+>', '', h4.group(1)),
                           egg=egg and egg.group(1),
                           roster=roster and [html.unescape(x.strip(' \n•')) for x in re.split(r'<br>|&bull;', roster.group(1)) if x.strip(' \n•')],
                           digimon=mons))
    out[p] = dict(title=title, charts=charts)
json.dump(out, open(os.path.join(d, 'charts.json'), 'w'), indent=1)
for p, v in out.items():
    print(p, '|', v['title'])
    for c in v['charts']:
        print('   ', c['id'], c['title'], len(c['digimon']), c['roster'])
