"""Maya, the swimmer who turns into Honey on the walkthrough's Meet Maya page (parked with the walkthrough, ONB-23, LOOK-L02).
A girl in a purple cap on block 5 (Honey's cap and block), in three stages: calm (blue), charging (gold, glowing eyes, aura)
and half-way (black fur, silver mantle, Honey's ears through the cap, claws, lightning). The last stage is badger.svg.
Run: python3 app/avatars/gen_kid.py  -> app/avatars/kid_calm.svg, kid_charge.svg, kid_half.svg"""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from gen import defs, rays, O, ST
SK='#c08259'; SKD='#965e3c'; CAP='url(#kcap)'
BLOCK=f'''<path d="M70 492 L330 492 L344 520 L56 520Z" fill="#e8edf2" {ST}/><path d="M56 520 L344 520 L340 560 L60 560Z" fill="#9fb0bf" {ST}/>
<path d="M70 492 L330 492" stroke="#8f3be0" stroke-width="8"/>
<text x="200" y="548" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="700" font-size="30" fill="{O}">5</text>'''
def bg(stage):
    if stage==0: g='<stop offset="0" stop-color="#8fd3ff"/><stop offset=".5" stop-color="#2f86d0"/><stop offset="1" stop-color="#0a2f5c"/>'; r=rays(200,190,22,'#e6f6ff',.18)
    elif stage==1: g='<stop offset="0" stop-color="#fff07a"/><stop offset=".42" stop-color="#e89a20"/><stop offset="1" stop-color="#2a2f6a"/>'; r=rays(200,190,22,'#fff0c0',.24)
    else: g='<stop offset="0" stop-color="#fff07a"/><stop offset=".42" stop-color="#f5a300"/><stop offset="1" stop-color="#5a2200"/>'; r=rays(200,190,30,'#fff3c4',.3)
    return g,r
def legs(fur=False):
    x=''
    if fur:
        x=f'''<path d="M160 412 L168 404 L172 414 L180 402 L186 412 L192 404 C188 440 186 462 186 486 L158 486 C156 462 156 440 160 412Z" fill="url(#kfur)" {ST}/>
<path d="M240 412 L232 404 L228 414 L220 402 L214 412 L208 404 C212 440 214 462 214 486 L242 486 C244 462 244 440 240 412Z" fill="url(#kfur)" {ST}/>
<path d="M146 492 C144 476 160 470 174 472 C188 470 196 478 194 492Z M206 492 C204 478 212 470 226 472 C240 470 256 476 254 492Z" fill="#121218" {ST}/>
<path d="M154 488 l-3 9 M166 486 l-1 10 M178 486 l1 10 M222 486 l-1 10 M234 486 l1 10 M246 488 l3 9" stroke="#f4ecdb" stroke-width="4.5"/>'''
    return legs0()+x
def legs0():
    return f'''<path d="M166 336 C160 400 156 444 158 486 L186 486 C188 444 192 404 198 356Z" fill="{SK}" {ST}/>
<path d="M234 336 C240 400 244 444 242 486 L214 486 C212 444 208 404 202 356Z" fill="{SK}" {ST}/>
<path d="M168 380 C164 420 162 450 164 480 L172 480 C170 450 172 420 176 384Z M232 380 C236 420 238 450 236 480 L228 480 C230 450 228 420 224 384Z" fill="url(#khx)" opacity=".45"/>
<path d="M150 492 C148 480 160 476 172 477 C184 476 192 482 190 492Z M210 492 C208 482 216 476 228 477 C240 476 252 480 250 492Z" fill="{SK}" {ST}/>'''
def jammers(suit):
    if suit=='girls':
        return f'''<path d="M154 222 C150 260 156 300 160 334 L156 396 L194 400 L200 372 L206 400 L244 396 L240 334 C244 300 250 260 246 222 C232 236 216 240 200 240 C184 240 168 236 154 222Z" fill="#13325a" {ST}/>
<path d="M170 232 L178 330 M230 232 L222 330" stroke="#ffd166" stroke-width="6"/>'''
    return f'''<path d="M158 328 L242 328 L246 400 L206 404 L200 372 L194 404 L154 400Z" fill="#13325a" {ST}/>
<path d="M168 330 L164 398 M232 330 L236 398" stroke="#ffd166" stroke-width="6"/>'''
def torso(fur=False,suit='boys'):
    s=f'''<path d="M148 214 C138 250 150 300 160 336 L240 336 C250 300 262 250 252 214 C238 200 220 196 200 196 C180 196 162 200 148 214Z" fill="{SK}" {ST}/>
{'' if suit=='girls' else f'<path d="M166 236 C178 228 192 230 198 240 M234 236 C222 228 208 230 202 240 M200 252 L200 320 M186 272 L214 272 M186 296 L214 296" fill="none" stroke="{O}" stroke-width="3" opacity=".45"/>'}
<path d="M150 218 C142 252 150 300 160 334 L174 334 C164 300 158 256 164 224Z" fill="url(#khx)" opacity=".5"/>
<path d="M250 218 C258 252 250 300 240 334 L226 334 C236 300 242 256 236 224Z" fill="url(#khx2)" opacity=".5"/>'''
    if fur:
        s+=f'''<path d="M148 214 C160 204 172 200 180 200 C166 230 160 270 156 320 L150 312 L152 296 L144 290 L148 270 L140 262 L146 246 C138 236 140 224 148 214Z" fill="url(#ksil)" {ST}/>
<path d="M252 214 C240 204 228 200 220 200 C234 230 240 270 244 320 L250 312 L248 296 L256 290 L252 270 L260 262 L254 246 C262 236 260 224 252 214Z" fill="url(#ksil)" {ST}/>'''
    return s
def neck(): return f'<path d="M186 172 L186 202 L214 202 L214 172Z" fill="{SKD}" {ST}/>'
def arms_down():
    a=f'''<path d="M150 216 C134 230 130 270 132 300 L152 302 C152 272 156 248 166 230Z" fill="{SK}" {ST}/>
<path d="M132 300 C128 330 130 352 134 370 L152 368 C150 352 152 328 152 302Z" fill="{SK}" {ST}/>
<circle cx="143" cy="378" r="11" fill="{SK}" {ST}/>
<path d="M136 236 C132 262 132 286 134 298 L142 298 C140 280 142 258 148 238Z" fill="url(#khx)" opacity=".5"/>'''
    return a+f'<g transform="translate(400 0) scale(-1 1)">{a}</g>'
def arms_up(fur=False, claws=False):
    F='url(#kfur)' if fur else SK
    a=f'''<path d="M150 222 C124 228 102 246 94 272 C90 286 104 294 114 286 C122 270 136 260 158 256Z" fill="{F}" {ST}/>
<path d="M94 272 C84 248 86 216 98 190 C104 180 120 182 120 196 C114 220 114 248 118 278Z" fill="{F}" {ST}/>
<path d="M104 234 C112 220 126 214 140 222" fill="none" stroke="{O}" stroke-width="3" opacity=".5"/>
<path d="M98 268 C92 246 94 220 102 200 L110 200 C104 222 102 246 106 270Z" fill="url(#khx)" opacity=".5"/>'''
    if fur:
        a+=f'''<path d="M150 222 L158 256 L150 250 L146 262 L140 252 L132 262 L130 250 C136 240 142 230 150 222Z" fill="url(#kfur)"/>
<path d="M88 250 l-8 -2 M86 226 l-8 -4 M90 206 l-8 -6 M118 230 l6 -2 M118 252 l6 0 M110 290 l2 8 M100 292 l-2 8" stroke="{O}" stroke-width="4" stroke-linecap="round"/>'''
    a+=f'''<path d="M90 194 C86 174 102 162 116 168 C128 174 130 190 122 200 C112 206 96 206 90 194Z" fill="{'#121218' if fur else SK}" {ST}/>
<path d="M98 176 L104 186 M108 172 L112 184 M118 174 L120 186" stroke="{O}" stroke-width="3" opacity=".6"/>'''
    if claws:
        c='M96 172 C90 158 90 146 94 136 M106 166 C104 150 108 138 114 130 M118 170 C122 156 130 148 140 146'
        a+=f'<path d="{c}" fill="none" stroke="{O}" stroke-width="10" stroke-linecap="round"/><path d="{c}" fill="none" stroke="#f4ecdb" stroke-width="5" stroke-linecap="round"/>'
    return a+f'<g transform="translate(400 0) scale(-1 1)">{a}</g>'
def arms_low():
    a=f'''<path d="M150 222 C124 232 104 254 96 282 C92 298 108 304 118 294 C124 274 136 262 158 256Z" fill="url(#kfur)" {ST}/>
<path d="M96 282 C84 302 76 326 76 350 C78 366 98 366 102 352 C104 332 110 312 118 294Z" fill="url(#kfur)" {ST}/>
<path d="M104 290 C94 308 88 326 86 344" fill="none" stroke="#b9c0cc" stroke-width="4" opacity=".8"/>
<path d="M150 222 L158 256 L150 250 L146 262 L140 252 L132 262 L130 250 C136 240 142 230 150 222Z" fill="url(#kfur)"/>
<path d="M90 276 l-8 -2 M84 304 l-8 -2 M80 330 l-8 0 M116 312 l6 2" stroke="{O}" stroke-width="4" stroke-linecap="round"/>
<path d="M70 352 C66 368 80 380 94 378 C106 376 110 362 104 352 C96 344 78 344 70 352Z" fill="#121218" {ST}/>'''
    c='M74 370 C68 386 66 402 70 416 M84 376 C82 394 84 410 92 422 M96 376 C100 392 106 404 116 412'
    a+=f'<path d="{c}" fill="none" stroke="{O}" stroke-width="10" stroke-linecap="round"/><path d="{c}" fill="none" stroke="#f4ecdb" stroke-width="5" stroke-linecap="round"/>'
    return a+f'<g transform="translate(400 0) scale(-1 1)">{a}</g>'
def head(stage,suit='boys'):
    s=''
    if stage==2:
        s+=f'''<circle cx="158" cy="104" r="15" fill="#f4f6fa" {ST}/><circle cx="158" cy="104" r="8" fill="#121218"/>
<circle cx="242" cy="104" r="15" fill="#f4f6fa" {ST}/><circle cx="242" cy="104" r="8" fill="#121218"/>'''
    s+=f'''<circle cx="157" cy="146" r="9" fill="{SK}" {ST}/><circle cx="243" cy="146" r="9" fill="{SK}" {ST}/>
<path d="M158 140 C156 100 176 86 200 86 C224 86 244 100 242 140 C242 176 224 192 200 192 C176 192 158 176 158 140Z" fill="{SK}" {ST}/>
<path d="M162 146 C162 118 172 104 186 96 C176 120 176 152 188 184 C172 178 164 164 162 146Z" fill="url(#khx)" opacity=".45"/>'''
    if stage==2:
        s+=f'''<path d="M158 156 L168 150 L164 166 L174 160 L172 176 M242 156 L232 150 L236 166 L226 160 L228 176" fill="none" stroke="#1a1a22" stroke-width="5" stroke-linejoin="round"/>'''
    if suit=='girls':
        s+=f'<path d="M244 120 C266 124 276 150 270 182 C266 196 256 200 252 192 C258 170 256 146 242 132Z" fill="#3a2414" {ST}/><path d="M158 124 C152 140 152 152 156 160 L164 150 L162 132Z M242 124 C248 140 248 152 244 160 L236 150 L238 132Z" fill="#3a2414" {ST}/>'
    # cap
    s+=f'''<path d="M156 132 C158 96 178 80 200 80 C222 80 242 96 244 132 C220 122 180 122 156 132Z" fill="{CAP}" {ST}/>
<path d="M172 100 C184 92 204 90 220 94" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>'''
    if stage==2:
        s+=f'<path d="M176 96 L170 108 L180 112 L174 126 M224 96 L230 108 L220 112 L226 126" fill="none" stroke="#fff3c4" stroke-width="4" stroke-linejoin="round"/><path d="M160 136 C164 128 170 126 176 128 L172 140Z M240 136 C236 128 230 126 224 128 L228 140Z" fill="url(#ksil)" stroke="#06090f" stroke-width="3"/>'
    # face
    if stage==0:
        s+=f'''<path d="M160 124 L240 124" stroke="{O}" stroke-width="5"/>
<rect x="166" y="114" width="28" height="16" rx="8" fill="#2a3b4f" {ST}/><rect x="206" y="114" width="28" height="16" rx="8" fill="#2a3b4f" {ST}/>
<path d="M172 119 l8 -2 M212 119 l8 -2" stroke="#bfe3ff" stroke-width="3" stroke-linecap="round"/>
<path d="M172 142 Q180 138 188 142 M212 142 Q220 138 228 142" fill="none" stroke="{O}" stroke-width="4" stroke-linecap="round"/>
<circle cx="180" cy="152" r="4.5" fill="{O}"/><circle cx="220" cy="152" r="4.5" fill="{O}"/>{'<path d="M174 148 l-5 -4 M226 148 l5 -4" stroke="#06090f" stroke-width="2.5" stroke-linecap="round"/>' if suit=='girls' else ''}
<path d="M200 156 L196 166 L202 167" fill="none" stroke="{O}" stroke-width="3" stroke-linecap="round"/>
<path d="M186 176 Q200 184 214 174" fill="none" stroke="{O}" stroke-width="4.5" stroke-linecap="round"/>'''
    else:
        s+=f'''<path d="M160 146 L240 146" stroke="{O}" stroke-width="5"/>
<path d="M164 138 L196 144 L194 160 C182 164 170 162 164 154Z" fill="url(#keye)" {ST}/>
<path d="M236 138 L204 144 L206 160 C218 164 230 162 236 154Z" fill="url(#keye)" {ST}/>
<path d="M162 130 L196 140 M238 130 L204 140" stroke="{O}" stroke-width="6" stroke-linecap="round"/>
<path d="M180 172 L220 172 L218 184 L182 184Z" fill="#fff" {ST}/><path d="M190 172 L190 184 M200 172 L200 184 M210 172 L210 184 M182 178 L218 178" stroke="{O}" stroke-width="2.5"/>'''
        if stage==2:
            s+=f'<path d="M184 184 L188 194 L192 184 M208 184 L212 194 L216 184" fill="#fff" stroke="{O}" stroke-width="3" stroke-linejoin="round"/><path d="M172 150 L190 158 M180 140 L176 162" stroke="{O}" stroke-width="2.5"/>'
    return s
def aura(stage):
    if stage==0: return ''
    col='#ffd166' if stage==1 else '#ffb21f'
    w=26 if stage==1 else 40
    sil=f'<path d="M200 70 C250 70 262 110 258 150 L300 160 L310 260 L260 340 L250 492 L150 492 L140 340 L90 260 L100 160 L142 150 C138 110 150 70 200 70Z" fill="{col}"/>'
    s=f'<g filter="url(#kblur)" opacity=".85">{sil}</g>'
    s+=f'<path d="M84 150 C70 120 80 96 96 84 M316 150 C330 120 320 96 304 84 M120 70 C116 52 126 40 140 34 M280 70 C284 52 274 40 260 34" fill="none" stroke="#fff6d8" stroke-width="{4 if stage==1 else 6}" stroke-linecap="round" opacity=".9"/>'
    s+=f'<path d="M70 300 l-30 10 M330 300 l30 10 M60 230 l-34 -4 M340 230 l34 -4" stroke="#fff6d8" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
    return s
def sweat():
    return f'<path d="M262 118 C262 110 268 102 270 98 C272 102 278 110 278 118 C278 124 262 124 262 118Z M140 168 C140 162 144 156 146 152 C148 156 152 162 152 168 C152 172 140 172 140 168Z" fill="#bfe9ff" stroke="{O}" stroke-width="3"/>'
def kid(stage,suit):
    g,r=bg(stage)
    big = 'transform="translate(200 492) scale(1.17 1.08) translate(-200 -492)"' if stage==2 else ''
    body = legs(stage==2)+(jammers(suit) if suit=='boys' else '')+torso(fur=stage==2,suit=suit)+(jammers(suit) if suit=='girls' else '')+neck()+(arms_down() if stage==0 else (arms_up() if stage==1 else arms_low()))+head(stage,suit)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" class="avfull">
{defs('k')}
  <radialGradient id="kbg" cx=".5" cy=".38" r=".75">{g}</radialGradient>
  <linearGradient id="kfur" x1="0" x2="1"><stop offset="0" stop-color="#0b0b10"/><stop offset=".5" stop-color="#383846"/><stop offset="1" stop-color="#0b0b10"/></linearGradient>
  <linearGradient id="ksil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c0cc"/></linearGradient>
  <linearGradient id="kcap" x1="0" x2="1"><stop offset="0" stop-color="#3a0d6e"/><stop offset=".5" stop-color="#8f3be0"/><stop offset="1" stop-color="#3a0d6e"/></linearGradient>
  <pattern id="kcomb" width="30" height="52" patternUnits="userSpaceOnUse"><path d="M15 0 L30 8.7 L30 26 L15 34.7 L0 26 L0 8.7Z M15 34.7 V52" fill="none" stroke="#06090f" stroke-width="2"/></pattern>
  <radialGradient id="keye" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#ffb21f"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient>
  <filter id="kblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="{10 if stage==1 else 16}"/></filter>
</defs>
<rect width="400" height="560" fill="url(#kbg)"/>
{r}
<rect width="400" height="560" fill="url(#kdots)" opacity=".16"/>
{'<rect width="400" height="560" fill="url(#kcomb)" opacity=".1"/>' if stage else ''}
{'<g fill="#fff6c2" stroke="#06090f" stroke-width="6" stroke-linejoin="round"><path d="M40 52 L80 52 L62 102 L90 102 L36 182 L52 122 L26 122Z"/><path d="M360 64 L326 64 L342 108 L318 108 L366 176 L352 126 L374 126Z"/></g>' if stage==2 else ''}
{BLOCK}
<g {big}>
{aura(stage)}
{body}
{sweat() if stage==1 else ''}
</g>
</svg>'''
for st,n in ((0,'calm'),(1,'charge'),(2,'half')):
    open(os.path.join(HERE,f'kid_{n}.svg'),'w').write(kid(st,'girls')+'\n')
