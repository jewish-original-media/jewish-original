import pathlib
from playwright.sync_api import sync_playwright
F='file:///home/claude/print-mockups/node_modules/@fontsource/'
css=''.join(f'<link rel=stylesheet href="{F}{p}.css">' for p in['jost/400','jost/500','libre-baskerville/400-italic','frank-ruhl-libre/500'])
S=[('noa','jerusalem','Noa','כ״ד ניסן תשפ״ו','April 11, 2026 &nbsp; 24 Nisan 5786 &nbsp; Shmini','1909','On April 11, 1909, the city of Tel Aviv was founded.'),
('maya','morocco','Maya','כ״ד טבת תשפ״ז','January 3, 2027 &nbsp; 24 Tevet 5787 &nbsp; Vaera','1939','On this day in 1939, legendary Israeli singer, songwriter, actor, and comedian, Arik Einstein, was born in Tel Aviv.'),
('ari','poland','Talia &amp; Ari','י״ח אייר תשפ״ח','May 14, 2028 &nbsp; 18 Iyyar 5788 &nbsp; Behar-Bechukotai','1948','On May 14, 1948, the Jewish State of Israel was founded as a sovereign nation.')]
with sync_playwright() as p:
    b=p.chromium.launch()
    for k,a,n,h,e,y,s in S:
        art=pathlib.Path(f'/home/claude/shop/out/art_{a}.png')
        if not art.exists(): art=pathlib.Path(f'/home/claude/shop/out/t_{a}.png')
        pathlib.Path('p.html').write_text(f'''<meta charset=utf8>{css}<style>body{{margin:0;width:1000px;height:1500px;background:#fffaf0;color:#2e3460;text-align:center;font-family:Jost}}p,h1{{margin:0}}img.a{{width:830px;height:1037px;margin-top:85px;display:block;margin-inline:auto}}</style><img class=a src="{art.as_uri()}"><h1 style="font-weight:500;font-size:62px;letter-spacing:.12em;text-transform:uppercase;margin:30px 0 0 .12em;line-height:1.1">{n}</h1><p dir=rtl style="font:500 40px Frank Ruhl Libre;color:#a8671f;margin-top:4px">{h}</p><p style="font-size:21px;letter-spacing:.03em;margin-top:6px">{e}</p><div style="width:70px;height:4px;background:#d29046;margin:16px auto 14px"></div><p style="font:italic 400 21px/1.5 Libre Baskerville;margin:0 130px">{s}</p>''')
        g=b.new_page(viewport=dict(width=1000,height=1500));g.goto(pathlib.Path('p.html').resolve().as_uri());g.wait_for_timeout(700);g.screenshot(path=f'out/print_{k}.png')
