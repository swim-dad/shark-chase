"""Pixel sprites for arcade mode (VIEW-50, LOOK-26): each sprite is a grid of letters, one per pixel, a letter per color.
Run: python3 app/arcade/gen_px.py  ->  app/arcade/px_<name>.svg (build.py inlines them). One <path> per color, runs of pixels
merged, so a sprite is a few hundred bytes. The swimmer's cap color C (#d82800) is swapped per swimmer at run time (VIEW-46)."""
import os
HERE=os.path.dirname(os.path.abspath(__file__))
GROUPS=[
  ({'K': '#000000', 'W': '#fcfcfc', 'G': '#7c8ca0', 'L': '#bcc8d8', 'D': '#3c4858', 'B': '#a85c20', 'N': '#4c2808', 'T': '#e8b878', 'H': '#c89838', 'P': '#f878a8', 'R': '#d82800', 'Y': '#fcd840', 'g': '#9ca4b0', 'C': '#3cbcfc'},{
  'shark':"""
.........DD.........
........DGGD........
.......DGGGD........
D.....DGGGGGGGGGD...
DD...DGGGGGGGGGGGGD.
DGDDDGGGGGGGGGGGKGGD
DGGGGGGGGGGGGGGGGGGG
DD..DLLLLLLLLLWKWKWD
D....DLLLLLLD.DDDD..
.......DLLD.........
""",
  'sweat':"""
.................C..
.........DD.....C.C.
........DGGD.....C..
.......DGGGD..C.....
D.....DGGGGGGGGGD...
DD...DGGGGGGGGGGGGD.
DGDDDGGGGGGGGGGGKGGD
DGGGGGGGGGGGGGGGGGGG
DD..DLLLLLLLLLWKWKWD
D....DLLLLLLD.DDDD..
.......DLLD.........
""",
  'bear':"""
..NN......NN..
.NBBN....NBBN.
.NBBBNNNNBBBN.
NBBBBBBBBBBBBN
NBBKWBBBBKWBBN
NBBKKBBBBKKBBN
NBBBBBTTTBBBBN
NBBBBTTKKTBBBN
.NBBBTTTTTBBN.
..NNBBBBBBNN..
....NNNNNN....
""",
  'goat':"""
HH..........HH
.HH........HH.
..HHWWWWWWHH..
...WWWWWWWW...
..WWKWWWWKWW..
..WWKWWWWKWW..
..WWWWWWWWWW..
...WWWPPWWW...
....WWWWWW....
.....WggW.....
.....gggg.....
......gg......
""",
  }),
  ({'K': '#000000', 'W': '#fcfcfc', 'S': '#d8d8d8', 'N': '#3a3a3a', 'P': '#f878a8', 'O': '#283040', 'o': '#5c6c88', 'G': '#00a844', 'D': '#005800', 'L': '#88d870', 'Y': '#f8d878'},{
  'badger':"""
..SSSSSSSSSS..
.SSSSSSSSSSSS.
SSSSSSSSSSSSSS
NNSSSSSSSSSSNN
NNNNSSSSSSNNNN
NNWKNNSSNNWKNN
NNKKNNNNNNKKNN
NNNNNNNNNNNNNN
.NNNNNKKNNNNN.
..NNNNKKNNNN..
...NNNNNNNN...
""",
  'orca':"""
.........oo.........
........oOOo........
.......oOOOo........
o.....oOOOOOOOOOo...
Oo...oOOOOOOOOOWWOo.
OOOOOOOOOOOOOOOWKOOo
Oo..oOOOOOOOOOOOOOOO
o....WWWWWWWWWWWWWO.
......oWWWWWWWWo....
""",
  'turtle':"""
.......DDDDDD.........
.....DDGGDGGDDD.......
....DGGGDGGGDGGD......
...DGGGGDGGGDGGGD..LLL.
...DDDDDDDDDDDDDDDLLKL
....LL..LL...LL..LLLLL
...LL...LL...LL...LL..
""",
  }),
  ({'C': '#d82800', 'T': '#f8b878', 'K': '#000000', 'W': '#9ce4fc', 'w': '#fcfcfc', 'B': '#0a145a', 'b': '#f8b878'},{
  'swim1':"""
.............TT...
............TT....
...........TT.....
.......CCC.T......
......CCCCCT......
.....CCCCKTT......
WwWWWWCCTTTWWWwWWW
.bbbBBBBBBB.......
b...b.............
""",
  'swim2':"""
..TT..............
...TT.............
....TT............
.....T.CCC........
......CCCCC.......
.....CCCCKTT......
WWWwWWCCTTTWWWWWwW
.bbbBBBBBBB.......
..b.b.............
""",
  }),
]
def svg(m,P):
    rows=m.strip('\n').split('\n');h=len(rows);w=max(len(r) for r in rows);paths={}
    for y,r in enumerate(rows):
        x=0
        while x<len(r):
            c=r[x]
            if c in P:
                e=x
                while e<len(r) and r[e]==c:e+=1
                paths.setdefault(P[c],[]).append(f'M{x} {y}h{e-x}v1h-{e-x}z');x=e
            else:x+=1
    body=''.join(f'<path fill="{col}" d="{"".join(d)}"/>' for col,d in paths.items())
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*8}" height="{h*8}" shape-rendering="crispEdges">{body}</svg>'
if __name__=='__main__':
    for P,S in GROUPS:
        for n,m in S.items():open(os.path.join(HERE,f'px_{n}.svg'),'w').write(svg(m,P))
    print('sprites written')
