/* Who is the Undercover: one-phone mode (offline) and own-phone mode (PeerJS, host phone is the referee). */
(() => {
'use strict';

/* ---------- Word bank: 110 pairs made in advance by AI ----------
   Keep the order: saved progress refers to pairs by position, so add new pairs at the end. */
const PAIRS = [
  // Original 10
  ['Drinks', 'Coffee', 'Tea'],
  ['Breakfast', 'Pancake', 'Waffle'],
  ['Big cats', 'Lion', 'Tiger'],
  ['Music', 'Guitar', 'Violin'],
  ['Places to swim', 'Beach', 'Swimming pool'],
  ['Bedtime', 'Pillow', 'Blanket'],
  ['Hospital', 'Doctor', 'Nurse'],
  ['Rainy days', 'Umbrella', 'Raincoat'],
  ['Celebrations', 'Birthday party', 'Wedding'],
  ['Cartoon pets', 'Snoopy', 'Garfield'],
  // Food and drink
  ['Japanese food', 'Sushi', 'Sashimi'],
  ['Fast food', 'Hot dog', 'Hamburger'],
  ['Dim sum', 'Dumpling', 'Spring roll'],
  ['Chicken', 'Fried chicken', 'Chicken nuggets'],
  ['Potatoes', 'French fries', 'Hash browns'],
  ['Noodle soup', 'Ramen', 'Udon'],
  ['Bakery', 'Croissant', 'Bagel'],
  ['Cold treats', 'Ice cream', 'Milkshake'],
  ['Baking', 'Cupcake', 'Muffin'],
  ['Sweet snacks', 'Cookie', 'Brownie'],
  ['Sour fruit', 'Lemon', 'Lime'],
  ['Red fruit', 'Strawberry', 'Cherry'],
  ['Tropical fruit', 'Mango', 'Papaya'],
  ['Orchard fruit', 'Apple', 'Pear'],
  ['Kitchen staples', 'Onion', 'Garlic'],
  ['Fruit drinks', 'Juice', 'Smoothie'],
  ['Café', 'Latte', 'Cappuccino'],
  ['Sauces', 'Ketchup', 'Mustard'],
  ['Spreads', 'Honey', 'Jam'],
  ['Group meals', 'Hot pot', 'Barbecue'],
  ['Staples', 'Rice', 'Noodles'],
  ['Seasoning', 'Salt', 'Sugar'],
  // Animals
  ['Small pets', 'Rabbit', 'Hamster'],
  ['Sea creatures', 'Dolphin', 'Shark'],
  ['Cold places', 'Penguin', 'Polar bear'],
  ['Farm animals', 'Horse', 'Donkey'],
  ['Birds', 'Eagle', 'Owl'],
  ['Insects', 'Butterfly', 'Moth'],
  ['Pond life', 'Frog', 'Turtle'],
  ['Primates', 'Monkey', 'Gorilla'],
  ['Cuddly animals', 'Panda', 'Koala'],
  ['Pests', 'Mosquito', 'Fly'],
  ['Farm animals', 'Sheep', 'Goat'],
  ['Safari', 'Giraffe', 'Zebra'],
  // Home and everyday things
  ['Furniture', 'Sofa', 'Armchair'],
  ['Kitchen', 'Microwave', 'Oven'],
  ['Bathroom', 'Toothbrush', 'Toothpaste'],
  ['Bathroom', 'Soap', 'Shampoo'],
  ['Cutlery', 'Spoon', 'Fork'],
  ['Drinkware', 'Mug', 'Glass'],
  ['Sharp things', 'Scissors', 'Knife'],
  ['Security', 'Key', 'Password'],
  ['Glass', 'Mirror', 'Window'],
  ['Light', 'Candle', 'Lamp'],
  ['Keeping cool', 'Fan', 'Air conditioner'],
  ['Time', 'Clock', 'Calendar'],
  // Places
  ['Health', 'Hospital', 'Pharmacy'],
  ['Books', 'Library', 'Bookshop'],
  ['Shopping', 'Supermarket', 'Convenience store'],
  ['Shows', 'Cinema', 'Theatre'],
  ['Animals to visit', 'Zoo', 'Aquarium'],
  ['Travel', 'Airport', 'Train station'],
  ['Eating out', 'Restaurant', 'Food court'],
  ['Places to stay', 'Hotel', 'Campsite'],
  ['Culture', 'Museum', 'Art gallery'],
  ['Education', 'School', 'University'],
  // Jobs and people
  ['Keeping safe', 'Police officer', 'Security guard'],
  ['Emergencies', 'Firefighter', 'Paramedic'],
  ['Teaching', 'Teacher', 'Coach'],
  ['Restaurant jobs', 'Chef', 'Waiter'],
  ['Flying', 'Pilot', 'Flight attendant'],
  ['Music', 'Singer', 'Rapper'],
  ['Haircuts', 'Hairdresser', 'Barber'],
  ['Relationships', 'Boyfriend', 'Husband'],
  // Transport
  ['Two wheels', 'Bicycle', 'Scooter'],
  ['Getting around', 'Taxi', 'Bus'],
  ['Hong Kong rides', 'Tram', 'Cable car'],
  ['On the water', 'Boat', 'Submarine'],
  ['In the air', 'Plane', 'Helicopter'],
  ['Wheels', 'Skateboard', 'Roller skates'],
  // Sports and hobbies
  ['Ball games', 'Football', 'Rugby'],
  ['Racket sports', 'Tennis', 'Badminton'],
  ['Board sports', 'Surfing', 'Skiing'],
  ['Table games', 'Chess', 'Mahjong'],
  ['Stretching', 'Yoga', 'Pilates'],
  ['On foot', 'Running', 'Hiking'],
  ['Live music', 'Karaoke', 'Concert'],
  ['Art', 'Photography', 'Painting'],
  // Entertainment and tech
  ['Watching', 'Netflix', 'YouTube'],
  ['Social media', 'Instagram', 'TikTok'],
  ['Messaging', 'WhatsApp', 'WeChat'],
  ['Devices', 'Laptop', 'Tablet'],
  ['Sound', 'Headphones', 'Speaker'],
  ['Fantasy stories', 'Harry Potter', 'Lord of the Rings'],
  ['Superheroes', 'Superman', 'Batman'],
  ['Games', 'Video game', 'Board game'],
  // Nature and weather
  ['Sky', 'Sunrise', 'Sunset'],
  ['Weather', 'Snow', 'Rain'],
  ['Storms', 'Typhoon', 'Thunderstorm'],
  ['Space', 'Moon', 'Sun'],
  ['Water', 'River', 'Lake'],
  ['Landscape', 'Mountain', 'Volcano'],
  // Clothes and accessories
  ['Footwear', 'Sneakers', 'Slippers'],
  ['Headwear', 'Cap', 'Helmet'],
  ['Neckwear', 'Scarf', 'Tie'],
  ['Eyes', 'Sunglasses', 'Contact lenses'],
  ['Luggage', 'Backpack', 'Suitcase'],
  ['Jewellery', 'Ring', 'Necklace'],
  // Holidays and school
  ['Holidays', 'Christmas', 'Chinese New Year'],
  ['School', 'Exam', 'Homework']
];
const SAMPLE = ['Alex', 'Ben', 'Chloe', 'Dan', 'Emma'];
const ROLE = { civ: 'Civilian', uc: 'Undercover', white: 'Mr. White' };
const PREFIX = 'wiu-7c3-';
const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const SIX_HOURS = 6 * 3600 * 1000;

/* ---------- Helpers ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage off */ } }
};
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '');
const suggest = n => n >= 10 ? 3 : n >= 6 ? 2 : 1;
const maxInf = n => Math.floor((n - 1) / 2);
const cleanName = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 16);
const newCode = () => Array.from({ length: 4 }, () => CODE_CH[rnd(CODE_CH.length)]).join('');
const agent = c => `<svg class="${c}" viewBox="0 0 200 200" aria-hidden="true"><use href="#agent"/></svg>`;
const arr = a => Array.isArray(a) ? a : [];
const params = new URLSearchParams(location.search);
const TEST_KEYS = ['ph', 'pp', 'ps', 'path', 'ice'];
const peerOpts = () => {
  const o = { debug: 0 };
  if (params.get('ph')) { o.host = params.get('ph'); o.port = +params.get('pp') || 9000; o.path = params.get('path') || '/'; o.secure = params.get('ps') === '1'; }
  if (params.get('ice') === '0') o.config = { iceServers: [] };
  return o;
};
const myPid = (() => {
  let p = LS.get('wiu-pid', null);
  if (!p) { p = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); LS.set('wiu-pid', p); }
  return p;
})();
const settingsHtml = (n, uc, white, pre) => {
  const m = maxInf(n), cap = Math.max(1, m - (white ? 1 : 0));
  return `<div class="set"><div><b>Undercovers</b><p class="note">Suggested for ${n} players: ${Math.min(suggest(n), Math.max(1, m))}</p></div><div class="step"><button type="button" data-a="${pre}ucm" aria-label="Fewer undercovers" ${uc <= 1 ? 'disabled' : ''}>−</button><b>${uc}</b><button type="button" data-a="${pre}ucp" aria-label="More undercovers" ${uc >= cap ? 'disabled' : ''}>+</button></div></div>
<div class="set"><div><b>Mr. White</b><p class="note">${m < 2 ? 'Needs 5 or more players' : 'Gets no word at all'}</p></div><button type="button" class="sw" data-a="${pre}white" aria-pressed="${white}" aria-label="Include Mr. White" ${m < 2 ? 'disabled' : ''}></button></div>`;
};
const fixCounts = (o, n) => {
  const m = maxInf(n);
  if (o.white && m < 2) o.white = false;
  const cap = Math.max(1, m - (o.white ? 1 : 0));
  o.uc = Math.min(Math.max(1, o.uc | 0), cap);
};
const winText = (winner, aliveInf) => {
  if (winner === 'civ') return ['Civilians win!', 'Every infiltrator was caught.', 'civ'];
  if (winner === 'white') return ['Mr. White wins!', 'They guessed the civilians\' word.', 'white'];
  const u = aliveInf.filter(r => r === 'uc').length, wh = aliveInf.includes('white');
  const t = u && wh ? 'Undercover & Mr. White win!' : u > 1 ? 'Undercovers win!' : u ? 'Undercover wins!' : 'Mr. White wins!';
  return [t, 'Only one civilian was left standing.', u ? 'uc' : 'white'];
};
const HOW = `<details class="panel how"><summary>How to play</summary><ol>
<li>Everyone gets a secret word. Most share the same word; the undercover's word is similar but different. Nobody is told their role.</li>
<li>Each round, everyone describes their word in one sentence without saying it.</li>
<li>Discuss and vote. The player with the most votes is out, and their role is shown.</li>
<li>Civilians win when every undercover (and Mr. White) is out. The infiltrators win if they last until only one civilian is left.</li>
<li>Mr. White gets no word. If voted out, they get one guess at the civilians' word and win on the spot if they're right.</li>
</ol></details>`;

/* ---------- App state ---------- */
let mode = 'home';          // home | form | local | online
let form = { kind: 'join', code: '', name: LS.get('wiu-name', '') };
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
const lStart = () => {
  fixCounts(L, L.names.length);
  const names = L.names.map((n, i) => cleanName(n) || 'Player ' + (i + 1));
  let free = PAIRS.map((_, i) => i).filter(i => !L.used.includes(i));
  if (!free.length) { L.used = []; free = PAIRS.map((_, i) => i); }
  const pi = free[rnd(free.length)];
  L.used.push(pi);
  const [cat, a, b] = PAIRS[pi], swap = Math.random() < .5;
  const roles = names.map(() => 'civ'), idx = shuffle(names.map((_, i) => i));
  for (let k = 0; k < L.uc; k++) roles[idx[k]] = 'uc';
  if (L.white) roles[idx[L.uc]] = 'white';
  L.g = { cat, cw: swap ? b : a, uw: swap ? a : b, players: names.map((name, i) => ({ name, role: roles[i], alive: true, r: 0 })), deal: 0, shown: false, round: 1, order: [], pick: null, out: null, guess: null, winner: null };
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
  return g.shown ? (last ? 'Hide it & start round 1' : 'Hide it & pass to ' + g.players[g.deal + 1].name) : 'Reveal my word';
};
const flipCard = (on, goSel, goText) => {
  const c = app.querySelector('.flip');
  if (!c) return;
  c.classList.toggle('on', on);
  c.setAttribute('aria-label', on ? 'Hide word' : 'Reveal word');
  c.querySelector('.back').setAttribute('aria-hidden', String(!on));
  c.querySelector('.front').setAttribute('aria-hidden', String(on));
  const go = app.querySelector(goSel);
  if (go) go.textContent = goText;
};
const lBar = t => `<div class="bar"><span>${t}</span><button type="button" data-a="lquit">Quit</button></div>`;
const cardHtml = (front, white, word, shown) => {
  const back = white
    ? `<span class="lab">You are</span><span class="word">Mr. White</span><span class="sub">No word for you. Listen closely, blend in, and be ready to guess.</span>`
    : `<span class="lab">Your word</span><span class="word">${esc(word)}</span><span class="sub">Describe it without saying it. You could be the undercover and not know it.</span>`;
  return `<div class="stage"><button type="button" class="flip${shown ? ' on' : ''}" data-a="card" aria-label="${shown ? 'Hide word' : 'Reveal word'}"><span class="face front" aria-hidden="${shown}">${agent('ag')}${front}</span><span class="face back" aria-hidden="${!shown}">${back}</span></button></div>`;
};

const LV = {
  setup() {
    const n = L.names.length, left = PAIRS.length - L.used.length;
    return `<button type="button" class="link" data-a="home">← Back</button>
<h2>One phone, pass it round</h2>
<p class="lead">No internet needed. Each player takes the phone, peeks at their word, then hides it and passes it on.</p>
<section class="panel"><h3>Players <span class="chip c-civ">${n}</span></h3>
${L.names.map((nm, i) => `<div class="row"><span class="num">${i + 1}</span><input id="p${i}" data-name="${i}" value="${esc(nm)}" maxlength="16" placeholder="Player ${i + 1}" aria-label="Player ${i + 1} name" autocomplete="off"><button type="button" class="x" data-a="ldel" data-i="${i}" aria-label="Remove player ${i + 1}" ${n <= 3 ? 'disabled' : ''}>×</button></div>`).join('')}
<button type="button" class="add" data-a="ladd" ${n >= 12 ? 'disabled' : ''}>+ Add player</button>
<p class="note">Sample names, tap to edit. 3 to 12 players.</p></section>
<section class="panel">${settingsHtml(n, L.uc, L.white, 'l')}
<div class="set"><div><b>Word bank</b><p class="note">${PAIRS.length} pairs made in advance by AI, built in.</p></div><span class="left">${left ? left + ' left' : 'Reshuffles'}</span></div></section>
<button type="button" class="go" data-a="lstart">Start game</button>${HOW}`;
  },
  deal() {
    const g = L.g, p = g.players[g.deal];
    return `${lBar('Dealing words · ' + (g.deal + 1) + ' of ' + g.players.length)}
<h2>Pass the phone to ${esc(p.name)}</h2>
${cardHtml(`<b class="who">${esc(p.name)}'s secret word</b><span class="sub">Tap to reveal. Make sure nobody else can see.</span>`, p.role === 'white', p.role === 'uc' ? g.uw : g.cw, g.shown)}
<button type="button" class="go" data-a="ldeal">${esc(lGoText())}</button>`;
  },
  describe() {
    const g = L.g, outs = g.players.filter(p => !p.alive);
    return `${lBar('Round ' + g.round + ' · ' + lAlive().length + ' players left')}
<h2>Describe your word</h2>
<p class="lead">One sentence each, in this order. Never say the word itself.</p>
<section class="panel"><ol class="ord">${g.order.map((i, k) => `<li><span class="n">${k + 1}</span><span>${esc(g.players[i].name)}</span>${k ? '' : '<span class="tag">Starts</span>'}</li>`).join('')}</ol>
${outs.length ? `<p class="note">Out so far: ${outs.map(p => esc(p.name) + ' (' + ROLE[p.role] + ')').join(', ')}</p>` : ''}</section>
<button type="button" class="go" data-a="lvote">Everyone's spoken, time to vote</button>`;
  },
  vote() {
    const g = L.g;
    return `${lBar('Round ' + g.round + ' · vote')}
<h2>Who's the undercover?</h2>
<p class="lead">Talk it over and vote out loud, then tap the player with the most votes. Tied? The tied players speak again and everyone revotes.</p>
<div class="grid">${g.order.map(i => `<button type="button" class="pl" data-a="lpick" data-i="${i}" aria-pressed="${g.pick === i}">${esc(g.players[i].name)}</button>`).join('')}</div>
<button type="button" class="go" data-a="lelim" ${g.pick == null ? 'disabled' : ''}>${g.pick == null ? 'Pick a player' : 'Vote out ' + esc(g.players[g.pick].name)}</button>
<button type="button" class="ghost" data-a="lback">Back to descriptions</button>`;
  },
  out() {
    const g = L.g, p = g.players[g.out], r = p.role;
    let body = '';
    if (r === 'white' && g.guess == null) {
      body = `<form class="panel guess" id="lgf"><label for="gi"><b>${esc(p.name)}, one last chance.</b> What is the civilians' word?</label><div class="row"><input id="gi" autocomplete="off" maxlength="30" placeholder="Your guess"><button type="submit" class="go sm">Guess</button></div></form>`;
    } else {
      if (r === 'white') body = `<p class="lead">“${esc(g.guess)}” isn't the word. The game goes on.</p>`;
      body += `<button type="button" class="go" data-a="lnext">${lVerdict() ? 'See who won' : 'Start round ' + (g.round + 1)}</button>`;
    }
    return `${lBar('Round ' + g.round + ' · result')}
${revealHtml(p.name, r)}
${body}
<button type="button" class="ghost" data-a="lundo">Undo, wrong player</button>`;
  },
  over() {
    const g = L.g, [t, s, cls] = winText(g.winner, lAlive().filter(p => p.role !== 'civ').map(p => p.role));
    return `${overHtml(t, s, cls, g.cw, g.uw, g.players.map(p => ({ name: p.name, role: p.role, alive: p.alive, r: p.r })))}
<button type="button" class="go" data-a="lstart">Play again with new words</button>
<button type="button" class="ghost" data-a="ledit">Change players</button>`;
  }
};
const revealHtml = (name, r) => {
  const line = r === 'civ' ? 'Oops, an innocent civilian.' : r === 'uc' ? 'Nice catch!' : 'The player with no word.';
  return `<div class="reveal r-${r}">${agent('ag sm')}<span class="lab">${esc(name)} is out. They were</span><span class="big">${r === 'civ' ? 'a Civilian' : r === 'uc' ? 'the Undercover' : 'Mr. White'}</span><span class="sub">${line}</span></div>`;
};
const overHtml = (t, s, cls, cw, uw, list) => `<div class="reveal r-${cls} win">${agent('ag')}<span class="big">${esc(t)}</span><span class="sub">${esc(s)}</span></div>
<section class="panel"><div class="pair"><div class="tile"><small>Civilian word</small><b>${esc(cw)}</b></div><div class="tile"><small>Undercover word</small><b>${esc(uw)}</b></div></div>
<ul class="res">${list.map(p => `<li><span class="nm">${esc(p.name)}</span><span class="note">${p.alive ? 'Survived' : 'Out, round ' + esc(p.r)}</span><span class="chip c-${ROLE[p.role] ? p.role : 'civ'}">${esc(ROLE[p.role] || '')}</span></li>`).join('')}</ul></section>`;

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
const hostSave = () => LS.set('wiu-host', { H, t: Date.now() });
const hostCreate = name => {
  H = { code: newCode(), gid: 0, phase: 'lobby', players: [{ pid: myPid, name: name, role: null, alive: true, r: 0, seen: false, on: true }], uc: 1, white: false, used: LS.get('wiu-used-online', []), round: 0, order: [], cw: '', uw: '', cat: '', cands: [], voters: [], votes: {}, revote: false, out: null, guess: null, guessOk: null, winner: null, note: '', tally: null };
  if (!Array.isArray(H.used)) H.used = [];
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
    c.on('data', d => hostOnData(c, d));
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
    const pid = String(d.pid || '').slice(0, 40), name = cleanName(d.name);
    if (!pid || pid === myPid) return;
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
  const [cat, a, b] = PAIRS[pi], swap = Math.random() < .5;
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
    Object.assign(H, { cands: top, voters, votes: {}, revote: true, note: 'Tie between ' + top.map(hName).join(' and ') + '. They each speak again, then everyone else votes.' });
  } else {
    Object.assign(H, { out: null, guess: null, guessOk: null, phase: 'out', note: 'Another tie, so nobody is out this round.' });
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
  const isHost = pid === myPid;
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
      H.guess = g; H.guessOk = norm(g) === norm(H.cw);
      if (H.guessOk) { H.winner = 'white'; H.phase = 'over'; }
    }
  } else if (isHost) {
    const t = d.t;
    if (H.phase === 'lobby' && t === 'ucm') { H.uc--; fixCounts(H, H.players.length); }
    else if (H.phase === 'lobby' && t === 'ucp') { H.uc++; fixCounts(H, H.players.length); }
    else if (H.phase === 'lobby' && t === 'white') { H.white = !H.white; fixCounts(H, H.players.length); }
    else if (H.phase === 'lobby' && t === 'kick' && d.pid !== myPid) {
      const c = conns.get(d.pid);
      if (c) { try { c.send({ t: 'kicked' }); } catch (e) { /* ignore */ } setTimeout(() => { try { c.close(); } catch (e) { /* ignore */ } }, 400); conns.delete(d.pid); }
      H.players = H.players.filter(x => x.pid !== d.pid); fixCounts(H, H.players.length);
    }
    else if ((H.phase === 'lobby' || H.phase === 'over') && t === 'start') hStartGame();
    else if (H.phase === 'word' && t === 'skipwait') hToDescribe();
    else if (H.phase === 'describe' && t === 'openvote') hOpenVote();
    else if (H.phase === 'vote' && t === 'closevote') hTally();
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
    const c = peer.connect(PREFIX + O.code, { reliable: true });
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
  if (d.t === 'state' && d.v && typeof d.v === 'object') { O.v = d.v; O.status = 'open'; onView(); render(); }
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
  TEST_KEYS.forEach(k => { if (params.get(k)) q.set(k, params.get(k)); });
  return u.origin + u.pathname + '?' + q.toString();
};
const qrSvg = text => {
  try { if (!window.qrcode) return ''; const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  catch (e) { return ''; }
};
const oBar = t => `<div class="bar"><span>${t}</span><button type="button" data-a="leave">${O.role === 'host' ? 'End room' : 'Leave'}</button></div>`;
const meP = () => arr(O.v.players).find(p => p.pid === O.v.me) || {};
const pName = pid => esc((arr(O.v.players).find(p => p.pid === pid) || {}).name || '?');
const isHost = () => O.role === 'host';
const hostName = () => pName(O.v.host);
const peekHtml = () => {
  const v = O.v;
  const inner = O.ui.peek ? (v.isWhite ? 'You are <b>Mr. White</b>' : 'Your word: <b>' + esc(v.word) + '</b>') : 'Your word is hidden';
  return `<div class="peek"><span>${inner}</span><button type="button" data-a="peek">${O.ui.peek ? 'Hide' : 'Peek'}</button></div>`;
};
const banner = () => (O.role === 'guest' && O.status === 'lost')
  ? `<div class="banner" role="status"><span>Connection lost. Reconnecting…</span><button type="button" data-a="reconnect">Retry</button></div>` : '';
const plist = (players, extra) => `<ul class="plist">${players.map(p => `<li><span class="dot${p.on ? '' : ' off'}" title="${p.on ? 'Connected' : 'Offline'}"></span><span class="nm">${esc(p.name)} ${p.pid === O.v.me ? '<span class="you">(you)</span>' : ''}</span>${extra(p)}</li>`).join('')}</ul>`;

const OV = {
  lobby() {
    const v = O.v, P = arr(v.players), n = P.length;
    const players = plist(P, p => p.pid === v.host ? '<span class="chip c-ok">Host</span>' : (isHost() ? `<button type="button" class="x" data-a="kick" data-pid="${esc(p.pid)}" aria-label="Remove ${esc(p.name)}">×</button>` : ''));
    if (!isHost()) {
      return `${oBar('Room ' + esc(v.code))}${banner()}
<h2>You're in!</h2>
<p class="on-red">Waiting for ${hostName()} to start the game. Keep this page open.</p>
<section class="panel"><h3>Players <span class="chip c-civ">${n}</span></h3>${players}</section>
<section class="panel"><p class="note" style="margin:0">${v.uc} undercover${v.uc > 1 ? 's' : ''} · Mr. White ${v.white ? 'on' : 'off'}</p></section>${HOW}`;
    }
    const url = inviteUrl();
    return `${oBar(O.status === 'open' ? 'Room open' : 'Opening room…')}
<h2>Invite your friends</h2>
<section class="panel"><div class="room"><div><p class="note" style="margin:0 0 6px">Room code</p><div class="code">${esc(v.code)}</div><button type="button" class="ghost" data-a="share">Share invite link</button></div><div class="qr" role="img" aria-label="QR code for the invite link">${qrSvg(url)}</div></div>
<p class="note">Friends scan the QR code, or open the game and tap Join with this code.</p></section>
<section class="panel"><h3>Players <span class="chip c-civ">${n}</span></h3>${players}${n < 3 ? '<p class="note">Waiting for at least 3 players.</p>' : ''}</section>
<section class="panel">${settingsHtml(n, v.uc, v.white, 'o')}
<div class="set"><div><b>Word bank</b><p class="note">${PAIRS.length} pairs made in advance by AI.</p></div><span class="left">${v.left ? v.left + ' left' : 'Reshuffles'}</span></div></section>
<button type="button" class="go" data-a="ostart" ${n < 3 ? 'disabled' : ''}>Start game</button>`;
  },
  word() {
    const v = O.v, me = meP(), P = arr(v.players), ready = P.filter(p => p.seen).length;
    if (!me.seen) {
      return `${oBar('Room ' + esc(v.code) + ' · your word')}${banner()}
<h2>Your secret word</h2>
${cardHtml('<b class="who">Tap to reveal</b><span class="sub">Keep your screen away from the others.</span>', v.isWhite, v.word, O.ui.shown)}
<button type="button" class="go" data-a="oseen">${O.ui.shown ? 'Got it, I\'m ready' : 'Reveal my word'}</button>`;
    }
    return `${oBar('Room ' + esc(v.code) + ' · getting ready')}${banner()}
${peekHtml()}
<h2>Waiting for everyone</h2>
<section class="panel"><p style="margin:0"><b>${ready} of ${P.length}</b> have seen their word</p><div class="prog"><i style="width:${P.length ? Math.round(ready / P.length * 100) : 0}%"></i></div>
${plist(P, p => p.seen ? '<span class="chip c-ok">Ready</span>' : '<span class="note">Looking…</span>')}</section>
${isHost() ? '<button type="button" class="ghost" data-a="skipwait">Start the round anyway</button>' : ''}`;
  },
  describe() {
    const v = O.v, P = arr(v.players), outs = P.filter(p => !p.alive);
    return `${oBar('Room ' + esc(v.code) + ' · round ' + esc(v.round))}${banner()}
${peekHtml()}
<h2>Describe your word</h2>
<p class="on-red">One sentence each, out loud, in this order. Never say the word itself.</p>
<section class="panel"><ol class="ord">${arr(v.order).map((pid, k) => `<li><span class="n">${k + 1}</span><span>${pName(pid)} ${pid === v.me ? '<span class="you">(you)</span>' : ''}</span>${k ? '' : '<span class="tag">Starts</span>'}</li>`).join('')}</ol>
${outs.length ? `<p class="note">Out so far: ${outs.map(p => esc(p.name) + ' (' + esc(ROLE[p.role] || '') + ')').join(', ')}</p>` : ''}</section>
${isHost() ? '<button type="button" class="go" data-a="openvote">Everyone\'s spoken, open the vote</button>' : `<p class="on-red">${hostName()} opens the vote when everyone has spoken.</p>`}`;
  },
  vote() {
    const v = O.v, me = meP(), voters = arr(v.voters), cands = arr(v.cands);
    const canVote = me.alive && voters.includes(v.me) && !v.myVote;
    let body;
    if (canVote) {
      const pick = O.ui.pick;
      body = `<div class="grid">${cands.filter(c => c !== v.me).map(c => `<button type="button" class="pl" data-a="opick" data-pid="${esc(c)}" aria-pressed="${pick === c}">${pName(c)}</button>`).join('')}</div>
<button type="button" class="go" data-a="ovote" ${pick ? '' : 'disabled'}>${pick ? 'Vote for ' + pName(pick) : 'Pick a player'}</button>`;
    } else if (v.myVote) body = `<section class="panel"><p style="margin:0">You voted for <b>${pName(v.myVote)}</b>. Waiting for the others.</p></section>`;
    else if (!me.alive) body = `<section class="panel"><p style="margin:0">You're out, so you can't vote this time. Enjoy the show.</p></section>`;
    else body = `<section class="panel"><p style="margin:0">You're in the tie. Make your case while the others vote.</p></section>`;
    const waiting = voters.filter(pid => !(arr(v.players).find(p => p.pid === pid) || {}).voted);
    return `${oBar('Room ' + esc(v.code) + ' · round ' + esc(v.round))}${banner()}
${peekHtml()}
<h2>${v.revote ? 'Tie-break vote' : 'Who\'s the undercover?'}</h2>
${v.note ? `<p class="on-red">${esc(v.note)}</p>` : ''}
${body}
<section class="panel"><p style="margin:0"><b>${esc(v.nVoted)} of ${voters.length}</b> votes in</p><div class="prog"><i style="width:${voters.length ? Math.round(v.nVoted / voters.length * 100) : 0}%"></i></div>
${waiting.length ? `<p class="note">Still voting: ${waiting.map(pName).join(', ')}</p>` : ''}</section>
${isHost() && v.nVoted > 0 ? '<button type="button" class="ghost" data-a="closevote">Close the vote now</button>' : ''}`;
  },
  out() {
    const v = O.v, P = arr(v.players), op = P.find(p => p.pid === v.out);
    let top, body = '';
    if (!op) top = `<div class="reveal r-civ">${agent('ag sm')}<span class="big">Nobody is out</span><span class="sub">${esc(v.note)}</span></div>`;
    else {
      top = revealHtml(op.name, ROLE[op.role] ? op.role : 'civ');
      if (op.role === 'white' && v.guess == null) {
        body = v.out === v.me
          ? `<form class="panel guess" id="ogf"><label for="gi"><b>One last chance.</b> What is the civilians' word?</label><div class="row"><input id="gi" autocomplete="off" maxlength="30" placeholder="Your guess"><button type="submit" class="go sm">Guess</button></div></form>`
          : `<p class="on-red">Waiting for ${esc(op.name)} to guess the civilians' word…</p>`;
      } else if (op.role === 'white') body = `<p class="on-red">“${esc(v.guess)}” isn't the word. The game goes on.</p>`;
    }
    const tally = arr(v.tally).length ? `<section class="panel"><p style="margin:0" class="note">Votes: ${arr(v.tally).map(t => esc(t[0]) + ' ' + esc(t[1])).join(' · ')}</p></section>` : '';
    const waitingGuess = op && op.role === 'white' && v.guess == null;
    let ctrl = '';
    if (isHost()) {
      const ending = H && !waitingGuess && hVerdict();
      ctrl = `<button type="button" class="go" data-a="onext" ${waitingGuess ? 'disabled' : ''}>${ending ? 'See who won' : 'Start round ' + (+v.round + 1)}</button>`
        + (waitingGuess ? '<button type="button" class="ghost" data-a="oskip">Skip the guess</button>' : '');
    } else if (!waitingGuess) ctrl = `<p class="on-red">Waiting for ${hostName()} to continue.</p>`;
    return `${oBar('Room ' + esc(v.code) + ' · round ' + esc(v.round))}${banner()}
${top}${tally}${body}${ctrl}`;
  },
  over() {
    const v = O.v, P = arr(v.players);
    const [t, s, cls] = winText(v.winner, P.filter(p => p.alive && p.role !== 'civ').map(p => p.role));
    return `${oBar('Room ' + esc(v.code) + ' · game over')}${banner()}${overHtml(t, s, cls, v.cw, v.uw, P)}
${isHost() ? '<button type="button" class="go" data-a="ostart">Play again with new words</button><button type="button" class="ghost" data-a="olobby">Back to lobby</button>' : `<p class="on-red">Waiting for ${hostName()} to start another game.</p><button type="button" class="ghost" data-a="leave">Leave room</button>`}`;
  }
};
const STATUS = {
  connecting: ['Joining room…', 'Connecting to the host\'s phone.'],
  nohost: ['Room not found', 'Check the code with the host. Their phone needs to have the game open.'],
  neterr: ['Can\'t reach the connection server', 'Check your internet connection and try again.'],
  busy: ['This game has already started', 'Ask the host to go back to the lobby, then try again.'],
  full: ['This room is full', 'A room holds up to 12 players.'],
  kicked: ['You were removed from the room', 'Ask the host if this was a mistake.'],
  closed: ['The host ended the room', 'Thanks for playing!'],
  nolib: ['Online play isn\'t available', 'The connection library didn\'t load. Check your internet and reload the page.'],
  lost: ['Connection lost', 'Trying to reconnect to the host…'],
  error: ['Couldn\'t open the room', 'Please try again in a moment.']
};
const vStatus = () => {
  const st = O.status, [t, s] = STATUS[st] || STATUS.connecting;
  const hostOpening = O.role === 'host' && st === 'connecting';
  const busy = st === 'connecting' || st === 'lost' || hostOpening;
  const retry = ['nohost', 'neterr', 'busy', 'full', 'lost', 'error'].includes(st);
  return `<div class="status">${agent('ag' + (busy ? ' bob' : ''))}
<h2>${hostOpening ? 'Opening room…' : esc(t)}</h2>
<p class="on-red">${O.code ? 'Room ' + esc(O.code) + '. ' : ''}${esc(s)}</p>
${retry ? '<button type="button" class="go" data-a="retry">Try again</button>' : ''}
<button type="button" class="ghost" data-a="${O.role === 'host' ? 'leave' : 'gback'}">Back to start</button></div>`;
};
const vOnline = () => {
  if (!O) return vHome();
  if (O.role === 'guest' && (O.status !== 'open' && !(O.status === 'lost' && O.v))) return vStatus();
  if (O.role === 'host' && (!O.v || ['nolib', 'neterr', 'error'].includes(O.status))) return vStatus();
  return (OV[O.v.phase] || OV.lobby)();
};

/* ---------- Home and forms ---------- */
const vHome = () => {
  const hs = LS.get('wiu-host', null), gs = LS.get('wiu-guest', null), now = Date.now();
  const resumeHost = hs && hs.H && hs.H.code && now - hs.t < SIX_HOURS;
  const resumeGuest = !resumeHost && gs && gs.code && now - gs.t < SIX_HOURS;
  return `<header class="top">${agent('logo')}<h1>Who is the Undercover</h1></header>
<p class="lead">Most of you share a secret word. The undercover gets a close but different one. Describe, bluff, vote, and catch them.</p>
${resumeHost ? `<div class="resume"><span>Your room ${esc(hs.H.code)} is still open</span><button type="button" data-a="resumehost">Resume</button></div>` : ''}
${resumeGuest ? `<div class="resume"><span>Rejoin room ${esc(gs.code)}?</span><button type="button" data-a="rejoin">Rejoin</button></div>` : ''}
<div class="menu">
<button type="button" class="opt main" data-a="fhost"><b>Host a game</b><span>Everyone plays on their own phone. You get a room code to share.</span></button>
<button type="button" class="opt" data-a="fjoin"><b>Join a game</b><span>Enter the 4-letter code from the host.</span></button>
<button type="button" class="opt" data-a="local"><b>One phone, pass it round</b><span>No internet needed.</span></button>
</div>${HOW}`;
};
const vForm = () => {
  const join = form.kind === 'join';
  return `<button type="button" class="link" data-a="home">← Back</button>
<h2>${join ? 'Join a game' : 'Host a game'}</h2>
<p class="on-red">${join ? 'Ask the host for the room code on their screen.' : 'You\'ll get a room code and a QR code for your friends. You play too.'}</p>
<form class="panel" id="${join ? 'jf' : 'hf'}" autocomplete="off">
<label class="field" for="fn"><span>Your name</span><input id="fn" maxlength="16" value="${esc(form.name)}" placeholder="e.g. Chloe" required></label>
${join ? `<label class="field" for="fc"><span>Room code</span><input id="fc" class="codein" maxlength="4" value="${esc(form.code)}" placeholder="ABCD" autocapitalize="characters" spellcheck="false" required></label>` : ''}
<button type="submit" class="go">${join ? 'Join room' : 'Create room'}</button>
${form.err ? `<p class="note" role="alert">${esc(form.err)}</p>` : ''}
</form>`;
};

/* ---------- Render ---------- */
const render = () => {
  const keep = {}, ae = document.activeElement, focusId = ae && ae.id && app.contains(ae) ? ae.id : null;
  app.querySelectorAll('input[id]').forEach(i => { keep[i.id] = i.value; });
  let html;
  if (mode === 'home') html = vHome();
  else if (mode === 'form') html = vForm();
  else if (mode === 'local') html = (LV[L.screen] || LV.setup)();
  else html = vOnline();
  app.innerHTML = html;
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
  // navigation
  if (a === 'home') { mode = 'home'; form.err = ''; render(); return; }
  if (a === 'fhost' || a === 'fjoin') { form.kind = a === 'fhost' ? 'host' : 'join'; form.err = ''; mode = 'form'; render(); const f = document.getElementById('fn'); if (f && !f.value) f.focus(); return; }
  if (a === 'local') { if (!L) localInit(); L.screen = L.g && L.screen !== 'setup' ? L.screen : 'setup'; mode = 'local'; render(); return; }
  if (a === 'resumehost') { const hs = LS.get('wiu-host', null); if (hs && hs.H) { H = hs.H; H.players.forEach(p => { p.on = p.pid === myPid; }); hostBegin(true); } return; }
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
    case 'lback': L.screen = 'describe'; render(); return;
    case 'lnext': lNext(); return;
    case 'ledit': L.g = null; L.screen = 'setup'; render(); return;
    case 'lquit': armOrDo(b, 'Tap again to quit', () => { L.g = null; L.screen = 'setup'; mode = 'home'; render(); }); return;
  }
  // flip card (both modes)
  if (a === 'card') {
    if (mode === 'local') { g.shown = !g.shown; flipCard(g.shown, '[data-a=ldeal]', lGoText()); }
    else if (O) { O.ui.shown = !O.ui.shown; flipCard(O.ui.shown, '[data-a=oseen]', O.ui.shown ? 'Got it, I\'m ready' : 'Reveal my word'); }
    return;
  }
  if (!O) return;
  // own-phone mode
  switch (a) {
    case 'oseen': if (!O.ui.shown) { O.ui.shown = true; flipCard(true, '[data-a=oseen]', 'Got it, I\'m ready'); } else { O.ui.shown = false; send({ t: 'seen' }); } return;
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
    case 'olobby': send({ t: 'lobby' }); return;
    case 'share': share(b); return;
    case 'reconnect': O.tries = 0; guestConnect(); return;
    case 'retry':
      if (O.role === 'guest') { O.status = 'connecting'; O.tries = 0; render(); guestConnect(); }
      else { O.status = 'connecting'; render(); hostOpen(0); }
      return;
    case 'gback': guestLeave(); return;
    case 'leave':
      if (O.role === 'host') armOrDo(b, 'Tap again to end', hostEnd);
      else armOrDo(b, 'Tap again to leave', guestLeave);
      return;
  }
});
const armOrDo = (b, text, fn) => {
  if (b.dataset.arm) { fn(); return; }
  const old = b.textContent;
  b.dataset.arm = '1'; b.textContent = text;
  setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = old; } }, 3000);
};
const share = async b => {
  const url = inviteUrl();
  try { if (navigator.share) { await navigator.share({ title: 'Who is the Undercover', text: 'Join my game! Room code ' + O.code, url }); return; } }
  catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; }
  catch (e) { b.textContent = url; }
  setTimeout(() => { if (b.isConnected) b.textContent = 'Share invite link'; }, 2500);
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
    if (!name) { form.err = 'Please enter your name.'; render(); return; }
    form.name = name; LS.set('wiu-name', name);
    if (f.id === 'hf') { hostCreate(name); return; }
    const code = (document.getElementById('fc').value || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length !== 4) { form.err = 'The room code has 4 letters.'; render(); return; }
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
    if (norm(val) === norm(L.g.cw)) { L.g.winner = 'white'; L.screen = 'over'; }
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
if (params.get('debug') === '1') window.__wiu = { get O() { return O; }, get H() { return H; } };
const room = (params.get('room') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const saved = LS.get('wiu-guest', null);
if (room.length === 4 && saved && saved.code === room && saved.name && Date.now() - saved.t < SIX_HOURS) guestStart(room, saved.name);
else {
  if (room.length === 4) { form = { kind: 'join', code: room, name: LS.get('wiu-name', '') }; mode = 'form'; }
  render();
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* offline install unavailable */ }); });
}
})();
