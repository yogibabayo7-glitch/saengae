import { useEffect, useRef, useState } from 'react';
import { StageIcon } from './StageIcon';
import { CHECKED_AT, DETAILS, FOOTER, NOTICES, SHOP_DISCLOSE, STAGES, findDetail, findStage } from './data/content';
import type { Action, Card, CardTab, Detail, DetailBlock, Stage, StageKey } from './data/content';
import { TAB_LABEL } from './data/content';
import StageLocal from './StageLocal';
import { initBackHandler, useBackLayer } from './back';
import { attachBanner, openLink, track, BANNER_AD_ID } from './platform';
import Local from './Local';
import { loadShop, priceLabel } from './shop';
import { cachedCheckedAt, cachedNews, loadCheckedAt, loadNews } from './benefits';
import type { NewsItem } from './benefits';
import type { Notice } from './data/content';
import { SHARE_STAGES, entryURL, shareBenefit, startTarget } from './share';
import type { ShareWho, StartTarget } from './share';
import { remember, setScrollGetter, takeResume } from './resume';
import { alertSupported, askAlert, askReview, countVisit } from './growth';

// 가족 공유 링크로 들어온 경우: 그 메뉴·카드부터 (앱 시작 때 한 번 읽음)
const START: StartTarget | null = startTarget();
// 상품·정부 사이트를 보고 돌아온 경우: 보던 메뉴·칸·자세히 창·스크롤 그대로 (공유 링크가 먼저)
const RESUME = START ? null : takeResume();
const RESUME_VIEW: View | null =
  RESUME && (RESUME.view === 'home' || RESUME.view === 'local' || STAGES.some((s) => s.key === RESUME.view))
    ? (RESUME.view as View)
    : null;
const RESUME_DETAIL = RESUME?.detail && findDetail(RESUME.detail) ? RESUME.detail : null;
import type { ShopData, ShopGroup } from './shop';

type View = 'home' | 'local' | StageKey;

const TAG_CLASS = { '정책 속보': 'flash', 종료: 'end', '올해 마지막': 'end', '2027 예정': 'plan', '진행 중': 'new' } as const;

export default function App() {
  // 가족 공유 링크로 들어오면 그 메뉴부터 열어요
  const [view, setView] = useState<View>(() => START?.stage ?? RESUME_VIEW ?? 'home');
  const [detailId, setDetailId] = useState<string | null>(RESUME_DETAIL);
  const [toast, setToast] = useState('');
  const [entry, setEntry] = useState<StartTarget | null>(START); // 첫 화면에서만 카드 반짝
  const toastTimer = useRef<number | undefined>(undefined);
  function showToast(text: string) {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2500);
  }
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);

  // 지금 보던 곳을 기억해 둬요 (바깥 링크 열 때 resume.ts가 폰에 적어요)
  const resumeSub = useRef<string | undefined>(RESUME_VIEW ? RESUME?.sub : undefined); // 처음 한 번만
  useEffect(() => remember({ view }), [view]);
  useEffect(() => remember({ detail: detailId }), [detailId]);
  useEffect(() => {
    setScrollGetter(() => scrollRef.current?.scrollTop ?? 0);
    const y = RESUME_VIEW ? RESUME?.y ?? 0 : 0;
    if (y <= 0) return;
    // 상품 목록이 늦게 그려질 수 있어서 두 번 맞춰요
    const go = () => scrollRef.current?.scrollTo({ top: y });
    const t1 = window.setTimeout(go, 150);
    const t2 = window.setTimeout(go, 700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    countVisit();
    // 리뷰 요청은 가족에게 공유한 직후에만 (11/16 심사 점검: 화면 전환·복귀 때 저절로 뜨는 창은
    // 비게임 체크리스트 'UX 다크패턴' 위반 소지 → gov_return 자동 리뷰 요청을 뺌)
    initBackHandler();
    if (START) track('share_link_opened', { stage: START.stage, card: START.card });
    else if (/stage=/.test(entryURL())) track('share_link_opened', { stage: 'unknown', url: entryURL().slice(0, 200) });
  }, []);

  // 스크롤이 길어지면 '맨 위로' 버튼 (10/29 사장님 요청)
  function onScroll() {
    const y = scrollRef.current?.scrollTop ?? 0;
    setShowTop((v) => (y > 600 ? true : y < 300 ? false : v));
  }
  function toTop() {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 뒤로가기: 자세히 창 → 닫기, 분야·동네 화면 → 홈, 홈 → 앱 닫기
  useBackLayer(view !== 'home', () => setView('home'));
  useBackLayer(!!detailId, () => setDetailId(null));

  function go(v: View) {
    setEntry(null);
    resumeSub.current = undefined;
    setView(v);
    setDetailId(null);
    scrollRef.current?.scrollTo({ top: 0 });
    if (v === 'local') track('local_opened');
    else if (v !== 'home') track('stage_opened', { stage: v });
  }
  function openDetail(id: string) {
    setDetailId(id);
    track('detail_opened', { id });
  }

  const detail = detailId ? findDetail(detailId) : undefined;

  return (
    <div className="screen">
      <div className="scroll" ref={scrollRef} onScroll={onScroll}>
        {view === 'home' ? (
          <Home onGo={go} onDetail={openDetail} onToast={showToast} />
        ) : (
          <>
            <Tabs view={view} onGo={go} />
            {view === 'local' ? (
              <Local />
            ) : (
              <StageView
                stage={findStage(view)}
                onGo={go}
                onDetail={openDetail}
                onToast={showToast}
                focusCard={entry && entry.stage === view ? entry.card : -1}
                initialSub={resumeSub.current}
              />
            )}
          </>
        )}
        <Footer />
      </div>
      {showTop && !detail && (
        <button className="to-top" onClick={toTop} aria-label="맨 위로">
          ▲
        </button>
      )}
      {detail && <DetailSheet d={detail} onClose={() => setDetailId(null)} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// 앱에 박힌 CHECKED_AT 과 매일 갱신되는 app/checked.json 중 더 최근 날짜
function fmtDay(d: Date) { return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; }
function parseChecked(s: string | null): Date | null {
  if (!s) return null;
  const m = s.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
function newerLabel(remote: string | null) {
  const base = parseChecked(CHECKED_AT);
  const r = parseChecked(remote);
  return r && (!base || r > base) ? fmtDay(r) : CHECKED_AT;
}
function useCheckedLabel() {
  const [label, setLabel] = useState(() => newerLabel(cachedCheckedAt()));
  useEffect(() => {
    let alive = true;
    loadCheckedAt().then((v) => { if (alive) setLabel(newerLabel(v)); });
    return () => { alive = false; };
  }, []);
  return label;
}

// 정책 속보: 앱에 박힌 것 + 매일 바뀌는 app/news.json (앱 업데이트 없이 바로 보임) — 항상 맨 위
function useNotices(): Notice[] {
  const [news, setNews] = useState<NewsItem[]>(() => cachedNews());
  useEffect(() => {
    let alive = true;
    loadNews().then((v) => { if (alive) setNews(v); });
    return () => { alive = false; };
  }, []);
  const remote: Notice[] = news.map((x) => ({
    tag: '정책 속보',
    title: x.title,
    text: x.text,
    go: (x.links ?? []).map((l, i) => ({ kind: 'link' as const, label: l.label, url: l.url, primary: l.primary ?? i === 0 })),
  }));
  const titles = new Set(remote.map((n) => n.title));
  const local = NOTICES.filter((n) => !titles.has(n.title));
  return [...remote, ...local.filter((n) => n.tag === '정책 속보'), ...local.filter((n) => n.tag !== '정책 속보')];
}

function Home({ onGo, onDetail, onToast }: { onGo: (v: View) => void; onDetail: (id: string) => void; onToast: (t: string) => void }) {
  const notices = useNotices();
  return (
    <>
      <header className="hero">
        <h1>
          <b>0~100세</b> 생애혜택 안내소
        </h1>
        <p>나이별로 받을 수 있는 나라 지원과 무료 보험을 공식 자료로 정리했어요. 버튼을 누르면 정부 사이트가 열립니다.</p>
        <span className="stamp">자료 확인일 {useCheckedLabel()}</span>
      </header>

      <div className="home-grid">
        <button className="home-tile local" onClick={() => onGo('local')}>
          <span className="emoji pin">📍</span>
          <span>
            <b>우리 동네 혜택 찾기</b>
            <br />
            <small>연금 · 어르신 면허 반납 · 장애인 — 정부24 자료로 시·도별 조회</small>
          </span>
        </button>
        {STAGES.map((s) => (
          <button key={s.key} className={`home-tile${s.mini ? ' mini' : ''}`} onClick={() => onGo(s.key)}>
            <StageIcon k={s.key} emoji={s.emoji} size={54} />
            <b>{s.name}</b>
            <small>{s.age}</small>
          </button>
        ))}
      </div>

      <aside className="notice">
        <h2>지금 꼭 확인할 변경 사항</h2>
        <ul>
          {notices.map((n) => (
            <li key={n.title}>
              <span className={`tag ${TAG_CLASS[n.tag]}`}>{n.tag}</span>
              <b>{n.title}</b> {n.text}
              {n.go && (
                <div className="notice-go">
                  {n.go.map((a, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        if (a.kind === 'link') {
                          track('gov_link_clicked', { url: a.url, title: n.title });
                          void openLink(a.url);
                        } else if (a.kind === 'detail') onDetail(a.id);
                        else onGo(a.stage);
                      }}
                    >
                      {a.kind === 'detail' ? a.label ?? '자세히' : a.label} {a.kind === 'link' ? '↗' : '›'}
                    </button>
                  ))}
                  {alertSupported(n.alert) && (
                    <button
                      className="alert-btn"
                      onClick={() =>
                        askAlert(n.alert!, (r) =>
                          onToast(
                            r === 'new' || r === 'already'
                              ? '마감 3일 전에 토스 알림으로 알려 드릴게요.'
                              : r === 'rejected'
                                ? '알림 신청을 하지 않았어요.'
                                : '지금은 알림 신청을 할 수 없어요. 잠시 뒤 다시 눌러 주세요.',
                          ),
                        )
                      }
                    >
                      🔔 마감 전에 알림 받기
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </aside>
      <AdSlot />
    </>
  );
}

function Tabs({ view, onGo }: { view: View; onGo: (v: View) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('.tab.on');
    el?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [view]);
  return (
    <nav className="tabs" ref={ref}>
      <button className="tab" onClick={() => onGo('home')}>
        🏡 홈
      </button>
      <button className={`tab local${view === 'local' ? ' on' : ''}`} onClick={() => onGo('local')}>
        <span className="pin">📍</span> 우리 동네
      </button>
      {STAGES.filter((s) => !s.mini || view === s.key).map((s) => (
        <button key={s.key} className={`tab${view === s.key ? ' on' : ''}`} onClick={() => onGo(s.key)}>
          {s.name}
        </button>
      ))}
    </nav>
  );
}

type SubTab = '' | CardTab | 'local';

function StageView({
  stage,
  onGo,
  onDetail,
  onToast,
  focusCard = -1,
  initialSub,
}: {
  stage: Stage;
  onGo: (v: View) => void;
  onDetail: (id: string) => void;
  onToast: (text: string) => void;
  focusCard?: number;
  initialSub?: string;
}) {
  // 공유 링크로 들어왔으면 그 카드가 있는 칸(기본·1인가구·직장인)부터 열어요
  const target = focusCard >= 0 ? stage.cards[focusCard] : undefined;
  const [sub, setSub] = useState<SubTab>(() => target?.tab ?? (initialSub as SubTab | undefined) ?? '');
  useEffect(() => remember({ sub }), [sub]);
  const [localTag, setLocalTag] = useState('');
  const [flash, setFlash] = useState<Card | undefined>(target);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSub('');
    setLocalTag('');
    setFlash(undefined);
  }, [stage.key]);
  // 그 카드로 스크롤하고 잠깐 반짝여요
  useEffect(() => {
    if (!flash) return;
    const t1 = window.setTimeout(() => {
      document.querySelector('.card.focus')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 350);
    const t2 = window.setTimeout(() => setFlash(undefined), 4000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [flash]);
  const has = (t: CardTab) => stage.cards.some((c) => c.tab === t);
  const subs: [SubTab, string][] = [['', '기본']];
  if (has('single')) subs.push(['single', TAB_LABEL.single]);
  if (has('worker')) subs.push(['worker', TAB_LABEL.worker]);
  if (!stage.mini) subs.push(['local', '우리 동네']);
  const cards = sub === 'local' ? [] : stage.cards.filter((c) => (c.tab ?? '') === sub);
  const plain = cards.filter((c) => !c.group);
  const groups = [...new Set(cards.filter((c) => c.group).map((c) => c.group!))];
  // 중장년·어르신만: 가족에게 혜택 보내기
  const canShare = SHARE_STAGES.includes(stage.key) && sub !== 'local';
  async function share(who: ShareWho, list: Card[], from: 'card' | 'box') {
    track('share_clicked', { stage: stage.key, who, from, title: list.length === 1 ? list[0].title : 'all' });
    const r = await shareBenefit(who, stage.key, stage.name, list);
    if (r === 'shared') window.setTimeout(() => askReview('shared'), 800);
    if (r === 'copied') onToast('메시지를 복사했어요. 카카오톡에 붙여 넣어 보내세요.');
    else if (r === 'failed') onToast('공유창을 열지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  }
  const onCardShare = canShare ? (who: ShareWho, c: Card) => void share(who, [c], 'card') : undefined;
  return (
    <>
      <div className="stage-head">
        <h2>
          <StageIcon k={stage.key} emoji={stage.emoji} size={38} /> {stage.name}
          <span className="age">{stage.age}</span>
        </h2>
        <p>{stage.intro}</p>
      </div>
      {subs.length > 1 && (
        <div className="subtabs">
          {subs.map(([k, label]) => (
            <button
              key={k}
              className={`subtab${sub === k ? ' on' : ''}`}
              onClick={() => {
                setSub(k);
                setLocalTag('');
                track('stage_subtab', { stage: stage.key, sub: k || 'basic' });
              }}
            >
              {k === 'local' && <span className="pin">📍</span>} {label}
            </button>
          ))}
        </div>
      )}
      {sub === 'local' ? (
        <StageLocal key={stage.key + localTag} stageKey={stage.key} stageName={stage.name} initialTag={localTag} />
      ) : (
        <>
          <div className="cards">
            {plain.map((c) => (
              <CardView key={c.title} c={c} onGo={onGo} onDetail={onDetail} onShare={onCardShare} focus={c === flash} />
            ))}
          </div>
          {groups.map((g) => (
            <div key={g}>
              <h3 className="group-head">{g}</h3>
              <div className="cards">
                {cards
                  .filter((c) => c.group === g)
                  .map((c) => (
                    <CardView key={c.title} c={c} onGo={onGo} onDetail={onDetail} onShare={onCardShare} focus={c === flash} />
                  ))}
              </div>
            </div>
          ))}
          {sub !== '' && (
            <button
              className="btn ghost block more-local"
              onClick={() => {
                setLocalTag(sub);
                setSub('local');
              }}
            >
              <span className="pin">📍</span> 우리 동네 {sub === 'single' ? '1인가구' : '직장인·일자리'} 혜택 더 보기
            </button>
          )}
          {sub === '' && stage.checklist && (
            <div className="check">
              <h3>✅ {stage.checklist.title}</h3>
              <ol>
                {stage.checklist.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}
      {canShare && cards.length > 0 && (
        <div className="family-share">
          <h3>💌 가족에게 이 혜택 알리기</h3>
          <p>
            {stage.key === 'senior'
              ? '부모님이 받을 수 있는 혜택, 카카오톡으로 바로 보내 보세요.'
              : '부모님과 우리 집이 받을 수 있는 혜택을 가족과 나눠 보세요.'}
          </p>
          <button className="btn block" onClick={() => void share('toParent', cards, 'box')}>
            💬 카카오톡으로 부모님께 이 혜택 보내기
          </button>
          <button className="btn ghost block" onClick={() => void share('toChild', cards, 'box')}>
            🙋 자녀에게 대리 신청 부탁하기
          </button>
          <small>공유창에서 카카오톡을 고르면 돼요. 혜택 이름·금액과 이 화면 링크가 함께 가요.</small>
        </div>
      )}
      <ShopBox stage={stage} />
      <AdSlot />
    </>
  );
}

// 분야별 상품: shop.json(토스쇼핑 쉐어링크, PC에서 자동 갱신)이 있으면 묶음마다 상품 카드 여러 개,
// 없으면 content.ts의 이름(url 있으면 버튼, 없으면 회색)으로.
function ShopBox({ stage }: { stage: Stage }) {
  const [data, setData] = useState<ShopData | null>(null);
  useEffect(() => {
    let alive = true;
    loadShop((d) => alive && setData(d)).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  const groups: ShopGroup[] = (data?.stages[stage.key] ?? []).filter((g) => g.items.length > 0);
  const fallback = stage.shop ?? [];
  if (groups.length === 0 && fallback.length === 0) return null;
  const title = stage.shopTitle ?? '함께 준비하면 좋은 물건';

  if (groups.length === 0) {
    const hasLink = fallback.some((s) => s.url);
    return (
      <div className="shop">
        <h3>🛒 {title}</h3>
        {hasLink && <Disclose />}
        <div className="shop-list">
          {fallback.map((it) =>
            it.url ? (
              <button
                key={it.name}
                onClick={() => {
                  track('shop_clicked', { stage: stage.key, name: it.name });
                  void openLink(it.url, 'shop');
                }}
              >
                {it.name}
              </button>
            ) : (
              <span key={it.name} title="상품 준비 중">
                {it.name}
              </span>
            ),
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="shop">
      <h3>🛒 {title}</h3>
      <Disclose />
      {groups.map((g) => (
        <div className="shop-group" key={g.id}>
          <div className="shop-group-name">{g.name}</div>
          <div className="shop-strip">
            {g.items.map((p) => (
              <button
                className="prod"
                key={p.id}
                onClick={() => {
                  track('shop_clicked', { stage: stage.key, group: g.id, id: p.id });
                  void openLink(p.url, 'shop');
                }}
              >
                <img src={p.thumb} alt="" loading="lazy" />
                <span className="prod-name">{p.name}</span>
                {p.price ? <span className="prod-price">{priceLabel(p.price)}</span> : null}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// 대가성 문구 — 상품 카드보다 먼저, 눈에 띄는 색 상자로 (맨 아래 작은 회색 글씨는 '고지 미흡')
function Disclose() {
  return (
    <p className="disclose" role="note">
      <b>[광고]</b> {SHOP_DISCLOSE}
    </p>
  );
}

function CardView({
  c,
  onGo,
  onDetail,
  onShare,
  focus = false,
}: {
  c: Card;
  onGo: (v: View) => void;
  onDetail: (id: string) => void;
  onShare?: (who: ShareWho, c: Card) => void;
  focus?: boolean;
}) {
  function run(a: Action) {
    if (a.kind === 'link') {
      track('gov_link_clicked', { url: a.url, title: c.title });
      void openLink(a.url);
    } else if (a.kind === 'detail') onDetail(a.id);
    else onGo(a.stage);
  }
  return (
    <div className={`card${c.tone ? ' ' + c.tone : ''}${focus ? ' focus' : ''}`}>
      {focus && <div className="focus-tag">💌 가족이 보내 준 혜택이에요</div>}
      <h3>{c.title}</h3>
      <div className="amount">
        {c.amount}
        {c.amountNote && <small>{c.amountNote}</small>}
      </div>
      {c.who && <p className="who">{c.who}</p>}
      <ul>
        {c.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <div className="actions">
        {c.actions.map((a, i) => (
          <button key={i} className={`btn${a.kind === 'link' && a.primary ? '' : ' ghost'}`} onClick={() => run(a)}>
            {a.kind === 'link' ? `${a.label} ↗` : a.kind === 'detail' ? (a.label ?? '자세히') : a.label}
          </button>
        ))}
      </div>
      {onShare && (
        <div className="card-share">
          <button onClick={() => onShare('toParent', c)}>💬 부모님께 보내기</button>
          <button onClick={() => onShare('toChild', c)}>🙋 자녀에게 부탁하기</button>
        </div>
      )}
    </div>
  );
}

function DetailSheet({ d, onClose }: { d: Detail; onClose: () => void }) {
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h3>{d.title}</h3>
          <button onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="sheet-body">
          {d.meta && <p className="meta">{d.meta}</p>}
          {d.blocks.map((b, i) => (
            <Block key={i} b={b} />
          ))}
          <p className="src">출처: {d.source}</p>
          <p className="src">금액과 조건은 바뀔 수 있으니 신청 전에 공식 사이트에서 한 번 더 확인하세요.</p>
        </div>
      </div>
    </div>
  );
}

function Block({ b }: { b: DetailBlock }) {
  if (b.kind === 'p') return <p>{b.text}</p>;
  if (b.kind === 'h') return <h4>{b.text}</h4>;
  if (b.kind === 'list')
    return (
      <ul>
        {b.items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    );
  // 표: 첫 칸을 제목으로, 나머지 칸은 '머리글: 값' 줄로 (폰 폭에 맞게)
  const header = b.header;
  return (
    <div className="tbl">
      {b.rows.map((r, i) => (
        <div className="row" key={i}>
          {header ? (
            <>
              <b>{r[0]}</b>
              {r.slice(1).map((v, j) => (
                <div className="cell" key={j}>
                  {header[j + 1] && <i>{header[j + 1]}</i>}
                  <span>{v}</span>
                </div>
              ))}
            </>
          ) : (
            <>
              <b>{r[0]}</b>
              <span>{r[1]}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function AdSlot() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return attachBanner(ref.current);
  }, []);
  if (!BANNER_AD_ID) return null;
  return <div className="ad-slot" ref={ref} />;
}

function Footer() {
  return (
    <footer className="foot">
      <p>{FOOTER.notice}</p>
      <p>{FOOTER.contact}</p>
      <p>자료 확인일: {useCheckedLabel()}</p>
    </footer>
  );
}

// 자세히 목록이 분야와 맞는지 개발 중 확인용 (빌드엔 영향 없음)
void DETAILS;
