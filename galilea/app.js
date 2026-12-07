/* galilea: be the best version of yourself, and let others know you're being the best you can be.
   Single-file app. All data lives in this browser (localStorage). */
(() => {
'use strict';

// ---------- icons ----------
const I = {
  move:'<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  strength:'<svg viewBox="0 0 24 24"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg>',
  sleep:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  eat:'<svg viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16z"/><path d="M4 20c4-4 7-6 10-8"/></svg>',
  study:'<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  projects:'<svg viewBox="0 0 24 24"><path d="M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.5 19.5l1-6.3L3 8.9 9 8z"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  feed:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  trophy:'<svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3v2a3 3 0 0 1-3 3M7 6H4v2a3 3 0 0 0 3 3"/></svg>',
  fork:'<svg viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  cam:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M9 6l1.5-2h3L15 6"/></svg>',
  bowl:'<svg viewBox="0 0 64 64"><path d="M8 30h48a24 22 0 0 1-48 0z" fill="#C81E32" opacity=".85"/><path d="M20 22c0-4 4-4 4-8M32 22c0-4 4-4 4-8M44 22c0-4 4-4 4-8" stroke="#C81E32" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/><rect x="22" y="50" width="20" height="4" rx="2" fill="#C81E32" opacity=".6"/></svg>',
  check:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>',
  invite:'<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>',
  bookmark:'<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>'
};

// ---------- habits & points (daily caps keep it fair for beginners) ----------
const HABITS = [
  {id:'move', name:'Move', unit:'minutes', start:30, step:10, pts:a=>Math.min(Math.floor(a/10),6), cap:'Daily cap 6 points', target:150, tlabel:'min this week', tstep:30},
  {id:'strength', name:'Strength', unit:'sessions', start:1, step:1, pts:a=>Math.min(a,1)*5, cap:'Daily cap 5 points', target:2, tlabel:'sessions this week', tstep:1},
  {id:'sleep', name:'Sleep', unit:'hours slept', start:7, step:1, pts:a=>a>=7?3:0, cap:'7+ hours earns 3 points', target:5, tlabel:'nights of 7h+', tstep:1, count:a=>a>=7?1:0},
  {id:'eat', name:'Eat real food', unit:'servings of fruit or veg', start:2, step:1, pts:a=>Math.min(a,7), cap:'Daily cap 7 points', target:14, tlabel:'servings this week', tstep:2},
  {id:'study', name:'Study', unit:'25-min focus sessions', start:2, step:1, pts:a=>Math.min(a,6), cap:'Daily cap 6 points', target:10, tlabel:'focus sessions', tstep:1},
  {id:'projects', name:'Projects', unit:'progress update', start:1, step:1, pts:a=>Math.min(a,1)*3, cap:'Daily cap 3 points', target:2, tlabel:'updates this week', tstep:1}
];
const H = Object.fromEntries(HABITS.map(h => [h.id, h]));
const CAPS = {move:6, strength:5, sleep:3, eat:7, study:6, projects:3};

// ---------- seed content ----------
const MEMBERS = [
  {name:'Maya R.', i:'M', pct:92, season:1240, tags:'Move · Strength · Sleep'},
  {name:'Jordan K.', i:'J', pct:61, season:980, tags:'Eat · Study'},
  {name:'Alex T.', i:'A', pct:55, season:870, tags:'Projects · Move'},
  {name:'Priya S.', i:'P', pct:40, season:640, tags:'Sleep · Study'},
  {name:'Sam W.', i:'S', pct:33, season:510, tags:'Move'},
  {name:'Lena M.', i:'L', pct:24, season:300, tags:'Eat'},
  {name:'Chris D.', i:'C', pct:18, season:210, tags:'Study'}
];
const RECIPES = [
  {id:'r1', title:'One-pan chickpea curry', cost:3.20, time:20, tags:['Budget','Vegetarian'], remixes:4, tint:'#FDECEE',
   ing:['1 can chickpeas','1 can coconut milk','1 onion','2 cloves garlic','2 tbsp curry powder','2 handfuls spinach','Rice to serve'],
   steps:['Soften the onion and garlic in a pan.','Stir in curry powder for a minute.','Add chickpeas and coconut milk, simmer 10 minutes.','Fold in spinach and serve over rice.']},
  {id:'r2', title:'Microwave egg and veggie mug', cost:1.50, time:5, tags:['Budget','Dorm-friendly','15-minute','High-protein'], tint:'#FFF3E8',
   ing:['2 eggs','Handful of spinach','2 tbsp shredded cheese','Salt and pepper'],
   steps:['Whisk eggs in a big mug.','Add spinach and cheese.','Microwave 60 seconds, stir, then 30 more.']},
  {id:'r3', title:'Chicken rice bowls for the week', cost:4.10, time:35, tags:['High-protein','Budget'], tint:'#FDECEE',
   ing:['1.5 lb chicken thighs','2 cups rice','1 bag frozen broccoli','Soy sauce, honey, garlic'],
   steps:['Cook rice.','Pan-sear chicken, glaze with soy, honey and garlic.','Steam broccoli.','Split into 5 containers.']},
  {id:'r4', title:'Overnight oats with berries', cost:1.20, time:5, tags:['Budget','Vegetarian','Dorm-friendly','15-minute'], tint:'#F3EEFF',
   ing:['1/2 cup oats','1/2 cup milk','1/4 cup yogurt','1 tbsp honey','Berries'],
   steps:['Mix everything in a jar.','Refrigerate overnight.','Top with berries in the morning.']},
  {id:'r5', title:'Black bean quesadillas', cost:2.40, time:15, tags:['Budget','Vegetarian','15-minute'], tint:'#FFF3E8',
   ing:['2 tortillas','1/2 can black beans','Shredded cheese','Salsa'],
   steps:['Mash beans with salsa.','Fill tortillas with beans and cheese.','Toast in a dry pan 2 minutes per side.']},
  {id:'r6', title:'Greek yogurt protein bowl', cost:2.00, time:5, tags:['High-protein','Dorm-friendly','15-minute'], tint:'#EEF7F2',
   ing:['1 cup Greek yogurt','Granola','Banana','Peanut butter'],
   steps:['Spoon yogurt into a bowl.','Top with granola, banana and a swirl of peanut butter.']}
];
const SEED_POSTS = [
  {id:'p1', who:'Maya R.', i:'M', kind:'strength', ago:'2h ago', badge:'New PR', text:'Squat 135 lb for 5 reps. Started at the bar in September.', stats:[['Exercises','4'],['Time','48 min'],['Points','+5']], r:{go:14, proud:6}, extra:'Steal workout'},
  {id:'p2', who:'Jordan K.', i:'J', kind:'recipe', ago:'5h ago', recipe:'r1', text:'Remix of Galy’s original · added spinach', r:{go:3, proud:9}, extra:'Save recipe'},
  {id:'p3', who:'Alex T.', i:'A', kind:'projects', ago:'Yesterday', badge:'Shipped', solid:true, title:'Personal portfolio site', timeline:[['Went live on GitHub Pages','Dec 4'],['Finished project pages','Nov 28'],['Picked fonts and colors','Nov 20']], r:{go:21, proud:4}, extra:'View project'},
  {id:'p4', who:'Priya S.', i:'P', kind:'study', ago:'Yesterday', text:'4 focus sessions before my stats midterm. Library 3rd floor gang.', stats:[['Sessions','4'],['Time','100 min'],['Points','+4']], r:{go:7, proud:5}}
];

// ---------- storage ----------
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
const KEY = DEMO ? 'galilea-demo-v1' : 'galilea-v1';
const store = {
  get(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } },
  set(v){ try { localStorage.setItem(KEY, JSON.stringify(v)); } catch(e){} }
};

// ---------- dates ----------
const dayKey = d => { const x = new Date(d); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
const today = () => dayKey(Date.now());
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate()-n); return d; };
const weekStart = () => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-d.getDay()); return d.getTime(); }; // Sunday reset
const fmtDate = ts => new Date(ts).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const ago = ts => { const m = Math.round((Date.now()-ts)/60000); if (m < 1) return 'just now'; if (m < 60) return m+'m ago'; const h = Math.round(m/60); if (h < 24) return h+'h ago'; const d = Math.round(h/24); return d === 1 ? 'Yesterday' : d+'d ago'; };
const dueIn = iso => { const d = new Date(iso+'T12:00:00'); const n = Math.round((d - new Date(today()+'T12:00:00'))/864e5); return n < 0 ? 'Late' : n === 0 ? 'Today' : n === 1 ? '1 day' : n+' days'; };

// ---------- state ----------
let S = store.get();
const fresh = (name, focus) => ({
  v:1, name, focus, joined:Date.now(),
  targets:Object.fromEntries(HABITS.map(h => [h.id, h.target])),
  log:[], tasks:[], posts:[], reacts:{}, saved:[], myRecipes:[], entered:false, badgesSeen:[]
});
function demoState(){
  const s = fresh('Galy', ['move','sleep','eat','study']);
  const add = (n, habit, amount, note) => s.log.push({id:'d'+s.log.length, habit, amount, pts:H[habit].pts(amount), ts:daysAgo(n).getTime()-3600e3, note:note||''});
  for (let n = 11; n >= 1; n--) { add(n,'move',30+(n%3)*10); if (n%2) add(n,'sleep',7); add(n,'eat',3); if (n%3===0) add(n,'study',2); }
  add(0,'move',40,'Walk to class plus stairs'); add(0,'eat',1);
  // a strong current week, whatever day it is
  const ws = weekStart(), now = Date.now(), span = Math.max(1, now - ws);
  [['move',60],['move',50],['sleep',8],['sleep',7],['sleep',7],['eat',3],['eat',3],['study',3],['study',2]].forEach(([h,a],k) => s.log.push({id:'w'+k, habit:h, amount:a, pts:H[h].pts(a), ts: ws + Math.floor(span*(k+1)/11), note:''}));
  s.tasks = [
    {id:'t1', title:'CS 5315 project report', due:dayKey(daysAgo(-3)), done:false},
    {id:'t2', title:'Creative Coding III sketch', due:dayKey(daysAgo(-6)), done:false},
    {id:'t3', title:'Stats problem set 9', due:dayKey(daysAgo(1)), done:true}
  ];
  s.posts.push({id:'u0', mine:true, kind:'move', ts:Date.now()-50*60e3, amount:40, pts:4, note:'Walk to class plus stairs'});
  return s;
}
if (DEMO && !S) { S = demoState(); store.set(S); }
const save = () => store.set(S);

// ---------- derived numbers ----------
const weekLog = () => S.log.filter(l => l.ts >= weekStart());
function progress(id){
  const h = H[id];
  return weekLog().filter(l => l.habit === id).reduce((a,l) => a + (h.count ? h.count(l.amount) : l.amount), 0);
}
const pctOf = id => Math.min(1, progress(id) / Math.max(1, S.targets[id]));
const weekPct = () => S.focus.length ? Math.round(100 * S.focus.reduce((a,id) => a + pctOf(id), 0) / S.focus.length) : 0;
const points = () => S.log.reduce((a,l) => a + l.pts, 0) + S.tasks.filter(t => t.done).length * 2;
const level = () => { const p = points(); return {lv: Math.floor(p/50)+1, into: p%50}; };
function streak(){
  const days = new Set(S.log.map(l => dayKey(l.ts)));
  let n = 0, d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate()-1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate()-1); }
  return n;
}
function pointsToday(id){ const t = today(); return S.log.filter(l => l.habit === id && dayKey(l.ts) === t).reduce((a,l) => a + l.pts, 0); }
function board(period){
  const me = {name: S.name+' (you)', i:(S.name[0]||'Y').toUpperCase(), pct: weekPct(), season: points(), tags: S.focus.map(id => H[id].name.split(' ')[0]).join(' · '), me:true};
  const key = period === 'season' ? 'season' : 'pct';
  return [...MEMBERS, me].sort((a,b) => b[key] - a[key]);
}
const BADGES = [
  {id:'first', name:'First check-in', icon:'1', ok:() => S.log.length > 0},
  {id:'s3', name:'3-day streak', icon:'3', ok:() => streak() >= 3},
  {id:'s10', name:'10-day streak', icon:'10', ok:() => streak() >= 10},
  {id:'p100', name:'100 points', icon:'★', ok:() => points() >= 100},
  {id:'chef', name:'Shared a recipe', icon:'♨', ok:() => S.myRecipes.length > 0},
  {id:'ship', name:'Shipped a project', icon:'✓', ok:() => S.log.some(l => l.habit === 'projects')}
];

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app'), sheetEl = $('#sheet'), toastEl = $('#toast');
let tab = 'today', feedFilter = 'All', boardPeriod = 'week', recipeFilter = 'All', recipeQuery = '';
let toastT;
function toast(msg){ toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => toastEl.hidden = true, 2400); }

// confetti in brand reds
function confetti(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#ff2d55','#C81E32','#ff7a59','#FDECEE','#17171A'];
  const ps = Array.from({length:90}, () => ({x:c.width/2, y:c.height*0.75, vx:(Math.random()-.5)*12, vy:-Math.random()*14-6, r:Math.random()*6+3, c:cols[Math.random()*cols.length|0], a:Math.random()*6}));
  let f = 0;
  (function tick(){ x.clearRect(0,0,c.width,c.height); ps.forEach(p => { p.x+=p.vx; p.y+=p.vy; p.vy+=.45; p.a+=.2; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.fillStyle=p.c; x.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6); x.restore(); }); if (++f < 90) requestAnimationFrame(tick); else x.clearRect(0,0,c.width,c.height); })();
}

// ---------- screens ----------
function nav(){
  const b = (id,label,ic) => `<button data-tab="${id}" ${tab===id?'aria-current="page"':''}>${ic}${label}</button>`;
  return `<nav class="nav" aria-label="Main">${b('today','Today',I.home)}${b('feed','Feed',I.feed)}<button class="plus" data-act="checkin" aria-label="Log a check-in">${I.plus}</button>${b('groups','Groups',I.trophy)}${b('recipes','Recipes',I.fork)}</nav>`;
}
const head = right => `<div class="top"><div class="logo">galilea</div>${right}</div>`;
const meBtn = () => `<button class="circ me" data-act="profile" aria-label="Your profile">${esc((S.name[0]||'Y').toUpperCase())}</button>`;

function viewToday(){
  const pct = weekPct(), st = streak(), rank = board('week').findIndex(m => m.me) + 1, {lv, into} = level();
  const habits = S.focus.map(id => { const h = H[id], p = progress(id), t = S.targets[id];
    return `<div class="row hab"><div class="ico">${I[id]}</div><div class="grow"><div class="between"><b>${h.name}</b><span class="mute sm">${p} / ${t} ${h.tlabel}</span></div><div class="bar thin"><i style="width:${Math.round(pctOf(id)*100)}%"></i></div></div><button class="circ" data-act="checkin" data-habit="${id}" aria-label="Check in ${h.name}">${I.plus}</button></div>`; }).join('');
  const tasks = [...S.tasks].sort((a,b) => a.done - b.done || a.due.localeCompare(b.due));
  const taskHtml = tasks.length ? tasks.map(t => `<div class="task ${t.done?'done':''}"><button class="tick" data-act="task" data-id="${t.id}" aria-label="${t.done?'Mark not done':'Mark done'}: ${esc(t.title)}">${t.done?I.check:''}</button><div class="grow" style="gap:2px"><b class="tt">${esc(t.title)}</b><span class="mute sm">Due ${new Date(t.due+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</span></div>${t.done?'<span class="pill">+2</span>':`<span class="days">${dueIn(t.due)}</span>`}</div>`).join('') : '<div class="empty">Nothing due. Add a class assignment to keep it on your radar.</div>';
  const msg = pct >= 100 ? 'You hit every target this week. Legend.' : pct >= 60 ? 'Strong week. Keep the streak alive.' : 'Do what you can today. It counts.';
  return `<div class="scroll">${head(meBtn())}
    <div><div class="mute sm">${fmtDate(Date.now())}</div><h1>Hi, ${esc(S.name)}</h1><p class="mute" style="margin:4px 0 0">${msg}</p></div>
    <div class="card"><div class="between"><span class="cap">This week</span><span class="mute sm">Resets Sunday</span></div>
      <div class="row" style="gap:8px;align-items:baseline"><span class="big">${pct}%</span><span class="mute">of your targets hit</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="row" style="gap:22px;font-size:14px;flex-wrap:wrap"><span><b>${st}</b> <span class="mute">day streak</span></span><span><b>#${rank}</b> <span class="mute">in SMU Fit Squad</span></span><span><b>${points()}</b> <span class="mute">pts</span></span></div>
      <div class="level"><span class="pill">Level ${lv}</span><div class="bar thin"><i style="width:${into*2}%"></i></div><span class="mute">${50-into} to go</span></div></div>
    <div><div class="between" style="padding-bottom:4px"><h2>Your focus</h2><button class="link" data-act="targets">Edit</button></div>${habits || '<div class="empty">Pick what you want to focus on.</div>'}</div>
    <div style="display:flex;flex-direction:column;gap:10px"><div class="between"><span class="script">Up next</span><button class="link" data-act="addtask">+ Add</button></div>${taskHtml}</div>
  </div>${nav()}`;
}

function postHtml(p){
  const recipe = p.recipe && (RECIPES.find(r => r.id === p.recipe) || S.myRecipes.find(r => r.id === p.recipe));
  const mine = p.mine;
  const who = mine ? S.name : p.who, initial = mine ? (S.name[0]||'Y').toUpperCase() : p.i;
  const kindName = p.kind === 'recipe' ? (mine ? 'Shared a recipe' : 'Made it') : (H[p.kind] ? H[p.kind].name : p.kind);
  const when = mine ? ago(p.ts) : p.ago;
  const r = S.reacts[p.id] || {};
  const cnt = k => (p.r ? p.r[k] : 0) + (r[k] ? 1 : 0);
  let body = '';
  if (p.photo) body += `<img class="photo" src="${p.photo}" alt="Photo from ${esc(who)}'s check-in">`;
  if (recipe) body += `<div class="ph" style="background:${recipe.tint||'#FDECEE'}">${I.bowl}</div><div><b style="font-size:16px">${esc(recipe.title)}</b><div class="mute sm">${esc(p.text || '')}</div></div><div class="chips" style="flex-wrap:wrap"><span class="tag">$${recipe.cost.toFixed(2)} / serving</span><span class="tag">${recipe.time} min</span>${recipe.tags.slice(0,2).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
  else if (p.title) body += `<b style="font-size:16px">${esc(p.title)}</b>`;
  if (!recipe && p.text) body += `<div>${esc(p.text)}</div>`;
  if (mine && !recipe) { const h = H[p.kind]; body += (p.note ? `<div>${esc(p.note)}</div>` : '') + `<div class="stats"><div><span class="mute">${h.name}</span><b>${p.amount} ${esc(h.unit.split(' ')[0])}</b></div><div><span class="mute">Points</span><b style="color:var(--red)">+${p.pts}</b></div></div>`; }
  if (p.stats) body += `<div class="stats">${p.stats.map(([k,v]) => `<div><span class="mute">${k}</span><b ${k==='Points'?'style="color:var(--red)"':''}>${v}</b></div>`).join('')}</div>`;
  if (p.timeline) body += `<div class="timeline">${p.timeline.map(([t,d]) => `<div><span></span><span ${t===p.timeline[0][0]?'style="font-weight:600"':''}>${esc(t)}</span><span class="mute" style="margin-left:auto">${d}</span></div>`).join('')}</div>`;
  return `<article class="post"><div class="row" style="gap:10px"><div class="av ${mine?'me':''}" aria-hidden="true">${esc(initial)}</div><div class="grow" style="gap:0"><b>${esc(who)}</b><span class="mute sm">${esc(kindName)} · ${when}</span></div>${p.badge?`<span class="pill ${p.solid?'solid':''}">${esc(p.badge)}</span>`:''}</div>${body}
    <div class="chips"><button class="react" data-act="react" data-id="${p.id}" data-k="go" aria-pressed="${!!r.go}">Go off · ${cnt('go')}</button><button class="react" data-act="react" data-id="${p.id}" data-k="proud" aria-pressed="${!!r.proud}">Proud · ${cnt('proud')}</button>${p.extra?`<button class="react" data-act="extra" data-id="${p.id}">${esc(p.extra)}</button>`:''}</div></article>`;
}
function viewFeed(){
  const F = {All:null, Workouts:['move','strength'], Recipes:['recipe','eat'], Study:['study'], Projects:['projects'], Sleep:['sleep']};
  const all = [...S.posts.slice().reverse(), ...SEED_POSTS];
  const list = F[feedFilter] ? all.filter(p => F[feedFilter].includes(p.kind)) : all;
  return `<div class="scroll" style="gap:16px">${head(`<button class="circ" data-act="checkin" aria-label="New post">${I.plus}</button>`)}<h1>Feed</h1>
    <div class="chips" role="tablist" aria-label="Feed filter">${Object.keys(F).map(k => `<button class="chip" role="tab" aria-selected="${feedFilter===k}" data-act="ffilter" data-k="${k}">${k}</button>`).join('')}</div>
    <div>${list.map(postHtml).join('') || '<div class="empty">No posts here yet. Log a check-in and share it with your group.</div>'}</div></div>${nav()}`;
}
function viewGroups(){
  const rows = board(boardPeriod);
  const daysLeft = 7 - new Date().getDay();
  const day = Math.min(30, 18 + Math.floor((Date.now() - S.joined)/864e5));
  return `<div class="scroll" style="gap:22px">${head(`<button class="circ" style="width:auto;padding:0 16px;gap:6px;display:flex" data-act="invite">${I.invite}<span>Invite</span></button>`)}
    <div><div class="mute sm">Your groups · 3</div><h1>SMU Fit Squad</h1><p class="mute sm" style="margin:4px 0 0">${rows.length} members · week resets in ${daysLeft} day${daysLeft===1?'':'s'}</p></div>
    <div class="card pink"><div class="between"><span class="cap" style="color:var(--red)">Group challenge</span><span class="mute sm">Day ${day} of 30</span></div><b style="font-size:17px">30-day no-skip challenge</b><div class="bar" style="background:#fff"><i style="width:${Math.round(day/30*100)}%"></i></div><span class="mute sm">6 of 8 still in${streak()>0?' · you’re in':''}</span></div>
    <div class="seg" role="tablist" aria-label="Leaderboard period"><button role="tab" aria-selected="${boardPeriod==='week'}" data-act="period" data-k="week">This week</button><button role="tab" aria-selected="${boardPeriod==='season'}" data-act="period" data-k="season">Season</button></div>
    <div><p class="mute sm" style="margin:0 0 6px">${boardPeriod==='week' ? 'Ranked by how much of your own targets you hit.' : 'Total points earned this season.'}</p>
    ${rows.map((m,n) => `<div class="lb ${m.me?'you':''}"><div class="rk" ${n>2?'style="color:var(--mute);font-weight:600"':''}>${n+1}</div><div class="av ${m.me?'me':''}" aria-hidden="true">${esc(m.i)}</div><div class="grow" style="gap:2px"><b>${esc(m.name)}</b><span class="mute" style="font-size:12px">${esc(m.tags)}</span></div><b style="font-size:17px;${m.me?'color:var(--red)':''}">${boardPeriod==='week' ? m.pct+'%' : m.season}</b></div>`).join('')}</div>
    <div style="display:flex;flex-direction:column;gap:12px"><h2>Your badges</h2><div class="badges">${BADGES.map(b => `<div class="badge ${b.ok()?'':'locked'}"><i>${b.icon}</i>${b.name}</div>`).join('')}</div></div>
  </div>${nav()}`;
}
function allRecipes(){ return [...S.myRecipes, ...RECIPES]; }
function viewRecipes(){
  const F = ['All','Budget','High-protein','Vegetarian','Dorm-friendly','15-minute'];
  const q = recipeQuery.toLowerCase();
  const list = allRecipes().filter(r => (recipeFilter === 'All' || r.tags.includes(recipeFilter)) && (!q || (r.title + ' ' + r.ing.join(' ')).toLowerCase().includes(q)));
  return `<div class="scroll" style="gap:18px">${head(`<button class="circ" data-act="newrecipe" aria-label="Share a recipe">${I.plus}</button>`)}<h1>Recipes</h1>
    <label class="search">${I.search}<span class="sr">Search recipes</span><input id="rq" type="search" placeholder="Search recipes or ingredients" value="${esc(recipeQuery)}"></label>
    <div class="chips">${F.map(f => `<button class="chip" aria-pressed="${recipeFilter===f}" data-act="rfilter" data-k="${f}">${f}</button>`).join('')}</div>
    <div class="card" style="border-color:var(--red);flex-direction:row;justify-content:space-between;align-items:center"><div style="display:flex;flex-direction:column;gap:4px"><span class="cap" style="color:var(--red)">Group challenge</span><b style="font-size:17px">Best meal under $5</b><span class="mute sm">${12 + (S.entered?1:0)} entries · voting ends Sunday</span></div><button class="chip" aria-pressed="true" style="height:44px;padding:0 18px" data-act="enter">${S.entered?'Entered ✓':'Enter'}</button></div>
    <div class="between"><h2>${recipeFilter==='All' && !q ? 'Popular this week' : list.length + ' recipe' + (list.length===1?'':'s')}</h2>${S.saved.length?`<span class="mute sm">${S.saved.length} saved</span>`:''}</div>
    <div class="rgrid">${list.map(r => `<button class="rc" data-act="recipe" data-id="${r.id}"><div class="ph" style="background:${r.tint||'#FDECEE'}">${I.bowl}</div><b>${esc(r.title)}</b><span class="mute" style="font-size:12px">$${r.cost.toFixed(2)} · ${r.time} min${r.mine?' · Yours':r.remixes?' · '+r.remixes+' remixes':' · '+esc(r.tags[0])}</span></button>`).join('') || '<div class="empty" style="grid-column:1/-1">No matches. Try another filter.</div>'}</div>
  </div>${nav()}`;
}

// ---------- onboarding ----------
let obStep = 0, obName = '', obFocus = ['move','sleep','study'];
function viewOnboard(){
  if (obStep === 0) return `<div class="ob" style="position:relative;overflow:hidden"><div class="blob"></div><div class="hero"><div class="logo">galilea</div><p class="mission">Be the best version of yourself, and let others know you're being the best you can be.</p><p class="mute" style="margin:0">Fitness, school, food and projects in one place, with your friends cheering you on. Do what you can. It all counts.</p></div><div style="display:flex;flex-direction:column;gap:12px"><button class="btn" data-act="ob-next">Get started</button><button class="btn ghost" data-act="ob-demo">Explore the demo</button></div></div>`;
  if (obStep === 1) return `<div class="ob"><div class="hero"><div class="logo" style="font-size:40px">galilea</div><h1>What should we call you?</h1><div class="field"><label for="obn" class="sr">Your name</label><input id="obn" autocomplete="given-name" placeholder="First name" value="${esc(obName)}" maxlength="24"></div></div><button class="btn" data-act="ob-next">Continue</button></div>`;
  return `<div class="ob"><div class="hero" style="justify-content:flex-start"><div class="logo" style="font-size:40px">galilea</div><h1>Pick what you want to work on</h1><p class="mute" style="margin:0">Start small. Points are split by category, so you never have to do everything at once.</p><div class="hgrid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${HABITS.map(h => `<button aria-pressed="${obFocus.includes(h.id)}" data-act="ob-pick" data-id="${h.id}" style="display:flex;align-items:center;gap:10px;justify-content:flex-start;padding:12px">${h.name}</button>`).join('')}</div></div><button class="btn" data-act="ob-done" ${obFocus.length?'':'disabled style="opacity:.5"'}>Start my week</button></div>`;
}

// ---------- sheets ----------
let ci = null;
function openSheet(html){ sheetEl.innerHTML = `<div class="sh" role="dialog" aria-modal="true">${html}</div>`; sheetEl.hidden = false; const f = sheetEl.querySelector('input,textarea,button'); if (f) f.focus({preventScroll:true}); }
function closeSheet(){ sheetEl.hidden = true; sheetEl.innerHTML = ''; ci = null; }
const shHead = title => `<div class="shhead"><button class="circ" data-act="close" aria-label="Close">${I.x}</button><div class="logo" style="font-size:30px">galilea</div><div style="width:44px"></div></div><div class="shbody"><h1 style="font-size:30px">${title}</h1>`;

function renderCheckin(){
  const h = H[ci.habit], earned = h.pts(ci.amount), left = Math.max(0, CAPS[ci.habit] - pointsToday(ci.habit)), gets = Math.min(earned, left);
  openSheet(shHead('Log a check-in') + `
    <div class="field"><span style="font-weight:600">What did you do?</span><div class="hgrid">${HABITS.map(x => `<button aria-pressed="${x.id===ci.habit}" data-act="ci-pick" data-id="${x.id}">${x.name}</button>`).join('')}</div></div>
    <div class="field"><span style="font-weight:600">How much?</span><div class="step"><button data-act="ci-less" aria-label="Less">−</button><div class="val"><b>${ci.amount}</b><span class="mute sm">${h.unit}</span></div><button class="add" data-act="ci-more" aria-label="More">+</button></div></div>
    ${ci.habit==='projects'?`<div class="field"><label for="cip">Project name</label><input id="cip" placeholder="e.g. Portfolio site" value="${esc(ci.project)}"></div><label class="toggle"><span><b>I shipped it</b><br><span class="mute sm">Celebrate a finished project</span></span><input type="checkbox" id="cis" ${ci.shipped?'checked':''}></label>`:''}
    <div class="field"><label for="cin">Add a note <span class="mute" style="font-weight:400">(optional)</span></label><textarea id="cin" rows="3" placeholder="How did it go?">${esc(ci.note)}</textarea></div>
    <label class="photo-btn">${ci.photo?`<img src="${ci.photo}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.35">`:''}${I.cam}<span>${ci.photo?'Change photo':'Add a photo'}</span><input type="file" accept="image/*" id="cif" aria-label="Add a photo"></label>
    <label class="toggle"><span><b>Share to SMU Fit Squad</b><br><span class="mute sm">Posts to your group's feed</span></span><input type="checkbox" id="cish" ${ci.share?'checked':''}></label>
  </div><div class="shfoot"><div class="pts"><span class="mute">${left===0?'Daily cap reached for '+h.name:h.cap}</span><b>+${gets} points</b></div><button class="btn" data-act="ci-save">Save check-in</button></div>`);
}
function syncCi(){ const n = $('#cin'); if (n) ci.note = n.value; const s = $('#cish'); if (s) ci.share = s.checked; const p = $('#cip'); if (p) ci.project = p.value; const sh = $('#cis'); if (sh) ci.shipped = sh.checked; }
function openCheckin(habit){ const id = habit || S.focus[0] || 'move'; ci = {habit:id, amount:H[id].start, note:'', photo:'', share:true, project:'', shipped:false}; renderCheckin(); }
function saveCheckin(){
  syncCi();
  const h = H[ci.habit]; if (ci.amount <= 0) { toast('Add an amount first'); return; }
  const before = level().lv, left = Math.max(0, CAPS[ci.habit] - pointsToday(ci.habit)), pts = Math.min(h.pts(ci.amount), left);
  const entry = {id:'c'+Date.now(), habit:ci.habit, amount:ci.amount, pts, ts:Date.now(), note:ci.note.trim()};
  S.log.push(entry);
  if (ci.share) {
    const post = {id:'u'+Date.now(), mine:true, kind:ci.habit, ts:Date.now(), amount:ci.amount, pts, note:entry.note, photo:ci.photo};
    if (ci.habit === 'projects' && ci.project.trim()) { post.title = ci.project.trim(); if (ci.shipped) { post.badge = 'Shipped'; post.solid = true; } post.timeline = [[ci.shipped ? 'Shipped it' : 'Progress update', new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})]]; }
    S.posts.push(post);
  }
  if (!S.focus.includes(ci.habit)) S.focus.push(ci.habit);
  save(); closeSheet(); render();
  const after = level().lv;
  confetti();
  toast(after > before ? `Level ${after} unlocked! +${pts} points` : pts ? `+${pts} points. Nice work, ${S.name}!` : 'Logged! Daily points cap already reached');
}
function openTargets(){
  openSheet(shHead('Your weekly targets') + `<p class="mute" style="margin:0">Set goals you can actually hit. You can always raise them later.</p>
    <div>${HABITS.map(h => `<div class="tstep"><label class="row" style="gap:10px"><input type="checkbox" data-act="t-focus" data-id="${h.id}" ${S.focus.includes(h.id)?'checked':''} style="width:20px;height:20px;accent-color:var(--red)"><span><b>${h.name}</b><br><span class="mute sm">${h.tlabel}</span></span></label><div class="mini"><button data-act="t-less" data-id="${h.id}" aria-label="Lower ${h.name} target">−</button><span>${S.targets[h.id]}</span><button data-act="t-more" data-id="${h.id}" aria-label="Raise ${h.name} target">+</button></div></div>`).join('')}</div>
  </div><div class="shfoot"><button class="btn" data-act="close">Done</button></div>`);
}
function openAddTask(){
  const d = dayKey(daysAgo(-3));
  openSheet(shHead('Add to Up next') + `<div class="field"><label for="tt">What's due?</label><input id="tt" placeholder="e.g. CS 5315 project report" maxlength="60"></div><div class="field"><label for="td">Due date</label><input id="td" type="date" value="${d}"></div><p class="mute sm" style="margin:0">Finishing a task earns 2 points. Canvas sync is coming later.</p>
  </div><div class="shfoot"><button class="btn" data-act="task-save">Add task</button></div>`);
}
function openRecipe(id){
  const r = allRecipes().find(x => x.id === id); if (!r) return;
  const saved = S.saved.includes(id);
  openSheet(shHead(esc(r.title)) + `<div class="ph" style="background:${r.tint||'#FDECEE'};height:180px">${I.bowl}</div>
    <div class="chips" style="flex-wrap:wrap"><span class="tag">$${r.cost.toFixed(2)} / serving</span><span class="tag">${r.time} min</span>${r.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <div class="field"><h2>Ingredients</h2><ul style="margin:0;padding-left:20px">${r.ing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="field"><h2>Steps</h2><ol style="margin:0;padding-left:20px;display:grid;gap:6px">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
  </div><div class="shfoot"><div class="row" style="gap:10px"><button class="btn ghost" data-act="save-recipe" data-id="${id}">${saved?'Saved ✓':'Save recipe'}</button><button class="btn" data-act="made-it" data-id="${id}">I made it</button></div></div>`);
}
function openNewRecipe(){
  openSheet(shHead('Share a recipe') + `<div class="field"><label for="nr1">Recipe name</label><input id="nr1" maxlength="50" placeholder="e.g. Spicy peanut noodles"></div>
    <div class="row" style="gap:12px"><div class="field" style="flex:1"><label for="nr2">Cost per serving ($)</label><input id="nr2" type="number" min="0" step="0.1" value="3"></div><div class="field" style="flex:1"><label for="nr3">Minutes</label><input id="nr3" type="number" min="1" value="15"></div></div>
    <div class="field"><label for="nr4">Ingredients (one per line)</label><textarea id="nr4" rows="4"></textarea></div>
    <div class="field"><label for="nr5">Steps (one per line)</label><textarea id="nr5" rows="4"></textarea></div>
    <div class="field"><span style="font-weight:600">Tags</span><div class="chips" style="flex-wrap:wrap">${['Budget','High-protein','Vegetarian','Dorm-friendly','15-minute'].map(t => `<label class="chip" style="display:flex;align-items:center;gap:6px"><input type="checkbox" class="nrt" value="${t}" style="accent-color:var(--red)">${t}</label>`).join('')}</div></div>
  </div><div class="shfoot"><button class="btn" data-act="recipe-save">Share to Recipes and Feed</button></div>`);
}
function openProfile(){
  const {lv, into} = level();
  openSheet(shHead(esc(S.name)) + `<div class="card pink"><div class="between"><span class="cap" style="color:var(--red)">Level ${lv}</span><span class="mute sm">${points()} total points</span></div><div class="bar" style="background:#fff"><i style="width:${into*2}%"></i></div><span class="mute sm">${50-into} points to level ${lv+1}</span></div>
    <div class="card"><div class="between"><span>Check-ins logged</span><b>${S.log.length}</b></div><div class="between"><span>Current streak</span><b>${streak()} days</b></div><div class="between"><span>Recipes shared</span><b>${S.myRecipes.length}</b></div><div class="between"><span>Tasks finished</span><b>${S.tasks.filter(t=>t.done).length}</b></div></div>
    <p class="mute" style="margin:0;font-style:italic">“Be the best version of yourself, and let others know you're being the best you can be.”</p>
    <p class="mute sm" style="margin:0">Your data stays on this device.${DEMO?' You are viewing demo data.':''}</p>
  </div><div class="shfoot"><button class="btn ghost" data-act="reset">${DEMO?'Reset demo':'Start over'}</button></div>`);
}

// ---------- render & events ----------
function render(){
  if (!S) { app.innerHTML = viewOnboard(); return; }
  const v = {today:viewToday, feed:viewFeed, groups:viewGroups, recipes:viewRecipes}[tab] || viewToday;
  const y = app.querySelector('.scroll')?.scrollTop || 0, same = app.dataset.tab === tab;
  app.innerHTML = v(); app.dataset.tab = tab;
  if (same) { const sc = app.querySelector('.scroll'); if (sc) sc.scrollTop = y; }
  const rq = $('#rq'); if (rq) rq.addEventListener('input', e => { recipeQuery = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#rq'); n.focus(); n.setSelectionRange(pos,pos); });
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-tab]'); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; render(); app.querySelector('.scroll')?.scrollTo(0,0); return; }
  const a = t.dataset.act, id = t.dataset.id;
  switch (a) {
    case 'ob-next': if (obStep === 1) { obName = ($('#obn')?.value || '').trim(); if (!obName) { toast('Add your name to continue'); return; } } obStep++; render(); break;
    case 'ob-demo': S = demoState(); save(); render(); toast('Demo loaded. Tap + to log a check-in'); break;
    case 'ob-pick': obFocus = obFocus.includes(id) ? obFocus.filter(x => x !== id) : [...obFocus, id]; render(); break;
    case 'ob-done': if (!obFocus.length) return; S = fresh(obName, HABITS.map(h => h.id).filter(x => obFocus.includes(x))); save(); render(); confetti(); toast(`Welcome, ${S.name}! Tap + to log your first check-in`); break;
    case 'checkin': openCheckin(t.dataset.habit); break;
    case 'ci-pick': syncCi(); ci.habit = id; ci.amount = H[id].start; renderCheckin(); break;
    case 'ci-less': syncCi(); ci.amount = Math.max(0, ci.amount - H[ci.habit].step); renderCheckin(); break;
    case 'ci-more': syncCi(); ci.amount += H[ci.habit].step; renderCheckin(); break;
    case 'ci-save': saveCheckin(); break;
    case 'close': closeSheet(); render(); break;
    case 'targets': openTargets(); break;
    case 't-less': case 't-more': { const h = H[id]; S.targets[id] = Math.max(h.tstep, S.targets[id] + (a==='t-more'?1:-1)*h.tstep); save(); openTargets(); break; }
    case 'addtask': openAddTask(); break;
    case 'task-save': { const title = $('#tt').value.trim(), due = $('#td').value || today(); if (!title) { toast('Add what’s due'); return; } S.tasks.push({id:'t'+Date.now(), title, due, done:false}); save(); closeSheet(); render(); toast('Added to Up next'); break; }
    case 'task': { const tk = S.tasks.find(x => x.id === id); tk.done = !tk.done; save(); render(); if (tk.done) { confetti(); toast('Done! +2 points'); } break; }
    case 'react': { const r = S.reacts[id] = S.reacts[id] || {}; r[t.dataset.k] = !r[t.dataset.k]; save(); render(); break; }
    case 'extra': { const p = SEED_POSTS.find(x => x.id === id); if (p?.recipe) { if (!S.saved.includes(p.recipe)) S.saved.push(p.recipe); save(); toast('Recipe saved'); } else if (p?.kind === 'strength') { toast('Workout added to your plan'); } else toast('Opening project…'); break; }
    case 'ffilter': feedFilter = t.dataset.k; render(); break;
    case 'period': boardPeriod = t.dataset.k; render(); break;
    case 'invite': { const url = location.origin + location.pathname; (navigator.clipboard?.writeText(url) || Promise.reject()).then(() => toast('Invite link copied'), () => toast('Share this link: ' + url)); break; }
    case 'rfilter': recipeFilter = t.dataset.k; render(); break;
    case 'recipe': openRecipe(id); break;
    case 'save-recipe': S.saved = S.saved.includes(id) ? S.saved.filter(x => x !== id) : [...S.saved, id]; save(); openRecipe(id); break;
    case 'made-it': closeSheet(); openCheckin('eat'); ci.note = 'Made ' + (allRecipes().find(r => r.id === id)?.title || 'a recipe'); renderCheckin(); break;
    case 'enter': if (!S.entered) { S.entered = true; save(); render(); confetti(); toast('You’re in the $5 meal challenge!'); } break;
    case 'newrecipe': openNewRecipe(); break;
    case 'recipe-save': {
      const title = $('#nr1').value.trim(); if (!title) { toast('Give your recipe a name'); return; }
      const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
      const r = {id:'m'+Date.now(), mine:true, title, cost:Math.max(0, parseFloat($('#nr2').value)||0), time:Math.max(1, parseInt($('#nr3').value)||1), ing:lines($('#nr4').value), steps:lines($('#nr5').value), tags:[...document.querySelectorAll('.nrt:checked')].map(x => x.value), tint:'#FDECEE'};
      if (!r.ing.length) r.ing = ['Ingredients coming soon']; if (!r.steps.length) r.steps = ['Steps coming soon']; if (!r.tags.length) r.tags = ['Budget'];
      S.myRecipes.unshift(r); S.posts.push({id:'u'+Date.now(), mine:true, kind:'recipe', ts:Date.now(), recipe:r.id, text:'New recipe from ' + S.name});
      save(); closeSheet(); render(); confetti(); toast('Recipe shared with your group'); break;
    }
    case 'profile': openProfile(); break;
    case 'reset': if (DEMO) { S = demoState(); save(); closeSheet(); tab = 'today'; render(); toast('Demo reset'); } else { try { localStorage.removeItem(KEY); } catch(e){} S = null; obStep = 0; closeSheet(); render(); } break;
    case 't-focus': break;
  }
});
document.addEventListener('change', e => {
  if (e.target.dataset?.act === 't-focus') { const id = e.target.dataset.id; S.focus = e.target.checked ? HABITS.map(h => h.id).filter(x => x === id || S.focus.includes(x)) : S.focus.filter(x => x !== id); save(); }
  if (e.target.id === 'cif' && e.target.files?.[0]) {
    syncCi();
    const img = new Image(), url = URL.createObjectURL(e.target.files[0]);
    img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 900/Math.max(img.width,img.height)); c.width = img.width*k; c.height = img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); ci.photo = c.toDataURL('image/jpeg', .8); URL.revokeObjectURL(url); renderCheckin(); };
    img.src = url;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheetEl.hidden) { closeSheet(); render(); } if (e.key === 'Enter' && e.target.id === 'obn') { e.preventDefault(); $('[data-act="ob-next"]')?.click(); } });
sheetEl.addEventListener('click', e => { if (e.target === sheetEl) { closeSheet(); render(); } });

render();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
