/* 誰是臥底 Who is the Undercover: one-phone mode (offline) and own-phone mode (PeerJS, host phone is the referee).
   Bilingual: every phone picks its own language (中英 / 中文 / English); the word bank lives in words.js. */
(() => {
'use strict';

/* ---------- Word bank ---------- */
const PAIRS = (Array.isArray(window.WIU_PAIRS) ? window.WIU_PAIRS : []).filter(r => Array.isArray(r) && r.length === 6);
const pairWords = i => { const r = PAIRS[i]; return { cat: { en: r[0], zh: r[1] }, a: { en: r[2], zh: r[3] }, b: { en: r[4], zh: r[5] } }; };
const SAMPLE = ['Alex', 'Ben', 'Chloe', 'Dan', 'Emma'];
const ROLE = { civ: ['Civilian', '平民'], uc: ['Undercover', '臥底'], white: ['Mr. White', '白板'] };
const PREFIX = 'wiu-7c4-';
const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const SIX_HOURS = 6 * 3600 * 1000;

/* ---------- Helpers ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage off */ } }
};
const app = document.getElementById('app');
// Refuse to run inside another site's frame (stops click-tricking through an invisible overlay).
if (window.self !== window.top) { app.textContent = '請直接打開遊戲網址。Please open the game directly.'; return; }
const IS_LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => {
  let x = String(s).toLowerCase().normalize('NFKC').replace(/[^a-z0-9㐀-鿿豈-﫿]/g, '');
  if (/^[a-z0-9]+$/.test(x)) x = x.replace(/s$/, '');
  return x;
};
const guessMatches = (g, w) => { const n = norm(g); return !!n && !!w && (n === norm(w.en) || n === norm(w.zh)); };
const suggest = n => n >= 10 ? 3 : n >= 6 ? 2 : 1;
const maxInf = n => Math.floor((n - 1) / 2);
// Names: no control or direction-override characters (they can disguise text), single spaces, 16 characters max.
const cleanName = n => String(n || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const validPid = p => typeof p === 'string' && /^[a-z0-9]{6,24}$/.test(p);
const newCode = () => Array.from({ length: 4 }, () => CODE_CH[rnd(CODE_CH.length)]).join('');
const agent = c => `<svg class="${c}" viewBox="0 0 200 200" aria-hidden="true"><use href="#agent"/></svg>`;
const arr = a => Array.isArray(a) ? a : [];
const params = new URLSearchParams(location.search);
const TEST_KEYS = ['ph', 'pp', 'ps', 'path', 'ice'];
const peerOpts = () => {
  const o = { debug: 0 };
  // Test-only switches (a local connection server), honoured only when the game runs on this computer,
  // so a doctored invite link can't send a phone to someone else's connection server.
  if (IS_LOCAL && params.get('ph')) { o.host = params.get('ph'); o.port = +params.get('pp') || 9000; o.path = params.get('path') || '/'; o.secure = params.get('ps') === '1'; }
  if (IS_LOCAL && params.get('ice') === '0') o.config = { iceServers: [] };
  return o;
};
const myPid = (() => {
  let p = LS.get('wiu-pid', null);
  if (!p) { p = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); LS.set('wiu-pid', p); }
  return p;
})();

/* ---------- Language: 中英 / 中文 / English (per phone) ---------- */
let lang = LS.get('wiu-lang', 'both');
if (!['both', 'zh', 'en'].includes(lang)) lang = 'both';
const setLangAttr = () => { document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant'; };
setLangAttr();
// T: markup in the chosen language; in 中英 the English sits in a smaller .en span. Callers escape any dynamic parts.
const T = (en, zh) => lang === 'en' ? en : lang === 'zh' ? zh : (en === zh ? zh : `${zh}<span class="en">${en}</span>`);
// P: plain text for attributes, placeholders and the share sheet.
const P = (en, zh) => lang === 'en' ? en : lang === 'zh' ? zh : (en === zh ? zh : `${zh} ${en}`);
const wd = w => (w && typeof w === 'object') ? { en: String(w.en || ''), zh: String(w.zh || w.en || '') } : { en: '', zh: '' };
const wBlock = w => { w = wd(w); return T(esc(w.en), esc(w.zh)); };
const wInline = w => { w = wd(w); return P(esc(w.en), esc(w.zh)); };
const wBig = w => {
  w = wd(w);
  if (lang === 'en') return `<span class="word">${esc(w.en)}</span>`;
  if (lang === 'zh' || w.en === w.zh) return `<span class="word">${esc(w.zh)}</span>`;
  return `<span class="word">${esc(w.zh)}</span><span class="word-en">${esc(w.en)}</span>`;
};
const roleT = r => ROLE[r] ? T(ROLE[r][0], ROLE[r][1]) : '';
const roleP = r => ROLE[r] ? P(ROLE[r][0], ROLE[r][1]) : '';
const joinNames = list => ({ en: list.join(' and '), zh: list.join('和') });
const langSwitch = () => `<div class="langs" role="group" aria-label="Language 語言">${[['both', '中英'], ['zh', '中文'], ['en', 'EN']].map(([k, l]) => `<button type="button" data-a="lang" data-l="${k}" aria-pressed="${lang === k}">${l}</button>`).join('')}</div>`;

const settingsHtml = (n, uc, white, pre) => {
  const m = maxInf(n), cap = Math.max(1, m - (white ? 1 : 0)), s = Math.min(suggest(n), Math.max(1, m));
  return `<div class="set"><div><b>${T('Undercovers', '臥底人數')}</b><p class="note">${T(`Suggested for ${n} players: ${s}`, `${n} 人建議 ${s} 個`)}</p></div><div class="step"><button type="button" data-a="${pre}ucm" aria-label="${P('Fewer undercovers', '減少臥底')}" ${uc <= 1 ? 'disabled' : ''}>−</button><b>${uc}</b><button type="button" data-a="${pre}ucp" aria-label="${P('More undercovers', '增加臥底')}" ${uc >= cap ? 'disabled' : ''}>+</button></div></div>
<div class="set"><div><b>${T('Mr. White', '白板')}</b><p class="note">${m < 2 ? T('Needs 5 or more players', '需要 5 人或以上') : T('Gets no word at all', '完全沒有詞')}</p></div><button type="button" class="sw" data-a="${pre}white" aria-pressed="${white}" aria-label="${P('Include Mr. White', '加入白板')}" ${m < 2 ? 'disabled' : ''}></button></div>`;
};
const bankHtml = left => `<div class="set"><div><b>${T('Word bank', '詞庫')}</b><p class="note">${T(`${PAIRS.length} pairs made in advance by AI, each in Chinese and English.`, `${PAIRS.length} 組 AI 預先生成的中英詞組。`)}</p></div><span class="left">${left ? T(`${left} left`, `剩 ${left} 組`) : T('Reshuffles', '重新洗牌')}</span></div>`;
const fixCounts = (o, n) => {
  const m = maxInf(n);
  if (o.white && m < 2) o.white = false;
  const cap = Math.max(1, m - (o.white ? 1 : 0));
  o.uc = Math.min(Math.max(1, o.uc | 0), cap);
};
const winText = (winner, aliveInf) => {
  if (winner === 'civ') return [T('Civilians win!', '平民勝出！'), T('Every infiltrator was caught.', '所有臥底都被揪出來了。'), 'civ'];
  if (winner === 'white') return [T('Mr. White wins!', '白板勝出！'), T('They guessed the civilians\' word.', '白板猜中了平民的詞。'), 'white'];
  const u = aliveInf.filter(r => r === 'uc').length, wh = aliveInf.includes('white');
  const t = u && wh ? T('Undercover & Mr. White win!', '臥底和白板勝出！') : u ? T(u > 1 ? 'Undercovers win!' : 'Undercover wins!', '臥底勝出！') : T('Mr. White wins!', '白板勝出！');
  return [t, T('Only one civilian was left standing.', '只剩下一個平民。'), u ? 'uc' : 'white'];
};
const howHtml = () => `<details class="panel how"><summary>${T('How to play', '玩法')}</summary><ol>
<li>${T('Everyone gets a secret word. Most share the same word; the undercover\'s word is similar but different. Nobody is told their role.', '每人會得到一個秘密詞。大部分人的詞一樣，臥底的詞相似但不同。沒有人知道自己的身份。')}</li>
<li>${T('Each round, everyone describes their word in one sentence without saying it.', '每輪每人用一句話描述自己的詞，但不能直接說出來。')}</li>
<li>${T('Discuss and vote. The player with the most votes is out, and their role is shown.', '討論後投票，得票最多的人出局，並公開身份。')}</li>
<li>${T('Civilians win when every undercover (and Mr. White) is out. The infiltrators win if they last until only one civilian is left.', '所有臥底（和白板）出局，平民就贏；臥底撐到只剩一個平民，就是臥底贏。')}</li>
<li>${T('Mr. White gets no word. If voted out, they get one guess at the civilians\' word (Chinese or English) and win on the spot if they\'re right.', '白板沒有詞。被投出局時可以猜一次平民的詞（中文或英文都可以），猜中即勝。')}</li>
</ol></details>`;

/* ---------- App state ---------- */
let mode = 'home';          // home | form | local | online
let form = { kind: 'join', code: '', name: LS.get('wiu-name', ''), err: '' };
let L = null;               // one-phone game
let O = null;               // online client state (host or guest)
let H = null;               // host's authoritative game
let peer = null, gConn = null, retryT = null, wl = null;
const conns = new Map();    // host: pid -> DataConnection
let lastKey = '';

/* =========================================================
   ONE-PHONE MODE (works offline)
   ========================================================= */
const localInit = () => {
  const s = LS.get('wiu-en-v1', {}) || {};
  L = {
    screen: 'setup',
    names: Array.isArray(s.names) && s.names.length >= 3 ? s.names.slice(0, 12).map(String) : SAMPLE.slice(),
    uc: +s.uc || 1, white: !!s.white,
    used: Array.isArray(s.used) ? s.used.filter(n => Number.isInteger(n) && n >= 0 && n < PAIRS.length) : [],
    g: null
  };
  fixCounts(L, L.names.length);
};
const localSave = () => LS.set('wiu-en-v1', { names: L.names, uc: L.uc, white: L.white, used: L.used });
const lAlive = () => L.g.players.filter(p => p.alive);
const defaultName = i => lang === 'en' ? 'Player ' + (i + 1) : '玩家 ' + (i + 1);
const lStart = () => {
  fixCounts(L, L.names.length);
  const names = L.names.map((n, i) => cleanName(n) || defaultName(i));
  let free = PAIRS.map((_, i) => i).filter(i => !L.used.includes(i));
  if (!free.length) { L.used = []; free = PAIRS.map((_, i) => i); }
  const pi = free[rnd(free.length)];
  L.used.push(pi);
  const { cat, a, b } = pairWords(pi), swap = Math.random() < .5;
  const roles = names.map(() => 'civ'), idx = shuffle(names.map((_, i) => i));
  for (let k = 0; k < L.uc; k++) roles[idx[k]] = 'uc';
  if (L.white) roles[idx[L.uc]] = 'white';
  L.g = { cat, cw: swap ? b : a, uw: swap ? a : b, players: names.map((name, i) => ({ name, role: roles[i], alive: true, r: 0 })), deal: 0, shown: false, round: 1, order: [], pick: null, out: null, guess: null, guessOk: false, winner: null };
  L.screen = 'deal';
  localSave(); render();
};
const lOrder = () => {
  const g = L.g, al = g.players.map((_, i) => i).filter(i => g.players[i].alive);
  const ok = al.filter(i => g.players[i].role !== 'white'), st = ok[rnd(ok.length)], k = al.indexOf(st);
  g.order = al.slice(k).concat(al.slice(0, k));
};
const lVerdict = () => {
  const ps = lAlive(), civ = ps.filter(p => p.role === 'civ').length;
  if (ps.length === civ) return 'civ';
  return civ <= 1 ? 'inf' : null;
};
const lNext = () => {
  const g = L.g, v = lVerdict();
  if (v) { g.winner = v; L.screen = 'over'; } else { g.round++; lOrder(); L.screen = 'describe'; }
  render();
};
const lGoText = () => {
  const g = L.g, last = g.deal === g.players.length - 1;
  if (!g.shown) return T('Reveal my word', '顯示我的詞');
  if (last) return T('Hide it & start round 1', '蓋好，開始第 1 輪');
  const nx = esc(g.players[g.deal + 1].name);
  return T(`Hide it & pass to ${nx}`, `蓋好，交給 ${nx}`);
};
const flipCard = (on, goSel, goHtml) => {
  const c = app.querySelector('.flip');
  if (!c) return;
  c.classList.toggle('on', on);
  c.setAttribute('aria-label', on ? P('Hide word', '隱藏詞語') : P('Reveal word', '顯示詞語'));
  c.querySelector('.back').setAttribute('aria-hidden', String(!on));
  c.querySelector('.front').setAttribute('aria-hidden', String(on));
  const go = app.querySelector(goSel);
  if (go) go.innerHTML = goHtml;
};
const lBar = t => `<div class="bar"><span>${t}</span><button type="button" data-a="lquit">${T('Quit', '離開')}</button></div>`;
const cardHtml = (front, white, word, shown) => {
  const back = white
    ? `<span class="lab">${T('You are', '你是')}</span>${wBig({ en: 'Mr. White', zh: '白板' })}<span class="sub">${T('No word for you. Listen closely, blend in, and be ready to guess.', '你沒有詞。仔細聽，混入人群，準備好猜詞。')}</span>`
    : `<span class="lab">${T('Your word', '你的詞')}</span>${wBig(word)}<span class="sub">${T('Describe it without saying it. You could be the undercover and not know it.', '描述它但不要說出來。你可能就是臥底而不自知。')}</span>`;
  return `<div class="stage"><button type="button" class="flip${shown ? ' on' : ''}" data-a="card" aria-label="${shown ? P('Hide word', '隱藏詞語') : P('Reveal word', '顯示詞語')}"><span class="face front" aria-hidden="${shown}">${agent('ag')}${front}</span><span class="face back" aria-hidden="${!shown}">${back}</span></button></div>`;
};
const guessForm = (id, who) => `<form class="panel guess" id="${id}"><label for="gi"><b>${who}</b> ${T('What is the civilians\' word?', '平民的詞是甚麼？')}</label><div class="row"><input id="gi" autocomplete="off" maxlength="30" placeholder="${P('Chinese or English', '中文或英文')}"><button type="submit" class="go sm">${T('Guess', '猜')}</button></div></form>`;
const wrongGuess = g => `<p class="on-red">${T(`“${esc(g)}” isn't the word. The game goes on.`, `「${esc(g)}」不是答案，遊戲繼續。`)}</p>`;

const LV = {
  setup() {
    const n = L.names.length, left = PAIRS.length - L.used.length;
    return `<div class="tools"><button type="button" class="link" data-a="home">← ${T('Back', '返回')}</button>${langSwitch()}</div>
<h2>${T('One phone, pass it round', '一部手機輪流傳')}</h2>
<p class="lead">${T('No internet needed. Each player takes the phone, peeks at their word, then hides it and passes it on.', '不用上網。每人輪流拿手機看自己的詞，看完蓋好再傳給下一位。')}</p>
<section class="panel"><h3>${T('Players', '玩家')} <span class="chip c-civ">${n}</span></h3>
${L.names.map((nm, i) => `<div class="row"><span class="num">${i + 1}</span><input id="p${i}" data-name="${i}" value="${esc(nm)}" maxlength="16" placeholder="${esc(defaultName(i))}" aria-label="${P(`Player ${i + 1} name`, `玩家 ${i + 1} 名字`)}" autocomplete="off"><button type="button" class="x" data-a="ldel" data-i="${i}" aria-label="${P(`Remove player ${i + 1}`, `移除玩家 ${i + 1}`)}" ${n <= 3 ? 'disabled' : ''}>×</button></div>`).join('')}
<button type="button" class="add" data-a="ladd" ${n >= 12 ? 'disabled' : ''}>+ ${T('Add player', '加玩家')}</button>
<p class="note">${T('Sample names, tap to edit. 3 to 12 players.', '示範名字，按一下可以修改。3 至 12 人。')}</p></section>
<section class="panel">${settingsHtml(n, L.uc, L.white, 'l')}${bankHtml(left)}</section>
<button type="button" class="go" data-a="lstart">${T('Start game', '開始遊戲')}</button>${howHtml()}`;
  },
  deal() {
    const g = L.g, p = g.players[g.deal], nm = esc(p.name), i = g.deal + 1, n = g.players.length;
    return `${lBar(T(`Dealing words · ${i} of ${n}`, `派詞中 · ${i}/${n}`))}
<h2>${T(`Pass the phone to ${nm}`, `把手機交給 ${nm}`)}</h2>
${cardHtml(`<b class="who">${T(`${nm}'s secret word`, `${nm} 的秘密詞`)}</b><span class="sub">${T('Tap to reveal. Make sure nobody else can see.', '按一下顯示，小心不要讓別人看到。')}</span>`, p.role === 'white', p.role === 'uc' ? g.uw : g.cw, g.shown)}
<button type="button" class="go" data-a="ldeal">${lGoText()}</button>`;
  },
  describe() {
    const g = L.g, outs = g.players.filter(p => !p.alive), left = lAlive().length;
    return `${lBar(T(`Round ${g.round} · ${left} players left`, `第 ${g.round} 輪 · 剩 ${left} 人`))}
<h2>${T('Describe your word', '描述你的詞')}</h2>
<p class="lead">${T('One sentence each, in this order. Never say the word itself.', '按以下次序每人講一句，絕對不能說出那個詞。')}</p>
<section class="panel"><ol class="ord">${g.order.map((i, k) => `<li><span class="n">${k + 1}</span><span>${esc(g.players[i].name)}</span>${k ? '' : `<span class="tag">${T('Starts', '先講')}</span>`}</li>`).join('')}</ol>
${outs.length ? `<p class="note">${P('Out so far', '已出局')}: ${outs.map(p => esc(p.name) + ' (' + roleP(p.role) + ')').join(', ')}</p>` : ''}</section>
<button type="button" class="go" data-a="lvote">${T('Everyone\'s spoken, time to vote', '全部人講完，開始投票')}</button>`;
  },
  vote() {
    const g = L.g, pk = g.pick == null ? '' : esc(g.players[g.pick].name);
    return `${lBar(T(`Round ${g.round} · vote`, `第 ${g.round} 輪 · 投票`))}
<h2>${T('Who\'s the undercover?', '誰是臥底？')}</h2>
<p class="lead">${T('Talk it over and vote out loud, then tap the player with the most votes. Tied? The tied players speak again and everyone revotes.', '討論後一齊投票，然後按得票最多的玩家。同票的話，同票的人再講一次，然後重新投票。')}</p>
<div class="grid">${g.order.map(i => `<button type="button" class="pl" data-a="lpick" data-i="${i}" aria-pressed="${g.pick === i}">${esc(g.players[i].name)}</button>`).join('')}</div>
<button type="button" class="go" data-a="lelim" ${g.pick == null ? 'disabled' : ''}>${g.pick == null ? T('Pick a player', '揀一位玩家') : T(`Vote out ${pk}`, `投 ${pk} 出局`)}</button>
<button type="button" class="ghost" data-a="lback">${T('Back to descriptions', '返回描述')}</button>`;
  },
  out() {
    const g = L.g, p = g.players[g.out], r = p.role, nm = esc(p.name);
    let body = '';
    if (r === 'white' && g.guess == null) body = guessForm('lgf', T(`${nm}, one last chance.`, `${nm}，最後機會！`));
    else {
      if (r === 'white') body = wrongGuess(g.guess) + `<button type="button" class="ghost" data-a="lguessok">${T('Actually, count it as correct', '其實算答對')}</button>`;
      const nr = g.round + 1;
      body += `<button type="button" class="go" data-a="lnext">${lVerdict() ? T('See who won', '看結果') : T(`Start round ${nr}`, `開始第 ${nr} 輪`)}</button>`;
    }
    return `${lBar(T(`Round ${g.round} · result`, `第 ${g.round} 輪 · 結果`))}
${revealHtml(p.name, r)}
${body}
<button type="button" class="ghost" data-a="lundo">${T('Undo, wrong player', '撤回，揀錯人')}</button>`;
  },
  over() {
    const g = L.g, [t, s, cls] = winText(g.winner, lAlive().filter(p => p.role !== 'civ').map(p => p.role));
    return `${overHtml(t, s, cls, g.cw, g.uw, g.players.map(p => ({ name: p.name, role: p.role, alive: p.alive, r: p.r })))}
<button type="button" class="go" data-a="lstart">${T('Play again with new words', '用新詞再玩一局')}</button>
<button type="button" class="ghost" data-a="ledit">${T('Change players', '更改玩家')}</button>`;
  }
};
const revealHtml = (name, r) => {
  const nm = esc(name);
  const line = r === 'civ' ? T('Oops, an innocent civilian.', '哎呀，冤枉了好人。') : r === 'uc' ? T('Nice catch!', '捉得好！') : T('The player with no word.', '沒有詞的那位。');
  const big = r === 'civ' ? T('a Civilian', '平民') : r === 'uc' ? T('the Undercover', '臥底') : T('Mr. White', '白板');
  return `<div class="reveal r-${r}">${agent('ag sm')}<span class="lab">${T(`${nm} is out. They were`, `${nm} 出局，身份是`)}</span><span class="big">${big}</span><span class="sub">${line}</span></div>`;
};
const overHtml = (t, s, cls, cw, uw, list) => `<div class="reveal r-${cls} win">${agent('ag')}<span class="big">${t}</span><span class="sub">${s}</span></div>
<section class="panel"><div class="pair"><div class="tile"><small>${P('Civilian word', '平民詞')}</small><b>${wBlock(cw)}</b></div><div class="tile"><small>${P('Undercover word', '臥底詞')}</small><b>${wBlock(uw)}</b></div></div>
<ul class="res">${list.map(p => `<li><span class="nm">${esc(p.name)}</span><span class="note">${p.alive ? P('Survived', '生還') : P(`Out, round ${+p.r || 0}`, `第 ${+p.r || 0} 輪出局`)}</span><span class="chip c-${ROLE[p.role] ? p.role : 'civ'}">${roleP(p.role)}</span></li>`).join('')}</ul></section>`;

/* =========================================================
   OWN-PHONE MODE: HOST (the referee)
   ========================================================= */
const hAlive = () => H.players.filter(p => p.alive);
const hName = pid => (H.players.find(p => p.pid === pid) || {}).name || '?';
const uniqueName = (name, pid) => {
  let n = name || 'Player', k = 2;
  while (H.players.some(p => p.pid !== pid && p.name.toLowerCase() === n.toLowerCase())) n = name + ' ' + k++;
  return n;
};
// Each phone may send at most 40 messages every 2 seconds; a phone that keeps flooding is disconnected.
const limiter = () => { let n = 0, t0 = Date.now(), strikes = 0; return () => { const now = Date.now(); if (now - t0 > 2000) { t0 = now; n = 0; } if (++n <= 40) return true; strikes++; return strikes > 200 ? null : false; }; };
const hostSave = () => LS.set('wiu-host', { H, t: Date.now() });
const hostCreate = name => {
  H = { ver: 2, code: newCode(), gid: 0, phase: 'lobby', players: [{ pid: myPid, name: name, role: null, alive: true, r: 0, seen: false, on: true }], uc: 1, white: false, used: LS.get('wiu-used-online', []), round: 0, order: [], cw: null, uw: null, cat: null, cands: [], voters: [], votes: {}, revote: false, out: null, guess: null, guessOk: null, winner: null, note: '', tally: null };
  if (!Array.isArray(H.used)) H.used = [];
  H.used = H.used.filter(n => Number.isInteger(n) && n >= 0 && n < PAIRS.length);
  hostBegin(false);
};
const hostBegin = resumed => {
  O = { role: 'host', code: H.code, name: H.players[0].name, status: 'connecting', v: null, ui: {}, resumed };
  mode = 'online';
  LS.del('wiu-guest');
  hostOpen(0);
  publish();
  wake();
};
const hostOpen = tries => {
  if (peer) { try { peer.destroy(); } catch (e) { /* ignore */ } }
  if (!window.Peer) { O.status = 'nolib'; render(); return; }
  const p = new Peer(PREFIX + H.code, peerOpts());
  peer = p;
  p.on('open', () => { if (peer === p) { O.status = 'open'; render(); } });
  p.on('connection', c => {
    if (c.serialization !== 'json') { try { c.close(); } catch (e) { /* ignore */ } return; } // plain JSON only
    const ok = limiter();
    c.on('data', d => { const r = ok(); if (r) hostOnData(c, d); else if (r === null) { try { c.close(); } catch (e) { /* ignore */ } } });
    c.on('close', () => hostOnClose(c));
    c.on('error', () => hostOnClose(c));
  });
  p.on('disconnected', () => { setTimeout(() => { if (peer === p && !p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) { /* retry later */ } } }, 1500); });
  p.on('error', e => {
    if (peer !== p) return;
    if (e.type === 'unavailable-id') {
      if (!O.resumed && H.players.length <= 1 && H.phase === 'lobby') { H.code = newCode(); O.code = H.code; publish(); hostOpen(0); }
      else if (tries < 8) setTimeout(() => { if (peer === p) hostOpen(tries + 1); }, 3000);
      else { O.status = 'error'; render(); }
      return;
    }
    if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) {
      if (O.status !== 'open') { O.status = e.type === 'browser-incompatible' ? 'nolib' : 'neterr'; render(); }
    }
  });
};
const hostOnData = (c, d) => {
  if (!d || typeof d !== 'object' || !H) return;
  if (d.t === 'hello') {
    const pid = d.pid, name = cleanName(d.name);
    if (!validPid(pid) || pid === myPid) return;
    let p = H.players.find(x => x.pid === pid);
    if (p) {
      const old = conns.get(pid);
      if (old && old !== c) { try { old.close(); } catch (e) { /* ignore */ } }
      if (H.phase === 'lobby' && name) p.name = uniqueName(name, pid);
    } else if (H.phase !== 'lobby') { c.send({ t: 'busy' }); setTimeout(() => c.close(), 600); return; }
    else if (H.players.length >= 12) { c.send({ t: 'full' }); setTimeout(() => c.close(), 600); return; }
    else { p = { pid, name: uniqueName(name || 'Player', pid), role: null, alive: true, r: 0, seen: false, on: true }; H.players.push(p); fixCounts(H, H.players.length); }
    conns.set(pid, c); c.pid = pid; p.on = true;
    publish();
    return;
  }
  if (!c.pid || conns.get(c.pid) !== c) return;
  act(c.pid, d);
};
const hostOnClose = c => {
  if (!H || !c.pid || conns.get(c.pid) !== c) return;
  conns.delete(c.pid);
  const p = H.players.find(x => x.pid === c.pid);
  if (p) { p.on = false; publish(); }
};
const hOrder = () => {
  const al = H.players.filter(p => p.alive).map(p => p.pid);
  const ok = al.filter(pid => H.players.find(p => p.pid === pid).role !== 'white');
  const k = al.indexOf(ok[rnd(ok.length)]);
  H.order = al.slice(k).concat(al.slice(0, k));
};
const hVerdict = () => {
  const ps = hAlive(), civ = ps.filter(p => p.role === 'civ').length;
  if (ps.length === civ) return 'civ';
  return civ <= 1 ? 'inf' : null;
};
const hStartGame = () => {
  const n = H.players.length;
  if (n < 3) return;
  fixCounts(H, n);
  let free = PAIRS.map((_, i) => i).filter(i => !H.used.includes(i));
  if (!free.length) { H.used = []; free = PAIRS.map((_, i) => i); }
  const pi = free[rnd(free.length)];
  H.used.push(pi); LS.set('wiu-used-online', H.used);
  const { cat, a, b } = pairWords(pi), swap = Math.random() < .5;
  H.cat = cat; H.cw = swap ? b : a; H.uw = swap ? a : b;
  H.players.forEach(p => { p.role = 'civ'; p.alive = true; p.r = 0; p.seen = false; });
  const idx = shuffle(H.players.map((_, i) => i));
  for (let k = 0; k < H.uc; k++) H.players[idx[k]].role = 'uc';
  if (H.white) H.players[idx[H.uc]].role = 'white';
  Object.assign(H, { gid: H.gid + 1, phase: 'word', round: 1, order: [], cands: [], voters: [], votes: {}, revote: false, out: null, guess: null, guessOk: null, winner: null, note: '', tally: null });
};
const hToDescribe = () => { hOrder(); H.phase = 'describe'; H.note = ''; };
const hOpenVote = () => {
  const al = hAlive().map(p => p.pid);
  Object.assign(H, { phase: 'vote', cands: al.slice(), voters: al.slice(), votes: {}, revote: false, note: '' });
};
const hTally = () => {
  const cnt = {};
  Object.values(H.votes).forEach(t => { cnt[t] = (cnt[t] || 0) + 1; });
  const max = Math.max(0, ...Object.values(cnt));
  if (!max) return;
  H.tally = H.cands.map(c => [hName(c), cnt[c] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  const top = H.cands.filter(c => cnt[c] === max);
  if (top.length === 1) {
    const p = H.players.find(x => x.pid === top[0]);
    p.alive = false; p.r = H.round;
    Object.assign(H, { out: p.pid, guess: null, guessOk: null, phase: 'out', note: '' });
  } else if (!H.revote) {
    const al = hAlive().map(p => p.pid);
    let voters = al.filter(x => !top.includes(x));
    if (!voters.length) voters = al;
    Object.assign(H, { cands: top, voters, votes: {}, revote: true, note: 'tie' });
  } else {
    Object.assign(H, { out: null, guess: null, guessOk: null, phase: 'out', note: 'tie2' });
  }
};
const hNext = () => {
  const v = hVerdict();
  if (v) { H.winner = v; H.phase = 'over'; }
  else { H.round++; hToDescribe(); }
};
const act = (pid, d) => {
  if (!H || !d || typeof d !== 'object') return;
  const p = H.players.find(x => x.pid === pid);
  if (!p) return;
  const isHostPid = pid === myPid;
  if (d.t === 'seen') {
    if (H.phase === 'word') { p.seen = true; if (H.players.every(x => x.seen)) hToDescribe(); }
  } else if (d.t === 'vote') {
    const to = String(d.to || '');
    if (H.phase === 'vote' && H.voters.includes(pid) && H.cands.includes(to) && to !== pid && !(pid in H.votes)) {
      H.votes[pid] = to;
      if (H.voters.every(v => v in H.votes)) hTally();
    }
  } else if (d.t === 'guess') {
    const g = String(d.text || '').trim().slice(0, 30);
    if (H.phase === 'out' && H.out === pid && p.role === 'white' && H.guess == null && g) {
      H.guess = g; H.guessOk = guessMatches(g, H.cw);
      if (H.guessOk) { H.winner = 'white'; H.phase = 'over'; }
    }
  } else if (isHostPid) {
    const t = d.t;
    if (H.phase === 'lobby' && t === 'ucm') { H.uc--; fixCounts(H, H.players.length); }
    else if (H.phase === 'lobby' && t === 'ucp') { H.uc++; fixCounts(H, H.players.length); }
    else if (H.phase === 'lobby' && t === 'white') { H.white = !H.white; fixCounts(H, H.players.length); }
    else if (H.phase === 'lobby' && t === 'kick' && validPid(d.pid) && d.pid !== myPid) {
      const c = conns.get(d.pid);
      if (c) { try { c.send({ t: 'kicked' }); } catch (e) { /* ignore */ } setTimeout(() => { try { c.close(); } catch (e) { /* ignore */ } }, 400); conns.delete(d.pid); }
      H.players = H.players.filter(x => x.pid !== d.pid); fixCounts(H, H.players.length);
    }
    else if ((H.phase === 'lobby' || H.phase === 'over') && t === 'start') hStartGame();
    else if (H.phase === 'word' && t === 'skipwait') hToDescribe();
    else if (H.phase === 'describe' && t === 'openvote') hOpenVote();
    else if (H.phase === 'vote' && t === 'closevote') hTally();
    else if (H.phase === 'out' && t === 'guessok') {
      const out = H.players.find(x => x.pid === H.out);
      if (!out || out.role !== 'white' || H.guess == null || H.guessOk) return;
      H.guessOk = true; H.winner = 'white'; H.phase = 'over';
    }
    else if (H.phase === 'out' && t === 'next') {
      const out = H.players.find(x => x.pid === H.out);
      if (out && out.role === 'white' && H.guess == null && !d.skip) return;
      hNext();
    }
    else if (H.phase === 'over' && t === 'lobby') {
      H.players.forEach(x => { x.role = null; x.alive = true; x.r = 0; x.seen = false; });
      Object.assign(H, { phase: 'lobby', note: '', tally: null });
    }
    else return;
  } else return;
  publish();
};
const viewFor = pid => {
  const me = H.players.find(p => p.pid === pid), over = H.phase === 'over', inGame = H.phase !== 'lobby';
  return {
    gid: H.gid, code: H.code, phase: H.phase, me: pid, host: myPid, round: H.round, uc: H.uc, white: H.white,
    players: H.players.map(p => ({ pid: p.pid, name: p.name, on: p.pid === myPid ? true : p.on, alive: p.alive, r: p.r, seen: p.seen, voted: H.phase === 'vote' && (p.pid in H.votes), role: inGame && (over || !p.alive) ? p.role : null })),
    order: H.order, cands: H.cands, voters: H.voters, revote: H.revote, myVote: H.votes[pid] || null, nVoted: Object.keys(H.votes).length,
    out: H.out, guess: H.guess, guessOk: H.guessOk, winner: H.winner, note: H.note, tally: H.phase === 'out' ? H.tally : null,
    word: me && inGame && me.role && me.role !== 'white' ? (me.role === 'uc' ? H.uw : H.cw) : null,
    isWhite: !!(me && inGame && me.role === 'white'),
    cw: over ? H.cw : null, uw: over ? H.uw : null,
    left: PAIRS.length - H.used.length
  };
};
const publish = () => {
  if (!H) return;
  hostSave();
  conns.forEach((c, pid) => { if (c.open) { try { c.send({ t: 'state', v: viewFor(pid) }); } catch (e) { /* dropped */ } } });
  O.v = viewFor(myPid); O.code = H.code;
  onView(); render();
};
const hostEnd = () => {
  conns.forEach(c => { try { c.send({ t: 'closed' }); } catch (e) { /* ignore */ } });
  setTimeout(() => { conns.forEach(c => { try { c.close(); } catch (e) { /* ignore */ } }); conns.clear(); if (peer) { try { peer.destroy(); } catch (e) { /* ignore */ } peer = null; } }, 400);
  LS.del('wiu-host'); H = null; O = null; mode = 'home'; render();
};

/* =========================================================
   OWN-PHONE MODE: GUEST
   ========================================================= */
const guestStart = (code, name) => {
  O = { role: 'guest', code, name, status: 'connecting', v: null, ui: {}, tries: 0 };
  mode = 'online';
  LS.set('wiu-name', name); LS.set('wiu-guest', { code, name, t: Date.now() });
  render(); guestConnect(); wake();
};
const guestConnect = () => {
  clearTimeout(retryT);
  if (!O || O.role !== 'guest') return;
  if (!window.Peer) { O.status = 'nolib'; render(); return; }
  const dial = () => {
    if (!O || O.role !== 'guest') return;
    if (gConn) { const old = gConn; gConn = null; try { old.close(); } catch (e) { /* ignore */ } }
    const c = peer.connect(PREFIX + O.code, { reliable: true, serialization: 'json' });
    gConn = c;
    const t = setTimeout(() => { if (gConn === c && !c.open) guestLost(); }, 12000);
    c.on('open', () => { clearTimeout(t); O.tries = 0; c.send({ t: 'hello', pid: myPid, name: O.name }); });
    c.on('data', d => { if (gConn === c) guestOnData(d); });
    c.on('close', () => { if (gConn === c) guestLost(); });
    c.on('error', () => { if (gConn === c) guestLost(); });
  };
  if (peer && !peer.destroyed && peer.open) { dial(); return; }
  if (peer) { try { peer.destroy(); } catch (e) { /* ignore */ } }
  const p = new Peer(peerOpts());
  peer = p;
  p.on('open', () => { if (peer === p) dial(); });
  p.on('disconnected', () => { setTimeout(() => { if (peer === p && !p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) { /* ignore */ } } }, 1500); });
  p.on('error', e => {
    if (peer !== p || !O) return;
    if (e.type === 'peer-unavailable') { if (O.v) guestLost(); else { O.status = 'nohost'; render(); } return; }
    if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { if (O.v) guestLost(); else { O.status = 'neterr'; render(); } }
    if (e.type === 'browser-incompatible') { O.status = 'nolib'; render(); }
  });
};
const guestLost = () => {
  if (!O || O.role !== 'guest' || ['kicked', 'busy', 'full', 'closed'].includes(O.status)) return;
  O.status = 'lost'; render();
  clearTimeout(retryT);
  if (O.tries < 40) {
    O.tries++;
    retryT = setTimeout(() => { if (document.visibilityState === 'visible') guestConnect(); else guestLost(); }, 3000);
  }
};
const guestOnData = d => {
  if (!d || typeof d !== 'object' || !O) return;
  if (d.t === 'state' && d.v && typeof d.v === 'object' && !Array.isArray(d.v)) { O.v = d.v; O.status = 'open'; onView(); renderSoon(); }
  else if (d.t === 'busy' || d.t === 'full') { O.status = d.t; render(); }
  else if (d.t === 'kicked' || d.t === 'closed') { O.status = d.t; LS.del('wiu-guest'); render(); }
};
const guestLeave = () => {
  clearTimeout(retryT);
  if (gConn) { const c = gConn; gConn = null; try { c.close(); } catch (e) { /* ignore */ } }
  if (peer) { try { peer.destroy(); } catch (e) { /* ignore */ } peer = null; }
  LS.del('wiu-guest'); O = null; mode = 'home'; render();
};
const send = d => {
  if (!O) return;
  if (O.role === 'host') act(myPid, d);
  else if (gConn && gConn.open) { try { gConn.send(d); } catch (e) { guestLost(); } }
};
const onView = () => {
  const v = O.v;
  if (O.ui.gid !== v.gid) O.ui = { gid: v.gid, shown: false, pick: null, peek: false, phase: v.phase };
  if (O.ui.phase !== v.phase || O.ui.revote !== v.revote) { O.ui.pick = null; O.ui.phase = v.phase; O.ui.revote = v.revote; }
};

/* ---------- Own-phone views ---------- */
const inviteUrl = () => {
  const u = new URL(location.href);
  const q = new URLSearchParams();
  q.set('room', O.code);
  if (IS_LOCAL) TEST_KEYS.forEach(k => { if (params.get(k)) q.set(k, params.get(k)); });
  return u.origin + u.pathname + '?' + q.toString();
};
const qrSvg = text => {
  try { if (!window.qrcode) return ''; const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  catch (e) { return ''; }
};
const oBar = t => `<div class="bar"><span>${t}</span><button type="button" data-a="leave">${O.role === 'host' ? T('End room', '結束房間') : T('Leave', '離開')}</button></div>`;
const meP = () => arr(O.v.players).find(p => p.pid === O.v.me) || {};
const pName = pid => esc((arr(O.v.players).find(p => p.pid === pid) || {}).name || '?');
const isHost = () => O.role === 'host';
const hostName = () => pName(O.v.host);
const roomT = (en, zh) => { const c = esc(O.v.code); return T(`Room ${c}${en ? ' · ' + en : ''}`, `房間 ${c}${zh ? ' · ' + zh : ''}`); };
const peekHtml = () => {
  const v = O.v;
  const inner = O.ui.peek ? (v.isWhite ? T('You are <b>Mr. White</b>', '你是<b>白板</b>') : `${P('Your word', '你的詞')}: <b>${wInline(v.word)}</b>`) : T('Your word is hidden', '你的詞已隱藏');
  return `<div class="peek"><span>${inner}</span><button type="button" data-a="peek">${O.ui.peek ? T('Hide', '隱藏') : T('Peek', '偷看')}</button></div>`;
};
const banner = () => (O.role === 'guest' && O.status === 'lost')
  ? `<div class="banner" role="status"><span>${T('Connection lost. Reconnecting…', '連線中斷，正在重新連線…')}</span><button type="button" data-a="reconnect">${T('Retry', '重試')}</button></div>` : '';
const plist = (players, extra) => `<ul class="plist">${players.map(p => `<li><span class="dot${p.on ? '' : ' off'}" title="${p.on ? P('Connected', '已連線') : P('Offline', '離線')}"></span><span class="nm">${esc(p.name)} ${p.pid === O.v.me ? `<span class="you">${P('(you)', '（你）')}</span>` : ''}</span>${extra(p)}</li>`).join('')}</ul>`;
const tieNote = v => {
  const n = joinNames(arr(v.cands).map(pName));
  return T(`Tie between ${n.en}. They each speak again, then everyone else votes.`, `${n.zh} 同票。他們各自再講一次，然後其他人投票。`);
};

const OV = {
  lobby() {
    const v = O.v, PL = arr(v.players), n = PL.length;
    const players = plist(PL, p => p.pid === v.host ? `<span class="chip c-ok">${P('Host', '房主')}</span>` : (isHost() ? `<button type="button" class="x" data-a="kick" data-pid="${esc(p.pid)}" aria-label="${P(`Remove ${esc(p.name)}`, `移除 ${esc(p.name)}`)}">×</button>` : ''));
    if (!isHost()) {
      const uc = +v.uc || 1;
      return `${oBar(roomT())}${banner()}
<div class="tools end">${langSwitch()}</div>
<h2>${T('You\'re in!', '你已加入！')}</h2>
<p class="on-red">${T(`Waiting for ${hostName()} to start the game. Keep this page open.`, `等待 ${hostName()} 開始遊戲，請保持這個頁面開著。`)}</p>
<section class="panel"><h3>${T('Players', '玩家')} <span class="chip c-civ">${n}</span></h3>${players}</section>
<section class="panel"><p class="note flush">${T(`${uc} undercover${uc > 1 ? 's' : ''} · Mr. White ${v.white ? 'on' : 'off'}`, `${uc} 個臥底 · 白板${v.white ? '開' : '關'}`)}</p></section>${howHtml()}`;
    }
    const url = inviteUrl();
    return `${oBar(O.status === 'open' ? T('Room open', '房間已開') : T('Opening room…', '正在開房…'))}
<div class="tools end">${langSwitch()}</div>
<h2>${T('Invite your friends', '邀請朋友')}</h2>
<section class="panel"><div class="room"><div><p class="note flush-b">${P('Room code', '房號')}</p><div class="code">${esc(v.code)}</div><button type="button" class="ghost" data-a="share">${T('Share invite link', '分享邀請連結')}</button></div><div class="qr" role="img" aria-label="${P('QR code for the invite link', '邀請連結 QR code')}">${qrSvg(url)}</div></div>
<p class="note">${T('Friends scan the QR code, or open the game and tap Join with this code.', '朋友掃描 QR code，或打開遊戲按「加入遊戲」輸入房號。')}</p></section>
<section class="panel"><h3>${T('Players', '玩家')} <span class="chip c-civ">${n}</span></h3>${players}${n < 3 ? `<p class="note">${T('Waiting for at least 3 players.', '最少要 3 人才可開始。')}</p>` : ''}</section>
<section class="panel">${settingsHtml(n, v.uc, v.white, 'o')}${bankHtml(v.left)}</section>
<button type="button" class="go" data-a="ostart" ${n < 3 ? 'disabled' : ''}>${T('Start game', '開始遊戲')}</button>`;
  },
  word() {
    const v = O.v, me = meP(), PL = arr(v.players), ready = PL.filter(p => p.seen).length, n = PL.length;
    if (!me.seen) {
      return `${oBar(roomT('your word', '你的詞'))}${banner()}
<h2>${T('Your secret word', '你的秘密詞')}</h2>
${cardHtml(`<b class="who">${T('Tap to reveal', '按一下顯示')}</b><span class="sub">${T('Keep your screen away from the others.', '不要讓別人看到你的螢幕。')}</span>`, v.isWhite, v.word, O.ui.shown)}
<button type="button" class="go" data-a="oseen">${O.ui.shown ? T('Got it, I\'m ready', '記住了，準備好') : T('Reveal my word', '顯示我的詞')}</button>`;
    }
    return `${oBar(roomT('getting ready', '準備中'))}${banner()}
${peekHtml()}
<h2>${T('Waiting for everyone', '等待其他人')}</h2>
<section class="panel"><p class="flush">${T(`<b>${ready} of ${n}</b> have seen their word`, `<b>${ready}/${n}</b> 人已看詞`)}</p><div class="prog"><i data-w="${n ? Math.round(ready / n * 100) : 0}"></i></div>
${plist(PL, p => p.seen ? `<span class="chip c-ok">${P('Ready', '準備好')}</span>` : `<span class="note">${P('Looking…', '查看中…')}</span>`)}</section>
${isHost() ? `<button type="button" class="ghost" data-a="skipwait">${T('Start the round anyway', '直接開始這一輪')}</button>` : ''}`;
  },
  describe() {
    const v = O.v, PL = arr(v.players), outs = PL.filter(p => !p.alive), r = +v.round || 1;
    return `${oBar(roomT(`round ${r}`, `第 ${r} 輪`))}${banner()}
${peekHtml()}
<h2>${T('Describe your word', '描述你的詞')}</h2>
<p class="on-red">${T('One sentence each, out loud, in this order. Never say the word itself.', '按以下次序每人大聲講一句，絕對不能說出那個詞。')}</p>
<section class="panel"><ol class="ord">${arr(v.order).map((pid, k) => `<li><span class="n">${k + 1}</span><span>${pName(pid)} ${pid === v.me ? `<span class="you">${P('(you)', '（你）')}</span>` : ''}</span>${k ? '' : `<span class="tag">${T('Starts', '先講')}</span>`}</li>`).join('')}</ol>
${outs.length ? `<p class="note">${P('Out so far', '已出局')}: ${outs.map(p => esc(p.name) + ' (' + roleP(p.role) + ')').join(', ')}</p>` : ''}</section>
${isHost() ? `<button type="button" class="go" data-a="openvote">${T('Everyone\'s spoken, open the vote', '全部人講完，開始投票')}</button>` : `<p class="on-red">${T(`${hostName()} opens the vote when everyone has spoken.`, `全部人講完後，${hostName()} 會開始投票。`)}</p>`}`;
  },
  vote() {
    const v = O.v, me = meP(), voters = arr(v.voters), cands = arr(v.cands), r = +v.round || 1;
    const canVote = me.alive && voters.includes(v.me) && !v.myVote;
    let body;
    if (canVote) {
      const pick = O.ui.pick, pk = pick ? pName(pick) : '';
      body = `<div class="grid">${cands.filter(c => c !== v.me).map(c => `<button type="button" class="pl" data-a="opick" data-pid="${esc(c)}" aria-pressed="${pick === c}">${pName(c)}</button>`).join('')}</div>
<button type="button" class="go" data-a="ovote" ${pick ? '' : 'disabled'}>${pick ? T(`Vote for ${pk}`, `投 ${pk}`) : T('Pick a player', '揀一位玩家')}</button>`;
    } else if (v.myVote) body = `<section class="panel"><p class="flush">${T(`You voted for <b>${pName(v.myVote)}</b>. Waiting for the others.`, `你投了 <b>${pName(v.myVote)}</b>，等待其他人。`)}</p></section>`;
    else if (!me.alive) body = `<section class="panel"><p class="flush">${T('You\'re out, so you can\'t vote this time. Enjoy the show.', '你已出局，這次不能投票，安心看戲吧。')}</p></section>`;
    else body = `<section class="panel"><p class="flush">${T('You\'re in the tie. Make your case while the others vote.', '你在同票之中，趁其他人投票時為自己辯護吧。')}</p></section>`;
    const waiting = voters.filter(pid => !(arr(v.players).find(p => p.pid === pid) || {}).voted);
    const nv = +v.nVoted || 0, m = voters.length;
    return `${oBar(roomT(`round ${r}`, `第 ${r} 輪`))}${banner()}
${peekHtml()}
<h2>${v.revote ? T('Tie-break vote', '同票重投') : T('Who\'s the undercover?', '誰是臥底？')}</h2>
${v.note === 'tie' ? `<p class="on-red">${tieNote(v)}</p>` : ''}
${body}
<section class="panel"><p class="flush">${T(`<b>${nv} of ${m}</b> votes in`, `已投 <b>${nv}/${m}</b> 票`)}</p><div class="prog"><i data-w="${m ? Math.round(nv / m * 100) : 0}"></i></div>
${waiting.length ? `<p class="note">${P('Still voting', '仍在投票')}: ${waiting.map(pName).join(', ')}</p>` : ''}</section>
${isHost() && nv > 0 ? `<button type="button" class="ghost" data-a="closevote">${T('Close the vote now', '立即結束投票')}</button>` : ''}`;
  },
  out() {
    const v = O.v, PL = arr(v.players), op = PL.find(p => p.pid === v.out), r = +v.round || 1;
    let top, body = '';
    if (!op) top = `<div class="reveal r-civ">${agent('ag sm')}<span class="big">${T('Nobody is out', '沒有人出局')}</span><span class="sub">${T('Another tie, so nobody is out this round.', '再次同票，這輪沒有人出局。')}</span></div>`;
    else {
      top = revealHtml(op.name, ROLE[op.role] ? op.role : 'civ');
      if (op.role === 'white' && v.guess == null) {
        body = v.out === v.me ? guessForm('ogf', T('One last chance.', '最後機會！'))
          : `<p class="on-red">${T(`Waiting for ${esc(op.name)} to guess the civilians' word…`, `等待 ${esc(op.name)} 猜平民的詞…`)}</p>`;
      } else if (op.role === 'white') {
        body = wrongGuess(v.guess) + (isHost() ? `<button type="button" class="ghost" data-a="oguessok">${T('Actually, count it as correct', '其實算答對')}</button>` : '');
      }
    }
    const tally = arr(v.tally).length ? `<section class="panel"><p class="note flush">${P('Votes', '票數')}: ${arr(v.tally).map(t => esc(t[0]) + ' ' + esc(t[1])).join(' · ')}</p></section>` : '';
    const waitingGuess = op && op.role === 'white' && v.guess == null;
    let ctrl = '';
    if (isHost()) {
      const ending = H && !waitingGuess && hVerdict();
      ctrl = `<button type="button" class="go" data-a="onext" ${waitingGuess ? 'disabled' : ''}>${ending ? T('See who won', '看結果') : T(`Start round ${r + 1}`, `開始第 ${r + 1} 輪`)}</button>`
        + (waitingGuess ? `<button type="button" class="ghost" data-a="oskip">${T('Skip the guess', '跳過猜詞')}</button>` : '');
    } else if (!waitingGuess) ctrl = `<p class="on-red">${T(`Waiting for ${hostName()} to continue.`, `等待 ${hostName()} 繼續。`)}</p>`;
    return `${oBar(roomT(`round ${r}`, `第 ${r} 輪`))}${banner()}
${top}${tally}${body}${ctrl}`;
  },
  over() {
    const v = O.v, PL = arr(v.players);
    const [t, s, cls] = winText(v.winner, PL.filter(p => p.alive && p.role !== 'civ').map(p => p.role));
    return `${oBar(roomT('game over', '遊戲結束'))}${banner()}${overHtml(t, s, cls, v.cw, v.uw, PL)}
${isHost() ? `<button type="button" class="go" data-a="ostart">${T('Play again with new words', '用新詞再玩一局')}</button><button type="button" class="ghost" data-a="olobby">${T('Back to lobby', '返回大廳')}</button>` : `<p class="on-red">${T(`Waiting for ${hostName()} to start another game.`, `等待 ${hostName()} 開始下一局。`)}</p><button type="button" class="ghost" data-a="leave">${T('Leave room', '離開房間')}</button>`}
<div class="tools end">${langSwitch()}</div>`;
  }
};
const STATUS = {
  connecting: [['Joining room…', '正在加入房間…'], ['Connecting to the host\'s phone.', '正在連接房主的手機。']],
  nohost: [['Room not found', '找不到房間'], ['Check the code with the host. Their phone needs to have the game open.', '請向房主確認房號，房主的手機要開著遊戲。']],
  neterr: [['Can\'t reach the connection server', '連不上連線伺服器'], ['Check your internet connection and try again. If you\'re using a VPN, try turning it off.', '請檢查網絡後再試。如果開了 VPN，請試試關掉。']],
  busy: [['This game has already started', '遊戲已經開始'], ['Ask the host to go back to the lobby, then try again.', '請房主返回大廳後再試。']],
  full: [['This room is full', '房間已滿'], ['A room holds up to 12 players.', '每個房間最多 12 人。']],
  kicked: [['You were removed from the room', '你已被移出房間'], ['Ask the host if this was a mistake.', '如果弄錯了，請問問房主。']],
  closed: [['The host ended the room', '房主已結束房間'], ['Thanks for playing!', '多謝參與！']],
  nolib: [['Online play isn\'t available', '暫時不能網上對戰'], ['The connection library didn\'t load. Check your internet and reload the page.', '連線元件載入失敗，請檢查網絡後重新載入頁面。']],
  lost: [['Connection lost', '連線中斷'], ['Trying to reconnect to the host… If this keeps happening and you\'re using a VPN, try turning it off.', '正在重新連接房主…如果一直連不上而你開了 VPN，請試試關掉。']],
  error: [['Couldn\'t open the room', '開房失敗'], ['Please try again in a moment.', '請稍後再試。']]
};
const vStatus = () => {
  const st = O.status, [t, s] = STATUS[st] || STATUS.connecting;
  const hostOpening = O.role === 'host' && st === 'connecting';
  const busy = st === 'connecting' || st === 'lost' || hostOpening;
  const retry = ['nohost', 'neterr', 'busy', 'full', 'lost', 'error'].includes(st);
  const c = esc(O.code || '');
  return `<div class="status">${agent('ag' + (busy ? ' bob' : ''))}
<h2>${hostOpening ? T('Opening room…', '正在開房…') : T(t[0], t[1])}</h2>
${c ? `<p class="on-red"><b>${P('Room', '房間')} ${c}</b></p>` : ''}
<p class="on-red">${T(s[0], s[1])}</p>
${retry ? `<button type="button" class="go" data-a="retry">${T('Try again', '再試一次')}</button>` : ''}
<button type="button" class="ghost" data-a="${O.role === 'host' ? 'leave' : 'gback'}">${T('Back to start', '返回主頁')}</button></div>`;
};
const vOnline = () => {
  if (!O) return vHome();
  if (O.role === 'guest' && (O.status !== 'open' && !(O.status === 'lost' && O.v))) return vStatus();
  if (O.role === 'host' && (!O.v || ['nolib', 'neterr', 'error'].includes(O.status))) return vStatus();
  return (OV[O.v.phase] || OV.lobby)();
};

/* ---------- Home and forms ---------- */
const savedHost = () => { const hs = LS.get('wiu-host', null); return hs && hs.H && hs.H.ver === 2 && hs.H.code && Date.now() - hs.t < SIX_HOURS ? hs : null; };
const vHome = () => {
  const hs = savedHost(), gs = LS.get('wiu-guest', null);
  const resumeGuest = !hs && gs && gs.code && Date.now() - gs.t < SIX_HOURS;
  return `<div class="tools end">${langSwitch()}</div>
<header class="top">${agent('logo')}<h1>${T('Who is the Undercover', '誰是臥底')}</h1></header>
<p class="lead">${T('Most of you share a secret word. The undercover gets a close but different one. Describe, bluff, vote, and catch them.', '大部分人拿到同一個秘密詞，臥底的詞相似但不同。描述、偽裝、投票，把臥底揪出來！')}</p>
${hs ? `<div class="resume"><span>${T(`Your room ${esc(hs.H.code)} is still open`, `你的房間 ${esc(hs.H.code)} 仍然開著`)}</span><button type="button" data-a="resumehost">${T('Resume', '返回')}</button></div>` : ''}
${resumeGuest ? `<div class="resume"><span>${T(`Rejoin room ${esc(gs.code)}?`, `重新加入房間 ${esc(gs.code)}？`)}</span><button type="button" data-a="rejoin">${T('Rejoin', '重新加入')}</button></div>` : ''}
<div class="menu">
<button type="button" class="opt main" data-a="fhost"><b>${T('Host a game', '開房')}</b><span>${T('Everyone plays on their own phone. You get a room code to share.', '每人用自己的手機玩，你會得到房號分享給朋友。')}</span></button>
<button type="button" class="opt" data-a="fjoin"><b>${T('Join a game', '加入遊戲')}</b><span>${T('Enter the 4-letter code from the host.', '輸入房主給你的 4 個英文字母房號。')}</span></button>
<button type="button" class="opt" data-a="local"><b>${T('One phone, pass it round', '一部手機輪流傳')}</b><span>${T('No internet needed.', '不用上網。')}</span></button>
</div>${howHtml()}`;
};
const FORM_ERR = { name: ['Please enter your name.', '請輸入名字。'], code: ['The room code has 4 letters.', '房號是 4 個英文字母。'] };
const vForm = () => {
  const join = form.kind === 'join', err = FORM_ERR[form.err];
  return `<div class="tools"><button type="button" class="link" data-a="home">← ${T('Back', '返回')}</button>${langSwitch()}</div>
<h2>${join ? T('Join a game', '加入遊戲') : T('Host a game', '開房')}</h2>
<p class="on-red">${join ? T('Ask the host for the room code on their screen.', '向房主取得螢幕上的房號。') : T('You\'ll get a room code and a QR code for your friends. You play too.', '你會得到房號和 QR code 給朋友，你自己也會一起玩。')}</p>
<form class="panel" id="${join ? 'jf' : 'hf'}" autocomplete="off">
<label class="field" for="fn"><span>${T('Your name', '你的名字')}</span><input id="fn" maxlength="16" value="${esc(form.name)}" placeholder="${P('e.g. Chloe', '例如：阿欣')}" required></label>
${join ? `<label class="field" for="fc"><span>${T('Room code', '房號')}</span><input id="fc" class="codein" maxlength="4" value="${esc(form.code)}" placeholder="ABCD" autocapitalize="characters" spellcheck="false" required></label>` : ''}
<button type="submit" class="go">${join ? T('Join room', '加入房間') : T('Create room', '開房')}</button>
${err ? `<p class="note" role="alert">${T(err[0], err[1])}</p>` : ''}
</form>`;
};

/* ---------- Render ---------- */
let renderT = null;
const renderSoon = () => { if (!renderT) renderT = setTimeout(() => { renderT = null; render(); }, 60); };
const render = () => {
  const keep = {}, ae = document.activeElement, focusId = ae && ae.id && app.contains(ae) ? ae.id : null;
  app.querySelectorAll('input[id]').forEach(i => { keep[i.id] = i.value; });
  let html;
  if (mode === 'home') html = vHome();
  else if (mode === 'form') html = vForm();
  else if (mode === 'local') html = (LV[L.screen] || LV.setup)();
  else html = vOnline();
  app.innerHTML = html;
  app.querySelectorAll('[data-w]').forEach(el => { el.style.width = Math.max(0, Math.min(100, +el.dataset.w || 0)) + '%'; });
  const key = mode + ':' + (mode === 'local' ? L.screen + (L.g ? L.g.deal : '') : mode === 'online' && O ? (O.v ? O.v.phase + O.v.gid + O.v.round + (O.v.revote ? 'r' : '') : O.status) : form.kind);
  if (key !== lastKey) { window.scrollTo(0, 0); lastKey = key; }
  else {
    Object.keys(keep).forEach(id => { const el = document.getElementById(id); if (el && !el.dataset.name) el.value = keep[id]; });
    if (focusId) { const el = document.getElementById(focusId); if (el) el.focus(); }
  }
};

/* ---------- Events ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  // language and navigation
  if (a === 'lang') { const l = b.dataset.l; if (['both', 'zh', 'en'].includes(l)) { lang = l; LS.set('wiu-lang', l); setLangAttr(); render(); } return; }
  if (a === 'home') { mode = 'home'; form.err = ''; render(); return; }
  if (a === 'fhost' || a === 'fjoin') { form.kind = a === 'fhost' ? 'host' : 'join'; form.err = ''; mode = 'form'; render(); const f = document.getElementById('fn'); if (f && !f.value) f.focus(); return; }
  if (a === 'local') { if (!L) localInit(); L.screen = L.g && L.screen !== 'setup' ? L.screen : 'setup'; mode = 'local'; render(); return; }
  if (a === 'resumehost') { const hs = savedHost(); if (hs) { H = hs.H; H.players.forEach(p => { p.on = p.pid === myPid; }); hostBegin(true); } return; }
  if (a === 'rejoin') { const gs = LS.get('wiu-guest', null); if (gs) guestStart(gs.code, gs.name || form.name || 'Player'); return; }
  // one-phone mode
  const g = L && L.g, i = +b.dataset.i;
  switch (a) {
    case 'ladd': if (L.names.length < 12) { L.names.push(''); fixCounts(L, L.names.length); localSave(); render(); const el = document.getElementById('p' + (L.names.length - 1)); if (el) el.focus(); } return;
    case 'ldel': if (L.names.length > 3) { L.names.splice(i, 1); fixCounts(L, L.names.length); localSave(); render(); } return;
    case 'lucm': L.uc--; fixCounts(L, L.names.length); localSave(); render(); return;
    case 'lucp': L.uc++; fixCounts(L, L.names.length); localSave(); render(); return;
    case 'lwhite': L.white = !L.white; fixCounts(L, L.names.length); localSave(); render(); return;
    case 'lstart': lStart(); return;
    case 'ldeal':
      if (!g.shown) { g.shown = true; flipCard(true, '[data-a=ldeal]', lGoText()); }
      else { g.shown = false; if (g.deal < g.players.length - 1) g.deal++; else { lOrder(); L.screen = 'describe'; } render(); }
      return;
    case 'lvote': g.pick = null; L.screen = 'vote'; render(); return;
    case 'lpick': g.pick = i; render(); return;
    case 'lelim': if (g.pick != null) { const p = g.players[g.pick]; p.alive = false; p.r = g.round; g.out = g.pick; g.pick = null; g.guess = null; L.screen = 'out'; render(); } return;
    case 'lundo': { const p = g.players[g.out]; p.alive = true; p.r = 0; g.pick = g.out; g.out = null; g.guess = null; L.screen = 'vote'; render(); } return;
    case 'lguessok': if (g.guess != null) { g.guessOk = true; g.winner = 'white'; L.screen = 'over'; render(); } return;
    case 'lback': L.screen = 'describe'; render(); return;
    case 'lnext': lNext(); return;
    case 'ledit': L.g = null; L.screen = 'setup'; render(); return;
    case 'lquit': armOrDo(b, T('Tap again to quit', '再按一下離開'), () => { L.g = null; L.screen = 'setup'; mode = 'home'; render(); }); return;
  }
  // flip card (both modes)
  if (a === 'card') {
    if (mode === 'local') { g.shown = !g.shown; flipCard(g.shown, '[data-a=ldeal]', lGoText()); }
    else if (O) { O.ui.shown = !O.ui.shown; flipCard(O.ui.shown, '[data-a=oseen]', O.ui.shown ? T('Got it, I\'m ready', '記住了，準備好') : T('Reveal my word', '顯示我的詞')); }
    return;
  }
  if (!O) return;
  // own-phone mode
  switch (a) {
    case 'oseen': if (!O.ui.shown) { O.ui.shown = true; flipCard(true, '[data-a=oseen]', T('Got it, I\'m ready', '記住了，準備好')); } else { O.ui.shown = false; send({ t: 'seen' }); } return;
    case 'peek': O.ui.peek = !O.ui.peek; render(); clearTimeout(O.ui.pt); if (O.ui.peek) O.ui.pt = setTimeout(() => { if (O && O.ui.peek) { O.ui.peek = false; render(); } }, 4000); return;
    case 'opick': O.ui.pick = b.dataset.pid; render(); return;
    case 'ovote': if (O.ui.pick) { send({ t: 'vote', to: O.ui.pick }); O.ui.pick = null; } return;
    case 'oucm': send({ t: 'ucm' }); return;
    case 'oucp': send({ t: 'ucp' }); return;
    case 'owhite': send({ t: 'white' }); return;
    case 'kick': send({ t: 'kick', pid: b.dataset.pid }); return;
    case 'ostart': send({ t: 'start' }); return;
    case 'skipwait': send({ t: 'skipwait' }); return;
    case 'openvote': send({ t: 'openvote' }); return;
    case 'closevote': send({ t: 'closevote' }); return;
    case 'onext': send({ t: 'next' }); return;
    case 'oskip': send({ t: 'next', skip: true }); return;
    case 'oguessok': send({ t: 'guessok' }); return;
    case 'olobby': send({ t: 'lobby' }); return;
    case 'share': share(b); return;
    case 'reconnect': O.tries = 0; guestConnect(); return;
    case 'retry':
      if (O.role === 'guest') { O.status = 'connecting'; O.tries = 0; render(); guestConnect(); }
      else { O.status = 'connecting'; render(); hostOpen(0); }
      return;
    case 'gback': guestLeave(); return;
    case 'leave':
      if (O.role === 'host') armOrDo(b, T('Tap again to end', '再按一下結束'), hostEnd);
      else armOrDo(b, T('Tap again to leave', '再按一下離開'), guestLeave);
      return;
  }
});
const armOrDo = (b, html, fn) => {
  if (b.dataset.arm) { fn(); return; }
  const old = b.innerHTML;
  b.dataset.arm = '1'; b.innerHTML = html;
  setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.innerHTML = old; } }, 3000);
};
const share = async b => {
  const url = inviteUrl(), old = b.innerHTML;
  try { if (navigator.share) { await navigator.share({ title: P('Who is the Undercover', '誰是臥底'), text: P('Join my game! Room code ', '一齊玩誰是臥底！房號 ') + O.code, url }); return; } }
  catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.innerHTML = T('Link copied', '已複製連結'); }
  catch (e) { b.textContent = url; }
  setTimeout(() => { if (b.isConnected) b.innerHTML = old; }, 2500);
};
app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.name != null && L) { L.names[+t.dataset.name] = t.value; localSave(); }
  if (t.id === 'fc') { const c = t.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (c !== t.value) t.value = c; form.code = c; }
  if (t.id === 'fn') form.name = t.value;
});
app.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'hf' || f.id === 'jf') {
    const name = cleanName(document.getElementById('fn').value);
    if (!name) { form.err = 'name'; render(); return; }
    form.name = name; LS.set('wiu-name', name);
    if (f.id === 'hf') { hostCreate(name); return; }
    const code = (document.getElementById('fc').value || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length !== 4) { form.err = 'code'; render(); return; }
    form.code = code; form.err = '';
    guestStart(code, name);
    return;
  }
  const inp = document.getElementById('gi');
  if (!inp) return;
  const val = inp.value.trim();
  if (!val) { inp.focus(); return; }
  if (f.id === 'lgf' && L && L.g) {
    L.g.guess = val;
    if (guessMatches(val, L.g.cw)) { L.g.guessOk = true; L.g.winner = 'white'; L.screen = 'over'; }
    render();
  } else if (f.id === 'ogf') send({ t: 'guess', text: val });
});

/* ---------- Keep awake, reconnect on return ---------- */
const wake = async () => {
  try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && mode === 'online' && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } }
  catch (e) { wl = null; }
};
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  wake();
  if (mode === 'online' && O && O.role === 'guest' && O.status === 'lost') { O.tries = 0; guestConnect(); }
  if (mode === 'online' && O && O.role === 'host' && peer && peer.disconnected && !peer.destroyed) { try { peer.reconnect(); } catch (e) { /* ignore */ } }
});

/* ---------- Boot ---------- */
if (IS_LOCAL && params.get('debug') === '1') window.__wiu = { get O() { return O; }, get H() { return H; }, get L() { return L; } };
const room = (params.get('room') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const saved = LS.get('wiu-guest', null);
if (room.length === 4 && saved && saved.code === room && saved.name && Date.now() - saved.t < SIX_HOURS) guestStart(room, saved.name);
else {
  if (room.length === 4) { form = { kind: 'join', code: room, name: LS.get('wiu-name', ''), err: '' }; mode = 'form'; }
  render();
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* offline install unavailable */ }); });
}
})();
