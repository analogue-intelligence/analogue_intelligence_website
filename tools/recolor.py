#!/usr/bin/env python3
"""
recolor.py — moves every colour in the building onto the logo palette.

The building was first painted in ochres, rusts and browns. This script reads
the world and data files, and rewrites each colour literal by family:

    browns, tans, ochre shadows   ->  violet (same lightness)
    golds and ambers              ->  the poster yellow
    reds and rusts                ->  royal blue
    greens                        ->  mint greens
    teals                         ->  cyan
    blues                         ->  royal blue
    greys                         ->  cool ink greys
    pale warm lamp colours        ->  nearer white

It was run once to produce the current files and is kept so the mapping is on
record. It is idempotent in practice (a second run moves nothing far), but
there is no reason to run it again unless old-palette colours are pasted in.

    python3 tools/recolor.py            # rewrite in place
    python3 tools/recolor.py --dry      # print the mapping only
"""
import re, sys, glob, colorsys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = (glob.glob(ROOT + '/src/world/*.js') + glob.glob(ROOT + '/src/world/rooms/*.js')
         + [ROOT + '/src/data/content.js', ROOT + '/src/data/people.js', ROOT + '/src/main.js',
            ROOT + '/src/core/Engine.js'])
SKIP_LINE = re.compile(r'skin|hair', re.I)       # people keep their own colours


def remap(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    deg = h * 360
    if s < 0.12:                                   # greys: cool them slightly
        if l > 0.82:
            return colorsys.hls_to_rgb(46 / 360, l, 0.35)
        return colorsys.hls_to_rgb(245 / 360, l, 0.08)
    if 20 <= deg < 58:                             # the warm family
        if l >= 0.74:
            return colorsys.hls_to_rgb(46 / 360, min(l + 0.03, 0.96), s * 0.45)
        if s > 0.5 and l > 0.42:
            return colorsys.hls_to_rgb(49 / 360, max(l, 0.56), 0.88)
        return colorsys.hls_to_rgb(264 / 360, l, min(max(s * 0.95, 0.28), 0.56))
    if deg < 20 or deg >= 330:
        return colorsys.hls_to_rgb(227 / 360, l, min(max(s, 0.5), 0.68))
    if deg < 170:
        return colorsys.hls_to_rgb(116 / 360, min(l + 0.08, 0.9), min(max(s, 0.3), 0.5))
    if deg < 200:
        return colorsys.hls_to_rgb(186 / 360, l, max(s, 0.55))
    if deg < 250:
        return colorsys.hls_to_rgb(227 / 360, l, max(s, 0.5))
    return colorsys.hls_to_rgb(266 / 360, l, max(s, 0.4))


def conv(hexs):
    r, g, b = (int(hexs[i:i + 2], 16) for i in (0, 2, 4))
    return '%02x%02x%02x' % tuple(round(min(max(c, 0), 1) * 255) for c in remap(r, g, b))


def main():
    dry = '--dry' in sys.argv
    n = 0
    for f in FILES:
        out = []
        for line in open(f):
            if not SKIP_LINE.search(line):
                def sub(m):
                    nonlocal n
                    n += 1
                    return m.group(1) + conv(m.group(2).lower())
                line = re.sub(r"(#|0x)([0-9a-fA-F]{6})\b", sub, line)
            out.append(line)
        if not dry:
            open(f, 'w').write(''.join(out))
    print('colours rewritten:', n)


if __name__ == '__main__':
    main()
