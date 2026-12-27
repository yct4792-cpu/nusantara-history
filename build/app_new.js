const G = Object.fromEntries(GROUPS.map(g => [g.id, g]));
const D = Object.fromEntries(PER.map(d => [d.id, d]));
const col = d => G[d.g].c;
const gN = g => NB(g.n, g.en);
const pT = d => PN(d.n, d.en), dn = d => NB(d.n, d.en);
const CO = Object.fromEntries(COUNTRIES.map(c => [c.id, c]));
const EX = Object.fromEntries(EXT.map(c => [c.id, c]));
const cN = id => { const c = CO[id] || EX[id]; return c ? PN(c.n, c.en) : ''; };
const isNow = d => d.e == null;
const dSpan = d => span(d.s, d.e, d.approx, isNow(d));

// 君主
const RL = [];
for (const d of PER) (RUL[d.id] || []).forEach((r, k) => RL.push({i: RL.length, k, p: d.id, t: r[0], te: r[1], s: r[2], e: r[3], note: r[4], ne: r[5], ap: !!r[6], b: r[7], dd: r[8], q: r[0].split('（')[0]}));
const byPer = id => RL.filter(r => r.p === id);
const reign = r => r.s == null ? null : yrs(r.s, r.e);
const reignTxt = r => { const n = reign(r); return n == null ? '' : LANG === 'en' ? (n === 0 ? '<1 yr' : n + ' yrs') : (n === 0 ? '不足1年' : n + '年'); };
const short = t => t.replace(/（.*?）|\s*\(.*?\)/g, '');
const rT = r => PN(r.t, r.te), rS = r => short(rT(r));

// 现代领导人
const LDR = [];
for (const c of COUNTRIES) (LEADERS[c.id] || []).forEach((l, k) => LDR.push({i: LDR.length, k, c: c.id, t: l[0], te: l[1], role: l[2], erole: l[3], s: l[4], e: l[5], note: l[6], ne: l[7]}));
const lN = l => PN(l.t, l.te);
const lSpan = l => l.s === l.e ? String(l.s) : l.s + '—' + (l.e ?? T('今', 'now'));
const curL = c => LDR.filter(l => l.c === c && l.e == null);

// 事件、法律、人物、世界、故事
const EV = EVT.map((e, i) => ({i, s: e[0], e: e[1], t: e[2], te: e[3], p: e[4], c: e[5], d: e[6], de: e[7], pl: e[8]})).sort((a, b) => a.s - b.s || a.i - b.i);
const EVi = Object.fromEntries(EV.map(e => [e.i, e]));
const evYear = e => e.e ? span(e.s, e.e, e.s < -600) : fy(e.s, e.s < -500);
const eT = e => PN(e.t, e.te);
const cat = i => T(CATS[i], ECATS[i]);
const LW = LAWS.map((l, i) => ({i, y: l[0], t: l[1], en: l[2], c: l[3], p: l[4], d: l[5], de: l[6]}));
const lT = l => PN(l.t, l.en), lcat = i => T(LAWCATS[i], ELAWCATS[i]);
const PP = PEOPLE.map((h, i) => ({i, n: h[0], en: h[1], b: h[2], dd: h[3], c: h[4], p: h[5], d: h[6], de: h[7]}));
const hN = h => PN(h.n, h.en), hcat = i => T(PCATS[i], EPCATS[i]);
const WD = WORLD.map((w, i) => ({i, y: w[0], r: w[1], t: w[2], q: w[3], te: w[4]}));
const wreg = r => T(WREG[r], EWREG[r]);
const ST = STORIES.slice().sort((a, b) => a.y - b.y);
const STi = Object.fromEntries(ST.map(s => [s.id, s]));
const MD = window.MEDIA || [], GR = window.GRAPHS || [];
const byName = n => { const r = RL.find(x => x.t === n); if (r) return ['r', r]; const h = PP.find(x => x.n === n); if (h) return ['h', h]; const l = LDR.find(x => x.t === n); if (l) return ['p', l]; return null; };

// ===== 关系 =====
const RT = Object.fromEntries(RTYPES.map(t => [t.id, t]));
const RE = REL.map((r, i) => ({i, a: r[0], b: r[1], t: r[2], s: r[3], e: r[4], z: r[5], ze: r[6], d: r[7], de: r[8]}));
const nodeName = id => D[id] ? pT(D[id]) : cN(id);
const nodeXY = id => D[id] ? D[id].xy : EX[id].xy;
const rtN = t => T(RT[t].n, RT[t].en);
const reYears = r => r.s === r.e ? fy(r.s) : fy(r.s) + '—' + (r.e >= 2026 ? T('今', 'now') : fy(r.e).replace(/^约/, ''));
const reT = r => PN(r.z, r.ze);
const relOf = id => RE.filter(r => r.a === id || r.b === id);
// 每个政权在“两国关系”里算作哪一国
const PRIM = {angkor: 'kh', funan: 'kh', champa: 'vn', langkasuka: 'th', patani: 'th', lanxang: 'la', brunei: 'bn', sulu: 'ph', tumasik: 'sg', japan: null, asean: null, austro: null, konfront: 'id', revolusi: 'id', vnwars: 'vn', lanfang: 'id', bugis: 'id', sarawak: 'my', nborneo: 'my'};
const prim = id => EX[id] ? id : id in PRIM ? PRIM[id] : D[id].cc[0];
const OVR = {'straits|johor': ['sg|my'], 'straits|indies': ['my|id', 'sg|id'], 'tumasik|melaka': ['sg|my'], 'ayutthaya|patani': ['th|my'], 'chakri|patani': ['th|my'], 'chakri|indochina': ['th|la', 'th|kh'], 'm_my|m_sg': ['my|sg'], 'japan|chakri': ['th|my']};
const relPairs = r => OVR[r.a + '|' + r.b] || (prim(r.a) && prim(r.b) && prim(r.a) !== prim(r.b) ? [prim(r.a) + '|' + prim(r.b)] : []);
const pairRels = (x, y) => RE.filter(r => relPairs(r).some(p => p === x + '|' + y || p === y + '|' + x));
const pairInfo = (x, y) => PAIRS[x + '|' + y] || PAIRS[y + '|' + x];
const reRow = r => `<button type="button" class="row" style="--c:${RT[r.t].c}" data-rel="${r.i}"><span><span class="t">${NB(r.z, r.ze)}</span><span class="s"><span style="color:${RT[r.t].c}">●</span> ${esc(rtN(r.t))} · ${esc(nodeName(r.a))} ↔ ${esc(nodeName(r.b))}</span></span><span class="y"><b>${esc(reYears(r))}</b></span></button>`;
const reList = a => `<div class="rlist">${a.map(reRow).join('')}</div>`;

// 同期中国
const cnDyn = y => CN_DYN.filter(d => d[1] <= y && (d[2] ?? NOW + 1) > y);
const cnBox = (a, b) => {
  if (a < -2070) return '';
  const y = Math.round((a + b) / 2), ds = [...new Map([a, y, b].flatMap(cnDyn).map(d => [d[0], d])).values()];
  if (!ds.length) return '';
  return `<div class="cn"><div class="cnh">${T('同期中国', 'China at the time')}</div><div>${ds.map(d => `<a href="${wikiUrl('zh', d[0].replace(/（.*?）/, ''))}" target="_blank" rel="noopener">${esc(d[0])}</a><span class="small">（${esc(span(d[1], d[2], d[1] < -1000, d[2] == null))}）</span>`).join('、')}</div></div>`;
};
const worldIn = (a, b, n) => { const w = WD.filter(x => x.y >= a && x.y <= b); if (!n || w.length <= n) return w; const st = (w.length - 1) / (n - 1); return Array.from({length: n}, (_, k) => w[Math.round(k * st)]); };
const wItem = x => `<button type="button" class="wi" data-wl="${LANG === 'en' ? 'en' : 'zh'}" data-wt="${esc(LANG === 'en' ? x.te : x.q)}"><b>${esc(fy(x.y))}</b><span class="tag r${x.r}">${esc(wreg(x.r))}</span>${NB(x.t, x.te)}</button>`;
const worldBox = (a, b, n) => { const w = worldIn(a, b, n); return w.length ? `<h3>${T('同期中国与世界', 'China and the world at the time')}</h3><div class="wl">${w.map(wItem).join('')}</div>` : ''; };
