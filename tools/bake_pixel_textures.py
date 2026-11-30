#!/usr/bin/env python3
"""
bake_pixel_textures.py — the pixel-art texture set.

Replaces the painterly maps from bake_textures.py with small, hard-edged
tiles in the logo palette. Every file is 64 x 64 (the rug is 128) and is
sampled without smoothing, so one texel is one visible block.

Most maps are near-white on purpose: the world tints them per material, so one
plank pattern serves every floor colour in the building. The ones with their
own colour are the lobby tiles, the rugs, the book spines and the grass.

    pip install pillow
    python3 tools/bake_pixel_textures.py        # writes ./assets/textures/*.png
"""
import os, random
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'textures')
S = 64
R = random.Random(20261116)

INK, MINT, VIOLET, ROYAL, CYAN, CREAM, YELLOW = (
    (13, 13, 17), (185, 227, 176), (158, 111, 216), (43, 79, 209), (63, 200, 216), (242, 236, 220), (244, 210, 60))


def grey(v): return (v, v, v)


def new(c, size=S): return Image.new('RGB', (size, size), c)


def speck(im, n, colours, block=2):
    d = ImageDraw.Draw(im)
    w = im.size[0]
    for _ in range(n):
        x = R.randrange(0, w // block) * block
        y = R.randrange(0, w // block) * block
        d.rectangle([x, y, x + block - 1, y + block - 1], fill=R.choice(colours))


def save(im, name): im.save(os.path.join(OUT, name + '.png'), optimize=True)


def planks(name, rows, base=244, seam=196, grain=(232, 236)):
    im = new(grey(base)); d = ImageDraw.Draw(im)
    h = S // rows
    for r in range(rows):
        y = r * h
        # a few long grain dashes per board
        for _ in range(5):
            x = R.randrange(0, S); ln = R.randrange(6, 18); yy = y + R.randrange(2, h - 1)
            d.line([x, yy, min(x + ln, S - 1), yy], fill=grey(R.choice(grain)))
        d.line([0, y, S, y], fill=grey(seam))
        jx = (r * 23 + 9) % S                      # staggered end joints
        d.line([jx, y, jx, y + h], fill=grey(seam))
    save(im, name)


def plaster():
    im = new(grey(248)); speck(im, 46, [grey(238), grey(242), grey(252)]); save(im, 'plaster')


def concrete():
    im = new(grey(228))
    d = ImageDraw.Draw(im)
    for y in range(0, S, 4):
        for x in range(0, S, 4):
            if (x // 4 + y // 4) % 2 == 0 and R.random() < 0.35:
                d.rectangle([x, y, x + 1, y + 1], fill=grey(214))
    save(im, 'concrete')


def tile():
    """The lobby floor: the logo's checker at floor scale, kept quiet."""
    im = new(CREAM); d = ImageDraw.Draw(im)
    c = S // 2
    for j in range(2):
        for i in range(2):
            x, y = i * c, j * c
            a = (i + j) % 2 == 0
            d.rectangle([x, y, x + c - 1, y + c - 1], fill=MINT if a else CREAM)
            if a:
                d.rectangle([x + 12, y + 12, x + c - 13, y + c - 13], fill=CREAM)
            else:
                d.ellipse([x + 11, y + 11, x + c - 12, y + c - 12], fill=MINT)
    save(im, 'tile')


def stone():
    im = new(grey(232)); d = ImageDraw.Draw(im)
    for r in range(4):
        y = r * 16
        d.line([0, y, S, y], fill=grey(190))
        for k in range(2):
            x = (k * 32 + (16 if r % 2 else 0)) % S
            d.line([x, y, x, y + 16], fill=grey(190))
    speck(im, 20, [grey(222), grey(240)])
    save(im, 'stone')


def weave(name, a=242, b=222, step=2):
    im = new(grey(a)); d = ImageDraw.Draw(im)
    for y in range(0, S, step):
        for x in range(0, S, step):
            if (x // step + y // step) % 2:
                d.rectangle([x, y, x + step - 1, y + step - 1], fill=grey(b))
    save(im, name)


def rug():
    """A board of logo tiles with an ink border: where the saturated colour goes."""
    size = 128; n = 6; edge = 4
    im = new(INK, size); d = ImageDraw.Draw(im)
    s = (size - edge * 2) // n
    pairs = [(MINT, VIOLET), (VIOLET, MINT), (MINT, ROYAL), (CYAN, VIOLET), (VIOLET, CYAN), (ROYAL, MINT), (CYAN, ROYAL), (ROYAL, CYAN)]
    for j in range(n):
        for i in range(n):
            g, m = pairs[(i * 3 + j * 5 + (i * j) % 3) % len(pairs)]
            x, y = edge + i * s, edge + j * s
            d.rectangle([x, y, x + s - 1, y + s - 1], fill=g)
            if (i + j * 2) % 3 == 0:
                d.ellipse([x + 3, y + 3, x + s - 4, y + s - 4], fill=m)
            else:
                d.rectangle([x + 5, y + 5, x + s - 6, y + s - 6], fill=m)
    save(im, 'rug')


def metal():
    im = new(grey(232)); d = ImageDraw.Draw(im)
    for y in range(0, S, 8):
        d.line([0, y, S, y], fill=grey(212))
    speck(im, 12, [grey(246)], 2)
    save(im, 'metal')


def paper():
    im = new(grey(250)); speck(im, 16, [grey(242)]); save(im, 'paper')


def books():
    im = new(INK); d = ImageDraw.Draw(im)
    cols = [MINT, VIOLET, ROYAL, CYAN, CREAM, YELLOW, (110, 69, 176), (111, 139, 234)]
    for shelf in range(2):
        y0 = shelf * 32; x = 1
        while x < S - 2:
            w = R.choice([3, 4, 4, 5, 6]); h = R.randrange(22, 29)
            c = R.choice(cols)
            d.rectangle([x, y0 + 30 - h, min(x + w - 1, S - 2), y0 + 29], fill=c)
            if w >= 4:
                d.rectangle([x + 1, y0 + 30 - h + 4, x + w - 2, y0 + 30 - h + 5], fill=INK)
            x += w + 1
        d.rectangle([0, y0 + 30, S, y0 + 31], fill=(58, 55, 68))
    save(im, 'books')


def grass():
    im = new((140, 201, 138))
    speck(im, 150, [(111, 174, 114), (111, 174, 114), (185, 227, 176)], 2)
    speck(im, 26, [(63, 122, 74)], 2)
    save(im, 'grass')


def brushwork():
    """The overlay every painted prop shares: almost white, a few soft specks."""
    im = new(grey(255)); speck(im, 24, [grey(244), grey(248)]); save(im, 'brushwork')


def main():
    os.makedirs(OUT, exist_ok=True)
    planks('wood_floor', 4)
    planks('wood_dark', 8, base=240, seam=188, grain=(222, 230))
    plaster(); concrete(); tile(); stone()
    weave('fabric'); weave('canvas', 246, 232, 1)
    rug(); metal(); paper(); books(); grass(); brushwork()
    # no longer used by the pixel pass, kept tiny so old references still load
    save(new(grey(128), 8), 'brush'); save(new(grey(128), 8), 'grain')
    # normal maps are not used with flat pixel shading
    for f in os.listdir(OUT):
        if f.endswith('_n.png'):
            os.remove(os.path.join(OUT, f))
    print('baked', len(os.listdir(OUT)), 'textures into', OUT)


if __name__ == '__main__':
    main()
