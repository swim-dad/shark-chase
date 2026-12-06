# Beasts 3 and 4 (no goggles; Grizzly and Honey wear a cap): Honey Badger (fearless sprinter) and Sea Turtle (the long hauler). Same comic style as gen.py (LOOK-03).
import os,math
from gen import defs,rays,ST,O
HERE=os.path.dirname(os.path.abspath(__file__))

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
<!-- short stocky legs, crouched -->
<path d="M146 430 C134 452 124 474 116 492 L184 492 C186 474 190 452 194 436Z" fill="url(#hfur)" {ST}/>
<path d="M254 430 C266 452 276 474 284 492 L216 492 C214 474 210 452 206 436Z" fill="url(#hfur)" {ST}/>
<path d="M110 492 C108 478 128 470 150 472 C170 470 190 478 188 492Z M212 492 C210 478 230 470 250 472 C272 470 292 478 290 492Z" fill="#121218" {ST}/>
<path d="M120 488 l-4 10 M134 486 l-2 11 M148 486 l0 11 M162 486 l2 11 M238 486 l-2 11 M252 486 l0 11 M266 486 l2 11 M280 488 l4 10" stroke="#f4ecdb" stroke-width="5"/>
<!-- hips: just fur -->
<path d="M128 356 C124 390 134 418 146 440 L196 444 L200 426 L204 444 L254 440 C266 418 276 390 272 356Z" fill="url(#hfur)" {ST}/>
<path d="M134 372 C132 400 140 424 150 438 L166 440 C152 418 148 392 150 368Z" fill="url(#hhx)" opacity=".5"/>
<path d="M266 372 C268 400 260 424 250 438 L234 440 C248 418 252 392 250 368Z" fill="url(#hhx2)" opacity=".5"/>
<!-- torso: black, with the silver mantle down both sides -->
<path d="M120 250 C100 290 108 336 132 368 L268 368 C292 336 300 290 280 250 C262 232 236 226 200 226 C164 226 138 232 120 250Z" fill="url(#hfur)" {ST}/>
<path d="M120 250 C138 236 160 230 174 232 C152 262 142 300 142 366 L132 368 C108 336 100 290 120 250Z" fill="url(#hsil)" {ST}/>
<path d="M280 250 C262 236 240 230 226 232 C248 262 258 300 258 366 L268 368 C292 336 300 290 280 250Z" fill="url(#hsil)" {ST}/>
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
_drop=lambda x,y,r=1:f'<path d="M{x} {y} c{-6*r:.0f} {9*r:.0f} {-6*r:.0f} {15*r:.0f} 0 {15*r:.0f} c{6*r:.0f} 0 {6*r:.0f} {-6*r:.0f} 0 {-15*r:.0f}Z"/>'
_under=f"""<path d="M30 352 C60 334 200 330 300 346 C330 360 330 384 300 394 C200 410 60 404 30 388Z" fill="#3b2312"/>
<path d="M280 372 C320 374 360 378 410 382 L410 398 C360 396 320 394 280 392Z" fill="#3b2312"/>
<path d="M44 366 C14 354 -4 344 -20 336 L-20 356 C0 364 20 376 40 386Z M44 384 C14 396 -4 408 -20 418 L-20 400 C0 392 20 380 40 372Z" fill="#3b2312"/>"""
bear_swim=f"""{_bd}
  <linearGradient id="gwater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a9bd8"/><stop offset="1" stop-color="#063a74"/></linearGradient>
</defs>
<rect width="400" height="560" fill="url(#gbg)"/>
{gen.rays(200,190,22,'#ffe0a0',.22)}
<rect width="400" height="560" fill="url(#gdots)" opacity=".18"/>
<!-- the pool -->
<path d="M-10 350 C60 340 120 358 200 348 C280 338 340 354 410 346 L410 570 L-10 570Z" fill="url(#gwater)" {ST}/>
<rect x="-10" y="350" width="420" height="220" fill="url(#ghx)" opacity=".16"/>
<g opacity=".45">{_under}</g>
<path d="M-10 420 C80 410 160 428 260 416 C320 408 360 420 410 414" fill="none" stroke="#9fe0ff" stroke-width="4" opacity=".6"/>
<!-- lane rope -->
<path d="M-10 500 L410 500" stroke="{O}" stroke-width="4"/>
<g {ST.replace('6"','4"')}>{''.join(f'<ellipse cx="{x}" cy="500" rx="16" ry="13" fill="{c}"/>' for x,c in zip(range(0,420,34),['#e03131','#fff','#1c7ed6','#fff']*4))}</g>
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

# ---------- Turtle swimming: head on, underwater, flippers mid-sweep ----------
_t=turtle;_td=_t[:_t.index('</defs>')]
tflip=f"""<path d="M126 286 C90 300 50 330 20 380 C10 398 26 410 40 398 C76 362 110 334 146 318Z" fill="url(#tskin)" {ST}/>
<path d="M120 300 C90 316 62 340 38 374" fill="none" stroke="#e9f0b8" stroke-width="4" stroke-linecap="round" opacity=".8"/>
{flip_spots([(96,318),(70,340),(50,366),(110,330)])}
<path d="M140 356 C120 372 104 392 98 414 C116 410 134 394 150 372Z" fill="url(#tskin)" {ST}/>"""
turtle_swim=f"""{_td}
  <radialGradient id="tbelly" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#d9b866"/></radialGradient>
</defs>
<rect width="400" height="560" fill="url(#tbg)"/>
{gen.rays(200,-60,30,'#e6fffb',.15)}
<rect width="400" height="560" fill="url(#tdots)" opacity=".14"/>
<path d="M-10 26 C40 16 80 34 140 24 C200 14 250 34 310 22 C350 14 380 24 410 20 L410 -10 L-10 -10Z" fill="#c8fbf2" opacity=".55"/>
<path d="M-10 512 C70 496 150 520 230 506 C300 494 360 512 410 504 L410 570 L-10 570Z" fill="url(#tsand)" {ST}/>
<rect x="-10" y="500" width="420" height="70" fill="url(#thx)" opacity=".18"/>
<!-- shell seen from the front: the rim of the carapace above, the plastron below -->
<ellipse cx="200" cy="236" rx="156" ry="72" fill="#3a2410" {ST}/>
<ellipse cx="200" cy="232" rx="140" ry="58" fill="url(#tshell)" stroke="{O}" stroke-width="4.5"/>
<path d="M140 180 L150 222 M200 174 L200 218 M260 180 L250 222 M90 196 L112 228 M310 196 L288 228 M150 222 C180 230 220 230 250 222" fill="none" stroke="{O}" stroke-width="4" stroke-linecap="round"/>
<path d="M90 206 C120 190 160 182 200 182" fill="none" stroke="#ffe7a8" stroke-width="5" stroke-linecap="round" opacity=".85"/>
<!-- flippers, mid-sweep -->
{tflip}
<g transform="translate(400 0) scale(-1 1)">{tflip}</g>
<ellipse cx="200" cy="318" rx="104" ry="54" fill="url(#tbelly)" {ST}/>
<path d="M150 296 L250 296 M140 322 L260 322 M150 346 L250 346 M200 270 L200 370" stroke="#a88a4a" stroke-width="3.5"/>
<!-- head, straight at you -->
<path d="M152 300 C148 250 172 226 200 226 C228 226 252 250 248 300 C246 330 226 352 200 352 C174 352 154 330 152 300Z" fill="url(#tskin)" {ST}/>
<path d="M170 236 L186 250 L200 238 L214 250 L230 236 M186 250 L180 270 M214 250 L220 270" fill="none" stroke="#3e6a1e" stroke-width="3"/>
<ellipse cx="177" cy="288" rx="17" ry="13" fill="#fff6d8" stroke="{O}" stroke-width="3.5"/><ellipse cx="223" cy="288" rx="17" ry="13" fill="#fff6d8" stroke="{O}" stroke-width="3.5"/>
<circle cx="179" cy="291" r="5" fill="{O}"/><circle cx="221" cy="291" r="5" fill="{O}"/>
<path d="M159 290 C162 272 192 272 195 290 C186 285 168 285 159 290Z M241 290 C238 272 208 272 205 290 C214 285 232 285 241 290Z" fill="#4f7d24" stroke="{O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M156 276 L194 284 M244 276 L206 284" stroke="{O}" stroke-width="5" stroke-linecap="round"/>
<!-- beak -->
<path d="M184 324 C188 344 212 344 216 324 C210 334 190 334 184 324Z" fill="#c9b36a" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
<path d="M196 330 L200 344 L204 330" fill="none" stroke="{O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M190 316 l3 3 M210 316 l-3 3" stroke="{O}" stroke-width="3" stroke-linecap="round"/>
<!-- bubbles -->
<g fill="#e6fffb" fill-opacity=".35" stroke="{O}" stroke-width="3"><circle cx="236" cy="200" r="7"/><circle cx="250" cy="160" r="5"/><circle cx="240" cy="124" r="8"/><circle cx="256" cy="86" r="4.5"/>
<circle cx="60" cy="140" r="6"/><circle cx="346" cy="120" r="5"/><circle cx="330" cy="450" r="6"/><circle cx="70" cy="460" r="5"/></g>
<path d="M14 220 l40 0 M346 220 l40 0 M20 250 l30 0 M350 250 l30 0" stroke="#e6fffb" stroke-width="4" stroke-linecap="round" opacity=".55"/>
</svg>"""

# ---------- Turtle swimming, option 2: at the surface for a breath, long wake, low sun ----------
_tu=f"""<path d="M70 380 C80 450 170 478 240 474 C300 470 330 430 326 380Z" fill="url(#tbelly)"/>
<path d="M90 420 C50 444 20 470 4 498 C34 494 64 472 96 446Z" fill="url(#tskin)"/>
<path d="M270 410 C300 440 320 480 322 526 C300 496 276 466 248 440Z" fill="url(#tskin)"/>"""
turtle_swim2=f"""{_td}
  <radialGradient id="tbelly" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#d9b866"/></radialGradient>
  <linearGradient id="tsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b5d73"/><stop offset=".6" stop-color="#3fb8a8"/><stop offset="1" stop-color="#ffd98a"/></linearGradient>
  <linearGradient id="tsea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2bb3b0"/><stop offset=".4" stop-color="#0f7f8f"/><stop offset="1" stop-color="#03263f"/></linearGradient>
</defs>
<rect width="400" height="560" fill="url(#tsky)"/>
<!-- low sun on the horizon: it's been a long swim -->
{gen.rays(286,232,24,'#fff3c4',.18)}
<circle cx="286" cy="232" r="54" fill="#ffd24a" {ST}/><circle cx="286" cy="232" r="54" fill="url(#tdots)" opacity=".12"/>
<rect width="400" height="560" fill="url(#tdots)" opacity=".1"/>
<path d="M-10 236 L410 236 L410 570 L-10 570Z" fill="url(#tsea)" {ST}/>
<rect x="-10" y="236" width="420" height="340" fill="url(#thx)" opacity=".14"/>
<g stroke="#fff3c4" stroke-linecap="round" opacity=".8"><path d="M262 252 h48 M252 268 h66 M268 284 h40 M244 300 h80" stroke-width="5"/></g>
<!-- the long wake, all the way back to the horizon -->
<path d="M66 372 C30 330 4 292 -10 266 M100 392 C40 340 6 300 -10 280" fill="none" stroke="#e6fffb" stroke-width="5" stroke-linecap="round" opacity=".75"/>
<path d="M120 300 c14 -4 28 -4 42 0 M150 270 c10 -3 20 -3 30 0" fill="none" stroke="#e6fffb" stroke-width="4" stroke-linecap="round" opacity=".5"/>
<clipPath id="tsup"><rect x="-10" y="-10" width="420" height="388"/></clipPath><clipPath id="tsdn"><rect x="-10" y="378" width="420" height="200"/></clipPath>
<g transform="translate(-24 0)">
<g clip-path="url(#tsdn)" opacity=".4">{_tu}</g>
<g clip-path="url(#tsup)">
  <!-- shell, dome up -->
  <path d="M60 384 C70 296 156 258 228 262 C292 266 324 314 332 384Z" fill="url(#tshell)" {ST}/>
  <path d="M60 384 C64 368 70 356 78 346 L316 346 C322 356 328 368 332 384Z" fill="#3a2410" {ST}/>
  <path d="M84 350 l-4 30 M112 348 l-2 32 M140 348 v32 M170 348 v32 M200 348 v32 M230 348 v32 M260 348 v32 M290 348 l2 32" stroke="#a07a3a" stroke-width="3.5"/>
  <path d="M92 346 C110 314 140 290 170 280 M150 346 C156 312 176 286 204 274 M220 346 C222 310 240 286 262 278 M286 346 C290 320 300 302 312 292" fill="none" stroke="{O}" stroke-width="4" stroke-linecap="round"/>
  <path d="M128 300 C160 278 200 270 240 274" fill="none" stroke="#ffe7a8" stroke-width="5" stroke-linecap="round" opacity=".85"/>
  <g fill="#e7c477" opacity=".7"><circle cx="140" cy="320" r="5"/><circle cx="196" cy="300" r="4"/><circle cx="256" cy="318" r="5"/></g>
</g>
<!-- head up for a breath -->
<path d="M300 384 C310 350 330 322 354 308 C374 296 404 300 408 320 C410 338 392 350 370 352 C350 354 334 366 328 384Z" fill="url(#tskin)" {ST}/>
<path d="M330 340 C340 330 352 326 362 326 M318 362 C330 352 342 348 354 348" fill="none" stroke="#3e6a1e" stroke-width="3"/>
<path d="M402 312 C414 314 418 324 410 332 C404 336 396 334 392 330Z" fill="#c9b36a" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
<path d="M392 330 C398 334 404 336 410 332" fill="none" stroke="{O}" stroke-width="3"/>
<path d="M362 312 C368 304 384 304 388 314 C382 322 368 322 362 312Z" fill="#fff6d8" stroke="{O}" stroke-width="3.5"/>
<circle cx="378" cy="313" r="4.5" fill="{O}"/><circle cx="380" cy="311" r="1.6" fill="#fff"/>
<path d="M360 310 C366 302 384 302 390 312 L390 308 C384 298 364 298 360 306Z" fill="#4f7d24" stroke="{O}" stroke-width="3"/>
<!-- breath -->
<g fill="#fff" fill-opacity=".85" stroke="{O}" stroke-width="3"><circle cx="420" cy="286" r="7"/><circle cx="404" cy="268" r="5"/></g>
</g>
<!-- ripples round the shell -->
<path d="M14 392 C80 402 150 404 210 400 M250 400 C300 404 360 398 410 390" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<path d="M40 412 C100 420 170 424 230 420 M260 420 C310 424 360 418 400 410" fill="none" stroke="#e6fffb" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>
<g fill="#e6fffb" fill-opacity=".35" stroke="{O}" stroke-width="3"><circle cx="160" cy="470" r="6"/><circle cx="190" cy="500" r="4"/><circle cx="330" cy="460" r="5"/></g>
</svg>"""

if __name__=='__main__':
    for n,s in(('badger',badger),('badger_b',badger_b),('bear_swim',bear_swim),('turtle_swim',turtle_swim),('turtle_swim2',turtle_swim2),('turtle',turtle)):
        open(os.path.join(HERE,n+'.svg'),'w').write(s.replace('class="avfull">','class="avfull" preserveAspectRatio="xMidYMid slice">',1))
    print('ok')
