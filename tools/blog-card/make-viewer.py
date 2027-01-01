# 사용법: python3 tools/blog-card/make-viewer.py  (저장소 뿌리에서)
# blog/날짜-*.txt 원고를 읽어 이미지까지 보이는 미리보기 페이지를 viewer/ 폴더에 만든다.
import re, html, shutil, json, glob, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BLOG = os.path.join(ROOT, 'blog')
OUT = os.path.join(ROOT, os.environ.get('VIEWER_OUT', 'viewer'))  # 12/21: 정규 글 페이지는 VIEWER_OUT=viewer-regular (속보 페이지와 분리)
DAYS = '월화수목금토일'
COLOR = {'money': '#d9480f', 'digital': '#1c5fd4', 'job': '#4a8c12', 'guide': '#0f8a6c', 'news': '#de5353', 'purple': '#6741d9', 'pink': '#c2255c', 'cyan': '#0c8599'}

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, 'img'))

# 사장님(11/26): 카드 사진 밑에 '1줄에 3칸' 링크 표 — 원고 txt에서 [링크표] 다음 줄들을 '번호 이름|카드|주소(또는 안내 글)'로 씀
def linktable(rows, color, blank=''):
    cells = []
    for r in rows:
        a, b, c = (r.split('|') + ['', ''])[:3]
        go = (f'<a href="{html.escape(c.strip())}"{blank} style="color:{color};font-weight:bold;text-decoration:underline">👉 여기를 누르세요</a>'
              if c.strip().startswith('http') else f'<span style="color:#666666;font-size:13px">{html.escape(c.strip())}</span>')
        cells.append(f'<td style="width:33%;border:1px solid #dddddd;padding:10px 6px;text-align:center;vertical-align:top;font-size:15px;line-height:1.5">'
                     f'<b style="color:{color}">{html.escape(a.strip())}</b><br><span style="color:#333333">{html.escape(b.strip())}</span><br>{go}</td>')
    while len(cells) % 3: cells.append('<td style="width:33%;border:1px solid #dddddd"></td>')
    trs = ''.join('<tr>' + ''.join(cells[i:i+3]) + '</tr>' for i in range(0, len(cells), 3))
    return f'<table style="width:100%;border-collapse:collapse;margin:6px 0 16px">{trs}</table>'

HID = re.compile(r'⟦([^|⟧]+)\|(https?://[^⟧\s]+)⟧')  # 글자에 숨긴 링크: ⟦보이는 글자|주소⟧ (사장님 11/26 '글씨에 링크')
def esc(s):
    links = []
    def keep(m):
        links.append((m.group(1), m.group(2))); return f'\x00{len(links)-1}\x00'
    s = html.escape(HID.sub(keep, s))
    s = re.sub(r'(https?://[^\s<]+)', r'<a href="\1" target="_blank">\1</a>', s)
    return re.sub(r'\x00(\d+)\x00', lambda m: f'<a href="{html.escape(links[int(m.group(1))][1])}" target="_blank">{html.escape(links[int(m.group(1))][0])}</a>', s)
def unhide(s): return HID.sub(lambda m: m.group(1), s)

# 사장님(11/25): 원고 페이지에는 '이번 주(월~일, 한국 시간) 쓸 글'만 보이게 — 지난 주 글·다음 주 글은 숨김(많아지면 찾기 힘듦).
#   원고 파일은 저장소에 그대로 둠(매일 점검이 씀). SHOW_FROM/SHOW_ALSO 로 지난 글을 다시 넣지 않는다.
_today = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).date()
_mon = _today - datetime.timedelta(days=_today.weekday())
SHOW_FROM, SHOW_TO = _mon.isoformat(), (_mon + datetime.timedelta(days=6)).isoformat()
# 11/29: 주말(토·일)에는 다음 주 글을 미리 써 두므로 '오늘 + 다음 주(월~일)'를 보여 줌
# 12/4: 사장님이 금요일에 다음 주 글을 주문하셔서 금요일부터 '오늘 + 다음 주'를 보여 줌
if _today.weekday() >= 4:
    SHOW_FROM, SHOW_TO = _today.isoformat(), (_mon + datetime.timedelta(days=13)).isoformat()
# 12/6: 아직 안 올린 지난 글 탭을 남겨야 할 때만 VIEWER_FROM=YYYY-MM-DD 로 시작일을 앞당김(평소엔 쓰지 않음)
if os.environ.get('VIEWER_FROM'): SHOW_FROM = os.environ['VIEWER_FROM']
# 12/21 사장님: "여기는 정책속보 말고 매일 주제별로 쓰는 원고를 보여줘야지" → 이 원고 화면은 정규 글(주제별)만.
#   정책 속보는 넣지 않음(VIEWER_NEWS=1 일 때만 넣음).
SHOW_NEWS = bool(os.environ.get('VIEWER_NEWS'))
# ⭐ 12/21 10시 사장님: "여기는 정책속보글만", "예약글과 상관없이 계속 정책속보글만", "글작성 로봇 게시판과 다른 곳, 통합하지 말 것"
#   → 이 원고 페이지는 정책 속보 글만(지난 속보 전부, 최신 글부터). 위 12/21 09:38·이전 글 메모보다 이것이 우선.
#   정규 글을 보려면 VIEWER_REGULAR=1 (사장님이 따로 말씀하실 때만).
SHOW_REG = bool(os.environ.get('VIEWER_REGULAR'))
if not SHOW_REG: SHOW_NEWS = True
# ⭐ 12/21 사장님: "이전글 다보여줘야지 예약글 때문에 이전글이 하나도 안 보이잖아 / 예약글 때문에 이전글 숨기지 말라고"
#   → 정규 글은 시작일 없이 지난 글을 모두 보여 줌(아래 '이전 글' 묶음). 이번 주(예약) 글은 위 '이번 주 올릴 글' 묶음.
#   예약글(■ 발행일 변경)이 생겨도 이전 글을 절대 숨기지 않는다. VIEWER_FROM 을 주면 그때만 시작일을 제한.
WEEK_FROM = SHOW_FROM
if not os.environ.get('VIEWER_FROM'): SHOW_FROM = '0000-00-00'
if os.environ.get('VIEWER_TO'): SHOW_TO = os.environ['VIEWER_TO']
posts = []
for path in sorted(glob.glob(os.path.join(BLOG, '20??-??-??-*.txt'))):
    name = os.path.basename(path)
    date = name[:10]
    # 12/21: 원고 머리에 '■ 발행일 변경: YYYY-MM-DD' 가 있으면 그 날짜로 보여 줌(지난 원고를 이번 주에 올릴 때)
    _m = re.search(r'■ 발행일 변경:\s*(\d{4}-\d{2}-\d{2})', open(path, encoding='utf-8').read(400))
    if _m: date = _m.group(1)
    if not (SHOW_FROM <= date <= SHOW_TO): continue
    if '-속보-' in name and not SHOW_NEWS: continue
    if '-속보-' not in name and not SHOW_REG: continue
    raw = open(path, encoding='utf-8').read()
    if '━ 제목 ━' not in raw or '━ 본문 ━' not in raw: continue
    head, rest = raw.split('━ 제목 ━', 1)
    title = rest.split('━ 본문 ━')[0].strip('━ \n')
    body = rest.split('━ 본문 ━')[1].split('━ 태그')[0].strip('━ \n')
    tags = rest.split('━ 태그')[1].split('\n', 1)[1].strip() if '━ 태그' in rest else ''
    tags = '\n'.join(l for l in tags.splitlines() if l.startswith('#'))  # 태그 뒤에 적은 '수정:' 메모가 태그 복사에 섞이지 않게
    notes = [l[1:].strip() for l in head.splitlines() if l.startswith('■')]
    rep = re.search(r'대표 이미지:\s*(\S+\.png)', head)
    card = [rep.group(1)] if rep and os.path.exists(os.path.join(BLOG, rep.group(1))) else \
        [f for f in os.listdir(BLOG) if f.startswith(date) and f.endswith('-카드.png')]
    cardjson = card[0].replace('.png', '.json') if card else None
    theme = 'guide'
    if cardjson and os.path.exists(os.path.join(BLOG, cardjson)):
        theme = json.load(open(os.path.join(BLOG, cardjson), encoding='utf-8')).get('theme', 'guide')

    def img(f):
        src = os.path.join(BLOG, f)
        if not os.path.exists(src):  # 사진이 주제 폴더(blog/…-사진/ 등) 안에만 있을 때
            for d in sorted(os.listdir(BLOG)):
                cand = os.path.join(BLOG, d, f)
                if os.path.isdir(os.path.join(BLOG, d)) and os.path.exists(cand):
                    src = cand; break
        shutil.copy(src, os.path.join(OUT, 'img', f))
        return f'<figure><img src="img/{html.escape(f)}" alt="{html.escape(f)}" loading="lazy"></figure>'

    # 사장님 11/29: "정책속보 원고만 따로, 그냥 복사 붙여넣기 하면 고칠 거 하나 없이"
    # 사장님 11/29 21:50: "앞으로는 영원히 블로그 원고 이렇게만 만들어. HTML은 구글만, 네이버는 디자인 색깔 텍스트만"
    #   → 모든 네이버 원고(정규 글·속보): 본문 상자 = 색 글자만(소제목 색·쉽게 말하면 연노랑·구분선 선·사진 설명 회색 줄).
    #     (11/29 22시 사장님 '사진 빼지 말고 처음으로' → 사진도 본문 상자 안에 그대로 넣음)
    paste, gallery = [], []
    _c = COLOR.get(theme, '#de5353')
    P = 'color:#333333;font-size:16px;line-height:1.9;margin:0 0 12px;text-align:left'
    def pimg(f, cap=''):
        # 사장님 11/29 22시: "사진 빼지 말고 아까 처음으로 돌려놔" → 사진은 본문 상자 안에 그대로
        img(f); gallery.append([f, cap])
        paste.append(f'<p style="text-align:center;margin:8px 0 4px"><img src="img/{html.escape(f)}" alt="" style="width:100%;max-width:680px;display:block;margin:0 auto"></p>')
    for block in re.split(r'\n\s*\n', body):
        lines = [x.strip() for x in block.strip().splitlines() if x.strip()]
        if not lines: continue
        if lines[0] == '[링크표]':
            paste.append(linktable(lines[1:], _c)); continue
        for l in lines:
            if l == '[대표 이미지]' and card: pimg(card[0])
            elif m := re.match(r'\[표 이미지 \d+: (.+?)\]', l): pimg(m.group(1))
            elif l.startswith('[사진 설명]'):
                cap = l[len('[사진 설명]'):].strip()
                if gallery: gallery[-1][1] = cap
                paste.append(f'<p style="color:#888888;font-size:14px;line-height:1.7;margin:0 0 12px;text-align:center">{esc(cap)}</p>')
            elif l == '[구분선]': paste.append('<hr>')
            elif l.startswith('[') and l.endswith(']'): continue
            elif l.startswith('👉 쉽게 말하면'):
                rest = l[len('👉 쉽게 말하면'):].lstrip(':： ')
                paste.append(f'<table style="width:100%;border-collapse:collapse;border:0;margin:4px 0 14px"><tr><td style="width:6px;padding:0;background-color:{_c};border:0"></td><td style="padding:6px 12px;border:0;color:#333333;font-size:16px;line-height:1.75;text-align:left;background-color:#FFF6BF"><b style="color:{_c}">👉 쉽게 말하면:</b> {esc(rest)}</td></tr></table>')
            elif re.match(r'^[^\w\s\[·▶①②③④⑤"\'(]', l) and len(l) < 40:
                paste.append(f'<p style="{P}"><b style="font-size:19px;color:{_c}">{esc(l)}</b></p>')
            else: paste.append(f'<p style="{P}">{esc(l)}</p>')
        paste.append('<p><br></p>')
    is_news = '-속보-' in name

    parts, plain = [], []
    for block in re.split(r'\n\s*\n', body):
        lines = block.strip().splitlines()
        if not lines: continue
        out = []
        if lines[0].strip() == '[링크표]':
            rows = [x.strip() for x in lines[1:] if x.strip()]
            parts.append(linktable(rows, COLOR.get(theme, '#de5353'), ' target="_blank"'))
            plain.extend(f"{r.split('|')[0].strip()} {r.split('|')[1].strip()}" for r in rows); plain.append('')
            continue
        for l in lines:
            l = l.strip()
            if l == '[대표 이미지]' and card:
                out.append(img(card[0])); plain.append('[대표 이미지]')
            elif m := re.match(r'\[표 이미지 \d+: (.+?)\]', l):
                out.append(img(m.group(1))); plain.append(l.split(':')[0] + ']')
            elif l.startswith('[사진 설명]'):
                cap = l[len('[사진 설명]'):].strip()
                out.append(f'<div class="cap"><span>사진 설명</span><p>{esc(cap)}</p><button data-copy="{html.escape(cap)}">복사</button></div>')
            elif l == '[구분선]':
                out.append('<div class="hr"><i></i><b>◆</b><i></i></div>'); plain.append('[구분선]')
            elif l.startswith('[') and l.endswith(']'):
                out.append(f'<p class="todo">{esc(l)}</p>'); plain.append(l)
            elif l.startswith('👉 쉽게 말하면'):
                rest = l[len('👉 쉽게 말하면'):].lstrip(':： ')
                _c = COLOR.get(theme, '#de5353')
                # 사장님 11/25: 글 길이에 따라 막대가 아래로 같이 늘어나게 → 2칸 표(왼쪽 좁은 칸 = 글 색 막대, 오른쪽 = 연노랑 글)
                out.append(f'<table class="easy" style="width:100%;border-collapse:collapse;border:0;margin:4px 0 14px"><tr><td style="width:6px;padding:0;background-color:{_c};border:0"></td><td style="padding:6px 12px;border:0;font-size:16px;line-height:1.75"><b style="color:{_c}">👉 쉽게 말하면:</b> {esc(rest)}</td></tr></table>'); plain.append(unhide(l))
            else:
                cls = ' class="h"' if re.match(r'^[^\w\s\[·▶①②③④⑤"\'(]', l) and len(l) < 40 else ''
                out.append(f'<p{cls}>{esc(l)}</p>'); plain.append(unhide(l))
        parts.append('\n'.join(out))
        plain.append('')
    d = datetime.date.fromisoformat(date)
    key = ['mon','tue','wed','thu','fri','sat','sun'][d.weekday()] + d.strftime('%m%d')
    if any(q['key'] == key for q in posts): key += '-' + str(sum(q['key'].startswith(key) for q in posts) + 1)
    posts.append(dict(key=key, label='날짜 미정' if notes and '발행: 날짜 미정' in notes[0] else f'{d.month}/{d.day}({DAYS[d.weekday()]})' + (' 마감' if notes and '마감' in notes[0] else ''), title=title,
                      notes=notes, body='\n'.join(parts), plain='\n'.join(plain).strip(),
                      tags=tags, color=COLOR.get(theme, '#0f8a6c'), news=is_news, paste='\n'.join(paste), gallery=gallery, date=date))

def _tab(p):
    t = p['title'].replace('[정책 속보]', '').strip() if p['news'] else p['title']
    return f'<a class="tab" href="#{p["key"]}" style="--c:{p["color"]}">{p["label"]}<small>{html.escape(t[:14])}…</small></a>'
reg_all = sorted([p for p in posts if not p['news']], key=lambda p: p['date'])
reg_now = [p for p in reg_all if p['date'] >= WEEK_FROM]          # 이번 주(예약) 글: 날짜 순
reg_old = [p for p in reg_all if p['date'] < WEEK_FROM][::-1]     # 이전 글: 최신 글이 앞
reg = reg_now + reg_old
nws = [p for p in posts if p['news']][::-1]  # 속보는 최신 글이 맨 앞
tabs = (f'<div class="grp">📝 이번 주 올릴 글</div><nav class="tabs">{"".join(_tab(p) for p in reg_now)}</nav>' if reg_now else '') + \
       (f'<div class="grp" style="color:#555">📚 이전 글 (모두, 최신 글부터)</div><nav class="tabs">{"".join(_tab(p) for p in reg_old)}</nav>' if reg_old else '') + \
       (f'<div class="grp" style="color:#de5353">🚨 정책 속보 (지난 글까지 모두, 최신 글부터)</div><nav class="tabs">{"".join(_tab(p) for p in nws)}</nav>' if nws else '')
BOX = 'border:2px dashed #de5353;border-radius:10px;padding:16px 18px;background:#fff'
MARK = 'color:#de5353;font-size:13px;font-weight:700;margin:16px 0 6px'
sections, nsec = '', ''
def sec(p):
    c = p['color']; box = f'border:2px dashed {c};border-radius:10px;padding:16px 18px;background:#fff'
    mark = f'color:{c};font-size:13px;font-weight:700;margin:16px 0 6px'
    notes = ''.join(f'<li>{esc(n)}</li>' for n in p['notes'])
    gal = ''.join(f'<div class="gi"><b>{i+1:02d}</b><img src="img/{html.escape(f)}" alt=""><span>{html.escape(cap or ("대표 사진" if i == 0 else ""))}</span></div>' for i, (f, cap) in enumerate(p['gallery']))
    return f'''<section id="{p['key']}" style="--c:{c}">
<div class="howto">{'🚨 <b>정책 속보 원고</b>' if p['news'] else '📝 <b>블로그 원고</b>'} — 고칠 것 없이 그대로 붙이면 돼요.<br>
① '📋 제목 복사' 버튼 → 네이버 제목 칸에 Ctrl+V<br>
② '📋 본문 색 그대로 복사' 버튼(사진·색까지 같이) → 네이버 본문에 Ctrl+V (Shift 없이)<br>
③ '📋 태그 복사' 버튼 → 태그 칸에 Ctrl+V<br><small>버튼이 안 되면: 상자가 파랗게 선택된 채로 남아요 → 그때 Ctrl+C만 누르세요 (마우스로 드래그해도 돼요)</small></div>
<details class="notes"><summary>📋 올리기 전 확인할 것 (카테고리·영상 등)</summary><ul>{notes}</ul></details>
<div class="cprow"><span style="{mark}">── 제목 ──</span><button class="cp" data-t="tbox">📋 제목 복사</button></div>
<div class="tbox" style="{box};font-size:20px;font-weight:bold;line-height:1.5">{html.escape(p['title'])}</div>
<div class="cprow" style="margin-top:22px"><span style="{mark}">── 본문 (사진·색 그대로) ──</span><button class="cp" data-t="paste">📋 본문 색 그대로 복사</button></div>
<div class="paste" style="{box}"><div style="color:#333333">{p['paste']}</div></div>
<p style="{mark}">── 본문 여기까지 ──</p>
<div class="cprow" style="margin-top:22px"><span style="{mark}">── 태그 ──</span><button class="cp" data-t="gbox">📋 태그 복사</button></div>
<div class="gbox" style="{box};font-size:15px;line-height:1.8">{html.escape(p['tags'])}</div>
</section>'''
for p in nws: nsec += sec(p)
for p in reg: sections += sec(p)

sections += nsec
page = f'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>생애혜택 안내소 블로그 원고</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&display=swap" rel="stylesheet">
<style>
*{{box-sizing:border-box}}body{{margin:0;font-family:'Noto Sans KR',sans-serif;background:#f4f5f7;color:#222;word-break:keep-all}}
header{{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #e5e5e5;padding:10px 12px}}
header h2{{margin:0 0 8px;font-size:15px;color:#555}}
.tabs{{display:flex;gap:8px;overflow-x:auto}}
.tab{{flex:1;min-width:110px;text-decoration:none;color:#333;border:2px solid #ddd;border-radius:14px;padding:8px 10px;font-weight:900;font-size:17px;text-align:center}}
.tab small{{display:block;font-weight:400;font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
header .grp{{font-size:13px;font-weight:900;color:#555;margin:6px 0 4px}}.howto{{background:#fff0f0;border:1px solid #f5b5b5;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.7}}.paste img{{border-radius:0;box-shadow:none}}.paste hr{{border:0;border-top:1px solid #bbb;margin:22px 20%}}
.gal{{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}}.gi{{background:#fff;border-radius:8px;padding:6px;font-size:12px;color:#555}}.gi b{{color:var(--c)}}.gi img{{width:100%;display:block;margin:4px 0}}.galh{{font-size:15px;margin:28px 0 8px}}
.tab.on{{background:var(--c);border-color:var(--c);color:#fff}}.tab.on small{{color:#ffffffcc}}
main{{max-width:720px;margin:0 auto;padding:14px 12px 60px}}
section{{display:none}}section.on{{display:block}}
.notes{{background:#fffbe6;border:1px solid #f3e1a0;border-radius:12px;padding:10px 14px;margin-bottom:16px;font-size:14px}}
.notes summary{{font-weight:700;cursor:pointer}}.notes li{{margin:6px 0}}
.label{{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#888;margin:18px 0 6px;font-weight:700}}
h1{{font-size:22px;line-height:1.4;margin:0;background:#fff;padding:16px;border-radius:12px;border-left:6px solid var(--c)}}
article{{background:#fff;border-radius:12px;padding:18px 16px}}
article p{{font-size:16px;line-height:1.75;margin:0 0 10px}}
article p.h{{font-size:19px;font-weight:900;color:var(--c);margin-top:6px}}
article table.easy td{{vertical-align:top}}
article p.todo{{background:#fff0f0;color:#c92a2a;border:1px dashed #f08c8c;border-radius:8px;padding:6px 10px;font-size:14px}}
figure{{margin:6px 0 4px}}figure img{{width:100%;display:block;border-radius:10px;box-shadow:0 2px 10px #0002}}
.cap{{background:#f1f3f5;border-radius:8px;padding:8px 10px;margin:0 0 14px;font-size:13px;color:#555;display:flex;gap:8px;align-items:flex-start}}
.cap span{{flex:none;font-weight:700;color:#868e96}}.cap p{{margin:0;font-size:13px;line-height:1.55;flex:1}}
.hr{{display:flex;align-items:center;gap:10px;margin:22px 20%}}.hr i{{flex:1;height:1px;background:#ccc}}.hr b{{color:#aaa;font-size:10px}}
.tags{{background:#fff;border-radius:12px;padding:12px 16px;color:var(--c);line-height:1.8;margin:0}}
button{{border:0;background:var(--c,#333);color:#fff;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer;flex:none}}
.cap button{{padding:4px 8px;font-size:12px}}
.toast{{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#222;color:#fff;padding:10px 18px;border-radius:20px;font-size:14px;opacity:0;transition:.2s;pointer-events:none}}
.toast.on{{opacity:.92}}
a{{color:#1c5fd4}}
</style></head><body>
<header><h2>생애혜택 안내소 · 블로그 원고 (눌러서 보기)</h2>{tabs}</header>
<main>{sections}</main><div class="toast" id="t">복사했어요</div>
<script>
const keys=[...document.querySelectorAll('section')].map(s=>s.id);
function show(){{let k=location.hash.slice(1);if(!keys.includes(k))k=keys[0];
document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===k));
document.querySelectorAll('.tab').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+k));scrollTo(0,0);}}
addEventListener('hashchange',show);show();
document.addEventListener('click',async e=>{{const r=e.target.closest('button.rich');if(!r)return;
const t=document.getElementById('t');const a=r.closest('section').querySelector('article').cloneNode(true);
a.querySelectorAll('figure').forEach((f,i)=>{{const q=document.createElement('p');q.textContent=i?'[표 이미지 '+i+']':'[대표 이미지]';f.replaceWith(q)}});
a.querySelectorAll('.cap').forEach(c=>{{const q=document.createElement('p');q.textContent='[사진 설명] '+c.querySelector('p').textContent;c.replaceWith(q)}});
a.querySelectorAll('.hr').forEach(h=>{{const q=document.createElement('p');q.textContent='[구분선]';h.replaceWith(q)}});
const cc=getComputedStyle(r.closest('section')).getPropertyValue('--c').trim()||'#de5353';
a.querySelectorAll('p.h').forEach(h=>{{h.innerHTML='<b style="font-size:19px;color:'+cc+'">'+h.innerHTML+'</b>'}});
a.querySelectorAll('p').forEach(q=>{{q.removeAttribute('class');q.setAttribute('style','color:#333333;font-size:16px;line-height:1.9;text-align:left')}});
a.querySelectorAll('td').forEach(td=>{{if(!td.style.backgroundColor)td.style.color='#333333'}});
a.querySelectorAll('table').forEach(t=>t.removeAttribute('class'));
// 사장님 11/27: 붙여 넣으면 '소스(태그 글자)'로 들어감 → 화면에 그려진 글을 선택해서 복사(브라우저 기본 복사)하는 방식으로 바꿈
const box=document.createElement('div');box.style.cssText='position:fixed;left:-9999px;top:0;width:700px;background:#fff;color:#333333';box.innerHTML='<div style="color:#333333">'+a.innerHTML+'</div>';document.body.appendChild(box);
const sel=getSelection();sel.removeAllRanges();const rg=document.createRange();rg.selectNodeContents(box);sel.addRange(rg);
let ok=false;try{{ok=document.execCommand('copy')}}catch(_){{}}sel.removeAllRanges();box.remove();
if(ok){{t.textContent='색 포함 복사! 네이버 본문에 Ctrl+V (Shift 누르지 말기)';}}
else{{try{{const htmlStr='<div style="color:#333333">'+a.innerHTML+'</div>';await navigator.clipboard.write([new ClipboardItem({{'text/html':new Blob([htmlStr],{{type:'text/html'}}),'text/plain':new Blob([a.innerText],{{type:'text/plain'}})}})]);t.textContent='색 포함 복사! 네이버 본문에 Ctrl+V';}}
catch(_){{t.textContent='복사가 안 돼요. 크롬·엣지로 이 파일을 열어 주세요';}}}}t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200);}});
document.addEventListener('click',async e=>{{const b=e.target.closest('button[data-copy]');if(!b)return;
const t=document.getElementById('t');try{{await navigator.clipboard.writeText(b.dataset.copy);t.textContent='복사했어요';}}
catch(_){{t.textContent='복사가 안 돼요. 글자를 길게 눌러 복사해 주세요';}}t.classList.add('on');setTimeout(()=>t.classList.remove('on'),1500);}});
</script>
<script>
/* 사장님 11/29 22시 "제목이나 본문 색깔 그대로 복사 버튼이 없잖아" → 상자마다 복사 버튼.
   상자를 선택해 브라우저 기본 복사(서식·사진 같이). 막히면 선택된 채로 두고 Ctrl+C 안내. */
document.addEventListener('click',e=>{{const b=e.target.closest('button.cp');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
const el=b.closest('section').querySelector('.'+b.dataset.t);const s=getSelection();s.removeAllRanges();const r=document.createRange();r.selectNodeContents(el);s.addRange(r);
let ok=false;try{{ok=document.execCommand('copy')}}catch(_){{}}
const t=document.getElementById('t');t.textContent=ok?'✅ 복사됨 → 네이버에 Ctrl+V (Shift 없이)':'👉 선택됐어요. 지금 Ctrl+C 누르세요';t.classList.add('on');setTimeout(()=>t.classList.remove('on'),3000);
b.textContent=ok?'✅ 복사됨':'👉 Ctrl+C';setTimeout(()=>{{b.textContent=b.dataset.t==='tbox'?'📋 제목 복사':b.dataset.t==='paste'?'📋 본문 색 그대로 복사':'📋 태그 복사'}},2500);}},true);
</script>
<style>.cprow{{display:flex;justify-content:space-between;align-items:center;margin:16px 0 6px}}.cprow span{{margin:0!important}}button.cp{{background:var(--c);color:#fff;border:0;border-radius:10px;padding:9px 16px;font-size:15px;font-weight:900;cursor:pointer}}</style></body></html>'''
# ⭐ 12/21 18시 사장님: "사진안보이잖아" — 원고 페이지에서 한글 파일 이름 사진이 안 뜸 → 올리는 사진은 영문·숫자 이름으로 바꿔 씀
import hashlib
_img = os.path.join(OUT, 'img')
for _f in sorted(os.listdir(_img)) if os.path.isdir(_img) else []:
    _a = 'p' + hashlib.sha1(_f.encode('utf-8')).hexdigest()[:12] + os.path.splitext(_f)[1].lower()
    os.rename(os.path.join(_img, _f), os.path.join(_img, _a))
    page = page.replace('img/' + html.escape(_f) + '"', 'img/' + _a + '"')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page)
print('ok', len(posts), 'posts →', OUT)
