# Tasarım (solda) ve uygulama (sağda) çiftlerini tek resimde toplar: python3 scripts/yanyana.py cikti.png ad ad ...
import json, sys
from PIL import Image, ImageDraw
out, names = sys.argv[1], sys.argv[2:]
L = {x['ad']: x.get('tasarim') for x in json.load(open('cikti/karsilastir/liste.json'))}
W, H = 390, 844
im = Image.new('RGB', ((W * 2 + 24) * len(names), H + 22), '#fff'); d = ImageDraw.Draw(im)
for i, n in enumerate(names):
    x = i * (W * 2 + 24)
    if L.get(n): im.paste(Image.open(f'tasarim/ekranlar/{L[n]}.png').convert('RGB').resize((W, H)), (x, 22))
    im.paste(Image.open(f'cikti/karsilastir/{n}.png').convert('RGB').resize((W, H)), (x + W + 4, 22)); d.text((x + 4, 4), f'{n}  |  tasarim sol, uygulama sag', fill='#000')
im.save(out)
