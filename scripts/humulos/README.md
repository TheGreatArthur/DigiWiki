# Humulos data import

The dataset (`public/data/<version>.json` + `src/data/index.json`) and images (`public/img/`) are imported from
[humulos.com/digimon](https://humulos.com/digimon/). Sprites and artworks are © Bandai.

Run from an empty working directory (`WORK`), Python 3 + Pillow:

```bash
mkdir -p $WORK && cd $WORK
for p in dmc penc dmxw dmgz pengz dmh; do curl -sL https://humulos.com/digimon/$p/ -o $p.html; done
python3 -I $REPO/scripts/humulos/charts.py .        # chart pages -> charts.json
python3 -I $REPO/scripts/humulos/scrape.py .        # detail cards -> cards.json (~600 requests, throttled)
python3 -I $REPO/scripts/humulos/fix.py .           # Pendulum cards that need their chart version
python3 -I $REPO/scripts/humulos/dl.py images.txt $REPO/public/img   # after a first build.py run
python3 -I $REPO/scripts/humulos/arts.py $REPO/public/img/art         # white background -> transparent WebP
python3 -I $REPO/scripts/humulos/build.py . $REPO/public
```



## Known gaps
Humulos has no image for the Celestial Walker and Astral Sentinel eggs, nor for Apollomon Whispered's second frame.
The selector falls back to the chart's first sprite, and the tile shows a still sprite.
