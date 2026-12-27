{
const NOW = new Date().getFullYear();
const TODAY = new Date().toISOString().slice(0, 10);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;
const EN = window.EN || {};
const IN_CLAUDE = /claude|anthropic/i.test(location.hostname) || location.protocol === 'about:' || location.protocol === 'blob:';

// ===== 语言：zh 中文 / bi 中英对照 / en English =====
let LANG = 'zh';
try { const s = localStorage.getItem('ns-lang'); if (['zh', 'bi', 'en'].includes(s)) LANG = s; } catch (e) {}
const T = (zh, en) => LANG === 'en' ? (en ?? zh) : zh;
const NB = (zh, en) => LANG === 'zh' || !en ? esc(zh) : LANG === 'en' ? esc(en) : esc(zh) + ` <span class="en">${esc(en)}</span>`;
const PN = (zh, en) => LANG === 'en' && en ? en : zh;
const DESC = (zh, en) => LANG === 'zh' || !en ? `<p>${esc(zh)}</p>` : LANG === 'en' ? `<p>${esc(en)}</p>` : `<p>${esc(zh)}</p><p class="enp">${esc(en)}</p>`;
const DT = (zh, en) => LANG === 'en' && en ? en : zh;

// 年份
const fy = (y, ap) => {
  if (y == null) return '—';
  if (LANG === 'en') { if (y <= -10000) return 'c. ' + (-y).toLocaleString('en') + ' BC'; return (ap ? 'c. ' : '') + (y < 0 ? (-y) + ' BC' : String(y)); }
  if (y <= -10000) return '约前' + (-y / 10000) + '万';
  return (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y));
};
const span = (s, e, ap, present) => {
  if (s == null && e == null) return T('年代不详', 'date unknown');
  const a = fy(s, ap), b = e == null ? (present ? T('今', 'present') : '—') : fy(e, ap && e < 0);
  return s === e ? a : a + '—' + b.replace(/^约|^c\. /, '');
};
const life = (b, d) => b == null && d == null ? T('不详', 'unknown') : b == null ? (LANG === 'en' ? 'd. ' + fy(d) : '卒于' + fy(d)) : d == null && b != null ? (LANG === 'en' ? 'b. ' + fy(b) : fy(b) + '年生') : fy(b) + '—' + fy(d);
const yrs = (s, e) => { if (s == null) return null; const t = e ?? NOW; return t - s - (s < 0 && t > 0 ? 1 : 0); };
const nYrs = n => LANG === 'en' ? (n >= 10000 ? 'c. ' + Math.round(n / 1000).toLocaleString('en') + ',000' : String(n)) + ' yrs' : (n >= 10000 ? '约' + Math.round(n / 10000) + '万' : String(n)) + '年';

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
// ===== 链接与“在弹窗里阅读” =====
const wikiUrl = (l, q) => `https://${l}.wikipedia.org/${l === 'zh' ? 'zh-cn' : 'wiki'}/Special:Search?search=${enc(q)}&go=Go`;
const brit = q => 'https://www.britannica.com/search?query=' + enc(q);
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + enc(q);
const links = (zh, en, extra) => `<div class="links">
<button type="button" class="rd" data-wl="zh" data-wt="${esc(zh)}">${T('在这里读中文维基', '中文维基 (in page)')}</button>
${en ? `<button type="button" class="rd" data-wl="en" data-wt="${esc(en)}">${T('在这里读英文维基', 'Read English Wikipedia here')}</button>` : ''}</div>
<div class="links small2"><a class="alt" href="${wikiUrl('zh', zh)}" target="_blank" rel="noopener">中文维基 ↗</a>${en ? `<a class="alt" href="${wikiUrl('en', en)}" target="_blank" rel="noopener">English Wikipedia ↗</a><a class="alt" href="${brit(en)}" target="_blank" rel="noopener">${T('大英百科', 'Britannica')} ↗</a><a class="alt" href="${ytSearch(en + ' history')}" target="_blank" rel="noopener">${T('YouTube 搜索', 'YouTube search')} ↗</a>` : ''}${extra || ''}</div>`;
const vidBlock = v => IN_CLAUDE
  ? `<div class="vid"><div class="vcap">▶ ${NB(v[4], v[2])}</div><div class="small">${esc(v[2])} · ${esc(v[3])}</div><a class="btn" href="https://www.youtube.com/watch?v=${esc(v[1])}" target="_blank" rel="noopener">${T('在 YouTube 观看', 'Watch on YouTube')} ↗</a></div>`
  : `<div class="vid"><div class="vcap">▶ ${NB(v[4], v[2])}</div><div class="vbox" data-vid="${esc(v[1])}"><button type="button" class="vplay">${T('点击播放视频', 'Play video')}</button></div><div class="small">${esc(v[2])} · ${esc(v[3])} · <a href="https://www.youtube.com/watch?v=${esc(v[1])}" target="_blank" rel="noopener">${T('在 YouTube 打开', 'Open on YouTube')} ↗</a></div></div>`;
const vids = (list, n) => list.length ? `<h3>${T('视频', 'Videos')}（${list.length}）</h3>${list.slice(0, n || 9).map(vidBlock).join('')}` : '';
const picBlock = (q, l) => q ? `<div class="pics" data-pq="${esc(q)}" data-pl="${l || 'en'}"></div>` : '';

const wcache = new Map();
const wfetch = async url => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(url, {signal: c.signal}); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(t); } };
const api = l => `https://${l}.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*`;
const resolveTitle = async (l, q) => {
  const k = 't|' + l + '|' + q; if (wcache.has(k)) return wcache.get(k);
  let j = await wfetch(api(l) + '&action=query&redirects=1&titles=' + enc(q));
  const p = j.query && j.query.pages && j.query.pages[0];
  let title = p && !p.missing && !p.invalid ? p.title : null;
  if (!title) { j = await wfetch(api(l) + '&action=query&list=search&srlimit=1&srsearch=' + enc(q)); title = j.query && j.query.search && j.query.search[0] && j.query.search[0].title; }
  wcache.set(k, title || null); return title || null;
};
const SKIPNS = /^(File|Special|Help|Wikipedia|Category|Template|Portal|Talk|User|Module|Draft|文件|特殊|帮助|分类|模板|主题|讨论|用户)[:：]/i;
const cleanHtml = (html, l) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,noscript,.mw-editsection,.navbox,.vertical-navbox,.sistersitebox,.metadata,.ambox,.mbox-small,sup.reference,.mw-references-wrap,.reflist,.references,.mw-empty-elt,.noprint,.portalbox,.authority-control').forEach(n => n.remove());
  doc.querySelectorAll('*').forEach(n => { for (const a of [...n.attributes]) { const nm = a.name.toLowerCase(); if (nm.startsWith('on') || nm === 'style' || nm === 'srcset' || nm === 'id') n.removeAttribute(a.name); } });
  doc.querySelectorAll('img').forEach(im => { let s = im.getAttribute('src') || ''; if (s.startsWith('//')) s = 'https:' + s; if (!/^https:\/\/upload\.wikimedia\.org\//.test(s)) { im.remove(); return; } im.setAttribute('src', s); im.setAttribute('loading', 'lazy'); im.removeAttribute('width'); im.removeAttribute('height'); });
  doc.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || '';
    let t = ''; try { t = h.startsWith('/wiki/') ? decodeURIComponent(h.slice(6).split('#')[0]).replace(/_/g, ' ') : ''; } catch (e) { t = ''; }
    if (t && !SKIPNS.test(t)) { a.setAttribute('data-wl', l); a.setAttribute('data-wt', t); a.setAttribute('href', '#'); a.setAttribute('class', 'wl'); }
    else if (/^https?:\/\//.test(h)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
    else a.removeAttribute('href'); });
  doc.querySelectorAll('table').forEach(t => { const w = doc.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.appendChild(t); });
  return doc.body.innerHTML;
};
const loadArticle = async (l, q) => {
  const title = await resolveTitle(l, q); if (!title) throw new Error('notfound');
  const k = 'a|' + l + '|' + title; if (wcache.has(k)) return wcache.get(k);
  const j = await wfetch(api(l) + '&action=parse&prop=text&redirects=1&disableeditsection=1&disablelimitreport=1' + (l === 'zh' ? '&variant=zh-cn&uselang=zh-cn' : '') + '&page=' + enc(title));
  if (!j.parse) throw new Error('parse');
  const res = {title: j.parse.title, html: cleanHtml(j.parse.text, l)}; wcache.set(k, res); return res;
};
const BADIMG = /flag|icon|logo|symbol|commons-|wiki|coat of arms|seal of|locator|signature|question|edit-|ambox|crystal|portal|disambig|\.svg/i;
const loadPics = async box => {
  const q = box.dataset.pq, l = box.dataset.pl || 'en';
  try {
    const title = await resolveTitle(l, q); if (!title) { box.remove(); return; }
    const j = await wfetch(api(l) + '&action=query&redirects=1&generator=images&gimlimit=40&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&titles=' + enc(title));
    const ps = ((j.query && j.query.pages) || []).filter(p => p.imageinfo && /jpeg|png|webp/.test(p.imageinfo[0].mime) && !BADIMG.test(p.title)).slice(0, 10);
    if (!ps.length) { box.remove(); return; }
    box.innerHTML = `<h3>${T('图片（来自维基共享资源）', 'Pictures (Wikimedia Commons)')}</h3><div class="gal">${ps.map(p => { const ii = p.imageinfo[0], cap = p.title.replace(/^(File|文件):/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' ');
      return `<button type="button" class="gimg" data-img="${esc(ii.url)}" data-imgt="${esc(cap)}" data-imgp="${esc(ii.descriptionurl)}"><img src="${esc(ii.thumburl)}" alt="${esc(cap)}" loading="lazy"></button>`; }).join('')}</div><p class="small">${T('点图片可放大。图片版权归各自作者，放大后可点开查看许可。', 'Tap a picture to enlarge. Each picture belongs to its author; open the file page for its licence.')}</p>`;
    box.querySelectorAll('img').forEach(im => { im.onerror = () => im.parentElement.remove(); });
  } catch (e) { box.remove(); }
};

// ===== 主题 =====
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? T('浅色', 'Light') : T('深色', 'Dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('ns-theme', dark ? 'dark' : 'light'); } catch (e) {}
};
let dark0 = false; try { dark0 = localStorage.getItem('ns-theme') === 'dark'; } catch (e) {}
setTheme(dark0);
$('themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

// ===== 标签 =====
const VIEWS = [...$('tabs').children].map(b => b.dataset.v);
let curView = 'overview', gw = 0;
const show = v => {
  if (!VIEWS.includes(v)) v = 'overview';
  curView = v;
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) { const on = b.dataset.v === v; b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
  if (v === 'timeline') { gw = 0; drawGantt(); }
  if (v === 'map') drawMap();
  if (v === 'net') drawNet();
  if (v === 'graphs') drawGraph();
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; location.hash = b.dataset.v; window.scrollTo({top: 0}); };
addEventListener('hashchange', () => show(location.hash.slice(1)));

const applyStatic = () => {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-en]').forEach(el => { if (el.dataset.zh == null) el.dataset.zh = el.textContent; el.textContent = LANG === 'en' ? el.dataset.en : el.dataset.zh; });
  document.querySelectorAll('[data-ph-en]').forEach(el => { if (el.dataset.phZh == null) el.dataset.phZh = el.placeholder; el.placeholder = LANG === 'en' ? el.dataset.phEn : el.dataset.phZh; });
  document.title = T('Nusantara 东南亚关系全史', 'Nusantara: Southeast Asia and Its Ties');
  for (const b of $('langs').children) b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
};

// ===== 总览 =====
const drawOverview = () => {
  const SL = [[PER.length, '个时期与政权', 'periods & states'], [RE.length, '条历史关系', 'historical ties'], [55, '组两国关系', 'country pairs'], [EV.length, '件大事', 'events'], [RL.length, '位君主首领', 'rulers'], [LDR.length, '位现代领导人', 'modern leaders'], [ST.length, '个故事', 'stories'], [PL.length, '组古今地名', 'old place names']];
  $('stats').innerHTML = SL.map(([a, z, e]) => `<div class="stat"><b>${a}</b><span>${T(z, e)}</span></div>`).join('');
  $('keyties').innerHTML = [['id', 'my'], ['my', 'sg'], ['my', 'th'], ['my', 'bn'], ['my', 'ph'], ['id', 'tl'], ['th', 'kh'], ['vn', 'kh'], ['id', 'sg'], ['th', 'mm']].map(([a, b]) => `<button type="button" class="chip" data-pair="${a}|${b}">${esc(cN(a))} ↔ ${esc(cN(b))}</button>`).join('');
  $('today').innerHTML = `<h3>${T('今日十一国', 'The eleven states today')}</h3><div class="facts">${COUNTRIES.map(c => `<div><span><button type="button" class="lnk" data-d="m_${c.id}">${esc(cN(c.id))}</button></span>${curL(c.id).map(l => `<button type="button" class="lnk plain" data-p="${l.i}">${esc(lN(l))}</button><span class="role">${esc(PN(l.role, l.erole))}</span>`).join('')}</div>`).join('')}</div><p class="small">${T('现任人选核对于2026年12月27日，之后可能变化。君主国另有国王（泰国、柬埔寨、马来西亚最高元首）。', 'Office-holders checked on 27 December 2026. Thailand, Cambodia and Malaysia also have monarchs.')}</p>`;
  $('groups').innerHTML = GROUPS.map(g => { const ds = PER.filter(d => d.g === g.id);
    return `<div class="gcard" style="--c:${g.c}"><h4>${gN(g)}</h4><div class="chips">${ds.map(d => `<button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button>`).join('')}</div></div>`; }).join('');
  $('ovStories').innerHTML = ST.map(s => `<button type="button" class="chip" data-s="${s.id}">${esc(fy(s.y, s.y < 0))} ${esc(PN(s.zh, s.en))}</button>`).join('');
};

// ===== 关系网 =====
const ERAS = [['全部', 'All', -9999, 9999], ['600年以前', 'Before 600', -9999, 599], ['600—1280', '600–1280', 600, 1279], ['1280—1500', '1280–1500', 1280, 1499], ['1500—1800', '1500–1800', 1500, 1799], ['1800—1945', '1800–1945', 1800, 1944], ['1945—今', '1945–today', 1945, 9999]];
let nEra = 3, nOff = new Set(), nSel = '', nvb = null;
const K = GEO.k, PX = (lon, lat) => [(lon - GEO.minLon) * K * 30, (GEO.maxLat - lat) * 30];
const base = fill => Object.entries(GEO.p).map(([k, d]) => `<path d="${d}" class="land" data-n="${k}"${fill && fill[k] ? ` style="fill:${fill[k]};fill-opacity:.5"` : ''}/>`).join('');
const svgOpen = (v, cls) => `<svg class="${cls}" viewBox="${v.join(' ')}" xmlns="http://www.w3.org/2000/svg" role="img">`;
const netRels = () => { const [, , a, b] = ERAS[nEra]; return RE.filter(r => !nOff.has(r.t) && r.s <= b && r.e >= a); };
const netHome = () => { const [w, h] = PX(133, -11); return [0, 0, w, h]; };
const netName = id => { if (!D[id]) return cN(id); const s = pT(D[id]).replace(/\s*[（(].*?[）)]/g, ''), t = s.replace(/(苏丹国|王朝|诸王国|王国| Sultanate| [Dd]ynasty| Kingdom)$/, ''); return t.length > 1 ? t : s; };
const fitter = (u, taken) => (x, y, txt, size, mid) => { const w = [...String(txt)].reduce((t, c) => t + (c.charCodeAt(0) > 255 ? 1 : .58), 0) * size * u, hh = size * 1.15 * u;
  const r = [mid ? x - w / 2 : x, y - hh * .85, mid ? x + w / 2 : x + w, y + hh * .25];
  if (taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) return false; taken.push(r); return true; };
const drawNet = () => {
  $('netEras').innerHTML = ERAS.map((e, i) => `<button type="button" class="chip${i === nEra ? ' sel' : ''}" data-ne="${i}" aria-pressed="${i === nEra}">${esc(T(e[0], e[1]))}</button>`).join('');
  $('netTypes').innerHTML = RTYPES.map(t => `<button type="button" class="chip tchip${nOff.has(t.id) ? ' off' : ''}" style="--c:${t.c}" data-nt="${t.id}" aria-pressed="${!nOff.has(t.id)}">${esc(rtN(t.id))}</button>`).join('');
  const rels = netRels(), ids = [...new Set(rels.flatMap(r => [r.a, r.b]))];
  if (nSel && !ids.includes(nSel)) nSel = '';
  const box = $('netBox'), W = box.clientWidth || 340; nvb = nvb || netHome(); const u = nvb[2] / W;
  const deg = {}; for (const r of rels) { deg[r.a] = (deg[r.a] || 0) + 1; deg[r.b] = (deg[r.b] || 0) + 1; }
  const P = {}; for (const id of ids) P[id] = PX(...nodeXY(id));
  const O = Object.fromEntries(ids.map(id => [id, P[id].slice()]));
  // 把挤在一起的节点推开
  for (let it = 0; it < 60; it++) for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = P[ids[i]], b = P[ids[j]]; let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); const min = 17 * u;
    if (d < min) { if (d < .01) { dx = Math.cos(i + j); dy = Math.sin(i + j); d = 1; } const m = (min - d) / 2 / d; a[0] -= dx * m; a[1] -= dy * m; b[0] += dx * m; b[1] += dy * m; } }
  let s = svgOpen(nvb, 'map') + base();
  const pairN = {};
  const near = r => !nSel || r.a === nSel || r.b === nSel;
  for (const r of rels.slice().sort((a, b) => near(a) - near(b))) {
    const [x1, y1] = P[r.a], [x2, y2] = P[r.b], key = [r.a, r.b].sort().join('|'), k = pairN[key] = (pairN[key] || 0) + 1;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, sign = r.a < r.b ? 1 : -1, off = sign * (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.min(len * .13, 26 * u);
    const d = `M${x1.toFixed(0)},${y1.toFixed(0)}Q${((x1 + x2) / 2 - dy / len * off).toFixed(0)},${((y1 + y2) / 2 + dx / len * off).toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}`;
    s += `<g class="rline${near(r) ? '' : ' dim'}" data-rel="${r.i}"><path d="${d}" fill="none" stroke="transparent" stroke-width="${(11 * u).toFixed(1)}"/><path d="${d}" fill="none" stroke="${RT[r.t].c}" stroke-width="${((nSel && near(r) ? 3 : 1.8) * u).toFixed(1)}"${r.t === 'trade' || r.t === 'rel' ? ` stroke-dasharray="${(6 * u).toFixed(1)} ${(3 * u).toFixed(1)}"` : ''}/></g>`;
  }
  const taken = ids.map(id => { const [x, y] = P[id], r = 6 * u; return [x - r, y - r, x + r, y + r]; }), fit = fitter(u, taken);
  for (const id of ids.slice().sort((a, b) => (b === nSel) - (a === nSel) || deg[b] - deg[a])) {
    const [x, y] = P[id], rad = Math.min(8, 3.5 + Math.sqrt(deg[id])) * u, on = !nSel || id === nSel || rels.some(r => near(r) && (r.a === id || r.b === id));
    const name = netName(id), c = D[id] ? col(D[id]) : EX[id].c;
    let t = '';
    for (const [lx, ly, mid] of [[x, y + rad + 11 * u, true], [x, y - rad - 3 * u, true], [x + rad + 2 * u, y + 4 * u, false]]) if (on && fit(lx, ly, name, 11.5, mid)) { t = `<text x="${lx.toFixed(0)}" y="${ly.toFixed(0)}" class="mlab" style="font-size:${(11.5 * u).toFixed(1)}px;stroke-width:${(3 * u).toFixed(1)}px"${mid ? ' text-anchor="middle"' : ''}>${esc(name)}</text>`; break; }
    s += `<g class="mpin${on ? '' : ' dim'}" data-nn="${id}" role="button" tabindex="0" aria-label="${esc(name)}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(12 * u).toFixed(1)}" fill="transparent"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(1)}" fill="${c}" stroke="${id === nSel ? '#111' : '#fff'}" stroke-width="${((id === nSel ? 2.6 : 1.3) * u).toFixed(1)}"/>${t}</g>`;
  }
  box.innerHTML = s + '</svg>';
  const list = rels.filter(near);
  $('netInfo').innerHTML = `${nSel ? `<div class="minfo" style="--c:${D[nSel] ? col(D[nSel]) : EX[nSel].c}"><h4>${esc(nodeName(nSel))}</h4><div class="chips">${D[nSel] ? `<button type="button" class="chip" data-d="${nSel}">${T('看详细介绍', 'Read about it')}</button>` : ''}<button type="button" class="chip" data-nclear="1">${T('取消选择', 'Clear selection')}</button></div></div>` : ''}<div class="count">${T(`${list.length} 条关系`, `${list.length} ties`)}</div>${reList(list)}`;
};
$('netEras').onclick = e => { const b = e.target.closest('[data-ne]'); if (!b) return; nEra = +b.dataset.ne; nSel = ''; drawNet(); };
$('netTypes').onclick = e => { const b = e.target.closest('[data-nt]'); if (!b) return; const t = b.dataset.nt; nOff.has(t) ? nOff.delete(t) : nOff.add(t); drawNet(); };
$('netInfo').addEventListener('click', e => { if (e.target.closest('[data-nclear]')) { nSel = ''; drawNet(); } });
const selNode = id => { nSel = nSel === id ? '' : id; drawNet(); };
$('netBox').addEventListener('click', e => { const g = e.target.closest('[data-nn]'); if (g) selNode(g.dataset.nn); });
$('netBox').addEventListener('keydown', e => { const g = e.target.closest('[data-nn]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selNode(g.dataset.nn); } });
const zoomer = (box, get, set, home, redraw) => {
  const clamp = v => { const h = home(); v[0] = Math.max(-60, Math.min(h[0] + h[2] - v[2] + 60, v[0])); v[1] = Math.max(-60, Math.min(h[1] + h[3] - v[3] + 60, v[1])); return v; };
  let drag = null, moved = false;
  box.addEventListener('pointerdown', e => { const v = get(); moved = false; if (!v || v[2] >= home()[2]) return; drag = {x: e.clientX, y: e.clientY, v: v.slice(), k: v[2] / box.clientWidth, id: e.pointerId}; });
  box.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 8) return; if (!moved) { moved = true; box.setPointerCapture(drag.id); box.style.touchAction = 'none'; }
    const v = clamp([drag.v[0] - dx * drag.k, drag.v[1] - dy * drag.k, drag.v[2], drag.v[3]]); set(v); box.querySelector('svg').setAttribute('viewBox', v.join(' ')); });
  const end = () => { if (drag && moved) redraw(); drag = null; box.style.touchAction = ''; }; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  return f => { const h = home(), [x, y, w, hh] = get() || h, nw = Math.min(h[2], Math.max(220, w * f)), nh = nw * h[3] / h[2]; set(nw >= h[2] ? h.slice() : clamp([x + w / 2 - nw / 2, y + hh / 2 - nh / 2, nw, nh])); redraw(); };
};
const zNet = zoomer($('netBox'), () => nvb, v => nvb = v, netHome, () => drawNet());
$('nIn').onclick = () => zNet(.6); $('nOut').onclick = () => zNet(1 / .6); $('nReset').onclick = () => { nvb = netHome(); drawNet(); };

// ===== 两国关系 =====
let pA = 'id', pB = 'my';
const pairHtml = (a, b) => { const info = pairInfo(a, b), rs = pairRels(a, b);
  return `${info ? DESC(info[0], info[1]) : ''}<h3>${T('历史上的往来', 'Ties through history')}（${rs.length}）</h3>${rs.length ? reList(rs) : `<p class="small">${T('本页没有收录两国前身之间的直接往来。', 'No direct ties between their predecessors are listed here.')}</p>`}`; };
const drawPairs = () => {
  const opts = sel => COUNTRIES.map(c => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${esc(cN(c.id))}</option>`).join('');
  $('pA').innerHTML = opts(pA); $('pB').innerHTML = opts(pB);
  $('pairBody').innerHTML = pA === pB ? `<p class="small">${T('请选两个不同的国家。', 'Pick two different countries.')}</p>` : `<h3>${esc(cN(pA))} ↔ ${esc(cN(pB))}</h3>${pairHtml(pA, pB)}`;
  const n = COUNTRIES.map(a => COUNTRIES.map(b => a.id === b.id ? 0 : pairRels(a.id, b.id).length)), max = Math.max(...n.flat());
  $('matrix').innerHTML = `<thead><tr><th></th>${COUNTRIES.map(c => `<th><span class="vt">${esc(cN(c.id))}</span></th>`).join('')}</tr></thead><tbody>${COUNTRIES.map((a, i) => `<tr><th>${esc(cN(a.id))}</th>${COUNTRIES.map((b, j) => a.id === b.id ? '<td class="self"></td>' : `<td><button type="button" data-pair="${a.id}|${b.id}" style="background:rgba(11,111,128,${(n[i][j] ? .15 + .75 * n[i][j] / max : 0).toFixed(2)});color:${n[i][j] / max > .45 ? '#fff' : 'inherit'}" aria-label="${esc(cN(a.id) + ' ' + cN(b.id))}">${n[i][j] || '·'}</button></td>`).join('')}</tr>`).join('')}</tbody>`;
};
$('pA').onchange = e => { pA = e.target.value; drawPairs(); }; $('pB').onchange = e => { pB = e.target.value; drawPairs(); };

// ===== 时间轴 =====
const SEG = [[-3000, 0, .06], [0, 600, .35], [600, 1280, .75], [1280, 1600, 1.6], [1600, 1945, 1], [1945, NOW + 1, 4]];
const Y = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
let gReg = 'my';
const TICKS = [-3000, 0, 300, 600, 800, 1000, 1200, 1280, 1400, 1500, 1600, 1700, 1800, 1900, 1945, 1975, 2000];
const inGantt = d => d.id !== 'prehist' && !['japan', 'revolusi', 'vnwars', 'konfront', 'asean'].includes(d.id);
const drawGantt = () => {
  $('gRegs').innerHTML = [{id: '', n: '全部', en: 'All'}, ...REGIONS].map(r => `<button type="button" class="chip${r.id === gReg ? ' sel' : ''}" data-gr="${r.id}" aria-pressed="${r.id === gReg}">${esc(PN(r.n, r.en))}</button>`).join('');
  // 单看一个地区时，把有直接往来的地区排在一起看
  const near = {'': REGIONS.map(r => r.id), mm: ['mm', 'th'], th: ['th', 'mm', 'kh', 'my'], kh: ['kh', 'th', 'vn'], vn: ['vn', 'kh'], my: ['my', 'sm', 'th'], sm: ['sm', 'my', 'jv'], jv: ['jv', 'sm', 'ei'], bo: ['bo', 'my', 'ph'], ei: ['ei', 'jv', 'bo'], ph: ['ph', 'bo']}[gReg];
  const lanes = [];
  for (const rg of near) { const R = REGIONS.find(r => r.id === rg), cols = [];
    for (const d of PER.filter(d => d.rg === rg && inGantt(d)).sort((a, b) => a.s - b.s)) { const top = Y(d.s), bot = Math.max(top + 17, Y(d.e ?? NOW + 1)); let c = cols.find(x => x.bot <= top + .5); if (!c) { c = {bot: 0, ds: []}; cols.push(c); } c.bot = bot; c.ds.push(d); }
    cols.forEach((c, k) => lanes.push({n: k ? null : PN(R.n, R.en), w: cols.length, ds: c.ds})); }
  const g = $('gantt'), ax = 50; g.style.minWidth = (ax + lanes.length * 58) + 'px'; const W = g.clientWidth; if (!W) return; gw = W;
  const lw = (W - ax) / lanes.length, top0 = 34, H = Y(NOW + 1) + top0 + 24;
  g.style.height = H + 'px';
  let h = lanes.map((l, k) => l.n ? `<div class="lh" style="left:${(ax + k * lw).toFixed(1)}px;width:${(l.w * lw - 3).toFixed(1)}px">${esc(l.n)}</div>` : '').join('');
  h += TICKS.map(t => `<div class="tick" style="top:${(Y(t) + top0).toFixed(1)}px"><span>${esc(fy(t))}</span></div>`).join('');
  lanes.forEach((l, k) => { for (const d of l.ds) {
    const top = Y(d.s) + top0, ht = Math.max(16, Y(d.e ?? NOW + 1) + top0 - top), tiny = ht < 36;
    h += `<button type="button" class="bar${d.period ? ' period' : ''}${tiny ? ' tiny' : ''}" data-d="${d.id}" style="top:${top.toFixed(1)}px;height:${ht.toFixed(1)}px;left:${(ax + k * lw).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px;background-color:${col(d)}" aria-label="${esc(pT(d) + ' ' + dSpan(d))}"><b>${esc(pT(d))}</b>${tiny ? '' : esc(dSpan(d))}</button>`; } });
  g.innerHTML = h;
};
$('gRegs').onclick = e => { const b = e.target.closest('[data-gr]'); if (!b) return; gReg = b.dataset.gr; drawGantt(); };
let gwl = 0; new ResizeObserver(() => { const w = $('gantt').parentElement.clientWidth; if (w && w !== gwl && $('v-timeline').classList.contains('on')) { gwl = w; drawGantt(); } }).observe($('gantt').parentElement);

// ===== 王国 =====
const drawPeriods = () => { const rg = $('prg').value;
  $('perList').innerHTML = GROUPS.map(g => { const ds = PER.filter(d => d.g === g.id && (!rg || d.cc.includes(rg))); return ds.length ? `<div class="ghead" style="--c:${g.c}">${gN(g)}</div><div class="dgrid">${ds.map(d => { const nr = byPer(d.id).length, nt = relOf(d.id).length;
    return `<button type="button" class="dcard" style="--c:${col(d)}" data-d="${d.id}"><h4>${dn(d)}</h4><div class="yr">${esc(dSpan(d))}</div><div class="meta">${esc(PN(d.cap, d.ecap))}${nt ? T(` · ${nt}条关系`, ` · ${nt} ties`) : ''}${nr ? T(` · ${nr}位君主`, ` · ${nr} rulers`) : ''}</div></button>`; }).join('')}</div>` : ''; }).join(''); };
$('prg').addEventListener('input', drawPeriods);

// ===== 君主 =====
const rRow = r => `<button type="button" class="row" style="--c:${col(D[r.p])}" data-r="${r.i}"><span><span class="t">${NB(r.t, r.te)}</span><span class="s">${esc(PN(r.note, r.ne))}</span></span><span class="y"><b>${esc(span(r.s, r.e, r.ap, r.e == null))}</b>${esc(reignTxt(r))}</span></button>`;
const drawRulers = () => {
  const q = $('rq').value.trim().toLowerCase(), k = $('rk').value;
  const list = RL.filter(r => (!k || D[r.p].cc.includes(k)) && (!q || [r.t, r.te, r.note, r.ne, D[r.p].n, D[r.p].en].join(' ').toLowerCase().includes(q)));
  $('rcount').textContent = T(`共 ${list.length} 位`, `${list.length} rulers`);
  let h = '', cur = '';
  for (const r of list) { if (r.p !== cur) { if (cur) h += '</div>'; cur = r.p; const d = D[cur]; h += `<div class="ghead" style="--c:${col(d)}">${dn(d)}<span class="small">${esc(dSpan(d))}</span></div><div class="rlist">`; } h += rRow(r); }
  if (cur) h += '</div>';
  $('rulerList').innerHTML = h || `<p class="small">${T('没有找到匹配的君主。', 'No matching rulers.')}</p>`;
};
for (const id of ['rq', 'rk']) $(id).addEventListener('input', drawRulers);

// ===== 现代领导人 =====
let lc = 'id';
const ldRow = l => `<button type="button" class="row" style="--c:${CO[l.c].c}" data-p="${l.i}"><span><span class="t">${NB(l.t, l.te)}</span><span class="s">${esc(PN(l.role, l.erole))} · ${esc(PN(l.note, l.ne))}</span></span><span class="y"><b>${esc(lSpan(l))}</b></span></button>`;
const drawLeaders = () => {
  const P0 = 1945, P1 = NOW + 1;
  $('band').innerHTML = COUNTRIES.map(c => `<div class="bandrow"><span>${esc(cN(c.id))}</span><div class="pband">${LDR.filter(l => l.c === c.id && (l.e ?? NOW) >= P0).map((l, k) => { const a = Math.max(P0, l.s), b = l.e == null ? P1 : Math.max(l.e, a + .6);
    return `<button type="button" data-p="${l.i}" title="${esc(lN(l))}" aria-label="${esc(lN(l) + ' ' + lSpan(l))}" style="left:${((a - P0) / (P1 - P0) * 100).toFixed(2)}%;width:${((b - a) / (P1 - P0) * 100).toFixed(2)}%;background:${c.c};opacity:${k % 2 ? .55 : 1}"></button>`; }).join('')}</div></div>`).join('') + `<div class="bandrow"><span></span><div class="paxis">${[1945, 1965, 1985, 2005].map(y => `<span style="left:${((y - P0) / (P1 - P0) * 100).toFixed(1)}%">${y}</span>`).join('')}</div></div>`;
  $('lcs').innerHTML = COUNTRIES.map(c => `<button type="button" class="chip${c.id === lc ? ' sel' : ''}" data-lc="${c.id}" aria-pressed="${c.id === lc}">${esc(cN(c.id))}</button>`).join('');
  $('ldList').innerHTML = `<div class="rlist">${LDR.filter(l => l.c === lc).map(ldRow).join('')}</div>`;
};
$('lcs').onclick = e => { const b = e.target.closest('[data-lc]'); if (!b) return; lc = b.dataset.lc; drawLeaders(); };

// ===== 大事 =====
let ec = -1;
const drawEventTab = () => { const v = $('eg').value;
  $('eg').innerHTML = `<option value="">${T('全部国家', 'All countries')}</option>` + COUNTRIES.map(c => `<option value="${c.id}">${esc(cN(c.id))}</option>`).join(''); $('eg').value = v;
  $('ecats').innerHTML = [-1, ...CATS.keys()].map(i => `<button type="button" class="chip${i === ec ? ' sel' : ''}" data-ec="${i}" aria-pressed="${i === ec}">${i < 0 ? T('全部类别', 'All types') : esc(cat(i))}</button>`).join(''); drawEvents(); };
const evBtn = e => `<button type="button" class="ev" style="--c:${col(D[e.p])}" data-e="${e.i}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(cat(e.c))}</span><span class="tag">${esc(pT(D[e.p]))}</span></div><div class="tt">${NB(e.t, e.te)}</div><div class="ds">${esc(PN(e.d, e.de))}</div></button>`;
const drawEvents = () => { const q = $('eq').value.trim().toLowerCase(), k = $('eg').value;
  const list = EV.filter(e => (ec < 0 || e.c === ec) && (!k || D[e.p].cc.includes(k)) && (!q || [e.t, e.te, e.d, e.de].join(' ').toLowerCase().includes(q)));
  $('ecount').textContent = T(`共 ${list.length} 件`, `${list.length} events`);
  $('evList').innerHTML = list.map(evBtn).join(''); };
$('ecats').onclick = e => { const b = e.target.closest('[data-ec]'); if (!b) return; ec = +b.dataset.ec; drawEventTab(); };
for (const id of ['eq', 'eg']) $(id).addEventListener('input', drawEvents);

// ===== 故事与视频 =====
const drawStories = () => {
  $('storyList').innerHTML = `<div class="dgrid">${ST.map(s => `<button type="button" class="dcard" style="--c:${col(D[s.p])}" data-s="${s.id}"><h4>${NB(s.zh, s.en)}</h4><div class="yr">${esc(fy(s.y, s.y < 0))} · ${esc(pT(D[s.p]))}${s.legend ? ` <span class="tag lg">${T('传说', 'legend')}</span>` : ''}</div><div class="meta">${esc(PN(s.tzh, s.ten).slice(0, LANG === 'en' ? 110 : 52))}…</div></button>`).join('')}</div>`;
  $('videoList').innerHTML = MD.map(vidBlock).join('');
};

// ===== 王系图 =====
let gi = 0;
const drawGraph = () => {
  const g = GR[gi], CW = 172, RH = 92, BW = 150, BH = 46;
  $('graphPick').innerHTML = GR.map((x, i) => `<button type="button" class="chip${i === gi ? ' sel' : ''}" data-gi="${i}" aria-pressed="${i === gi}">${esc(PN(x.zh, x.en))}</button>`).join('');
  const N = Object.fromEntries(g.nodes.map(n => [n.id, n]));
  const cx = n => n.x * CW + BW / 2 + 8, cy = n => n.y * RH + BH / 2 + 10;
  const W = Math.max(...g.nodes.map(n => n.x)) * CW + BW + 16, H = Math.max(...g.nodes.map(n => n.y)) * RH + BH + 24;
  let s = `<svg class="gsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">`, lab = '';
  for (const e of g.edges) { const a = N[e.a], b = N[e.b], ax = cx(a), ay = cy(a), bx = cx(b), by = cy(b);
    const st = e.t === 'spouse' ? 'stroke="#db2777" stroke-width="2.5"' : e.t === 'succ' ? 'stroke="#2563eb" stroke-width="2" stroke-dasharray="6 4"' : 'stroke="#78716c" stroke-width="2"';
    if (a.y === b.y) s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" ${st}/>`;
    else { const y1 = ay + (by > ay ? BH / 2 : -BH / 2), y2 = by + (by > ay ? -BH / 2 : BH / 2), m = (y1 + y2) / 2; s += `<path d="M${ax},${y1} C${ax},${m} ${bx},${m} ${bx},${y2}" fill="none" ${st}/>`; }
    const t = PN(e.zh, e.en); if (t) lab += `<text class="el" x="${(ax + bx) / 2}" y="${(ay + by) / 2 + 4}" text-anchor="middle" fill="var(--ink2)">${esc(t)}</text>`; }
  const fitT = (t, size) => { const w = [...String(t)].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : .56), 0) * size; return w > BW - 8 ? ` textLength="${BW - 8}" lengthAdjust="spacingAndGlyphs"` : ''; };
  for (const n of g.nodes) { const x = cx(n) - BW / 2, y = cy(n) - BH / 2, nm = PN(n.zh, n.en), sub = PN(n.szh, n.sen), hit = byName(n.zh);
    s += `<g ${hit ? `class="gn" data-${hit[0]}="${hit[1].i}" role="button" tabindex="0"` : `class="gn" data-wt="${esc(PN(n.zh, n.en))}" data-wl="${LANG === 'en' ? 'en' : 'zh'}" role="button" tabindex="0"`}><rect class="gbx${n.k === 'm' ? ' km' : ''}" x="${x}" y="${y}" width="${BW}" height="${BH}" rx="9"/><text class="nl" x="${cx(n)}" y="${y + (sub ? 20 : 29)}" text-anchor="middle"${fitT(nm, 14)}>${esc(nm)}</text>${sub ? `<text class="ns" x="${cx(n)}" y="${y + 36}" text-anchor="middle"${fitT(sub, 11)}>${esc(sub)}</text>` : ''}</g>`; }
  $('graphBox').innerHTML = s + lab + '</svg>';
  $('graphNote').innerHTML = `${DESC(g.dzh, g.den)}<p class="small">${T('粉线：联姻；灰线：亲子；蓝虚线：继承或传承。金框是君主或领导人。', 'Pink: marriage. Grey: parent and child. Blue dashes: succession. Gold boxes: rulers or leaders.')}</p>`;
};
$('graphPick').onclick = e => { const b = e.target.closest('[data-gi]'); if (!b) return; gi = +b.dataset.gi; drawGraph(); };

// ===== 地图 =====
const MODERN = [['曼谷', 'Bangkok', 100.5, 13.75], ['河内', 'Hanoi', 105.85, 21.03], ['吉隆坡', 'Kuala Lumpur', 101.69, 3.14], ['新加坡', 'Singapore', 103.85, 1.29], ['雅加达', 'Jakarta', 106.83, -6.18], ['马尼拉', 'Manila', 120.98, 14.6], ['金边', 'Phnom Penh', 104.92, 11.56], ['仰光', 'Yangon', 96.16, 16.8], ['帝力', 'Dili', 125.57, -8.56], ['广州', 'Guangzhou', 113.26, 23.13], ['泗水', 'Surabaya', 112.75, -7.25], ['达沃', 'Davao', 125.6, 7.07]];
let mapI = 3, showModern = true, mvb = null;
const mapHome = () => [0, 0, GEO.w, GEO.h];
const plN = i => PN(PL[i][0], PL[i][1]), plM = i => PN(PL[i][2], PL[i][3]);
const drawMap = () => {
  const m = MAPS[mapI], box = $('mapBox'), W = box.clientWidth || 340; mvb = mvb || mapHome(); const u = mvb[2] / W;
  $('mapEras').innerHTML = MAPS.map((x, i) => `<button type="button" class="chip${i === mapI ? ' sel' : ''}" data-mi="${i}" aria-pressed="${i === mapI}">${esc(PN(x.n, x.ne))}</button>`).join('');
  const fill = {}, polys = [];
  for (const [c, , , pts] of m.areas) { if (typeof pts[0] === 'string') for (const k of pts) fill[k] = c; else polys.push([c, pts]); }
  const taken = [], fit = fitter(u, taken);
  const label = (x, y, txt, size, cls, mid) => fit(x, y, txt, size, mid) ? `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" class="${cls}" style="font-size:${(size * u).toFixed(1)}px;stroke-width:${(3 * u).toFixed(1)}px"${mid ? ' text-anchor="middle"' : ''}>${esc(txt)}</text>` : '';
  const clip = `<clipPath id="landclip"><path d="${Object.values(GEO.p).join('')}"/></clipPath><pattern id="hatch" width="${10 * u}" height="${10 * u}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${10 * u}" stroke="#57534e" stroke-width="${3 * u}"/></pattern>`;
  let s = svgOpen(mvb, 'map') + `<defs>${clip}</defs>` + base(fill);
  s += `<g clip-path="url(#landclip)">${polys.map(([c, pts]) => `<polygon points="${pts.map(p => PX(...p).map(v => v.toFixed(0)).join(',')).join(' ')}" fill="${c}" fill-opacity=".42" stroke="${c}" stroke-width="${(1.6 * u).toFixed(1)}"/>`).join('')}</g>`;
  if (GEO.rivers) s += `<path d="${GEO.rivers}" class="river" style="stroke-width:${u.toFixed(1)}px"/>`;
  if (m.id === 'm_now' && GEO.disputed) s += `<path d="${GEO.disputed}" fill="url(#hatch)" opacity=".4"/>`;
  for (const id of m.lines) { const L = LINES[id]; for (const seg of L.pts) s += `<polyline points="${seg.map(p => PX(...p).map(v => v.toFixed(0)).join(',')).join(' ')}" fill="none" stroke="${L.c}" stroke-width="${(2.2 * u).toFixed(1)}" stroke-linejoin="round" stroke-dasharray="${(7 * u).toFixed(1)} ${(4 * u).toFixed(1)}"/>`; }
  let text = '';
  for (const [c, n, en, pts] of m.areas) { if (typeof pts[0] === 'string') continue; const P = pts.map(p => PX(...p)); let A = 0, cx = 0, cy = 0;
    for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length], f = x1 * y2 - x2 * y1; A += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f; }
    if (!/claims/.test(en)) text += label(cx / (3 * A), cy / (3 * A), PN(n, en), 12.5, 'mlab', true); }
  for (const [n, en, lon, lat] of m.marks) { const [x, y] = PX(lon, lat); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3 * u).toFixed(1)}" class="mk"/>`; text += label(x + 5 * u, y + 11 * u, PN(n, en), 10.5, 'mmod'); }
  const ids = m.pts.split(',');
  const ps = PL.map((p, i) => ({p, i})).filter(({p}) => p[6].split(',').some(id => ids.includes(id)));
  let pins = '';
  for (const {p, i} of ps) { const [x, y] = PX(p[4], p[5]); pins += `<g class="mpin" data-x="${i}" role="button" tabindex="0" aria-label="${esc(plN(i) + ' → ' + plM(i))}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(9 * u).toFixed(1)}" fill="transparent"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3.4 * u).toFixed(1)}" class="pin" style="stroke-width:${(1.2 * u).toFixed(1)}px"/>${label(x + 5 * u, y - 3 * u, plN(i), 11, 'mold')}</g>`; }
  if (showModern) for (const [n, en, lon, lat] of MODERN) { const [x, y] = PX(lon, lat); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2.2 * u).toFixed(1)}" class="mdot"/>`; text += label(x + 4 * u, y + 10 * u, PN(n, en), 10, 'mmod'); }
  box.innerHTML = s + text + pins + '</svg>';
  const evs = EV.filter(e => e.pl && ids.includes(e.p) && Math.abs(e.s - m.year) <= 150).slice(0, 30);
  $('mapInfo').innerHTML = `<h3>${esc(PN(m.n, m.ne))}：${esc(PN(m.t, m.te))}</h3>${DESC(m.d, m.de)}<div class="chips"><button type="button" class="chip" data-d="${m.per}">${esc(pT(D[m.per]))}</button></div>
<div class="legend" style="margin-top:8px">${m.areas.map(([c, n, en]) => `<span style="--c:${c}">${esc(PN(n, en))}</span>`).join('')}${m.lines.map(id => `<span style="--c:${LINES[id].c}">${esc(PN(LINES[id].n, LINES[id].en))}</span>`).join('')}</div>
<p class="small">${T('色块是依据通行历史地图手绘的示意范围，不是精确疆界；今日国界与河流取自 Natural Earth，不代表任何领土立场。', 'Coloured areas are hand-drawn approximations, not exact borders. Modern borders and rivers are from Natural Earth and imply no position on disputes.')}</p>
${ps.length ? `<h3>${T('本图古今地名', 'Old and modern place names')}（${ps.length}）</h3><div class="rlist">${ps.map(({p, i}) => `<button type="button" class="row" style="--c:#b8281f" data-x="${i}"><span><span class="t">${esc(plN(i))}</span><span class="s">${T('今：', 'Today: ')}${esc(plM(i))}</span></span><span class="y">›</span></button>`).join('')}</div>` : ''}
${evs.length ? `<h3>${T('本时期大事', 'Events of this age')}</h3><div class="chips">${evs.map(e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(eT(e))}</button>`).join('')}</div>` : ''}`;
};
$('mapEras').onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; mapI = +b.dataset.mi; mvb = mapHome(); drawMap(); };
$('mModern').onchange = e => { showModern = e.target.checked; drawMap(); };
const zMap = zoomer($('mapBox'), () => mvb, v => mvb = v, mapHome, () => drawMap());
$('zIn').onclick = () => zMap(.6); $('zOut').onclick = () => zMap(1 / .6); $('zReset').onclick = () => { mvb = mapHome(); drawMap(); };
$('mapBox').addEventListener('keydown', e => { const g = e.target.closest('.mpin'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
let mw = 0; new ResizeObserver(() => { const w = $('mapBox').clientWidth; if (w && w !== mw && $('v-map').classList.contains('on')) { mw = w; drawMap(); } }).observe($('mapBox'));
let nw0 = 0; new ResizeObserver(() => { const w = $('netBox').clientWidth; if (w && w !== nw0 && $('v-net').classList.contains('on')) { nw0 = w; drawNet(); } }).observe($('netBox'));
const miniMap = (lon, lat, lbl) => { if (lon < 87 || lon > 143 || lat < -12 || lat > 29) return ''; const [x, y] = PX(lon, lat); return `<div class="mini">${svgOpen(mapHome(), 'map small')}${base()}<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="16" class="pin" style="stroke-width:5px"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="48" fill="none" stroke="var(--red)" stroke-width="6"/></svg><div class="small">${esc(lbl)}</div></div>`; };
const drawPlTable = () => { $('plTable').tBodies[0].innerHTML = PL.map((p, i) => `<tr><td class="name"><button type="button" data-x="${i}">${esc(plN(i))}</button></td><td>${esc(plM(i))}</td><td>${esc(PN(p[7], p[8]))}</td></tr>`).join(''); };

// ===== 条约与法典 =====
let lk = -1;
const drawLawTab = () => { $('lcats').innerHTML = [-1, ...LAWCATS.keys()].map(i => `<button type="button" class="chip${i === lk ? ' sel' : ''}" data-lk="${i}" aria-pressed="${i === lk}">${i < 0 ? T('全部', 'All') : esc(lcat(i))}</button>`).join('');
  $('lawList').innerHTML = LW.filter(l => lk < 0 || l.c === lk).map(l => `<button type="button" class="ev" style="--c:${col(D[l.p])}" data-l="${l.i}"><div class="yr">${esc(fy(l.y))}<span class="tag">${esc(lcat(l.c))}</span></div><div class="tt">${NB(l.t, l.en)}</div><div class="ds">${esc(PN(l.d, l.de))}</div></button>`).join(''); };
$('lcats').onclick = e => { const b = e.target.closest('[data-lk]'); if (!b) return; lk = +b.dataset.lk; drawLawTab(); };

// ===== 人物 =====
let hc = -1;
const HCOL = ['#6b4c9a', '#b8281f', '#0f766e', '#0369a1', '#b7791f', '#15803d', '#1d4ed8'];
const drawPeopleTab = () => { $('hcats').innerHTML = [-1, ...PCATS.keys()].map(i => `<button type="button" class="chip${i === hc ? ' sel' : ''}" data-hc="${i}" aria-pressed="${i === hc}">${i < 0 ? T('全部', 'All') : esc(hcat(i))}</button>`).join(''); drawPeople(); };
const drawPeople = () => { const q = $('hq').value.trim().toLowerCase();
  const list = PP.filter(h => (hc < 0 || h.c === hc) && (!q || [h.n, h.en, h.d, h.de].join(' ').toLowerCase().includes(q)));
  $('hcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  $('peopleList').innerHTML = `<div class="dgrid">${list.map(h => `<button type="button" class="dcard" style="--c:${HCOL[h.c]}" data-h="${h.i}"><h4>${NB(h.n, h.en)}</h4><div class="yr">${esc(life(h.b, h.dd))} · ${esc(hcat(h.c))}</div><div class="meta">${esc(PN(h.d, h.de))}</div></button>`).join('')}</div>`; };
$('hcats').onclick = e => { const b = e.target.closest('[data-hc]'); if (!b) return; hc = +b.dataset.hc; drawPeopleTab(); };
$('hq').addEventListener('input', drawPeople);

// ===== 同期 =====
const drawWorld = () => {
  const g = $('wg').value, ds = PER.filter(d => d.g === g), a = Math.min(...ds.map(d => d.s)), b = g === 'asean' ? NOW : Math.max(...ds.map(d => d.e ?? NOW));
  const lo = {pre: -45000, early: -111, empire: 600, maja: 1222, sultan: 1400, contest: 1500, colonial: 1800, war: 1940, asean: 1967}[g] ?? a, hi = {pre: -112, early: 599, empire: 1221, maja: 1399, sultan: 1499, contest: 1799, colonial: 1939, war: 1966, asean: NOW}[g] ?? b;
  const items = [...EV.filter(e => e.s >= lo && e.s <= hi).map(e => ({y: e.s, k: 0, e})), ...WD.filter(w => w.y >= lo && w.y <= hi).map(w => ({y: w.y, k: 1, w}))].sort((x, y) => x.y - y.y || x.k - y.k);
  $('worldList').innerHTML = `<p class="small">${esc(span(lo, hi === NOW ? null : hi, g === 'pre', true))}</p>` + items.map(x => x.k === 0
    ? `<button type="button" class="wrow in" data-e="${x.e.i}"><b>${esc(evYear(x.e))}</b><span class="tag rin">${T('东南亚', 'Southeast Asia')}</span>${NB(x.e.t, x.e.te)}</button>`
    : wItem(x.w).replace('class="wi"', 'class="wrow"')).join('');
};
const drawWorldTab = () => { const v = $('wg').value || 'maja'; $('wg').innerHTML = GROUPS.map(g => `<option value="${g.id}">${esc(PN(g.n, g.en))}</option>`).join(''); $('wg').value = v; drawWorld(); };
$('wg').addEventListener('input', drawWorld);

// ===== 图表 =====
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" style="--c:${r.c}" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.max(1.5, r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };
const drawCharts = () => {
  const deg = {}; for (const r of RE) for (const id of [r.a, r.b]) if (D[id]) deg[id] = (deg[id] || 0) + 1;
  bars('c1', Object.entries(deg).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([id, v]) => ({l: pT(D[id]), v, c: col(D[id]), a: `data-d="${id}"`})));
  bars('c2', RTYPES.map(t => ({l: rtN(t.id), v: RE.filter(r => r.t === t.id).length, c: t.c})));
  bars('c3', PER.filter(d => !d.period && d.e != null).sort((a, b) => yrs(b.s, b.e) - yrs(a.s, a.e)).slice(0, 15).map(d => ({l: pT(d), v: yrs(d.s, d.e), c: col(d), a: `data-d="${d.id}"`})));
  bars('c4', RL.filter(r => !r.ap && r.e != null).sort((a, b) => reign(b) - reign(a)).slice(0, 15).map(r => ({l: rS(r), v: reign(r), c: col(D[r.p]), a: `data-r="${r.i}"`})));
  bars('c5', COUNTRIES.map(c => ({l: cN(c.id), v: EV.filter(e => D[e.p].cc.includes(c.id)).length, c: c.c})).sort((a, b) => b.v - a.v));
  $('dtable').tBodies[0].innerHTML = PER.map(d => `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(pT(d))}</button></td><td>${esc(dSpan(d))}</td><td>${esc(PN(d.cap, d.ecap))}</td><td>${esc(PN(d.f, d.ef))}</td><td>${d.cc.map(c => esc(cN(c))).join(T('、', ', '))}</td></tr>`).join('');
};

// ===== 资料 =====
const SRC = [
  ['英文维基百科：东南亚历史', 'Wikipedia: History of Southeast Asia', 'https://en.wikipedia.org/wiki/History_of_Southeast_Asia'],
  ['英文维基百科：2026年的亚洲', 'Wikipedia: 2026 in Asia', 'https://en.wikipedia.org/wiki/2026_in_Asia'],
  ['Foreign Policy：2026年东南亚回顾', "Foreign Policy: Southeast Asia's 2026, year in review", 'https://foreignpolicy.com/2026/12/23/southeast-asia-2026-year-in-review/'],
  ['半岛电视台：马来西亚政局（2026年12月24日）', 'Al Jazeera: Malaysia, 24 December 2026', 'https://www.aljazeera.com/news/2026/12/24/malaysias-anwar-survives-barisan-nasional-exit-but-tough-tests-lie-ahead'],
  ['Malay Mail：新任副首相', 'Malay Mail: the new deputy prime minister', 'https://www.malaymail.com/news/malaysia/2026/12/21/mohamed-khaled-nordin-replaces-zahid-as-deputy-pm-with-kings-consent-says-anwar/248019'],
  ['维基百科：2026年印尼副总统选举', 'Wikipedia: 2026 Indonesian vice-presidential election', 'https://en.wikipedia.org/wiki/2026_Indonesian_vice-presidential_election'],
  ['Philstar：索托就任菲律宾副总统', 'Philstar: Sotto takes oath as vice president', 'https://www.philstar.com/headlines/2026/12/24/2578904/tito-sotto-takes-oath-new-vice-president'],
  ['Thai Examiner：泰柬桂林会谈（2026年12月27日）', 'Thai Examiner: Thai–Cambodian talks in Guilin', 'https://www.thaiexaminer.com/thai-news-foreigners/2026/12/27/china-to-use-mekong-summit-in-guilin-to-broker-peace-and-normal-relations-between-thailand-and-cambodia/'],
  ['Vera Files：南海行为准则进展', 'Vera Files: the South China Sea code', 'https://verafiles.org/articles/no-south-china-sea-code-under-phs-asean-chairship'],
  ['Natural Earth（地图底图，公共领域）', 'Natural Earth (base map, public domain)', 'https://www.naturalearthdata.com/']
];
const drawSources = () => {
  const rows = [['时期与政权', 'Periods & states', PER.length, '十一国及其前身', 'The eleven states and their predecessors'], ['历史关系 / 两国关系', 'Ties / country pairs', `${RE.length} / 55`, '挑选重要的，不是全部', 'A selection, not everything'], ['君主 / 现代领导人', 'Rulers / modern leaders', `${RL.length} / ${LDR.length}`, '只收代表人物；泰国、老挝、缅甸领导人没有收全', 'Representative only; the Thai, Lao and Myanmar lists are partial'], ['大事 / 故事 / 王系图', 'Events / stories / charts', `${EV.length} / ${ST.length} / ${GR.length}`, '传说故事已标明', 'Legends are marked'], ['条约法典 / 人物 / 古今地名', 'Treaties / people / places', `${LW.length} / ${PP.length} / ${PL.length}`, '', ''], ['视频', 'Videos', MD.length, '来自网页搜索，未播放试看', 'From a web search; not watched']];
  const table = `<div class="scroll"><table><thead><tr><th>${T('内容', 'Content')}</th><th>${T('数量', 'Count')}</th><th>${T('说明', 'Notes')}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(T(r[0], r[1]))}</td><td>${r[2]}</td><td>${esc(T(r[3], r[4]))}</td></tr>`).join('')}</tbody></table></div>`;
  const zh = `<div class="note"><b>核对情况与立场：</b><br>· 2026年的现任领导人和时事查过网页来源（见下）。<br>· 更早的年代、君主、人物、故事、地名和关系说明依据通行历史知识整理，没有逐条与来源核对。<br>· 早期王国的年代和疆域学界多有争议，本页多用“约”。<br>· 领土、宗教、王室等敏感话题只陈述各方说法和裁决，不代表立场。<br>· 页内维基阅读、图片和视频需要联网；在 Claude 预览里会被拦截。</div>`;
  const en = `<div class="note"><b>Checks and stance:</b> Office-holders and 2026 events were checked against the web sources below. Older dates, rulers, biographies, stories, place names and descriptions of ties follow standard accounts and were not each checked. Early dates and borders are debated. On territory, religion and royalty the page reports claims and rulings and takes no side. The Wikipedia reader, pictures and videos are blocked inside the Claude preview.</div>`;
  $('srcBody').innerHTML = `<h3>${T('本页收录范围', 'What this page covers')}</h3>${table}${LANG === 'en' ? en : zh}<h3>${T('资料链接', 'Sources')}</h3><ul class="srcs">${SRC.map(([z, e, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(T(z, e))}</a></li>`).join('')}</ul>`;
};

// ===== 弹窗 =====
const hist = [];
const modal = $('modal'), body = $('mbody');
const setHead = (title, c) => { $('mttl').textContent = title; $('shead').style.borderTopColor = c; $('mBack').style.visibility = hist.length < 2 ? 'hidden' : 'visible'; $('mBack').textContent = T('‹ 返回', '‹ Back'); $('mClose').setAttribute('aria-label', T('关闭', 'Close')); };
const after = () => { if (!IN_CLAUDE) body.querySelectorAll('.pics[data-pq]').forEach(loadPics); else body.querySelectorAll('.pics').forEach(b => b.remove()); };
const rChip = r => `<button type="button" class="chip" data-r="${r.i}">${esc(rS(r))}<span class="small"> ${esc(span(r.s, r.e, r.ap, r.e == null))}</span></button>`;
const pChip = l => `<button type="button" class="chip" data-p="${l.i}">${esc(lN(l))}<span class="small"> ${esc(lSpan(l))}</span></button>`;
const eChip = e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(eT(e))}</button>`;
const lChip = l => `<button type="button" class="chip" data-l="${l.i}">${esc(fy(l.y))} ${esc(lT(l))}</button>`;
const hChip = h => `<button type="button" class="chip" data-h="${h.i}">${esc(hN(h))}</button>`;
const sChip = s => `<button type="button" class="chip" data-s="${s.id}">📖 ${esc(PN(s.zh, s.en))}</button>`;
const dChip = d => `<button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button>`;
const sec = (z, e, arr, f, n) => arr.length ? `<h3>${T(z, e)}（${arr.length}）</h3><div class="chips">${arr.slice(0, n || 99).map(f).join('')}${arr.length > (n || 99) ? '<span class="small">……</span>' : ''}</div>` : '';
const nav = (attr, pv, nx, lp, ln) => `<div class="nav2"><button type="button" ${attr}="${pv ?? ''}" ${pv == null ? 'disabled' : ''}>‹ ${lp}</button><button type="button" ${attr}="${nx ?? ''}" ${nx == null ? 'disabled' : ''}>${ln} ›</button></div>`;
const subEn = (zh, en) => LANG === 'zh' || !en ? '' : `<div class="en big">${esc(LANG === 'en' ? zh : en)}</div>`;
const render = ([type, id]) => {
  let h = '';
  if (type === 'd') {
    const d = D[id], rs = byPer(id), es = EV.filter(e => e.p === id), ls = LW.filter(l => l.p === id), hs = PP.filter(x => x.p === id), idx = PER.indexOf(d), e = d.e ?? NOW, rel = relOf(id);
    const lds = id.startsWith('m_') ? LDR.filter(l => l.c === id.slice(2)) : [];
    const pairs = id.startsWith('m_') ? COUNTRIES.filter(c => c.id !== id.slice(2)).map(c => `<button type="button" class="chip" data-pair="${id.slice(2)}|${c.id}">↔ ${esc(cN(c.id))}</button>`).join('') : '';
    setHead(pT(d), col(d));
    h = `<h2>${esc(pT(d))}</h2>${subEn(d.n, d.en)}<div class="sub">${gN(G[d.g])} · ${esc(dSpan(d))}</div>
<div class="facts"><div class="w"><span>${T('中心地区', 'Centre')}</span>${esc(PN(d.cap, d.ecap))}</div>${d.f === '—' ? '' : `<div><span>${T('开创者／开端', 'Founder / start')}</span>${esc(PN(d.f, d.ef))}</div><div><span>${T('结局／现任', 'End / now')}</span>${esc(PN(d.l, d.el))}</div>`}${d.cc.length ? `<div class="w"><span>${T('相关的今日国家', 'Modern countries')}</span>${d.cc.map(c => CO[c] ? `<button type="button" class="chip" data-d="m_${c}">${esc(cN(c))}</button>` : esc(cN(c))).join(' ')}</div>` : ''}</div>
${DESC(d.d, d.de)}<h3>${T('要点', 'Key points')}</h3><ul>${(LANG === 'en' ? d.he : d.h).map((x, k) => `<li>${esc(x)}${LANG === 'bi' ? ` <span class="en">${esc(d.he[k])}</span>` : ''}</li>`).join('')}</ul>
${pairs ? `<h3>${T('与各国关系', 'Relations with each country')}</h3><div class="chips">${pairs}</div>` : ''}
${rel.length ? `<h3>${T('与其他政权的关系', 'Ties with others')}（${rel.length}）</h3>${reList(rel)}` : ''}
${sec('故事', 'Stories', ST.filter(s => s.p === id), sChip)}${sec('君主与首领', 'Rulers', rs, rChip)}${sec('历任领导人', 'Leaders', lds, pChip)}${sec('大事', 'Events', es, eChip)}${sec('条约与法典', 'Treaties & codes', ls, lChip)}${sec('人物', 'People', hs, hChip)}
${vids(MD.filter(m => m[0] === id))}${picBlock(d.q)}
${d.s > -3000 && !d.period ? cnBox(d.s, e) + worldBox(d.s, e, 12) : ''}
${links(d.id.startsWith('m_') ? d.n : d.n.replace(/（.*?）/, ''), d.q, '')}${nav('data-d', PER[idx - 1]?.id, PER[idx + 1]?.id, esc(PER[idx - 1] ? pT(PER[idx - 1]) : ''), esc(PER[idx + 1] ? pT(PER[idx + 1]) : ''))}`;
  } else if (type === 'rel') {
    const r = RE[id], pv = RE[id - 1], nx = RE[id + 1], ps = relPairs(r);
    const side = x => D[x] ? dChip(D[x]) : `<span class="chip">${esc(cN(x))}</span>`;
    setHead(reT(r), RT[r.t].c);
    h = `<h2>${esc(reT(r))}</h2>${subEn(r.z, r.ze)}<div class="sub">${esc(reYears(r))} · <span style="color:${RT[r.t].c}">●</span> ${esc(rtN(r.t))}</div><div class="chips">${side(r.a)}<span>↔</span>${side(r.b)}</div>${DESC(r.d, r.de)}
${ps.length ? `<h3>${T('放到今天看', 'Seen as countries today')}</h3><div class="chips">${ps.map(p => { const [a, b] = p.split('|'); return CO[a] && CO[b] ? `<button type="button" class="chip" data-pair="${p}">${esc(cN(a))} ↔ ${esc(cN(b))}</button>` : ''; }).join('')}</div>` : ''}
${sec('同一时期的其他往来', 'Other ties of these two', RE.filter(x => x !== r && [x.a, x.b].some(n => n === r.a || n === r.b) && Math.abs(x.s - r.s) <= 100), x => `<button type="button" class="chip" data-rel="${x.i}">${esc(fy(x.s))} ${esc(reT(x))}</button>`, 14)}
${r.s > -3000 ? cnBox(r.s, Math.min(r.e, NOW)) : ''}${links(r.z, r.ze, '')}${nav('data-rel', pv?.i, nx?.i, T('更早', 'Earlier'), T('更晚', 'Later'))}`;
  } else if (type === 'pair') {
    const [a, b] = id.split('|');
    setHead(cN(a) + ' ↔ ' + cN(b), '#0b6f80');
    h = `<h2>${esc(cN(a))} ↔ ${esc(cN(b))}</h2><div class="chips"><button type="button" class="chip" data-d="m_${a}">${esc(cN(a))}</button><button type="button" class="chip" data-d="m_${b}">${esc(cN(b))}</button></div>${pairHtml(a, b)}<h3>${T('两国现任', 'Leaders today')}</h3><div class="chips">${[...curL(a), ...curL(b)].map(pChip).join('')}</div>${links(cN(a) + ' ' + cN(b) + ' 关系', CO[a].en + '–' + CO[b].en + ' relations', '')}`;
  } else if (type === 'r') {
    const r = RL[id], d = D[r.p], sib = byPer(r.p), k = sib.indexOf(r), pv = sib[k - 1], nx = sib[k + 1], e = r.e ?? NOW;
    const es = EV.filter(x => x.p === r.p && x.s >= r.s && x.s <= e), sts = ST.filter(s => s.people.includes(r.t));
    setHead(rT(r), col(d));
    h = `<h2>${esc(rT(r))}</h2>${subEn(r.t, r.te)}<div class="sub">${dChip(d)}</div>
<div class="facts"><div><span>${T('在位／任事', 'Reign')}</span>${esc(span(r.s, r.e, r.ap, r.e == null))}</div><div><span>${T('时长', 'Length')}</span>${esc(reignTxt(r) || T('不详', 'unknown'))}</div>${r.b != null || r.dd != null ? `<div class="w"><span>${T('生卒', 'Lived')}</span>${esc(life(r.b, r.dd))}</div>` : ''}</div>
${DESC(r.note, r.ne)}${r.ap ? `<p class="small">${T('年代为约数。', 'Dates are approximate.')}</p>` : ''}${sec('相关故事', 'Stories', sts, sChip)}${sec('期间的大事', 'Events of the time', es, eChip, 20)}
${picBlock(short(r.te))}${cnBox(r.s, e)}${worldBox(r.s, e, 8)}
${links(r.q, short(r.te), '')}${nav('data-r', pv?.i, nx?.i, T('前任', 'Previous') + (pv ? '：' + esc(rS(pv)) : ''), T('继任', 'Next') + (nx ? '：' + esc(rS(nx)) : ''))}`;
  } else if (type === 'p') {
    const l = LDR[id], sib = LDR.filter(x => x.c === l.c), k = sib.indexOf(l), pv = sib[k - 1], nx = sib[k + 1], e = l.e ?? NOW;
    const es = EV.filter(x => D[x.p].cc.includes(l.c) && x.s >= l.s && x.s <= e && x.s >= 1940);
    setHead(lN(l), CO[l.c].c);
    h = `<h2>${esc(lN(l))}</h2>${subEn(l.t, l.te)}<div class="sub"><button type="button" class="chip" data-d="m_${l.c}">${esc(cN(l.c))}</button> ${esc(PN(l.role, l.erole))}</div>
<div class="facts"><div class="w"><span>${T('任期（年份）', 'Term (years)')}</span>${esc(lSpan(l))}</div></div>${DESC(l.note, l.ne)}
${sec('任内大事', 'Events in office', es, eChip, 20)}${picBlock(l.te.replace(/\s*\(.*?\)/g, ''))}${links(l.t.replace(/（.*?）/, ''), l.te.replace(/\s*\(.*?\)/g, ''), '')}${nav('data-p', pv?.i, nx?.i, T('前一位', 'Previous') + (pv ? '：' + esc(lN(pv)) : ''), T('后一位', 'Next') + (nx ? '：' + esc(lN(nx)) : ''))}`;
  } else if (type === 'e') {
    const e = EVi[id], d = D[e.p], k = EV.indexOf(e), pv = EV[k - 1], nx = EV[k + 1], loc = e.pl && LOC[e.pl], ye = e.e ?? e.s;
    const sts = ST.filter(s => s.p === e.p && Math.abs(s.y - e.s) <= 3);
    const rel = RE.filter(r => (r.a === e.p || r.b === e.p) && r.s <= ye + 2 && r.e >= e.s - 2).slice(0, 8);
    setHead(eT(e), col(d));
    h = `<h2>${esc(eT(e))}</h2>${subEn(e.t, e.te)}<div class="sub">${esc(evYear(e))} · ${esc(cat(e.c))} · ${dChip(d)}</div>
${DESC(e.d, e.de)}${loc ? miniMap(loc[1], loc[2], T('地点：', 'Place: ') + PN(loc[0], e.pl)) : ''}
${sec('相关故事', 'Stories', sts, sChip)}${rel.length ? `<h3>${T('相关的关系', 'Related ties')}</h3>${reList(rel)}` : ''}
${picBlock(e.te)}${e.s > -3000 ? cnBox(e.s, ye) + worldBox(e.s - 10, ye + 10, 8) : ''}
${links(e.t, e.te, '')}${nav('data-e', pv?.i, nx?.i, T('上一件', 'Previous'), T('下一件', 'Next'))}`;
  } else if (type === 'l') {
    const l = LW[id], pv = LW[id - 1], nx = LW[id + 1], d = D[l.p];
    setHead(lT(l), col(d));
    h = `<h2>${esc(lT(l))}</h2>${subEn(l.t, l.en)}<div class="sub">${esc(fy(l.y))} · ${esc(lcat(l.c))} · ${dChip(d)}</div>${DESC(l.d, l.de)}${sec('同年前后的大事', 'Events around then', EV.filter(e => e.p === l.p && Math.abs(e.s - l.y) <= 5), eChip)}
${picBlock(l.en)}${cnBox(l.y, l.y)}${links(l.t.replace(/[《》]/g, ''), l.en, '')}${nav('data-l', pv?.i, nx?.i, T('上一项', 'Previous'), T('下一项', 'Next'))}`;
  } else if (type === 'h') {
    const x = PP[id], d = D[x.p], same = PP.filter(y => y.c === x.c && y !== x);
    setHead(hN(x), HCOL[x.c]);
    h = `<h2>${esc(hN(x))}</h2>${subEn(x.n, x.en)}<div class="sub">${esc(hcat(x.c))}</div>
<div class="facts"><div class="w"><span>${T('生卒', 'Lived')}</span>${esc(life(x.b, x.dd))}</div><div class="w"><span>${T('相关时期', 'Period')}</span>${dChip(d)}</div></div>
${DESC(x.d, x.de)}${sec('相关故事', 'Stories', ST.filter(s => s.people.includes(x.n)), sChip)}${sec('同类人物', 'Others in this field', same, hChip, 12)}${picBlock(x.en)}${x.b != null ? cnBox(x.b, x.dd ?? NOW) : ''}${links(x.n.replace(/（.*?）/, ''), x.en, '')}${nav('data-h', PP[id - 1]?.i, PP[id + 1]?.i, T('上一位', 'Previous'), T('下一位', 'Next'))}`;
  } else if (type === 's') {
    const s = STi[id], d = D[s.p], k = ST.indexOf(s), pv = ST[k - 1], nx = ST[k + 1];
    const ppl = s.people.map(n => { const hit = byName(n); return hit ? {r: rChip, h: hChip, p: pChip}[hit[0]](hit[1]) : ''; }).join('');
    setHead(PN(s.zh, s.en), col(d));
    h = `<h2>${esc(PN(s.zh, s.en))}</h2>${subEn(s.zh, s.en)}<div class="sub">${esc(fy(s.y, s.y < 0))} · ${dChip(d)}${s.legend ? ` <span class="tag lg">${T('含传说成分', 'partly legend')}</span>` : ''}</div>
${LANG === 'bi' ? `<div class="story">${esc(s.tzh)}</div><div class="story enp">${esc(s.ten)}</div>` : `<div class="story">${esc(LANG === 'en' ? s.ten : s.tzh)}</div>`}
${ppl ? `<h3>${T('故事中的人物', 'People in the story')}</h3><div class="chips">${ppl}</div>` : ''}
${picBlock(s.qen)}${cnBox(s.y - 5, s.y + 5)}${links(s.q, s.qen, '')}${nav('data-s', pv?.id, nx?.id, T('上一个故事', 'Previous story'), T('下一个故事', 'Next story'))}`;
  } else if (type === 'x') {
    const p = PL[id], near = p[6].split(',');
    setHead(plN(id) + ' → ' + plM(id), '#b8281f');
    h = `<h2>${esc(plN(id))}</h2><div class="sub">${T('今', 'Today')}：${esc(plM(id))}</div>${miniMap(p[4], p[5], T('今日位置：', 'Location today: ') + plM(id))}${DESC(p[7], p[8])}
<div class="chips">${near.map(i => dChip(D[i])).join('')}</div>${picBlock(p[3].replace(/\s*\(.*?\)/g, ''))}${links(p[2].replace(/（.*?）/, ''), p[3], '')}`;
  } else if (type === 'img') {
    setHead(id.t, 'var(--ink2)');
    h = `<div class="bigimg"><img src="${esc(id.u)}" alt="${esc(id.t)}"></div><p>${esc(id.t)}</p><div class="links"><a class="alt" href="${esc(id.p)}" target="_blank" rel="noopener">${T('查看图片来源、作者与许可', 'File page, author and licence')} ↗</a></div>`;
  } else if (type === 'w') {
    const {l, q} = id;
    setHead(q, 'var(--ink2)');
    const ext = `<div class="links small2"><a class="alt" href="${wikiUrl(l, q)}" target="_blank" rel="noopener">${l === 'zh' ? '在新窗口打开中文维基' : 'Open in a new window'} ↗</a></div>`;
    body.innerHTML = `<div class="wloading">${T('正在载入维基百科……', 'Loading Wikipedia…')}</div>`;
    const me = hist[hist.length - 1];
    loadArticle(l, q).then(res => {
      if (hist[hist.length - 1] !== me) return;
      setHead(res.title, 'var(--ink2)');
      body.innerHTML = `<div class="wsrc">${l === 'zh' ? '中文维基百科' : 'English Wikipedia'} · ${esc(res.title)}</div>${ext}<article class="wiki" lang="${l === 'zh' ? 'zh-CN' : 'en'}">${res.html}</article><p class="small">${l === 'zh' ? '内容来自维基百科，按 CC BY-SA 许可使用。' : 'Text from Wikipedia, CC BY-SA.'}</p>${ext}`;
      body.scrollTop = 0;
    }).catch(err => {
      if (hist[hist.length - 1] !== me) return;
      const nf = err && err.message === 'notfound';
      body.innerHTML = `<div class="note">${nf ? T('维基百科上没有找到这个条目。', 'No Wikipedia article was found for this term.') : IN_CLAUDE ? T('Claude 预览的安全设置不允许在页面里载入维基百科。请用下面的按钮在新窗口打开。', 'The Claude preview does not allow loading Wikipedia inside the page. Use the button below.') : T('没能载入维基百科（网络被拦截或太慢），请用下面的按钮在新窗口打开。', 'Could not load Wikipedia (blocked or slow). Use the button below.')}</div>${ext}`;
    });
    return;
  }
  body.innerHTML = h; body.scrollTop = 0; after();
};
const open = (type, id) => {
  if (id === '' || id == null || Number.isNaN(id)) return;
  hist.push([type, id]); render(hist[hist.length - 1]);
  if (!modal.classList.contains('on')) { modal.classList.add('on'); document.body.style.overflow = 'hidden'; $('mClose').focus({preventScroll: true}); }
};
const close = () => { modal.classList.remove('on'); hist.length = 0; document.body.style.overflow = ''; };
$('mClose').onclick = close;
$('mBack').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
const KEYS = ['d', 'r', 'p', 'e', 'l', 'h', 'x', 's', 'rel', 'pair'], STR = new Set(['d', 's', 'pair']);
document.addEventListener('click', e => {
  const v = e.target.closest('.vplay'); if (v) { const b = v.closest('.vbox'); b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${enc(b.dataset.vid)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; return; }
  const im = e.target.closest('[data-img]'); if (im) { open('img', {u: im.dataset.img, t: im.dataset.imgt, p: im.dataset.imgp}); return; }
  const w = e.target.closest('[data-wt]'); if (w) { e.preventDefault(); open('w', {l: w.dataset.wl || 'zh', q: w.dataset.wt}); return; }
  const b = e.target.closest('[data-d],[data-r],[data-p],[data-e],[data-l],[data-h],[data-x],[data-s],[data-rel],[data-pair]'); if (!b || b.disabled) return;
  for (const k of KEYS) if (b.dataset[k] !== undefined) { const v2 = b.dataset[k]; open(k, STR.has(k) ? v2 : v2 === '' ? '' : +v2); return; }
});
document.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.gn'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', {bubbles: true})); } });

const renderAll = () => {
  applyStatic(); setTheme(document.documentElement.classList.contains('dark'));
  const opts = `<option value="">${T('全部国家', 'All countries')}</option>` + COUNTRIES.map(c => `<option value="${c.id}">${esc(cN(c.id))}</option>`).join('');
  for (const id of ['rk', 'prg']) { const v = $(id).value; $(id).innerHTML = opts; $(id).value = v; }
  drawOverview(); drawPairs(); drawPeriods(); drawRulers(); drawLeaders(); drawEventTab(); drawStories(); drawLawTab(); drawPeopleTab(); drawWorldTab(); drawCharts(); drawSources(); drawPlTable();
  show(curView);
  if (modal.classList.contains('on') && hist.length && hist[hist.length - 1][0] !== 'w') render(hist[hist.length - 1]);
};
$('langs').onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; LANG = b.dataset.lang; try { localStorage.setItem('ns-lang', LANG); } catch (er) {} renderAll(); };
curView = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
renderAll();
}
