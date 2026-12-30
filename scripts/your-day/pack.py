import sys,os
from PIL import Image
D='/home/claude/jo/public/art/day/';o='/home/claude/shop/out/'
for a in('jerusalem','morocco','poland'):
    p=o+f'art_{a}.png';p=p if os.path.exists(p) else o+f't_{a}.png'
    i=Image.open(p).convert('RGB');i.resize((1440,1800),Image.LANCZOS).save(D+a+'-1440.webp',quality=86,method=6);i.resize((480,600),Image.LANCZOS).save(D+a+'-480.webp',quality=82,method=6)
for v in('wide','tall'):Image.open(sys.argv[1]+f'{v}.png').convert('RGB').save(D+f'shop-{v}.webp',quality=82,method=6)
Image.open(sys.argv[2]).convert('RGB').save(D+'room.webp',quality=84,method=6)
os.system('ls -la '+D)
