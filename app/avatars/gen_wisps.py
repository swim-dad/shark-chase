"""Beast-mode aura as a soft glow plus drawn wisps (LOOK-16), in place of the live wisp filter.

gen_more.py and gen_train.py draw the aura with auradef(): about 40 filter passes that took a phone up to a second to
paint (0.3-0.5 s of raster per beast page here, against ~25 ms now). This tool keeps their look in a cheap form:
- the filter becomes one blur of the beast's outline in the aura colour (the glow hugging the beast);
- the three wispy lines are drawn once as plain paths: the beast's outline (read from a render of its silhouette,
  measured along rays from its middle) pushed out 7/15/25 units, bent by smooth noise, lifted, and broken into wisps.
  Grizzly and Honey keep the dark edge under each line. Above-water beasts get no wisps below them (in the water).

Run after gen_more.py / gen_train.py (they write the filter versions); already-done files are skipped:
  python3 app/avatars/gen_wisps.py
Needs Playwright + Chromium (as the tests do) to read each silhouette; build.py does not.
"""
import io, math, os, random, re
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__))
FILES = ['bear_swim', 'badger_b', 'orca_fx', 'turtle_fx', 'bear_power', 'badger_power', 'orca_power', 'turtle_power']
CLEAN = ['badger']              # no aura of its own, just the unused filter
UNDERWATER = ('turtle',)          # wisps all the way round
MARK = '<!-- aura: soft glow + drawn wisps (gen_wisps.py, LOOK-16) -->'
OPEN = re.compile(r'<g filter="url\(#(\w+)\)" opacity="([\d.]+)">')


def aura_span(svg):
    m = OPEN.search(svg)
    if not m: return None
    d = 0
    for t in re.finditer(r'<g\b[^>]*?(/?)>|</g>', svg[m.start():]):
        d += -1 if t.group(0) == '</g>' else (0 if t.group(1) else 1)
        if d == 0: return m.start(), m.start() + t.end(), m.group(1), m.group(2)
    raise ValueError('unclosed aura group')


def colours(svg, fid):
    f = re.search(r'<filter id="%s".*?</filter>' % fid, svg, re.S).group(0)
    fl = re.findall(r'flood-color="(#[0-9a-fA-F]+)"', f)
    return fl[0], next((c for c in fl if c != fl[0]), None)


def silhouette(pg, svg, copy):
    defs = ''.join(re.findall(r'<defs>.*?</defs>', svg, re.S))
    pg.set_content('<style>body{margin:0}.m *{fill:#000!important;stroke:#000!important}</style>'
                   f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" width="400" height="560">{defs}<g class="m">{copy}</g></svg>')
    return np.array(Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'))[:, :, 3] > 40


def outline(m, step=4):
    """(cx, cy, [(angle, radius)]): the silhouette's farthest edge along rays from its middle, lightly smoothed."""
    ys, xs = np.nonzero(m); cx, cy = xs.mean(), ys.mean() - 20
    rs = []
    for i in range(0, 360, step):
        t = math.radians(i); dx, dy = math.cos(t), math.sin(t); r0 = 0
        for r in range(520):
            x, y = int(cx + dx * r), int(cy + dy * r)
            if 0 <= x < 400 and 0 <= y < 560 and m[y, x]: r0 = r
        rs.append(r0)
    k = np.array([1, 2, 1], float) / 4
    rs = np.convolve(np.r_[rs[-1:], rs, rs[:1]], k, 'valid')
    return cx, cy, [(math.radians(i * step), r) for i, r in enumerate(rs)]


def noise(seed, n=5):
    rnd = random.Random(seed); P = [(rnd.uniform(1, 9), rnd.uniform(0, 6.3), rnd.uniform(.4, 1)) for _ in range(n)]
    s = sum(a for _, _, a in P)
    return lambda t: sum(a * math.sin(f * t + p) for f, p, a in P) / s


def curve(pts):
    P = [pts[0]] + pts + [pts[-1]]; d = f'M{pts[0][0]:.0f} {pts[0][1]:.0f}'
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        d += (f'C{p1[0] + (p2[0] - p0[0]) / 6:.0f} {p1[1] + (p2[1] - p0[1]) / 6:.0f}'
              f' {p2[0] - (p3[0] - p1[0]) / 6:.0f} {p2[1] - (p3[1] - p1[1]) / 6:.0f} {p2[0]:.0f} {p2[1]:.0f}')
    return d


def wisps(cx, cy, rad, col, edge, seed, under):
    out = ''
    for k, (off, amp, dy, w, op) in enumerate(((7, 4, -3, 2.4, .95), (15, 8, -8, 2, .72), (25, 12, -14, 1.6, .5))):
        nz, gap = noise(seed + k * 7), noise(seed + 100 + k)
        segs, cur = [], []
        for t, r in rad:
            if gap(t * 1.3) < -.35 or (not under and math.sin(t) > .5):
                if cur: segs.append(cur); cur = []
                continue
            rr = r + off + amp * nz(t)
            cur.append((cx + math.cos(t) * rr, cy + math.sin(t) * rr + dy - 6 * k * max(0, -math.sin(t))))
        if cur: segs.append(cur)
        ds = ' '.join(curve(s) for s in segs if len(s) > 2)
        if edge:
            out += f'<path d="{ds}" fill="none" stroke="{edge}" stroke-width="{w}" stroke-linecap="round" opacity="{op * .75:.2f}" transform="translate(1 1.6)"/>'
        out += f'<path d="{ds}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" opacity="{op}"/>'
    return out


def unused(svg):
    """Drop filters nothing points at (Honey's haura rides along into badger.svg and badger_power)."""
    for u in re.findall(r'<filter id="(\w+)"', svg):
        if f'url(#{u})' not in svg: svg = re.sub(r'<filter id="%s".*?</filter>\s*' % u, '', svg, count=1, flags=re.S)
    return svg


def glowdef(fid, col):
    return (f'<filter id="{fid}" x="-20%" y="-20%" width="140%" height="140%">'
            f'<feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/><feFlood flood-color="{col}"/>'
            f'<feComposite in2="b" operator="in"/></filter>')


def main():
    CH = {}
    for c in (os.environ.get('CHROME'), '/opt/pw-browsers/chromium'):
        if c and os.path.exists(c): CH = {'executable_path': c}; break
    with sync_playwright() as p:
        b = p.chromium.launch(**CH); pg = b.new_page(viewport={'width': 400, 'height': 560})
        for f in FILES:
            path = os.path.join(D, f + '.svg'); svg = open(path).read()
            if MARK in svg: print('skip (done)', f); continue
            a, z, fid, op = aura_span(svg)
            g = svg[a:z]; copy = g[g.index('>') + 1:-4]
            col, edge = colours(svg, fid)
            cx, cy, rad = outline(silhouette(pg, svg, copy))
            new = (f'{MARK}<g opacity="{op}"><g filter="url(#{fid})" opacity=".7">{copy}</g>'
                   f'{wisps(cx, cy, rad, col, edge, sum(map(ord, f)), f.split("_")[0] in UNDERWATER)}</g>')
            svg = svg[:a] + new + svg[z:]
            svg = re.sub(r'<filter id="%s".*?</filter>' % fid, glowdef(fid, col), svg, count=1, flags=re.S)
            svg = unused(svg)
            open(path, 'w').write(svg); print('done', f)
        for f in CLEAN:
            path = os.path.join(D, f + '.svg'); svg = open(path).read(); out = unused(svg)
            if out != svg: open(path, 'w').write(out); print('cleaned', f)
        b.close()


if __name__ == '__main__':
    main()
