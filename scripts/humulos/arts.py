"""Make artwork backgrounds transparent: flood-fill near-white from the image border, export WebP."""
import os, sys, glob
from PIL import Image, ImageDraw, ImageFilter
src = sys.argv[1]
n = 0
for f in sorted(glob.glob(os.path.join(src, '*.jpg'))):
    im = Image.open(f).convert('RGB')
    w, h = im.size
    key = (255, 0, 255)
    work = im.copy()
    pts = [(x, y) for x in range(0, w, 8) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 8) for x in (0, w - 1)]
    for p in pts:
        r, g, b = work.getpixel(p)
        if (r, g, b) != key and min(r, g, b) > 225:
            ImageDraw.floodfill(work, p, key, thresh=38)
    px = work.load()
    alpha = Image.new('L', (w, h), 255)
    a = alpha.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == key: a[x, y] = 0
    # soften the cut edge a little to hide the white fringe
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    out = im.convert('RGBA'); out.putalpha(alpha)
    out.save(f[:-4] + '.webp', 'WEBP', quality=88, method=6)
    os.remove(f); n += 1
print('converted', n)
