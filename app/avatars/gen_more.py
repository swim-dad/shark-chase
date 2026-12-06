# Beasts 3 and 4: Honey Badger (fearless sprinter) and Sea Turtle (the long hauler). Same comic style as gen.py (LOOK-03).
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
  <linearGradient id="hjam" x1="0" x2="1"><stop offset="0" stop-color="#3a0d6e"/><stop offset=".5" stop-color="#8f3be0"/><stop offset="1" stop-color="#3a0d6e"/></linearGradient>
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
<!-- jammers -->
<path d="M132 364 L268 364 L260 440 L206 446 L200 414 L194 446 L140 440Z" fill="url(#hjam)" {ST}/>
<path d="M138 380 L142 436 M262 380 L258 436" stroke="#ffd23f" stroke-width="7"/>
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
<!-- goggles pushed up into the cap -->
<path d="M126 140 C160 128 240 128 274 140" fill="none" stroke="#7b2cbf" stroke-width="9"/>
<g {ST.replace('6"','4.5"')}><ellipse cx="176" cy="132" rx="19" ry="11" fill="#ffd23f"/><ellipse cx="224" cy="132" rx="19" ry="11" fill="#ffd23f"/></g>
<path d="M168 128 l10 -2 M216 128 l10 -2" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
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

if __name__=='__main__':
    for n,s in(('badger',badger),('turtle',turtle)):
        open(os.path.join(HERE,n+'.svg'),'w').write(s.replace('class="avfull">','class="avfull" preserveAspectRatio="xMidYMid slice">',1))
    print('ok')
