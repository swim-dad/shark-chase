"""New-best art, built from the same shapes as the beasts and the shark (gen.py, gen_shark.py):
  bear_train.svg            the Grizzly in training: curling a dumbbell, flexing, sweatband, sweat flying
  orca_train.svg            the Orca in training: leaping a hurdle in the water, sweatband on
  shark_nerv1.svg           the hunt, step 1 (in beast mode): worried brows, eyes sliding sideways, forced grin
  shark_nerv2.svg           step 2: sweating
  shark_nerv3_bear.svg      step 3: panicking, GULP!, the Grizzly's huge shadow with glowing eyes behind it
  shark_nerv3_orca.svg      step 3 with the Orca's shadow and eye patch
  badger_train.svg          Honey in training: pounding a heavy bag, POW!, sweatband over the cap
  turtle_train.svg          Turtle in training: towing a drag chute, lap after lap (lap counter), sweatband
  shark_nerv3_badger.svg    step 3 with Honey's shadow: low wide head, burning slit eyes, claws up
  shark_nerv3_turtle.svg    step 3 with Turtle's shadow: the huge shell gliding over, one gold eye
Run: python3 app/avatars/gen_train.py"""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import gen,gen_shark,gen_more
O=gen.O;ST=gen.ST
def out(name,svg):
    svg=svg.replace(' class="avfull"','')
    if 'preserveAspectRatio' not in svg[:300]:svg=svg.replace('viewBox="0 0 400 560"','viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice"',1)
    open(os.path.join(HERE,name),'w').write(svg)
drop=lambda x,y,s=1:f'<path d="M{x} {y} c{-8*s:.0f} {12*s:.0f} {-8*s:.0f} {20*s:.0f} 0 {20*s:.0f} c{8*s:.0f} 0 {8*s:.0f} {-8*s:.0f} 0 {-20*s:.0f}Z"/>'

# ---------- Grizzly in training ----------
bear=gen.bear
a=bear.index('<g class="avarm1">');b=bear.index('</g>',a)+4
curl=f'''<g>
<path d="M118 238 C88 244 62 262 52 292 C46 310 66 322 80 310 C90 290 104 278 128 272Z" fill="url(#gfur)" {ST}/>
<path d="M52 292 C40 262 42 222 58 186 C68 172 88 176 88 194 C80 222 80 254 86 298Z" fill="url(#gfur)" {ST}/>
<path d="M60 286 C52 256 54 222 64 196" fill="none" stroke="#c99a66" stroke-width="4" opacity=".8"/>
<rect x="6" y="160" width="124" height="14" rx="5" fill="#cfd8e0" {ST}/>
<rect x="4" y="124" width="26" height="86" rx="7" fill="#2b3440" {ST}/><rect x="108" y="128" width="22" height="78" rx="7" fill="#2b3440" {ST}/>
<path d="M12 134 L12 200 M116 138 L116 196" stroke="#6c7a88" stroke-width="4" stroke-linecap="round"/>
<path d="M44 182 C40 158 60 146 80 152 C96 158 98 180 88 192 C74 200 54 198 44 182Z" fill="#3b2312" {ST}/>
<path d="M52 158 C56 172 60 176 64 178 M66 152 C70 166 72 172 76 176 M80 154 C82 166 84 172 88 176" fill="none" stroke="{O}" stroke-width="4"/>
</g>'''
sweatB=f'''<g fill="#9ee2ff" stroke="{O}" stroke-width="3.5">{drop(112,70)}{drop(292,66)}{drop(96,104,.75)}{drop(308,100,.75)}</g>
<path d="M28 116 l-16 -10 M34 96 l-10 -16 M372 116 l16 -10 M366 96 l10 -16" stroke="#fff3d6" stroke-width="5" stroke-linecap="round"/>
<path d="M138 128 C170 116 230 116 262 128 L262 140 C230 128 170 128 138 140Z" fill="#ffd166" {ST}/>'''
out('bear_train.svg',(bear[:a]+curl+bear[b:]).replace('</svg>',sweatB+'</svg>'))

# ---------- Orca in training: over a hurdle ----------
orca,ob=gen.orca,gen.orca_body
band=f'<path d="M312 -64 L334 -62 L338 56 L316 58Z" fill="#ffd166" {ST}/>'
a=orca.index('<!-- the orca, breaching');b=orca.index('<path d="M300 520 l60')
hurdle=f'''<!-- hurdle standing in the water -->
<path d="M150 476 L150 372 M262 476 L262 372" stroke="{O}" stroke-width="13" stroke-linecap="round"/>
<path d="M150 476 L150 372 M262 476 L262 372" stroke="#e8edf2" stroke-width="6" stroke-linecap="round"/>
<path d="M126 476 L174 476 M238 476 L286 476" stroke="{O}" stroke-width="8" stroke-linecap="round"/>
<rect x="132" y="350" width="148" height="30" rx="4" fill="#fff" {ST}/>
<path d="M160 352 L150 378 M196 352 L186 378 M232 352 L222 378 M268 352 L258 378" stroke="#e63946" stroke-width="14"/>
<rect x="132" y="350" width="148" height="30" rx="4" fill="none" {ST}/>
<!-- takeoff splash, landing ripples, a trail of drops along the jump -->
<path d="M10 476 C14 446 34 432 46 452 C52 420 76 414 84 446 C94 426 116 430 116 470 C80 486 40 488 10 476Z" fill="#fff" {ST}/>
<path d="M300 474 C330 466 370 466 396 474" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<g fill="#fff" stroke="{O}" stroke-width="3">{drop(70,380,.75)}{drop(96,330,.65)}{drop(128,296,.65)}{drop(60,420,.65)}</g>
<path d="M60 340 C110 230 250 200 330 290" fill="none" stroke="#bfe9ff" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity=".8"/>
<g transform="translate(78 228) rotate(10) scale(.62)">{ob}{band}</g>
<path d="M330 120 l20 -16 M352 150 l26 -8 M318 96 l8 -24" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>
'''
out('orca_train.svg',orca[:a]+hurdle+orca[b:])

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

# ---------- Honey in training: the heavy bag ----------
hb=gen_more.badger
a=hb.index('<g class="avarm1">');b=hb.index('</g>',a)+4
punch=f"""<g>
<path d="M6 0 L6 120" stroke="{O}" stroke-width="8"/><path d="M6 0 L6 120" stroke="#9aa3b2" stroke-width="3" stroke-dasharray="8 6"/>
<g transform="translate(-6 0) rotate(-9 6 120)"><path d="M-40 120 L52 120 L56 150 L56 372 C56 392 -44 392 -44 372 L-44 150Z" fill="#c1121f" {ST}/>
<path d="M-44 150 L56 150 M-44 344 L56 344" stroke="{O}" stroke-width="5"/><path d="M-30 166 L-30 330" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round" opacity=".7"/></g>
<path d="M124 258 C104 262 84 266 66 268 C52 270 50 290 64 294 C84 292 104 290 128 290Z" fill="url(#hfur)" {ST}/>
<path d="M36 286 C30 270 40 258 56 258 C72 258 80 270 76 284 C72 298 44 300 36 286Z" fill="#121218" {ST}/>
<path d="M46 262 l-6 -10 M56 260 l-2 -12 M66 262 l2 -11" stroke="#f4ecdb" stroke-width="5" stroke-linecap="round"/>
<path d="M30 248 L4 226 L18 256 L-8 260 L22 274 L0 296 L32 286 L30 312 L44 286Z" fill="#ffd166" {ST.replace('6"','4"')}/>
<text x="104" y="100" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-style="italic" font-size="52" fill="#fff" stroke="{O}" stroke-width="4" paint-order="stroke" transform="rotate(-12 104 100)">POW!</text>
<path d="M88 284 l22 -2 M90 298 l20 4 M86 270 l20 -8" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>
</g>"""
bandH=f"""<path d="M126 158 C156 144 244 144 274 158 L276 172 C246 158 154 158 124 172Z" fill="#ffd166" {ST.replace('6"','4.5"')}/>
<g fill="#9ee2ff" stroke="{O}" stroke-width="3.5">{drop(118,114)}{drop(290,108)}{drop(304,150,.75)}{drop(100,150,.7)}</g>"""
ht=hb[:a]+punch+hb[b:]
ht=ht.replace('<path d="M40 52 L80 52 L62 102 L90 102 L36 182 L52 122 L26 122Z"/>','')
ht=ht.replace('<circle cx="170" cy="186" r="26" fill="url(#hfxglow)"/><circle cx="230" cy="186" r="26" fill="url(#hfxglow)"/>','')  # no glow yet: that's for beast mode
ht=ht.replace('<!-- furious eyes -->',bandH+'\n<!-- furious eyes -->')
out('badger_train.svg',ht)

# ---------- Turtle in training: towing a drag chute ----------
tt=gen_more.turtle
band_t=f'<path d="M128 -32 L144 -32 L146 32 L130 32Z" fill="#ffd166" {ST.replace("6\"","4\"")}/>'
chute=f"""<!-- the drag chute, pulling back on a short line from the tail -->
<path d="M71 382 L82 428" stroke="{O}" stroke-width="6" stroke-linecap="round"/><path d="M71 382 L82 428" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<g transform="translate(58 474) rotate(45) scale(.82)">
<path d="M-44 0 L0 -60 M44 0 L0 -60 M-16 6 L0 -60 M16 6 L0 -60" stroke="#fff" stroke-width="2.5"/>
<path d="M-46 0 C-46 40 -24 62 0 62 C24 62 46 40 46 0 C30 10 -30 10 -46 0Z" fill="#e63946" {ST}/>
<path d="M-16 7 C-16 30 -10 52 0 62 C10 52 16 30 16 7" fill="#fff" stroke="{O}" stroke-width="3"/>
<path d="M-46 0 C-30 -8 30 -8 46 0 C30 10 -30 10 -46 0Z" fill="#7a0d18" {ST.replace('6"','4"')}/></g>
<path d="M-6 520 C10 524 30 526 46 524 M-10 500 l30 -4" stroke="#e6fffb" stroke-width="4" stroke-linecap="round" opacity=".6"/>
<!-- lap counter -->
<g transform="translate(296 44) rotate(6)"><rect x="0" y="0" width="86" height="92" rx="8" fill="#fff" {ST}/><rect x="8" y="8" width="70" height="20" fill="#1d3557"/>
<text x="43" y="24" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-size="17" fill="#fff">LAP</text>
<text x="43" y="80" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-size="50" fill="{O}">63</text></g>
<g fill="#9ee2ff" stroke="{O}" stroke-width="3.5">{drop(346,170,.8)}{drop(372,200,.65)}</g>
"""
tt=tt.replace('<!-- calm, locked-in eye','  '+band_t+'\n  <!-- calm, locked-in eye')
tt=tt.replace('<!-- glide lines -->','<!-- tow line + chute -->\n'+chute+'<!-- glide lines -->')
tt=tt.replace('<circle cx="330" cy="120" r="6"/><circle cx="350" cy="92" r="4"/><circle cx="318" cy="70" r="5"/>','')
out('turtle_train.svg',tt)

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
print('ok')
