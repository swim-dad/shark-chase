# Beasts 3 and 4 (no goggles; Grizzly and Honey wear a cap): Honey Badger (fearless sprinter) and Sea Turtle (the long hauler). Same comic style as gen.py (LOOK-03).
import os,math
from gen import defs,rays,ST,O
HERE=os.path.dirname(os.path.abspath(__file__))
def glowdef(i,c1,c2):   # soft glow behind an eye
    return f'<radialGradient id="{i}"><stop offset="0" stop-color="{c1}" stop-opacity=".95"/><stop offset=".5" stop-color="{c2}" stop-opacity=".4"/><stop offset="1" stop-color="{c2}" stop-opacity="0"/></radialGradient>'
def auradef(i,col,seed=4,edge=None):
    # beast mode: light leaking out of the beast in thin, delicate wisps. Three hairline outlines at growing distances,
    # each bent by noise and lifted a little more, over a faint glow hugging the outline.
    L=''
    for k,(r,sc,dy,op) in enumerate(((3,22,-3,.95),(8,38,-8,.7),(14,58,-14,.45))):
        L+=f"""
  <feMorphology in="SourceAlpha" operator="dilate" radius="{r}" result="a{k}"/><feMorphology in="SourceAlpha" operator="dilate" radius="{r+1.4}" result="b{k}"/>
  <feComposite in="b{k}" in2="a{k}" operator="out" result="r{k}"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="1" seed="{seed+k*5}" result="n{k}"/>
  <feDisplacementMap in="r{k}" in2="n{k}" scale="{sc}" xChannelSelector="R" yChannelSelector="G" result="w{k}"/>
  <feOffset in="w{k}" dy="{dy}" result="o{k}"/><feGaussianBlur in="o{k}" stdDeviation=".6" result="s{k}"/>
  <feFlood flood-color="{col}" flood-opacity="{op}"/><feComposite in2="s{k}" operator="in" result="l{k}"/>"""
        if edge:L+=f"""
  <feOffset in="s{k}" dx="1" dy="1.6" result="e{k}"/><feFlood flood-color="{edge}" flood-opacity="{op*.8:.2f}"/><feComposite in2="e{k}" operator="in" result="x{k}"/>"""
    return f"""<filter id="{i}" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="2" result="d"/><feGaussianBlur in="d" stdDeviation="3" result="rim"/>
  <feFlood flood-color="{col}" flood-opacity=".55"/><feComposite in2="rim" operator="in" result="glow"/>{L}
  <feMerge><feMergeNode in="glow"/>{''.join(f'<feMergeNode in="x{k}"/>' for k in range(3)) if edge else ''}<feMergeNode in="l2"/><feMergeNode in="l1"/><feMergeNode in="l0"/><feMergeNode in="l0"/></feMerge>
</filter>"""

# ================= HONEY BADGER =================
claws=lambda d:f'<path d="{d}" fill="none" stroke="{O}" stroke-width="10" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#f4ecdb" stroke-width="5" stroke-linecap="round"/>'
barm=f'''<path d="M124 258 C96 266 72 286 62 312 C58 330 78 338 90 326 C98 306 110 294 130 290Z" fill="url(#hfur)" {ST}/>
<path d="M62 312 C50 330 42 352 44 372 C48 388 70 386 74 372 C76 354 84 338 90 326Z" fill="url(#hfur)" {ST}/>
<path d="M70 318 C60 334 54 350 54 366" fill="none" stroke="#5a5a68" stroke-width="4" opacity=".8"/>
<path d="M34 376 C32 362 46 354 60 356 C76 356 86 366 82 380 C76 392 44 394 34 376Z" fill="#121218" {ST}/>
{claws("M38 384 C30 402 30 416 36 428 M50 390 C46 408 48 422 54 434 M64 390 C66 408 70 420 78 430 M76 382 C86 394 92 404 100 410")}'''
badger=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" class="avfull">
{defs('h')}
  <pattern id="hcomb" width="30" height="52" patternUnits="userSpaceOnUse"><path d="M15 0 L30 8.7 L30 26 L15 34.7 L0 26 L0 8.7Z M15 34.7 V52" fill="none" stroke="{O}" stroke-width="2"/></pattern>
  <radialGradient id="hbg" cx=".5" cy=".36" r=".78"><stop offset="0" stop-color="#fff07a"/><stop offset=".42" stop-color="#f5a300"/><stop offset="1" stop-color="#5a2200"/></radialGradient>
  <linearGradient id="hfur" x1="0" x2="1"><stop offset="0" stop-color="#0b0b10"/><stop offset=".4" stop-color="#2b2b36"/><stop offset=".6" stop-color="#383846"/><stop offset="1" stop-color="#0b0b10"/></linearGradient>
  <linearGradient id="hsil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c0cc"/></linearGradient>
  <linearGradient id="hcap" x1="0" x2="1"><stop offset="0" stop-color="#3a0d6e"/><stop offset=".5" stop-color="#8f3be0"/><stop offset="1" stop-color="#3a0d6e"/></linearGradient>
  {glowdef('hfxglow','#fff1a0','#ff8a1f')}
  {auradef('haura','#ffffff',edge='#6b2a00')}
  <radialGradient id="heye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4b0"/><stop offset=".45" stop-color="#ff7a1f"/><stop offset="1" stop-color="#d0101f"/></radialGradient>
</defs>
<rect width="400" height="560" fill="url(#hbg)"/>
{rays(200,190,22,'#fff6c0',.25)}
<rect width="400" height="560" fill="url(#hcomb)" opacity=".1"/>
<rect width="400" height="560" fill="url(#hdots)" opacity=".16"/>
<!-- lightning: pure intensity -->
<g fill="#fff6c2" {ST}><path d="M40 52 L80 52 L62 102 L90 102 L36 182 L52 122 L26 122Z"/><path d="M360 64 L326 64 L342 108 L318 108 L366 176 L352 126 L374 126Z"/></g>
<!-- starting block -->
<path d="M70 492 L330 492 L344 520 L56 520Z" fill="#e8edf2" {ST}/><path d="M56 520 L344 520 L340 560 L60 560Z" fill="#9fb0bf" {ST}/>
<path d="M70 492 L330 492" stroke="#7b2cbf" stroke-width="8"/>
<text x="200" y="548" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-size="30" fill="{O}">5</text>
<!-- torso: black, with the silver mantle down both sides -->
<path d="M120 250 C100 290 108 336 132 368 L268 368 C292 336 300 290 280 250 C262 232 236 226 200 226 C164 226 138 232 120 250Z" fill="url(#hfur)" {ST}/>
<!-- hips and legs: one fur piece over the bottom of the torso, outlined only down the outer sides and inner thighs (no shorts line) -->
<path d="M114 336 C114 378 126 414 142 440 C132 458 124 476 116 492 L184 492 C186 474 190 452 194 438 Q200 430 206 438 C210 452 214 474 216 492 L284 492 C276 476 268 458 258 440 C274 414 286 378 286 336Z" fill="url(#hfur)"/>
<path d="M114 336 C114 378 126 414 142 440 C132 458 124 476 116 492 M184 492 C186 474 190 452 194 438 Q200 430 206 438 C210 452 214 474 216 492 M286 336 C286 378 274 414 258 440 C268 458 276 476 284 492" fill="none" {ST}/>
<path d="M134 372 C132 400 140 424 150 438 L166 440 C152 418 148 392 150 368Z" fill="url(#hhx)" opacity=".5"/>
<path d="M266 372 C268 400 260 424 250 438 L234 440 C248 418 252 392 250 368Z" fill="url(#hhx2)" opacity=".5"/>
<path d="M150 404 C160 422 172 432 188 436 M250 404 C240 422 228 432 212 436" fill="none" stroke="#5a5a68" stroke-width="3" stroke-linecap="round" opacity=".5"/>
<path d="M110 492 C108 478 128 470 150 472 C170 470 190 478 188 492Z M212 492 C210 478 230 470 250 472 C272 470 292 478 290 492Z" fill="#121218" {ST}/>
<path d="M120 488 l-4 10 M134 486 l-2 11 M148 486 l0 11 M162 486 l2 11 M238 486 l-2 11 M252 486 l0 11 M266 486 l2 11 M280 488 l4 10" stroke="#f4ecdb" stroke-width="5"/>
<path d="M120 250 C138 236 160 230 174 232 C152 262 142 310 132 376 C110 346 102 292 120 250Z" fill="url(#hsil)" {ST}/>
<path d="M280 250 C262 236 240 230 226 232 C248 262 258 310 268 376 C290 346 298 292 280 250Z" fill="url(#hsil)" {ST}/>
<path d="M124 262 C116 296 120 330 134 360 L142 360 C140 320 144 292 152 266Z" fill="url(#hhx)" opacity=".5"/>
<path d="M276 262 C284 296 280 330 266 360 L258 360 C260 320 256 292 248 266Z" fill="url(#hhx2)" opacity=".5"/>
<path d="M200 258 L200 360 M178 284 L222 284 M176 308 L224 308 M178 332 L222 332" stroke="#4c4c5c" stroke-width="3.5"/>
<!-- arms: low and wide, long digging claws out -->
<g class="avarm1">{barm}</g>
<g transform="translate(400 0) scale(-1 1)">{barm}</g>
<!-- ears -->
<circle cx="124" cy="146" r="18" fill="url(#hsil)" {ST}/><circle cx="276" cy="146" r="18" fill="url(#hsil)" {ST}/>
<circle cx="126" cy="148" r="8" fill="{O}"/><circle cx="274" cy="148" r="8" fill="{O}"/>
<!-- head -->
<path d="M118 190 C112 150 140 112 200 110 C260 112 288 150 282 190 C280 224 244 246 200 246 C156 246 120 224 118 190Z" fill="url(#hfur)" {ST}/>
<!-- the silver cap -->
<path d="M121 176 C118 138 150 106 200 104 C250 106 282 138 279 176 C262 158 236 148 200 148 C164 148 138 158 121 176Z" fill="url(#hsil)" {ST}/>
<path d="M126 168 C128 140 150 118 176 110 C160 124 150 140 148 156Z" fill="url(#hhx)" opacity=".35"/>
<!-- swim cap over the stripe -->
<path d="M126 160 C126 122 158 98 200 98 C242 98 274 122 274 160 C244 146 156 146 126 160Z" fill="url(#hcap)" {ST}/>
<path d="M156 118 C172 108 200 104 224 108" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
<circle cx="170" cy="186" r="26" fill="url(#hfxglow)"/><circle cx="230" cy="186" r="26" fill="url(#hfxglow)"/>
<!-- furious eyes -->
<path d="M150 172 L186 184 L180 196 L156 192Z" fill="url(#heye)" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
<path d="M250 172 L214 184 L220 196 L244 192Z" fill="url(#heye)" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="172" cy="188" r="3.4" fill="{O}"/><circle cx="228" cy="188" r="3.4" fill="{O}"/>
<path d="M142 164 L190 180 M258 164 L210 180" stroke="{O}" stroke-width="9" stroke-linecap="round"/>
<!-- muzzle + snarl -->
<ellipse cx="200" cy="218" rx="46" ry="28" fill="#30303c" stroke="{O}" stroke-width="3"/>
<path d="M186 198 C186 190 214 190 214 198 C214 206 200 212 200 212 C200 212 186 206 186 198Z" fill="{O}"/>
<path d="M192 196 C196 193 202 193 205 195" stroke="#8a8aa0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M164 216 C178 212 190 214 200 218 C210 214 222 212 236 216 C230 248 170 248 164 216Z" fill="#7a0d18" {ST.replace('6"','4"')}/>
<path d="M180 236 C190 230 210 230 220 236 C214 242 186 242 180 236Z" fill="#e8607a"/>
<path d="M170 217 L176 232 L182 216 M218 216 L224 232 L230 217" fill="#fff" stroke="{O}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M178 242 L184 232 L190 243 M210 243 L216 232 L222 242" fill="#fff" stroke="{O}" stroke-width="2.5" stroke-linejoin="round"/>
<!-- rage puffs from the nose -->
<g fill="#fff" stroke="{O}" stroke-width="3.5"><path d="M96 200 c-12 -4 -18 6 -10 12 c-10 6 -2 16 8 10 c4 8 16 4 12 -6Z"/><path d="M304 200 c12 -4 18 6 10 12 c10 6 2 16 -8 10 c-4 8 -16 4 -12 -6Z"/></g>
<path d="M30 270 l40 -6 M24 300 l38 2 M370 270 l-40 -6 M376 300 l-38 2" stroke="#fff6c0" stroke-width="5" stroke-linecap="round"/>
</svg>'''

# ================= SEA TURTLE =================
def sc(cx):  # one vertebral scute (hexagon) on the shell's spine
    return f'M{cx-18} 0 L{cx-10} -24 L{cx+10} -24 L{cx+18} 0 L{cx+10} 24 L{cx-10} 24Z'
costal=''
for x in(-54,-18,18,54):
    e=75*math.sqrt(1-((x+10)/100)**2)
    costal+=f'M{x} -12 L{x+x*0.12:.0f} {-e:.0f} M{x} 12 L{x+x*0.12:.0f} {e:.0f} '
flip_spots=lambda pts:''.join(f'<path d="M{x} {y} l6 -4 l6 4 l-2 6 l-8 0Z" fill="#3e6a1e" opacity=".75"/>' for x,y in pts)
turtle_body=f'''
  <!-- rear flippers -->
  <path d="M-80 46 C-104 64 -124 84 -134 106 C-108 104 -86 88 -70 64Z" fill="url(#tskin)" {ST}/>
  <path d="M-80 -46 C-104 -64 -124 -84 -134 -106 C-108 -104 -86 -88 -70 -64Z" fill="url(#tskin)" {ST}/>
  <!-- front flippers: long, one mid-stroke, one swept back -->
  <path d="M60 -50 C62 -104 34 -152 -36 -190 C-20 -150 -2 -110 16 -58Z" fill="url(#tskin)" {ST}/>
  <path d="M46 -86 C30 -120 8 -146 -18 -166" fill="none" stroke="#e9f0b8" stroke-width="4" stroke-linecap="round" opacity=".8"/>
  {flip_spots([(30,-80),(18,-108),(4,-132),(40,-110)])}
  <path d="M62 50 C92 92 110 140 104 198 C86 152 62 112 26 58Z" fill="url(#tskin)" {ST}/>
  {flip_spots([(60,84),(74,112),(84,144),(50,104)])}
  <!-- neck + head -->
  <path d="M90 -28 C118 -32 140 -32 158 -28 C188 -24 206 -10 206 4 C204 20 186 30 158 30 C138 30 116 28 90 28Z" fill="url(#tskin)" {ST}/>
  <path d="M120 -30 C124 -10 124 12 120 28" fill="none" stroke="{O}" stroke-width="3" opacity=".5"/>
  <path d="M146 -30 L160 -18 L176 -26 M150 30 L164 18 L180 24 M160 -18 L164 18" fill="none" stroke="#3e6a1e" stroke-width="3"/>
  <!-- hooked beak -->
  <path d="M196 -4 C206 -4 212 4 208 12 C204 18 194 18 188 14Z" fill="#c9b36a" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M186 14 C192 16 200 16 206 12" fill="none" stroke="{O}" stroke-width="3"/>
  <!-- calm, locked-in eye: heavy lid, straight ahead -->
  <path d="M152 -10 C158 -20 176 -20 182 -8 C176 2 158 2 152 -10Z" fill="#fff6d8" stroke="{O}" stroke-width="3.5"/>
  <circle cx="171" cy="-8" r="5" fill="{O}"/><circle cx="173" cy="-10" r="1.8" fill="#fff"/>
  <path d="M150 -12 C158 -18 176 -18 184 -10 L184 -14 C176 -24 156 -24 150 -14Z" fill="#4f7d24" stroke="{O}" stroke-width="3"/>
  <path d="M148 -16 L186 -12" stroke="{O}" stroke-width="5" stroke-linecap="round"/>
  <!-- shell -->
  <ellipse cx="-10" cy="0" rx="114" ry="88" fill="#3a2410" {ST}/>
  <path d="M-124 0 L-110 -10 M-118 -34 L-100 -36 M-100 -60 L-84 -56 M-70 -78 L-58 -68 M-34 -86 L-28 -74 M6 -88 L6 -76 M44 -80 L38 -70 M76 -62 L66 -54 M96 -34 L84 -32 M-118 34 L-100 36 M-100 60 L-84 56 M-70 78 L-58 68 M-34 86 L-28 74 M6 88 L6 76 M44 80 L38 70 M76 62 L66 54 M96 34 L84 32" stroke="#a07a3a" stroke-width="3.5"/>
  <ellipse cx="-10" cy="0" rx="100" ry="75" fill="url(#tshell)" stroke="{O}" stroke-width="4.5"/>
  <path d="{costal}" stroke="{O}" stroke-width="4" stroke-linecap="round"/>
  <path d="{sc(-72)} {sc(-36)} {sc(0)} {sc(36)} {sc(70)}" fill="#c9a04e" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-96 20 C-80 56 -40 72 0 74 C40 72 70 56 86 30 L86 74 L-96 74Z" fill="url(#thx)" opacity=".45"/>
  <path d="M-70 -54 C-40 -68 0 -70 30 -64" fill="none" stroke="#ffe7a8" stroke-width="5" stroke-linecap="round" opacity=".85"/>
  <g fill="#e7c477" opacity=".7"><circle cx="-56" cy="-34" r="5"/><circle cx="-14" cy="-40" r="4"/><circle cx="20" cy="-34" r="5"/><circle cx="-80" cy="30" r="4"/><circle cx="44" cy="30" r="4"/></g>
'''
turtle=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" class="avfull">
{defs('t')}
  <radialGradient id="tbg" cx=".55" cy=".05" r="1"><stop offset="0" stop-color="#9ff0e4"/><stop offset=".4" stop-color="#14a0a6"/><stop offset="1" stop-color="#03263f"/></radialGradient>
  <linearGradient id="tskin" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b9cf62"/><stop offset=".5" stop-color="#7ea23a"/><stop offset="1" stop-color="#4a7420"/></linearGradient>
  <radialGradient id="tshell" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#d7a95a"/><stop offset=".55" stop-color="#9a6a2a"/><stop offset="1" stop-color="#5c3a14"/></radialGradient>
  <linearGradient id="tsand" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8d49a"/><stop offset="1" stop-color="#a88a4a"/></linearGradient>
</defs>
<rect width="400" height="560" fill="url(#tbg)"/>
{rays(240,-60,30,'#e6fffb',.14)}
<rect width="400" height="560" fill="url(#tdots)" opacity=".14"/>
<!-- the surface far above -->
<path d="M-10 26 C40 16 80 34 140 24 C200 14 250 34 310 22 C350 14 380 24 410 20 L410 -10 L-10 -10Z" fill="#c8fbf2" opacity=".55"/>
<!-- sand and sea grass -->
<path d="M-10 512 C70 496 150 520 230 506 C300 494 360 512 410 504 L410 570 L-10 570Z" fill="url(#tsand)" {ST}/>
<rect x="-10" y="500" width="420" height="70" fill="url(#thx)" opacity=".18"/>
<g fill="#2f8a4a" {ST.replace('6"','4.5"')}><path d="M30 512 C20 470 40 440 30 400 C48 436 46 470 44 510Z"/><path d="M48 512 C52 476 70 456 66 420 C84 454 74 486 62 512Z"/>
<path d="M342 508 C336 474 352 450 346 420 C362 450 360 480 356 508Z"/><path d="M362 508 C368 482 382 468 380 440 C394 466 386 490 374 508Z"/></g>
<!-- bubble trail -->
<g fill="#e6fffb" fill-opacity=".35" stroke="{O}" stroke-width="3"><circle cx="70" cy="380" r="9"/><circle cx="52" cy="340" r="6"/><circle cx="84" cy="316" r="4.5"/><circle cx="40" cy="290" r="7"/>
<circle cx="66" cy="250" r="4"/><circle cx="330" cy="120" r="6"/><circle cx="350" cy="92" r="4"/><circle cx="318" cy="70" r="5"/></g>
<!-- the turtle, swimming up and to the right -->
<g transform="translate(178 320) rotate(-30) scale(1.08)">{turtle_body}</g>
<!-- glide lines -->
<path d="M30 452 l70 -40 M60 478 l56 -32 M14 420 l46 -26" stroke="#e6fffb" stroke-width="4" stroke-linecap="round" opacity=".55"/>
</svg>'''

# ---------- option B: the butterfly (bursting out of the water, arms wide, face on) ----------
_hd=badger[:badger.index('</defs>')]
_head=badger[badger.index('<!-- ears -->'):badger.index('<!-- rage puffs')]
flyarm=f'''<path d="M130 316 C98 306 66 288 40 258 C28 244 40 226 56 236 C82 254 110 268 140 278Z" fill="url(#hfur)" {ST}/>
<path d="M60 246 C84 262 108 274 132 282" fill="none" stroke="#5a5a68" stroke-width="4" opacity=".8"/>
<path d="M20 252 C14 236 28 222 44 226 C60 230 64 248 54 258 C44 266 26 266 20 252Z" fill="#121218" {ST}/>
{claws("M24 234 C14 220 10 204 12 188 M34 226 C30 208 32 192 40 178 M46 226 C50 210 58 198 70 190 M18 248 C6 246 -4 240 -12 232")}
<g fill="#fff" stroke="{O}" stroke-width="3.5"><path d="M70 300 c-6 9 -6 15 0 15 c6 0 6 -6 0 -15Z"/><path d="M40 284 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/><path d="M100 318 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/></g>'''
badger_b=f'''{_hd}
  <linearGradient id="hwater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a9bd8"/><stop offset="1" stop-color="#063a74"/></linearGradient>
</defs>
<rect width="400" height="560" fill="url(#hbg)"/>
{rays(200,230,22,'#fff6c0',.25)}
<rect width="400" height="560" fill="url(#hcomb)" opacity=".1"/>
<rect width="400" height="560" fill="url(#hdots)" opacity=".16"/>
<g fill="#fff6c2" {ST}><path d="M40 40 L76 40 L60 84 L84 84 L36 150 L50 102 L26 102Z"/><path d="M360 48 L328 48 L342 88 L320 88 L362 148 L350 104 L370 104Z"/></g>
<!-- torso rising out of the water -->
<path d="M120 300 C104 330 104 380 112 430 L288 430 C296 380 296 330 280 300 C262 284 236 278 200 278 C164 278 138 284 120 300Z" fill="url(#hfur)" {ST}/>
<path d="M120 300 C138 286 160 280 174 282 C152 312 144 360 146 430 L112 430 C104 380 104 330 120 300Z" fill="url(#hsil)" {ST}/>
<path d="M280 300 C262 286 240 280 226 282 C248 312 256 360 254 430 L288 430 C296 380 296 330 280 300Z" fill="url(#hsil)" {ST}/>
<path d="M200 310 L200 400 M178 336 L222 336 M176 362 L224 362 M178 388 L222 388" stroke="#4c4c5c" stroke-width="3.5"/>
<!-- arms flung wide: butterfly recovery -->
{flyarm}
<g transform="translate(400 0) scale(-1 1)">{flyarm}</g>
<g transform="translate(0 52)">{_head}</g>
<!-- the pool -->
<path d="M-10 412 C60 400 120 420 200 408 C280 396 340 416 410 404 L410 570 L-10 570Z" fill="url(#hwater)" {ST}/>
<path d="M-10 452 C80 442 160 460 260 448 C320 440 360 452 410 446" fill="none" stroke="#9fe0ff" stroke-width="4" opacity=".6"/>
<rect x="-10" y="410" width="420" height="160" fill="url(#hhx)" opacity=".18"/>
<!-- splash crown round the body -->
<path d="M84 420 C86 388 104 376 114 398 C118 366 140 360 146 392 C160 380 176 386 178 410 L222 410 C224 386 240 380 254 392 C260 360 282 366 286 398 C296 376 314 388 316 420 C250 436 150 436 84 420Z" fill="#fff" {ST}/>
<path d="M104 418 C160 428 240 428 296 418" fill="none" stroke="#bfe0f0" stroke-width="5"/>
<g fill="#fff" stroke="{O}" stroke-width="3.5"><path d="M150 350 c-6 9 -6 15 0 15 c6 0 6 -6 0 -15Z"/><path d="M252 356 c-6 9 -6 15 0 15 c6 0 6 -6 0 -15Z"/><path d="M110 372 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/><path d="M292 372 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/></g>
</svg>'''

# ---------- Grizzly swimming: freestyle, side on, breathing toward you ----------
import gen
_b=gen.bear
_bd=_b[:_b.index('</defs>')]
_bh=_b[_b.index('<!-- head -->'):_b.index('<!-- speed flecks -->')]
_bh=_bh.replace('<!-- eyes + brow + scar -->','<circle cx="168" cy="141" r="24" fill="url(#gfxglow)"/><circle cx="232" cy="141" r="24" fill="url(#gfxglow)"/>\n<!-- eyes + brow + scar -->')
_drop=lambda x,y,r=1:f'<path d="M{x} {y} c{-6*r:.0f} {9*r:.0f} {-6*r:.0f} {15*r:.0f} 0 {15*r:.0f} c{6*r:.0f} 0 {6*r:.0f} {-6*r:.0f} 0 {-15*r:.0f}Z"/>'
_under=f"""<path d="M30 352 C60 334 200 330 300 346 C330 360 330 384 300 394 C200 410 60 404 30 388Z" fill="#3b2312"/>
<path d="M280 372 C320 374 360 378 410 382 L410 398 C360 396 320 394 280 392Z" fill="#3b2312"/>
<path d="M44 366 C14 354 -4 344 -20 336 L-20 356 C0 364 20 376 40 386Z M44 384 C14 396 -4 408 -20 418 L-20 400 C0 392 20 380 40 372Z" fill="#3b2312"/>"""
bear_swim=f"""{_bd}
  <linearGradient id="gwater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a9bd8"/><stop offset="1" stop-color="#063a74"/></linearGradient>
  {glowdef('gfxglow','#fff1a0','#ff8a1f')}
  {auradef('gaura','#ffffff',7,edge='#6b2a00')}
</defs>
<rect width="400" height="560" fill="url(#gbg)"/>
{gen.rays(200,190,22,'#ffe0a0',.22)}
<rect width="400" height="560" fill="url(#gdots)" opacity=".18"/>
<!-- the pool -->
<path d="M-10 350 C60 340 120 358 200 348 C280 338 340 354 410 346 L410 570 L-10 570Z" fill="url(#gwater)" {ST}/>
<rect x="-10" y="350" width="420" height="220" fill="url(#ghx)" opacity=".16"/>
<g opacity=".45">{_under}</g>
<path d="M-10 420 C80 410 160 428 260 416 C320 408 360 420 410 414" fill="none" stroke="#9fe0ff" stroke-width="4" opacity=".6"/>
<!-- his back above the water -->
<path d="M40 356 C90 326 190 314 252 326 L256 356Z" fill="url(#gfur)" {ST}/>
<path d="M70 348 C110 334 160 328 210 328 L214 346Z" fill="url(#ghx)" opacity=".5"/>
<!-- kick splash -->
<path d="M-10 352 C-6 322 14 312 22 334 C30 306 54 302 58 330 C66 314 86 318 90 350 C60 362 20 362 -10 352Z" fill="#fff" {ST}/>
<g fill="#fff" stroke="{O}" stroke-width="3.5">{_drop(20,280)}{_drop(56,262,.8)}{_drop(84,292,.7)}</g>
<!-- recovering arm: high elbow, reaching over the head -->
<path d="M200 344 C182 290 166 200 160 130 C160 104 196 98 204 122 C214 190 230 280 252 338Z" fill="url(#gfur)" {ST}/>
<path d="M186 300 C176 240 170 180 170 140" fill="none" stroke="#c99a66" stroke-width="4" opacity=".8"/>
<g transform="translate(284 270) rotate(22) scale(1.08) translate(-200 -150)">{_bh}</g>
<path d="M164 116 C226 104 300 120 360 156 L348 196 C292 172 232 156 176 152Z" fill="url(#gfur)" {ST}/>
<path d="M190 124 C240 118 300 132 344 156" fill="none" stroke="#c99a66" stroke-width="4" opacity=".8"/>
<path d="M344 158 C358 144 386 148 392 166 C398 184 382 202 362 200 C346 198 338 174 344 158Z" fill="#3b2312" {ST}/>
<path d="M380 152 C394 154 404 162 410 174 M388 170 C400 176 406 186 408 198 M384 188 C392 198 394 210 392 222 M366 200 C370 212 368 224 362 234" fill="none" stroke="{O}" stroke-width="10" stroke-linecap="round"/>
<path d="M380 152 C394 154 404 162 410 174 M388 170 C400 176 406 186 408 198 M384 188 C392 198 394 210 392 222 M366 200 C370 212 368 224 362 234" fill="none" stroke="#f4ecdb" stroke-width="5" stroke-linecap="round"/>
<g fill="#fff" stroke="{O}" stroke-width="3.5">{_drop(250,196,.8)}{_drop(300,206,.7)}{_drop(140,170,.8)}{_drop(130,230,.7)}{_drop(110,120,.6)}</g>
<!-- bow wave under the chin -->
<path d="M220 356 C224 340 240 334 248 346 C258 330 280 330 286 346 C296 334 318 336 322 350 C334 340 356 344 362 358 C310 368 262 368 220 356Z" fill="#fff" {ST}/>
<path d="M20 200 l60 10 M10 240 l50 6 M24 280 l40 4 M30 60 l50 14" stroke="#fff3d6" stroke-width="5" stroke-linecap="round" opacity=".8"/>
</svg>"""

# ---------- "locked in" effects for Orca and Turtle (like Grizzly's speed flecks and Honey's lightning) ----------
def focus(cx,cy,n,r0,col,op,seed=3):
    # manga focus lines: thin wedges from the frame edge pointing in at the beast
    import random;R=random.Random(seed);d=''
    for i in range(n):
        a=i*2*math.pi/n+R.uniform(-.05,.05);w=R.uniform(.006,.016);r=r0+R.uniform(0,60)
        d+=f'M{cx+r*math.cos(a):.0f} {cy+r*math.sin(a):.0f} L{cx+700*math.cos(a-w):.0f} {cy+700*math.sin(a-w):.0f} L{cx+700*math.cos(a+w):.0f} {cy+700*math.sin(a+w):.0f}Z '
    return f'<path d="{d}" fill="{col}" opacity="{op}"/>'
def glint(x,y,r,tx,ty,col):
    # the locked-in eye: a flare on the eye and a glowing streak trailing behind it
    return f"""<path d="M{x} {y} L{tx} {ty-5} L{tx-6} {ty+3}Z" fill="{col}" opacity=".85"/>
<path d="M{x} {y-r} L{x+r*.22:.1f} {y-r*.22:.1f} L{x+r} {y} L{x+r*.22:.1f} {y+r*.22:.1f} L{x} {y+r} L{x-r*.22:.1f} {y+r*.22:.1f} L{x-r} {y} L{x-r*.22:.1f} {y-r*.22:.1f}Z" fill="#fff" stroke="{O}" stroke-width="2.5" stroke-linejoin="round"/>"""
_orca_fx=f"""<!-- locked in: focus lines, the breach's speed trail, a flare in the eye -->
{focus(250,250,64,215,'#01142b',.5)}
<g fill="none" stroke="#fff" stroke-linecap="round"><path d="M30 460 C46 380 96 290 170 220" stroke-width="9" opacity=".75"/><path d="M8 420 C24 350 64 280 118 226" stroke-width="6" opacity=".55"/>
<path d="M62 300 l40 -56 M120 160 l34 -48 M30 250 l30 -42 M196 120 l26 -38" stroke="#bfe9ff" stroke-width="7" opacity=".85"/></g>
<!-- glowing, locked-in eye (drawn in the orca's own coordinates) -->
<radialGradient id="ofxglow"><stop offset="0" stop-color="#8fe9ff" stop-opacity=".9"/><stop offset=".5" stop-color="#3fc6ff" stop-opacity=".35"/><stop offset="1" stop-color="#3fc6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="ofxeye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#9ff0ff"/><stop offset="1" stop-color="#1aa0e0"/></radialGradient>
<g transform="translate(96 514) rotate(-55) scale(.9)">
  <circle cx="403" cy="-6" r="30" fill="url(#ofxglow)"/>
  <path d="M420 -6 C412 -17 394 -17 386 -6 C394 3 412 3 420 -6Z" fill="url(#ofxeye)" stroke="{O}" stroke-width="3.5"/>
  <circle cx="406" cy="-5" r="2.6" fill="{O}"/><circle cx="403" cy="-8" r="1.8" fill="#fff"/>
  <path d="M378 -26 L426 -9" stroke="{O}" stroke-width="10" stroke-linecap="round"/>
</g>"""
_turtle_fx=f"""<!-- locked in: focus lines, flipper swooshes, steady wake, a flare in the eye -->
{focus(210,300,64,225,'#012a33',.45)}
<g fill="none" stroke="#fff" stroke-linecap="round"><path d="M40 170 C20 196 12 226 16 258" stroke-width="9" opacity=".8"/><path d="M58 150 C30 180 22 214 28 250" stroke-width="6" opacity=".55"/>
<path d="M380 452 C350 476 316 486 280 484" stroke-width="9" opacity=".8"/><path d="M392 430 C360 460 322 474 286 474" stroke-width="6" opacity=".55"/>
<path d="M60 360 l-46 26 M84 392 l-46 26 M110 420 l-40 23" stroke="#e6fffb" stroke-width="7" opacity=".75"/></g>
<!-- glowing, locked-in eye (drawn in the turtle's own coordinates) -->
<radialGradient id="tfxglow"><stop offset="0" stop-color="#fff2a0" stop-opacity=".9"/><stop offset=".5" stop-color="#ffc83d" stop-opacity=".35"/><stop offset="1" stop-color="#ffc83d" stop-opacity="0"/></radialGradient>
<radialGradient id="tfxeye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd24a"/><stop offset="1" stop-color="#f08a1a"/></radialGradient>
<g transform="translate(178 320) rotate(-30) scale(1.08)">
  <circle cx="168" cy="-9" r="28" fill="url(#tfxglow)"/>
  <path d="M152 -10 C158 -20 176 -20 184 -8 C176 2 158 2 152 -10Z" fill="url(#tfxeye)" stroke="{O}" stroke-width="3.5"/>
  <circle cx="172" cy="-7" r="3.6" fill="{O}"/><circle cx="169" cy="-10" r="1.6" fill="#fff"/>
  <path d="M151 -10 C158 -21 177 -21 185 -8 C175 -13 160 -14 151 -10Z" fill="#6f9a33" stroke="{O}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M148 -14 L188 -7" stroke="{O}" stroke-width="6" stroke-linecap="round"/>
</g>"""
_orca0=open(os.path.join(HERE,'orca.svg')).read()
orca_fx=_orca0.replace('</svg>',_orca_fx+'\n</svg>')
_tbase=turtle.replace('class="avfull">','class="avfull" preserveAspectRatio="xMidYMid slice">',1)
turtle_fx=_tbase.replace('</svg>',_turtle_fx+'\n</svg>')
# focus lines for Grizzly and Honey too, behind the beast
_gd='<rect width="400" height="560" fill="url(#gdots)" opacity=".18"/>';bear_swim=bear_swim.replace(_gd,_gd+focus(240,250,64,215,'#3a0606',.6),1)
_hd2='<rect width="400" height="560" fill="url(#hdots)" opacity=".16"/>';badger_b=badger_b.replace(_hd2,_hd2+focus(200,270,64,215,'#3a1a00',.58),1)
_gw='<rect x="-10" y="350" width="420" height="220" fill="url(#ghx)" opacity=".16"/>'
bear_swim=bear_swim.replace(_gw,_gw+'<clipPath id="gpool"><rect x="-10" y="352" width="420" height="220"/></clipPath><g clip-path="url(#gpool)">'+focus(240,250,64,215,'#01142b',.55)+'</g>',1)
_hw='<rect x="-10" y="410" width="420" height="160" fill="url(#hhx)" opacity=".18"/>'
badger_b=badger_b.replace(_hw,_hw+'<clipPath id="hpool"><rect x="-10" y="414" width="420" height="160"/></clipPath><g clip-path="url(#hpool)">'+focus(200,270,64,215,'#01142b',.55)+'</g>',1)

def with_aura(svg,start,end,fid,before=None,extra='',incl=False):
    a=svg.index(start);b=svg.index(end,a)+(len(end) if incl else 0);beast=svg[a:b]
    at=svg.index(before) if before else a
    return svg[:at]+f'<g filter="url(#{fid})" opacity=".95">{beast}{extra}</g>\n'+svg[at:]
bear_swim=with_aura(bear_swim,'<!-- recovering arm','<g fill="#fff" stroke="{O}"'.replace('{O}',O),'gaura',before='<!-- his back above the water -->',
  extra=bear_swim[bear_swim.index('<!-- his back above the water -->'):bear_swim.index('<!-- kick splash -->')])
badger_b=with_aura(badger_b,'<!-- torso rising out of the water -->','<!-- the pool -->','haura')
orca_fx=orca_fx.replace('</defs>',auradef('oaura','#bff4ff',2)+'\n</defs>',1)
_ol=orca_fx.index('<g clip-path="url(#oup)">');orca_fx=with_aura(orca_fx,'<g clip-path="url(#oup)">','</g></g>','oaura',incl=True)
turtle_fx=turtle_fx.replace('</defs>',auradef('taura','#fff0a0',5)+'\n</defs>',1)
turtle_fx=with_aura(turtle_fx,'<g transform="translate(178 320) rotate(-30) scale(1.08)">','<!-- glide lines -->','taura')

if __name__=='__main__':
    for n,s in(('badger',badger),('badger_b',badger_b),('bear_swim',bear_swim),('orca_fx',orca_fx),('turtle_fx',turtle_fx),('turtle',turtle)):
        open(os.path.join(HERE,n+'.svg'),'w').write(s.replace('class="avfull">','class="avfull" preserveAspectRatio="xMidYMid slice">',1))
    print('ok')
