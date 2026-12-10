"""Draws public/og.png (1200x630): the title beside a grid of colored tiles with tool icons.
Run by hand after adding tools: python3 scripts/make-og.py (needs Pillow)."""
import json, pathlib
from PIL import Image, ImageDraw, ImageFont

root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / 'src/data/tools.json').read_text())
colors = {c['id']: c['color'] for c in data['categories']}
tools = [(t['id'], t['category']) for t in data['tools'] if t.get('url')]

W, H = 1200, 630
img = Image.new('RGB', (W, H), '#f5f7f6')
d = ImageDraw.Draw(img)
font = lambda size: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf', size)

# Tile grid on the right, bleeding off the edges.
tile, gap = 96, 14
x0, y0, cols = 600, -40, 6
for i, (tid, cat) in enumerate((tools * 2)[: cols * 6]):
    r, c = divmod(i, cols)
    x, y = x0 + c * (tile + gap) + (r % 2) * 30, y0 + r * (tile + gap)
    d.rounded_rectangle([x, y, x + tile, y + tile], 18, fill=colors[cat])
    icon = root / 'public/logos' / f'{tid}.png'
    if tid == 'squidmaps':
        icon = root / 'public/brand/squidmaps-mascot.png'
    if icon.exists():
        d.rounded_rectangle([x + 14, y + 14, x + 58, y + 58], 10, fill='white')
        im = Image.open(icon).convert('RGBA')
        im.thumbnail((32, 32))
        img.paste(im, (x + 36 - im.width // 2, y + 36 - im.height // 2), im)

# Fade the grid into the background behind the text.
fade = Image.new('L', (W, H), 0)
fd = ImageDraw.Draw(fade)
for x in range(W):
    fd.line([(x, 0), (x, H)], fill=max(0, min(255, int(255 * (760 - x) / 200))))
img.paste(Image.new('RGB', (W, H), '#f5f7f6'), (0, 0), fade)

d.text((64, 150), 'CHEAT SHEET', font=font(26), fill='#1e7a6c')
for i, line in enumerate(['Every web', 'map maker,', 'on one page']):
    d.text((60, 196 + i * 82), line, font=font(76), fill='#18181b')
count = len(tools)
d.text((64, 470), f'{count} tools, with free plans and prices', font=font(28), fill='#52525b')
lock = Image.open(root / 'public/brand/squidmaps-lockup.png').convert('RGBA')
lock.thumbnail((200, 48))
img.paste(lock, (64, 70), lock)
img.save(root / 'public/og.png', optimize=True)
print('wrote public/og.png')
