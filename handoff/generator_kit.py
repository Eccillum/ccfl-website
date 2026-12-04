import os, html
OUT='/home/claude/ccfl/project'
os.makedirs(OUT, exist_ok=True)
INK='#121316';PANEL='#1A1C22';PANEL2='#22252D';ROW='#262932';LINE='#3A3D46';CR='#F4E9D2';MUTED='#9aa0ad'
RED='#E0383E';BLUE='#3E6FD1';GOLD='#FFC93C';GREEN='#3DDC97'
D="'Lilita One',sans-serif"
IMG={'AC':'b45da26166e78e46261d320878383ad0','GG':'8a8979004db0a91719e1c2a5e0ca32b5','TD':'f6a9c49ed1904bdf6b3a0873353ea5d0','91':'1b0fb47372c65445d1d3df53844190f7','PC':'64966d487220c452da36f2a44bd02917','YL':'6e50b013b528a841a44e5aaa12dbe1cb','RP':'cbc17ec56e1728318b68f38931bba206','FI':'8e554f01f5c1c49b57dac6927995fb1d','SD':'fdf3fb6f184bc0b6359e2990e42d3769','AR':'750f0ffa32f956b8b1233fc52101517c','CC':'c33f3ab7c0d4d1a1b53c85792b8aa0c0','CJ':'0da1c18dcba3ec62dae07e95243f16aa'}
# key, name, short, W, L, conf, status
T=[
 ('SD',"SulsDaddy","SulsDaddy",11,1,'NFC','NFC 1 seed, bye'),
 ('91',"9-1-Won","9-1-Won",8,4,'AFC','AFC 1 seed, bye'),
 ('RP',"RPO - Run Power Only","RPO",8,4,'AFC','AFC 2 seed'),
 ('AR',"Arkansaw'sBigBootyDILF's","Arkansaw's",7,5,'AFC','AFC 3 seed'),
 ('FI',"Fragile italian for 49ers","Fragile Italian",7,5,'NFC','NFC 2 seed'),
 ('CJ',"cjsnavy13","cjsnavy13",7,5,'NFC','NFC 3 seed'),
 ('PC',"PCP","PCP",7,5,'AFC','Toilet Bowl 3 seed'),
 ('YL',"YaboiLucky","YaboiLucky",4,8,'NFC','Toilet Bowl 2 seed'),
 ('AC',"Atlanta Colts","Atlanta Colts",4,8,'NFC','Toilet Bowl 3 seed'),
 ('CC',"Casting Couch","Casting Couch",3,9,'NFC','Toilet Bowl 1 seed'),
 ('TD',"TDE","TDE",3,9,'AFC','Toilet Bowl 2 seed'),
 ('GG',"Gibby's Gridiron Gang","Gibby's Gang",3,9,'AFC','Toilet Bowl 1 seed'),
]
TM={t[0]:dict(k=t[0],name=t[1],short=t[2],w=t[3],l=t[4],conf=t[5],status=t[6],img='/_blob/'+IMG[t[0]]) for t in T}
ORDER=[t[0] for t in T]

def av(k,s=34,extra=''):
    return f'<img src="{TM[k]["img"]}" alt="" style="width:{s}px;height:{s}px;flex:none;display:block;{extra}">'
def esc(s): return html.escape(s,quote=False)
def dash(m='18px 0'): return f'<div style="border-top:3px dashed {LINE};margin:{m}"></div>'
def title(t,c=RED,size=64,align='center'):
    return f'<h1 style="margin:0;font-family:{D};font-weight:400;font-size:{size}px;line-height:1;text-align:{align};letter-spacing:.02em;color:{CR};text-shadow:3px 3px 0 {c},6px 6px 0 #000">{esc(t)}</h1>'
def pillbar(t,right='',left=''):
    return (f'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:{PANEL2};border-radius:999px;padding:12px 20px;margin-bottom:18px">'
            f'<div style="min-width:90px;font-size:12px;font-weight:800;letter-spacing:.08em">{left}</div>'
            f'<h2 style="margin:0;font-family:{D};font-weight:400;font-size:30px;letter-spacing:.06em;text-align:center">{esc(t)}</h2>'
            f'<div style="min-width:90px;text-align:right;font-size:11px;color:{MUTED};font-weight:700;letter-spacing:.06em">{right}</div></div>')
def card(inner,pad=22,bg=PANEL,extra='',r=24):
    return f'<div style="background:{bg};border:2.5px solid {CR};border-radius:{r}px;padding:{pad}px;box-shadow:5px 5px 0 #000;box-sizing:border-box;min-width:0;{extra}">{inner}</div>'
def chip(t,active=False,href=None):
    st=f'display:inline-block;border:2.5px solid {CR};border-radius:999px;padding:9px 18px;font-weight:800;font-size:12px;letter-spacing:.1em;text-transform:uppercase;'
    st+= f'background:{CR};color:{INK};' if active else f'background:transparent;color:{CR};'
    if href: return f'<a class="pill" href="{href}" style="{st}">{esc(t)}</a>'
    return f'<span style="{st}">{esc(t)}</span>'
def btn(t,href='#',primary=False,small=False):
    pd='9px 16px' if small else '12px 22px'
    st=f'display:inline-block;border:2.5px solid {CR};border-radius:999px;padding:{pd};font-weight:800;font-size:12px;letter-spacing:.1em;text-transform:uppercase;text-align:center;'
    st+= f'background:{GREEN};color:{INK};border-color:{INK};' if primary else f'background:transparent;color:{CR};'
    return f'<a class="pill" href="{href}" style="{st}">{esc(t)}</a>'
def tag(t,c=GOLD,fg=INK):
    return f'<span style="display:inline-block;background:{c};color:{fg};border-radius:999px;padding:3px 10px;font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase">{esc(t)}</span>'
def ph(t='—'): return f'<span style="color:{MUTED}">{t}</span>'
def label(t): return f'<div style="font-size:10px;font-weight:800;letter-spacing:.14em;color:{MUTED};text-transform:uppercase">{esc(t)}</div>'
def grid(cols,items,gap=14,extra=''):
    return f'<div style="display:grid;grid-template-columns:repeat({cols},minmax(0,1fr));gap:{gap}px;{extra}">'+''.join(items)+'</div>'
def row(inner,extra=''): return f'<div style="display:flex;align-items:center;gap:12px;{extra}">{inner}</div>'
def namepill(t): return f'<div style="background:{PANEL2};border-radius:999px;padding:6px 10px;text-align:center;font-weight:800;font-size:10px;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{esc(t)}</div>'
def trow(cells,cols,bg=ROW,extra=''):
    return f'<div style="display:grid;grid-template-columns:{cols};gap:10px;align-items:center;background:{bg};border-radius:14px;padding:8px 12px;{extra}">'+''.join(cells)+'</div>'
def thead(cells,cols): return f'<div style="display:grid;grid-template-columns:{cols};gap:10px;padding:0 12px;font-size:10px;font-weight:800;letter-spacing:.12em;color:{MUTED};text-transform:uppercase">'+''.join(f'<div>{c}</div>' for c in cells)+'</div>'
def tname(k,size=30,short=False):
    t=TM[k]
    return f'<div style="display:flex;align-items:center;gap:10px;min-width:0">{av(k,size)}<div style="font-family:{D};font-size:17px;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{esc(t["short"] if short else t["name"])}</div></div>'

ICONS={
 'list':'<path d="M30 30h10M30 50h10M30 70h10M48 30h30M48 50h30M48 70h30"/>',
 'flag':'<path d="M32 22h40v52l-20-12-20 12z"/><path d="M42 38h20M42 48h20"/>',
 'chat':'<path d="M24 28h52a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H48l-16 14V68h-8a6 6 0 0 1-6-6V34a6 6 0 0 1 6-6z"/><path d="M36 42h28M36 54h20"/>',
 'star':'<path d="M50 20l9 20 22 2-17 14 5 22-19-12-19 12 5-22-17-14 22-2z"/>',
 'bars':'<path d="M26 74V40h10v34M44 74V26h10v48M62 74V48h10v26M20 78h60"/>',
 'bolt':'<path d="M56 18L30 56h18l-6 26 28-40H52z"/>',
 'doc':'<path d="M30 20h30l14 14v46H30z"/><path d="M60 20v14h14M38 48h28M38 60h28M38 72h18"/>',
 'pen':'<path d="M50 20l22 30-22 30-22-30z"/><path d="M50 20v36"/><circle cx="50" cy="60" r="4"/>',
 'mic':'<rect x="40" y="18" width="20" height="36" rx="10"/><path d="M30 46a20 20 0 0 0 40 0M50 66v14M40 80h20"/>',
 'cup':'<path d="M32 22h36v22a18 18 0 0 1-36 0zM32 30h-10c0 12 6 18 12 18M68 30h10c0 12-6 18-12 18M50 62v12M38 78h24"/>',
 'face':'<circle cx="50" cy="40" r="16"/><path d="M24 80c4-18 48-18 52 0"/>',
 'trend':'<path d="M20 70c10-30 20 10 30-14s20-6 30-26"/><circle cx="80" cy="30" r="4"/>',
 'swords':'<path d="M24 24l40 40M76 24L36 64M24 76l10-10M76 76L66 66"/>',
 'gear':'<circle cx="50" cy="50" r="12"/><path d="M50 18v10M50 72v10M18 50h10M72 50h10M27 27l7 7M66 66l7 7M73 27l-7 7M34 66l-7 7"/>',
 'img':'<rect x="20" y="26" width="60" height="48" rx="6"/><circle cx="38" cy="42" r="6"/><path d="M24 70l18-16 12 10 10-8 14 14"/>',
 'users':'<circle cx="38" cy="38" r="10"/><circle cx="66" cy="42" r="8"/><path d="M18 76c2-16 36-16 40 0M56 76c2-10 24-10 26 0"/>',
 'cal':'<rect x="22" y="28" width="56" height="50" rx="6"/><path d="M22 44h56M36 20v14M64 20v14"/>',
 'bracket':'<path d="M22 28h18v16H22M22 60h18v16H22M40 36h14v32H40M54 52h24"/>',
 'db':'<ellipse cx="50" cy="30" rx="24" ry="9"/><path d="M26 30v38c0 5 11 9 24 9s24-4 24-9V30M26 49c0 5 11 9 24 9s24-4 24-9"/>',
 'code':'<path d="M38 32L20 50l18 18M62 32l18 18-18 18M56 26L44 74"/>',
 'coin':'<circle cx="50" cy="50" r="28"/><path d="M50 32v36M40 42h14a6 6 0 0 1 0 12H42a6 6 0 0 0 0 12h16"/>',
 'swap':'<path d="M22 36h50l-10-10M78 64H28l10 10"/>',
 'shield':'<path d="M50 18l28 10v22c0 16-12 26-28 32-16-6-28-16-28-32V28z"/>',
}
def icon(n,size=64,c=CR):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[n]}</svg>'
def tile(label_,ic,href='#',new=False,sub=''):
    nw=f'<span style="position:absolute;top:10px;right:-6px;background:{GOLD};color:{INK};font-size:10px;font-weight:800;letter-spacing:.12em;padding:3px 14px 3px 10px;clip-path:polygon(0 0,100% 0,88% 50%,100% 100%,0 100%)">NEW</span>' if new else ''
    return (f'<a class="tile" href="{href}" style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:{PANEL};border:2.5px solid {CR};border-radius:22px;padding:22px 10px 16px;box-shadow:4px 4px 0 #000;color:{CR};min-height:112px;box-sizing:border-box">'
            f'{nw}{icon(ic,56)}<div style="font-weight:800;font-size:12px;letter-spacing:.12em;text-transform:uppercase;text-align:center">{esc(label_)}</div>'
            + (f'<div style="font-size:12px;color:{MUTED};text-align:center;line-height:1.35;font-weight:500">{esc(sub)}</div>' if sub else '')+'</a>')

HELMET='''<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=DM+Sans:wght@500;700;800&family=JetBrains+Mono:wght@500&family=Kaushan+Script&display=swap" rel="stylesheet">
<style>
body{margin:0;background:#121316}
a{text-decoration:none;color:#F4E9D2}
.pill:hover{background:#F4E9D2 !important;color:#121316 !important}
.tile:hover{transform:translateY(-3px);border-color:#FFC93C !important}
.tile{transition:transform .15s}
input,select,textarea{font-family:inherit}
</style>'''

PUB=[('Profiles','Players.dc.html'),('Standings','Standings.dc.html'),('Champs','Champions.dc.html'),('Updates','Updates.dc.html'),('Draft','Draft.dc.html'),('Records','Records.dc.html')]
LOGO=(f'<svg width="76" height="52" viewBox="0 0 96 64" role="img" aria-label="CCFL football mark"><ellipse cx="48" cy="34" rx="42" ry="24" fill="{RED}" stroke="{CR}" stroke-width="3"/>'
      f'<path d="M30 34h36M38 28v12M48 28v12M58 28v12" stroke="{CR}" stroke-width="3" stroke-linecap="round"/><path d="M14 18c8-8 20-12 34-12s26 4 34 12" fill="none" stroke="{GOLD}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/></svg>')
def header(active=None):
    pills=''.join(chip(n,active==n,h) for n,h in PUB)
    return (f'<header style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:22px 0 6px">'
            f'<div style="display:grid;grid-template-columns:1fr auto 1fr;width:100%;align-items:center"><div></div><a href="Home.dc.html" aria-label="CCFL home" style="display:flex;flex-direction:column;align-items:center;gap:4px">{LOGO}<span style="font-family:{D};font-size:26px;letter-spacing:.06em;text-shadow:2px 2px 0 {RED},4px 4px 0 #000">CCFL</span></a>'
            f'<div style="display:flex;gap:10px;justify-content:flex-end">{btn("Commissioner","AdminDashboard.dc.html",small=True)}{btn("Log in","#",small=True)}</div></div>'
            f'<nav aria-label="Main" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:6px">{pills}</nav></header>'
            + dash('14px 0 28px'))
def footer():
    L=[('Standings','Standings.dc.html'),('Champions','Champions.dc.html'),('Updates','Updates.dc.html'),('Records','Records.dc.html'),('The Draft','Draft.dc.html'),('Rivalry Week','Rivalry.dc.html'),('Medals','Medals.dc.html'),('Constitution','Constitution.dc.html'),('Trophy Room','TrophyRoom.dc.html'),('Illustrations','Avatars.dc.html')]
    links=''.join(f'<a href="{h}" style="font-family:{D};font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:{CR}">{n}</a>' for n,h in L)
    return (f'<footer style="margin-top:34px;background:#0B0C0E;border-radius:26px;padding:26px 30px"><div style="border-top:3px dashed {LINE};margin-bottom:20px"></div>'
            f'<div style="display:grid;grid-template-columns:repeat(5,auto);gap:16px 28px;justify-content:space-between">{links}</div>'
            f'<div style="margin-top:20px;color:{MUTED};font-size:11px;font-weight:700;letter-spacing:.06em;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><span>&copy; 2026 CCFL. Fantasy data provided by Sleeper.</span><span>Created by Newton</span></div></footer>')
def shell(inner,pad=30):
    return f'<div style="background:#2C2F38;border-radius:44px;padding:{pad}px;box-sizing:border-box">{inner}</div>'
def sect(t,sub=''):
    return (f'<div style="display:flex;align-items:center;gap:16px;margin:30px 0 {18 if not sub else 6}px"><div style="flex:1;border-top:3px dashed {LINE}"></div>'
            f'<h2 style="margin:0;font-family:{D};font-weight:400;font-size:30px;letter-spacing:.06em;text-transform:uppercase">{esc(t)}</h2><div style="flex:1;border-top:3px dashed {LINE}"></div></div>'
            + (f'<div style="text-align:center;color:{MUTED};font-size:12px;font-weight:600;margin-bottom:16px">{esc(sub)}</div>' if sub else ''))
def ribbon(t,c=CR,fg=INK,size=40):
    return (f'<div style="position:relative;display:flex;justify-content:center;margin:6px 0"><div style="background:{c};color:{fg};font-family:{D};font-size:{size}px;letter-spacing:.06em;text-transform:uppercase;padding:10px 56px;border:3px solid #000;'
            f'clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);text-align:center">{esc(t)}</div></div>')

ADMIN=[('Dashboard','AdminDashboard.dc.html'),('Team Media','AdminTeamMedia.dc.html'),('Leagues','AdminLeagueManager.dc.html'),('News','AdminNews.dc.html'),('Media','AdminMediaLibrary.dc.html'),('Awards','AdminAwards.dc.html'),('Lineups','AdminLineupPoints.dc.html'),('Bracket','AdminBracket.dc.html'),('Matchups','AdminMatchups.dc.html'),('Franchise Data','AdminFranchiseData.dc.html'),('JSON','AdminJsonViewer.dc.html'),('Users','AdminUsers.dc.html')]
def adminheader(active,tt,sub=''):
    pills=''.join(chip(n,active==n,h) for n,h in ADMIN)
    return (f'<header style="display:flex;flex-direction:column;gap:12px;padding:22px 0 6px">'
            f'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><a href="Home.dc.html" style="display:flex;align-items:center;gap:12px">{LOGO}<span style="font-family:{D};font-size:30px;text-shadow:3px 3px 0 {RED},5px 5px 0 #000">CCFL</span></a>'
            f'<div style="display:flex;align-items:center;gap:10px">{tag("Commissioner",GOLD)}{btn("View site","Home.dc.html",small=True)}</div></div>'
            f'<nav aria-label="Commissioner" style="display:flex;flex-wrap:wrap;gap:8px">{pills}</nav></header>'
            + dash('14px 0 24px')
            + f'<div style="margin-bottom:22px">{title(tt,BLUE,48,"left")}<div style="color:{MUTED};font-weight:600;margin-top:14px;max-width:760px;line-height:1.5">{esc(sub)}</div></div>')

def footer_a():
    return dash('34px 0 18px')+f'<footer style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:12px;font-weight:700;color:{MUTED}"><div>&copy; 2026 CCFL. All rights reserved.</div><div>Created by Newton</div></footer>'
def page(fname,tab,body,h,active=None,admin=False,mw=980,adminargs=None,noshell=False):
    head=adminheader(*adminargs) if admin else header(active)
    doc=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(tab)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{HELMET}
</helmet>
<div style="background:{INK};color:{CR};font-family:'DM Sans',system-ui,sans-serif;font-size:14px;line-height:1.45;min-height:100%">
<div style="max-width:{mw}px;margin:0 auto;padding:0 20px 56px;box-sizing:border-box">
{head}
{body if admin or noshell else shell(body)}
{footer() if not admin else footer_a()}
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
    open(f'{OUT}/{fname}','w').write(doc)
    return fname
