"""Build the clean vector master and transparent exports of the Neartech lockup."""

from pathlib import Path
import json

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'images' / 'brand'
OUT.mkdir(parents=True, exist_ok=True)
VERSION = 3
SCALE = 4
HEIGHT = 144
TEXT_X = 155
ICON_SIZE = 136
# Match the supplied N: 204-wide rounded pillars in a 644 x 652 mark,
# with the darker diagonal underneath both foreground pillars.
MARK_SCALE = 116 / 652
FOLD_PATH = 'M 102 0 C 140 0 176 22 195 60 L 542 384 L 542 652 L 204 315 L 102 211 Z'
PILL_STOPS = [(0, '#00c9ec'), (.42, '#009df8'), (.76, '#006bff'), (1, '#0046ff')]
FOLD_STOPS = [(0, '#07309b'), (.48, '#003db2'), (1, '#0058dc')]
MAIN_FONT = Path('C:/Windows/Fonts/seguisb.ttf')
TAG_FONT = MAIN_FONT


def type_line(text, font_path, size, baseline, tracking=0):
    font = TTFont(font_path)
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    scale = size / font['head'].unitsPerEm
    x = TEXT_X
    shapes = []
    positions = []
    for character in text:
        name = cmap[ord(character)]
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        if pen.getCommands():
            shapes.append(f'<path d="{pen.getCommands()}" transform="translate({x:.4f} {baseline}) scale({scale:.8f} {-scale:.8f})"/>')
        positions.append((character, x))
        x += font['hmtx'][name][0] * scale + tracking
    font.close()
    return shapes, positions, x - TEXT_X - tracking


main_shapes, main_positions, word_width = type_line('neartech', MAIN_FONT, 86, 86)
_, _, natural_tag_width = type_line('AI SOLUTION', TAG_FONT, 26, 124)
tag_tracking = (word_width - natural_tag_width) / (len('AI SOLUTION') - 1)
tag_shapes, tag_positions, _ = type_line('AI SOLUTION', TAG_FONT, 26, 124, tag_tracking)
width = round(TEXT_X + word_width + 14)


def monogram_svg():
    def gradient(name, stops):
        return '\n'.join([
            f'<linearGradient id="{name}" x1="0" y1="0" x2="0" y2="652" gradientUnits="userSpaceOnUse">',
            *[f'<stop offset="{offset * 100:g}%" stop-color="{color}"/>' for offset, color in stops],
            '</linearGradient>',
        ])
    return '\n'.join([
        '<defs>', gradient('nt-pillar', PILL_STOPS), gradient('nt-fold', FOLD_STOPS), '</defs>',
        f'<g transform="translate(10 10) scale({MARK_SCALE:.10f})">',
        f'<path d="{FOLD_PATH}" fill="url(#nt-fold)"/>',
        '<rect x="0" y="0" width="204" height="652" rx="102" fill="url(#nt-pillar)"/>',
        '<rect x="440" y="0" width="204" height="652" rx="102" fill="url(#nt-pillar)"/>',
        '</g>',
    ])


def monogram_raster():
    size = ICON_SIZE * SCALE
    icon = Image.new('RGBA', (size, size), (0, 0, 0, 0))

    def map_point(x, y):
        return ((10 + x * MARK_SCALE) * SCALE, (10 + y * MARK_SCALE) * SCALE)

    def gradient_image(stops):
        gradient = Image.new('RGBA', (size, size))
        draw = ImageDraw.Draw(gradient)
        rgb_stops = [(offset, tuple(bytes.fromhex(color[1:]))) for offset, color in stops]
        for y in range(size):
            t = max(0, min(1, (y / SCALE - 10) / 116))
            for (start, first), (end, last) in zip(rgb_stops, rgb_stops[1:]):
                if t <= end:
                    ratio = (t - start) / (end - start)
                    color = tuple(round(a + (b - a) * ratio) for a, b in zip(first, last))
                    break
            draw.line((0, y, size, y), fill=(*color, 255))
        return gradient

    # Sample the native SVG's initial cubic before drawing its straight edges.
    fold_points = []
    for step in range(41):
        t = step / 40
        u = 1 - t
        fold_points.append(map_point(u**3 * 102 + 3 * u*u*t * 140 + 3 * u*t*t * 176 + t**3 * 195, 3 * u*t*t * 22 + t**3 * 60))
    fold_points += [map_point(x, y) for x, y in [(542, 384), (542, 652), (204, 315), (102, 211)]]
    fold_mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(fold_mask).polygon(fold_points, fill=255)
    icon.paste(gradient_image(FOLD_STOPS), (0, 0), fold_mask)

    pillars_mask = Image.new('L', (size, size), 0)
    draw = ImageDraw.Draw(pillars_mask)
    for x in [0, 440]:
        draw.rounded_rectangle((*map_point(x, 0), *map_point(x + 204, 652)), radius=102 * MARK_SCALE * SCALE, fill=255)
    icon.paste(gradient_image(PILL_STOPS), (0, 0), pillars_mask)
    return icon


icon_raster = monogram_raster()


def export_variant(variant, word_color, tag_color):
    stem = f'neartech-ai-logo-{variant}-v{VERSION}'
    svg = '\n'.join([
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{HEIGHT}" viewBox="0 0 {width} {HEIGHT}" role="img" aria-labelledby="title">',
        '<title id="title">Neartech AI SOLUTION</title>',
        '<desc>Cyan-to-blue rounded N with a dark blue diagonal ribbon on the left, neartech above AI SOLUTION on the right. Transparent background. All letters are vector outlines.</desc>',
        monogram_svg(),
        f'<g fill="{word_color}">', *main_shapes, '</g>',
        f'<g fill="{tag_color}">', *tag_shapes, '</g>',
        '</svg>',
    ])
    (OUT / f'{stem}.svg').write_text(svg + '\n', encoding='utf-8')

    # Rasterize the same native geometry and outlined typography for PNG/WebP use.
    canvas = Image.new('RGBA', (width * SCALE, HEIGHT * SCALE), (0, 0, 0, 0))
    canvas.alpha_composite(icon_raster)
    draw = ImageDraw.Draw(canvas)
    for positions, font_path, size, baseline, color in [
        (main_positions, MAIN_FONT, 86, 86, word_color),
        (tag_positions, TAG_FONT, 26, 124, tag_color),
    ]:
        font = ImageFont.truetype(str(font_path), size * SCALE)
        for character, x in positions:
            draw.text((x * SCALE, baseline * SCALE), character, font=font, fill=color, anchor='ls')
    canvas.save(OUT / f'{stem}.png', optimize=True)
    canvas.save(OUT / f'{stem}.webp', lossless=True, method=6)
    return {'variant': variant, 'svg': f'/images/brand/{stem}.svg', 'png': f'/images/brand/{stem}.png', 'webp': f'/images/brand/{stem}.webp'}


variants = [export_variant('light', '#102344', '#41699d'), export_variant('dark', '#ffffff', '#bfd9ff')]
(OUT / f'neartech-n-icon-v{VERSION}.svg').write_text('\n'.join([
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{ICON_SIZE}" height="{ICON_SIZE}" viewBox="0 0 {ICON_SIZE} {ICON_SIZE}" role="img" aria-label="Neartech N">',
    monogram_svg(),
    '</svg>',
]) + '\n', encoding='utf-8')
icon_raster.save(OUT / f'neartech-n-icon-v{VERSION}.png', optimize=True)
icon_raster.save(OUT / f'neartech-n-icon-v{VERSION}.webp', lossless=True, method=6)
print(json.dumps({'width': width, 'height': HEIGHT, 'variants': variants, 'monogram': f'/images/brand/neartech-n-icon-v{VERSION}.svg'}, indent=2))
