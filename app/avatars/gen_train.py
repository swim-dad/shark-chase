"""New-best art, built from the same shapes as the beasts and the shark (gen.py, gen_shark.py):
  <beast>_power.svg         powering up (a new best, still short of beast mode): calm, locked-in face, the first faint wisps
                            of the beast-mode aura, a gold charge ring two-thirds full (bear, badger, orca, turtle)
  shark_nerv1.svg           the hunt, step 1 (in beast mode): worried brows, eyes sliding sideways, forced grin
  shark_nerv2.svg           step 2: sweating
  shark_nerv3_bear.svg      step 3: panicking, GULP!, the Grizzly's huge shadow with glowing eyes behind it
  shark_nerv3_orca.svg      step 3 with the Orca's shadow and eye patch
  shark_nerv3_badger.svg    step 3 with Honey's shadow: low wide head, burning slit eyes, claws up
  shark_nerv3_turtle.svg    step 3 with Turtle's shadow: the huge shell gliding over, one gold eye
Run: python3 app/avatars/gen_train.py (after gen.py and gen_more.py)"""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import gen,gen_shark,gen_more
O=gen.O;ST=gen.ST
def out(name,svg):
    svg=svg.replace(' class="avfull"','')
    if 'preserveAspectRatio' not in svg[:300]:svg=svg.replace('viewBox="0 0 400 560"','viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice"',1)
    open(os.path.join(HERE,name),'w').write(svg)
drop=lambda x,y,s=1:f'<path d="M{x} {y} c{-8*s:.0f} {12*s:.0f} {-8*s:.0f} {20*s:.0f} 0 {20*s:.0f} c{8*s:.0f} 0 {8*s:.0f} {-8*s:.0f} 0 {-20*s:.0f}Z"/>'

# ---------- the nervous shark ----------
svg_s,body_s=gen_shark.svg,gen_shark.body
a=body_s.index('<!-- open jaws');b=body_s.index('<!-- eyes')
grin=f'''  <!-- gritted teeth: a forced grin -->
  <path d="M104 344 C140 360 218 360 254 344 C250 384 222 402 180 404 C138 402 108 384 104 344Z" fill="#fbf7ea" {ST}/>
  <path d="M110 368 C150 380 210 380 248 368" fill="none" stroke="{O}" stroke-width="4"/>
  <path d="M126 352 L128 392 M146 356 L147 398 M164 358 L164 402 M182 358 L182 403 M200 358 L199 402 M218 356 L216 398 M236 352 L233 390" stroke="{O}" stroke-width="3.5" stroke-linecap="round"/>
'''
def eyes(big):
    r=20 if big else 16;d=2 if big else 0
    return f'''  <!-- wide worried eyes, glancing back -->
  <ellipse cx="122" cy="306" rx="{r}" ry="{r-3}" fill="#fff" stroke="{O}" stroke-width="4"/><circle cx="{114-d}" cy="310" r="{5 if big else 6}" fill="{O}"/>
  <path d="M102 300 L142 284" stroke="{O}" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="244" cy="308" rx="{r-2}" ry="{r-5}" fill="#fff" stroke="{O}" stroke-width="4"/><circle cx="{236-d}" cy="312" r="{4.5 if big else 5}" fill="{O}"/>
  <path d="M224 286 L262 300" stroke="{O}" stroke-width="6" stroke-linecap="round"/>
'''
def nervous(big):
    nb=body_s[:a]+grin+body_s[b:];return svg_s.replace(body_s,nb[:nb.index('<!-- eyes')]+eyes(big))
lines=f'<path d="M58 270 l-14 -6 M62 290 l-16 0 M300 268 l14 -6 M298 288 l16 0" stroke="{O}" stroke-width="4" stroke-linecap="round"/>'
sweat=lambda ds:f'<g fill="#bff6ff" stroke="{O}" stroke-width="3.5">'+''.join(drop(*d) for d in ds)+'</g>'+lines
few=[(92,250,1.2),(270,246,1.1),(70,300,.9)];lots=few+[(296,290,1),(110,214,.9),(250,212,1)]
gulp=f'<text x="290" y="92" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-style="italic" font-size="54" fill="#ffd166" stroke="{O}" stroke-width="4" transform="rotate(10 290 92)">GULP!</text>'
out('shark_nerv1.svg',nervous(False))
out('shark_nerv2.svg',nervous(False).replace('</svg>',sweat(few)+'</svg>'))
# step 3: the beast's shadow looms behind the shark (drawn before the shark)
SHARKG='<g transform="translate(-6 0) scale(1.05)">'
shadowB=f'''<g opacity=".72"><circle cx="18" cy="40" r="50" fill="#021417"/><circle cx="210" cy="40" r="50" fill="#021417"/>
<path d="M-60 260 C-70 120 10 20 114 18 C220 20 290 110 280 250 C270 380 200 440 110 440 C20 440 -50 380 -60 260Z" fill="#021417"/></g>
<path d="M28 132 C46 118 72 118 86 134 C70 146 44 146 28 132Z" fill="#ffb21f"/><path d="M190 132 C172 118 146 118 132 134 C148 146 174 146 190 132Z" fill="#ffb21f"/>
<path d="M20 108 L90 126 M198 108 L128 126" stroke="#021417" stroke-width="12" stroke-linecap="round"/>'''
shadowO=f'''<g opacity=".75"><path d="M-40 300 C-20 200 120 120 300 130 C380 136 430 180 440 240 C400 300 300 330 160 330 C60 330 -20 320 -40 300Z" fill="#021417"/>
<path d="M150 140 C140 90 120 50 90 20 C100 70 104 110 100 150Z" fill="#021417"/></g>
<path d="M300 170 C330 160 370 168 392 190 C364 204 326 200 300 170Z" fill="#e8fbff" opacity=".85"/><circle cx="392" cy="206" r="6" fill="#5fd3ff"/>'''
for k,sh in (('bear',shadowB),('orca',shadowO)):
    out(f'shark_nerv3_{k}.svg',nervous(True).replace(SHARKG,sh+SHARKG,1).replace('</svg>',sweat(lots)+gulp+'</svg>'))

# ---------- the hunt, step 3: Honey's and Turtle's shadows ----------
shadowH=f"""<g opacity=".74" fill="#021417"><circle cx="-4" cy="70" r="34"/><circle cx="232" cy="70" r="34"/>
<path d="M-70 210 C-80 110 20 50 114 48 C208 50 308 110 298 210 C290 300 210 360 114 360 C18 360 -62 300 -70 210Z"/>
<path d="M-40 180 C-90 150 -120 110 -130 60 L-110 64 L-104 30 L-86 60 L-74 24 L-62 62 L-48 34 L-42 80 C-34 110 -20 140 0 160Z"/>
<path d="M268 180 C318 150 348 110 358 60 L338 64 L332 30 L314 60 L302 24 L290 62 L276 34 L270 80 C262 110 248 140 228 160Z"/></g>
<path d="M22 140 L88 156 L80 170 L30 162Z" fill="#ff7a1f"/><path d="M206 140 L140 156 L148 170 L198 162Z" fill="#ff7a1f"/>
<path d="M14 120 L94 144 M214 120 L134 144" stroke="#021417" stroke-width="12" stroke-linecap="round"/>"""
shadowT=f"""<g transform="translate(500 0) scale(-1 1)"><g opacity=".74" fill="#021417"><path d="M-60 250 C-60 120 60 40 200 40 C330 40 420 110 430 210 C380 250 300 270 200 270 C80 270 -10 262 -60 250Z"/>
<path d="M-50 200 C-110 170 -150 120 -170 60 C-120 90 -80 130 -40 170Z"/><path d="M380 150 C420 120 470 110 500 120 C480 150 440 172 396 178Z"/></g>
<circle cx="431" cy="136" r="26" fill="#ffd34d" opacity=".25"/><path d="M408 130 C424 120 446 124 456 140 C442 150 422 150 408 130Z" fill="#ffd34d"/><path d="M402 120 L458 132" stroke="#021417" stroke-width="9" stroke-linecap="round"/></g>"""
for k,sh in (('badger',shadowH),('turtle',shadowT)):
    out(f'shark_nerv3_{k}.svg',nervous(True).replace(SHARKG,sh+SHARKG,1).replace('</svg>',sweat(lots)+gulp+'</svg>'))

# ---------- powering up: a new best that isn't beast mode yet ----------
# Calm versions of the standing beasts (no lightning, rage puffs, speed flecks or eye glow), with a closed, focused mouth:
# the roar is saved for beast mode. The beast-mode aura shows faintly behind the beast, inside a gold charge ring.
import math,random,re
from gen_more import auradef
def cut(s,a,b,new=''):
    i=s.index(a);j=s.index(b,i);return s[:i]+new+s[j:]
pb=cut(gen.bear,'<!-- speed flecks -->','</svg>')
pb=cut(pb,'<path d="M176 178 C186 172','<!-- eyes + brow + scar -->',f'<path d="M180 188 C190 182 210 182 220 188" fill="none" stroke="{O}" stroke-width="5" stroke-linecap="round"/><path d="M212 186 L215 195 L219 185Z" fill="#fff" stroke="{O}" stroke-width="2" stroke-linejoin="round"/>\n')
ph=gen_more.badger
ph=cut(ph,'<!-- lightning: pure intensity -->','<!-- starting block -->')
ph=ph.replace('<circle cx="170" cy="186" r="26" fill="url(#hfxglow)"/><circle cx="230" cy="186" r="26" fill="url(#hfxglow)"/>','')
ph=cut(ph,'<path d="M164 216 C178 212','</svg>',f'<path d="M174 228 C188 222 212 222 226 228" fill="none" stroke="{O}" stroke-width="5" stroke-linecap="round"/><path d="M216 226 L219 236 L223 225Z" fill="#fff" stroke="{O}" stroke-width="2" stroke-linejoin="round"/>\n')
P={'bear':(pb,'<!-- legs -->','</svg>',False,(200,290)),'badger':(ph,'<!-- short stocky legs','</svg>',False,(200,300)),
   'orca':(gen.orca,'<g clip-path="url(#oup)">','</g></g>',True,(230,300)),'turtle':(gen_more.turtle,'<g transform="translate(178 320)','<!-- glide lines -->',False,(200,320))}
def ring(cx,cy,r,frac,col):
    a0=-90;a1=a0+360*frac
    pt=lambda a,rr=r:(cx+rr*math.cos(math.radians(a)),cy+rr*math.sin(math.radians(a)))
    x0,y0=pt(a0);x1,y1=pt(a1);big=1 if frac>.5 else 0;arc=f'M{x0:.1f} {y0:.1f} A{r} {r} 0 {big} 1 {x1:.1f} {y1:.1f}'
    ticks=''.join(f'<path d="M{pt(a)[0]:.1f} {pt(a)[1]:.1f} L{pt(a,r+14)[0]:.1f} {pt(a,r+14)[1]:.1f}" stroke="{col}" stroke-width="3" opacity="{.9 if a<=a1 else .3}"/>' for a in range(-90,270,15))
    return (f'<g><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{O}" stroke-width="16" opacity=".35"/>'
      f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="5" opacity=".25" stroke-dasharray="2 10"/>'
      f'<path d="{arc}" fill="none" stroke="{col}" stroke-width="16" stroke-linecap="round" opacity=".35" filter="url(#pblur)"/>'
      f'<path d="{arc}" fill="none" stroke="{col}" stroke-width="8" stroke-linecap="round"/><path d="{arc}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>'
      f'{ticks}<circle cx="{x1:.1f}" cy="{y1:.1f}" r="11" fill="#fff" stroke="{col}" stroke-width="5"/><circle cx="{x1:.1f}" cy="{y1:.1f}" r="22" fill="{col}" opacity=".3" filter="url(#pblur)"/></g>')
def motes(seed,col):   # sparks drifting up toward the beast
    r=random.Random(seed);s=''
    for i in range(16):
        x=r.uniform(30,370);y=r.uniform(300,520)
        s+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(2,4.5):.1f}" fill="{col}" opacity="{r.uniform(.5,.95):.2f}"/><path d="M{x:.0f} {y+6:.0f} l0 {r.uniform(12,26):.0f}" stroke="{col}" stroke-width="2" opacity=".35" stroke-linecap="round"/>'
    return s
for n,(k,(svg,a,b,incl,(cx,cy))) in enumerate(P.items()):
    s=svg.replace('</defs>',auradef('pa'+k,'#e0fbff' if k=='orca' else '#ffffff',11,edge='#5a2a00' if k in('bear','badger') else None)
                  +'<filter id="pblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>\n</defs>',1)
    i=s.index(a);j=s.index(b,i)+(len(b) if incl else 0)
    s=s[:i]+f'<g filter="url(#pa{k})" opacity=".6">'+s[i:j]+'</g>\n'+s[i:]     # faint aura copy behind the beast
    m=re.search(r'<rect width="400" height="560" fill="url\(#.dots\)"[^>]*/>',s);s=s[:m.end()]+ring(cx,cy,176,.68,'#ffd166')+s[m.end():]
    out(f'{k}_power.svg',s.replace('</svg>',motes(7+n*13,'#fff3b0')+'</svg>'))
print('ok')
