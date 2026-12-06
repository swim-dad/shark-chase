import os
HERE=os.path.dirname(os.path.abspath(__file__))
O='#06090f'
def defs(p):
    return f'''<defs>
  <pattern id="{p}hx" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0V7" stroke="{O}" stroke-width="1.6"/></pattern>
  <pattern id="{p}hx2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><path d="M0 0V7" stroke="{O}" stroke-width="1.4"/></pattern>
  <pattern id="{p}dots" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="5" cy="5" r="1.9" fill="{O}"/></pattern>
'''
def rays(cx,cy,n,col,op):
    import math
    s=''
    for i in range(n):
        a1=i*2*math.pi/n;a2=a1+math.pi/n
        s+=f'M{cx} {cy} L{cx+900*math.cos(a1):.0f} {cy+900*math.sin(a1):.0f} L{cx+900*math.cos(a2):.0f} {cy+900*math.sin(a2):.0f}Z '
    return f'<path d="{s}" fill="{col}" opacity="{op}"/>'
ST=f'stroke="{O}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'

# ================= GRIZZLY =================
bear=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" class="avfull">
{defs('g')}
  <radialGradient id="gbg" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#f0541e"/><stop offset="1" stop-color="#7a0d14"/></radialGradient>
  <linearGradient id="gfur" x1="0" x2="1"><stop offset="0" stop-color="#3b2312"/><stop offset=".35" stop-color="#7a4a26"/><stop offset=".55" stop-color="#9a6436"/><stop offset=".8" stop-color="#6b3f1f"/><stop offset="1" stop-color="#3b2312"/></linearGradient>
  <linearGradient id="gchest" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b98451"/><stop offset="1" stop-color="#8a5a31"/></linearGradient>
  <radialGradient id="geye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#ffb21f"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient>
</defs>
<rect width="400" height="560" fill="url(#gbg)"/>
{rays(200,190,22,'#ffe0a0',.22)}
<rect width="400" height="560" fill="url(#gdots)" opacity=".18"/>
<!-- starting block -->
<path d="M70 492 L330 492 L344 520 L56 520Z" fill="#e8edf2" {ST}/><path d="M56 520 L344 520 L340 560 L60 560Z" fill="#9fb0bf" {ST}/>
<path d="M70 492 L330 492" stroke="#0b63b6" stroke-width="8"/>
<text x="200" y="548" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-size="30" fill="{O}">4</text>
<!-- legs -->
<path d="M150 400 C140 440 128 470 118 492 L182 492 C186 470 190 440 192 410Z" fill="url(#gfur)" {ST}/>
<path d="M250 400 C260 440 272 470 282 492 L218 492 C214 470 210 440 208 410Z" fill="url(#gfur)" {ST}/>
<path d="M112 492 C110 478 130 470 150 472 C170 470 188 478 186 492Z M214 492 C212 478 230 470 250 472 C270 470 290 478 288 492Z" fill="#2c180a" {ST}/>
<path d="M122 488 l-4 10 M136 486 l-2 11 M150 486 l0 11 M164 486 l2 11 M236 486 l-2 11 M250 486 l0 11 M264 486 l2 11 M278 488 l4 10" stroke="#f4ecdb" stroke-width="5"/>
<path d="M158 440 C150 460 146 474 144 486 M242 440 C250 460 254 474 256 486" fill="none" stroke="{O}" stroke-width="3" opacity=".6"/>
<!-- hips: just fur, no clothes (beasts wear only cap and goggles) -->
<path d="M126 340 C122 380 132 414 146 438 L196 442 L200 424 L204 442 L254 438 C268 414 278 380 274 340Z" fill="url(#gfur)" {ST}/>
<path d="M132 360 C130 394 138 420 150 436 L168 438 C152 414 146 386 150 356Z" fill="url(#ghx)" opacity=".55"/>
<path d="M268 360 C270 394 262 420 250 436 L232 438 C248 414 254 386 250 356Z" fill="url(#ghx2)" opacity=".55"/>
<path d="M200 400 L200 424" stroke="{O}" stroke-width="3" opacity=".5"/>
<!-- torso -->
<path d="M110 236 C96 270 104 320 128 354 L272 354 C296 320 304 270 290 236 C270 206 236 194 200 194 C164 194 130 206 110 236Z" fill="url(#gfur)" {ST}/>
<path d="M142 238 C160 222 186 220 198 236 C192 262 168 270 146 262Z M258 238 C240 222 214 220 202 236 C208 262 232 270 254 262Z" fill="url(#gchest)" {ST}/>
<path d="M200 270 L200 348 M176 286 L224 286 M174 310 L226 310 M176 332 L224 332" stroke="{O}" stroke-width="3.5" opacity=".7"/>
<path d="M112 240 C104 280 110 320 128 352 L150 352 C132 320 126 280 132 246Z" fill="url(#ghx)" opacity=".6"/>
<path d="M288 240 C296 280 290 320 272 352 L250 352 C268 320 274 280 268 246Z" fill="url(#ghx2)" opacity=".6"/>
<path d="M128 214 l-8 -12 M150 202 l-5 -13 M176 196 l-2 -13 M224 196 l2 -13 M250 202 l5 -13 M272 214 l8 -12" stroke="{O}" stroke-width="4"/>
<!-- arms: flexed up, claws out -->
<g class="avarm1">
<path d="M118 238 C88 244 62 262 52 292 C46 310 66 322 80 310 C90 290 104 278 128 272Z" fill="url(#gfur)" {ST}/>
<path d="M52 292 C40 262 42 222 58 186 C68 172 88 176 88 194 C80 222 80 254 86 298Z" fill="url(#gfur)" {ST}/>
<path d="M60 286 C52 256 54 222 64 196" fill="none" stroke="#c99a66" stroke-width="4" opacity=".8"/>
<path d="M48 190 C46 164 66 150 84 158 C98 166 98 186 88 196 C76 202 58 202 48 190Z" fill="#3b2312" {ST}/>
<path d="M54 162 C46 146 44 132 48 118 M64 154 C60 136 62 120 70 108 M76 152 C76 134 82 120 92 112 M88 160 C94 146 104 138 116 136" fill="none" stroke="{O}" stroke-width="10"/>
<path d="M54 162 C46 146 44 132 48 118 M64 154 C60 136 62 120 70 108 M76 152 C76 134 82 120 92 112 M88 160 C94 146 104 138 116 136" fill="none" stroke="#f4ecdb" stroke-width="5"/>
</g>
<g class="avarm2" transform="translate(400 0) scale(-1 1)">
<path d="M118 238 C88 244 62 262 52 292 C46 310 66 322 80 310 C90 290 104 278 128 272Z" fill="url(#gfur)" {ST}/>
<path d="M52 292 C40 262 42 222 58 186 C68 172 88 176 88 194 C80 222 80 254 86 298Z" fill="url(#gfur)" {ST}/>
<path d="M48 190 C46 164 66 150 84 158 C98 166 98 186 88 196 C76 202 58 202 48 190Z" fill="#3b2312" {ST}/>
<path d="M54 162 C46 146 44 132 48 118 M64 154 C60 136 62 120 70 108 M76 152 C76 134 82 120 92 112 M88 160 C94 146 104 138 116 136" fill="none" stroke="{O}" stroke-width="10"/>
<path d="M54 162 C46 146 44 132 48 118 M64 154 C60 136 62 120 70 108 M76 152 C76 134 82 120 92 112 M88 160 C94 146 104 138 116 136" fill="none" stroke="#f4ecdb" stroke-width="5"/>
<path d="M60 286 C52 256 54 222 64 196" fill="none" stroke="{O}" stroke-width="3" opacity=".5"/>
</g>
<!-- head -->
<circle cx="146" cy="104" r="22" fill="#5a361a" {ST}/><circle cx="146" cy="104" r="10" fill="#2c180a"/>
<circle cx="254" cy="104" r="22" fill="#5a361a" {ST}/><circle cx="254" cy="104" r="10" fill="#2c180a"/>
<path d="M132 168 C120 130 140 92 200 88 C260 92 280 130 268 168 C256 206 230 222 200 222 C170 222 144 206 132 168Z" fill="url(#gfur)" {ST}/>
<path d="M136 160 C132 132 146 108 172 98 C156 124 152 160 168 200 C150 192 140 178 136 160Z" fill="url(#ghx)" opacity=".6"/>
<!-- swim cap -->
<path d="M140 122 C146 88 174 74 200 74 C226 74 254 88 260 122 C230 110 170 110 140 122Z" fill="#d0313f" {ST}/>
<path d="M164 96 C180 86 204 84 224 90" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>
<!-- muzzle + roar -->
<path d="M168 170 C168 152 184 144 200 144 C216 144 232 152 232 170 C232 196 218 214 200 214 C182 214 168 196 168 170Z" fill="#c4925f" {ST}/>
<path d="M188 154 C192 148 208 148 212 154 C212 162 206 166 200 166 C194 166 188 162 188 154Z" fill="{O}"/>
<path d="M176 178 C186 172 214 172 224 178 C226 196 214 210 200 210 C186 210 174 196 176 178Z" fill="#4a0b12" {ST}/>
<path d="M180 180 L186 196 L190 178Z M220 180 L214 196 L210 178Z M184 206 L190 194 L196 208Z M216 206 L210 194 L204 208Z" fill="#fff" stroke="{O}" stroke-width="2" stroke-linejoin="round"/>
<path d="M188 188 C194 192 206 192 212 188" fill="none" stroke="#c43a4c" stroke-width="4"/>
<!-- eyes + brow + scar -->
<path d="M152 140 C162 132 176 132 184 142 C174 150 160 150 152 140Z" fill="{O}"/><ellipse cx="168" cy="141" rx="9" ry="5" fill="url(#geye)"/><circle cx="170" cy="141" r="2.4" fill="{O}"/>
<path d="M248 140 C238 132 224 132 216 142 C226 150 240 150 248 140Z" fill="{O}"/><ellipse cx="232" cy="141" rx="9" ry="5" fill="url(#geye)"/><circle cx="230" cy="141" r="2.4" fill="{O}"/>
<path d="M144 124 L188 136 M256 124 L212 136" stroke="{O}" stroke-width="10"/>
<path d="M236 110 L226 162" stroke="#e8b48a" stroke-width="4"/><path d="M228 122 l10 2 M226 134 l10 2 M224 146 l10 2" stroke="#e8b48a" stroke-width="3"/>
<!-- goggles pushed up on the cap -->
<path d="M146 118 C170 110 230 110 254 118" fill="none" stroke="{O}" stroke-width="7"/>
<rect x="166" y="104" width="28" height="16" rx="8" fill="#ffd166" {ST}/><rect x="206" y="104" width="28" height="16" rx="8" fill="#ffd166" {ST}/>
<!-- speed flecks -->
<path d="M24 420 l40 -10 M18 448 l56 -12 M330 412 l46 10 M322 440 l58 12" stroke="#fff3d6" stroke-width="5" opacity=".8"/>
</svg>'''
if __name__=='__main__':open(os.path.join(HERE,'bear.svg'),'w').write(bear.replace('class="avfull">','class="avfull" preserveAspectRatio="xMidYMid slice">',1))

# ================= ORCA =================
import math
orca_body=f'''
  <!-- tail flukes -->
  <path d="M10 0 C-20 -20 -50 -44 -86 -58 C-74 -34 -60 -14 -48 0 C-60 14 -74 34 -86 58 C-50 44 -20 20 10 0Z" fill="#0d1218" {ST}/>
  <!-- pectoral fin (far) -->
  <path d="M300 30 C290 60 262 92 228 108 C258 112 296 84 320 40Z" fill="#0a0f14" {ST}/>
  <!-- body -->
  <path d="M446 4 C440 -26 400 -52 330 -60 C240 -68 140 -50 60 -20 L6 -6 L6 8 C80 30 200 56 310 56 C380 56 424 40 446 14Z" fill="url(#obody)" {ST}/>
  <!-- white belly -->
  <path d="M424 30 C390 48 330 56 270 52 C200 48 150 36 110 22 C170 26 210 26 250 22 C300 16 350 22 380 20 C400 18 414 22 424 30Z" fill="url(#obelly)"/>
  <!-- saddle patch -->
  <path d="M250 -64 C220 -60 190 -54 170 -46 C196 -38 232 -40 262 -50Z" fill="#9aa9b6" opacity=".9"/>
  <!-- dorsal fin -->
  <path d="M250 -62 C238 -110 214 -160 172 -200 C178 -150 182 -100 176 -50Z" fill="url(#ofin)" {ST}/>
  <path d="M176 -190 C186 -140 188 -96 184 -56" fill="none" stroke="#7d93a6" stroke-width="4" stroke-linecap="round"/>
  <!-- hatching on the back -->
  <path d="M70 -18 C150 -48 240 -62 330 -58 L330 -40 C250 -44 160 -30 90 -8Z" fill="url(#ohx)" opacity=".45"/>
  <!-- open jaw -->
  <path d="M448 14 C430 34 398 48 352 46 C362 30 400 18 448 14Z" fill="#f2f6f8" {ST}/>
  <path d="M448 6 C418 4 386 10 350 30 C356 40 396 34 448 16Z" fill="#7a0d18" stroke="{O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M444 7 L438 18 L432 6 L425 20 L418 6 L411 22 L404 8 L397 24 L390 10 L383 26 L376 13 L369 28 L362 18" fill="#fff" stroke="{O}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M440 20 L434 12 L428 24 L421 14 L414 28 L407 18 L400 31 L393 22 L386 34 L379 26 L372 36" fill="#f2f6f8" stroke="{O}" stroke-width="2.5" stroke-linejoin="round"/>
  <!-- scowling eye patch -->
  <path d="M412 -26 C392 -46 352 -50 324 -38 C338 -20 376 -12 410 -16 C416 -18 416 -22 412 -26Z" fill="#f2f6f8" {ST}/>
  <path d="M418 -6 C410 -16 394 -16 388 -6 C394 2 410 2 418 -6Z" fill="url(#oeye)" stroke="{O}" stroke-width="3.5"/>
  <circle cx="405" cy="-6" r="3.2" fill="{O}"/><circle cx="401" cy="-9" r="1.6" fill="#fff"/>
  <path d="M386 -34 C380 -10 384 14 394 30" fill="none" stroke="{O}" stroke-width="11" stroke-linecap="round"/><path d="M386 -34 C380 -10 384 14 394 30" fill="none" stroke="#1c7ed6" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="404" cy="-6" rx="17" ry="12" fill="#bff0ff" fill-opacity=".45" stroke="{O}" stroke-width="5"/><path d="M396 -12 l8 -3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <path d="M380 -22 L424 -10" stroke="{O}" stroke-width="9" stroke-linecap="round"/>
  <path d="M352 6 C366 12 380 14 394 12" fill="none" stroke="{O}" stroke-width="3" opacity=".6"/>
  <!-- near pectoral fin -->
  <path d="M330 34 C326 70 306 112 268 138 C304 140 344 108 356 44Z" fill="#141b22" {ST}/>
  <path d="M338 50 C334 80 320 106 298 124" fill="none" stroke="#5d7488" stroke-width="3.5" stroke-linecap="round"/>
  <!-- highlight -->
  <path d="M300 -50 C350 -50 400 -38 430 -16" fill="none" stroke="#9fd6f0" stroke-width="5" stroke-linecap="round" opacity=".8"/>
'''
orca=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" class="avfull">
{defs('o')}
  <radialGradient id="obg" cx=".5" cy=".36" r=".8"><stop offset="0" stop-color="#3fb3e8"/><stop offset=".45" stop-color="#0b5fa8"/><stop offset="1" stop-color="#03173a"/></radialGradient>
  <linearGradient id="obody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c2731"/><stop offset=".6" stop-color="#0c1116"/><stop offset="1" stop-color="#05080b"/></linearGradient>
  <linearGradient id="obelly" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d6df"/></linearGradient>
  <linearGradient id="ofin" x1="0" x2="1"><stop offset="0" stop-color="#05080b"/><stop offset=".6" stop-color="#1c2731"/><stop offset="1" stop-color="#2f3e4b"/></linearGradient>
  <radialGradient id="oeye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e9fbff"/><stop offset=".5" stop-color="#5fd3ff"/><stop offset="1" stop-color="#0a6ea8"/></radialGradient>
  <linearGradient id="owater" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a9bd8"/><stop offset="1" stop-color="#063a74"/></linearGradient>
</defs>
<rect width="400" height="560" fill="url(#obg)"/>
{rays(220,250,22,'#bfe9ff',.16)}
<rect width="400" height="560" fill="url(#odots)" opacity=".18"/>
<!-- water -->
<path d="M-10 470 C60 456 120 478 200 466 C280 454 340 474 410 462 L410 570 L-10 570Z" fill="url(#owater)" {ST}/>
<path d="M-10 500 C80 490 160 508 260 496 C320 488 360 500 410 494" fill="none" stroke="#9fe0ff" stroke-width="4" opacity=".6"/>
<rect x="-10" y="470" width="420" height="100" fill="url(#ohx)" opacity=".2"/>
<!-- the orca, breaching: what's under the surface shows faintly through the water -->
<clipPath id="oup"><rect x="-10" y="-10" width="420" height="484"/></clipPath><clipPath id="odn"><rect x="-10" y="474" width="420" height="100"/></clipPath>
<g clip-path="url(#odn)" opacity=".35"><g transform="translate(96 514) rotate(-55) scale(.9)">{orca_body}</g></g>
<g clip-path="url(#oup)"><g transform="translate(96 514) rotate(-55) scale(.9)">{orca_body}</g></g>
<!-- splash crown where it leaves the water -->
<path d="M40 476 C46 440 70 420 84 446 C92 406 122 392 132 434 C142 404 172 398 180 438 C190 410 222 410 226 446 C242 424 268 428 266 472 C200 490 100 494 40 476Z" fill="#fff" {ST}/>
<path d="M62 472 C110 482 200 482 250 470" fill="none" stroke="#bfe0f0" stroke-width="5"/>
<g fill="#fff" stroke="{O}" stroke-width="3.5">
  <path d="M70 390 c-7 11 -7 18 0 18 c7 0 7 -7 0 -18Z"/><path d="M110 360 c-6 9 -6 15 0 15 c6 0 6 -6 0 -15Z"/><path d="M250 400 c-7 11 -7 18 0 18 c7 0 7 -7 0 -18Z"/>
  <path d="M286 430 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/><path d="M40 430 c-6 9 -6 15 0 15 c6 0 6 -6 0 -15Z"/><path d="M168 372 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/>
  <path d="M320 300 c-6 9 -6 15 0 15 c6 0 6 -6 0 -15Z"/><path d="M350 250 c-5 8 -5 13 0 13 c5 0 5 -5 0 -13Z"/>
</g>
<path d="M300 520 l60 -8 M20 520 l50 6" stroke="#bfe9ff" stroke-width="4" opacity=".6"/>
</svg>'''
if __name__=='__main__':open(os.path.join(HERE,'orca.svg'),'w').write(orca.replace('class="avfull">','class="avfull" preserveAspectRatio="xMidYMid slice">',1))
if __name__=='__main__':print('ok')
