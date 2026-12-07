"""Fetch Humulos detail cards for every Digimon of the Color charts and parse them."""
import json, os, re, sys, html, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

UA = {'User-Agent': 'Mozilla/5.0 (fan-site data import; low rate)'}
PAGES = ['dmc', 'penc', 'dmxw', 'dmgz', 'pengz', 'dmh']

def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.read()
        except Exception as e:
            time.sleep(1 + i * 2)
    raise RuntimeError(url)

def text(s):
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s))).strip()

def parse_links(block):
    out = []
    for m in re.finditer(r'<div class="evolutions" id="([^"]+)_clicker".*?<h3 class="names">(.*?)</h3>.*?</div>\s*(.*?)(?=<div class="evolutions"|<hr>\s*<div class="evolutions"|$)', block, re.S):
        rest = m.group(3)
        reqs = [text(x) for x in re.findall(r'<li>(.*?)</li>', rest, re.S)]
        if not reqs:
            d = re.search(r'<p class="deets">(.*?)</p>', rest, re.S)
            if d:
                raw = d.group(1)
                reqs = [text(x) for x in re.split(r'<br\s*/?>', raw) if text(x)]
                reqs = [r.lstrip('• ').strip() for r in reqs]
        reqs = [r for r in reqs if r and r.lower() != 'choose one:']
        out.append(dict(id=m.group(1), name=text(m.group(2)), reqs=reqs))
    return out

def parse_card(s):
    g = lambda p: (re.search(p, s, re.S) or [None, None])[1]
    stage = text(g(r'<div class="text_center"><div>(.*?)</div>') or g(r'<div class="textinfo">\s*<div>(.*?)</div>') or '')
    prevo = g(r'<div class="prevo">(.*?)<div class="evo">') or ''
    evo = g(r'<div class="evo">(.*?)</div>\s*</div>\s*<div class="bj">') or g(r'<div class="evo">(.*)') or ''
    stats = [text(x) for x in re.findall(r'<div class="bj">(.*?)</div>\s*(?=<div class="bj">|</div>)', s, re.S)]
    statd = {}
    for k, v in re.findall(r'<div>([^<:]+):\s*([^<]*)</div>', s):
        statd[k.strip()] = v.strip()
    return dict(
        name=text(g(r'<p class="dub">(.*?)</p>') or ''),
        jpName=text(g(r'<p class="sub">(.*?)</p>') or ''),
        stage=stage,
        attribute=text(g(r'attribute="([^"]*)"') or g(r'<div class="textinfo">\s*<div>.*?</div>\s*<div>(.*?)</div>') or ''),
        cardClass=g(r'class="detailsInt unified_card ([^"]*)"'),
        art=g(r'<img class="art" src="([^"]+)"'),
        dot=g(r'<div class="dots"><img class="dot" src="([^"]+)"'),
        from_=parse_links(prevo),
        to=parse_links(evo),
        stats=statd,
    )

