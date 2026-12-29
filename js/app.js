{
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let books=[],mine=[],p=null,s=null,qi=0,pickFor=null,leave=()=>{};
const downloadsP=window.claude?.use?window.claude.use('downloads').catch(()=>null):null,dictP=window.claude?.use?window.claude.use('dictation').catch(()=>null):null;
let dict=null;dictP?.then(d=>{dict=d;if(d){d.onFinal(({text})=>{if(!s||!$('#text'))return;const e=$('#text');e.value=(e.value.trim()+' '+text.trim()).trim();s.text=e.value;save()});
 d.onState(({state})=>{const b=$('#say');if(b){b.dataset.on=state==='listening'?1:'';b.textContent=state==='listening'?'받아쓰기 멈추기':'말로 받아쓰기'}});if($('#say'))$('#say').hidden=false}});

// 저장: 고칠 때마다 저절로
let timer,warned=false;
const flush=async()=>{clearTimeout(timer);timer=0;if(!p)return;try{await Store.put('p',p.id,p)}catch{if(!warned){warned=true;toast('저장 공간이 부족해요. 이 창을 닫으면 방금 바꾼 것이 사라질 수 있어요.')}}};
const save=()=>{p.edited=Date.now();clearTimeout(timer);timer=setTimeout(flush,350)};
addEventListener('pagehide',()=>timer&&flush());document.addEventListener('visibilitychange',()=>document.hidden&&timer&&flush());

let tt;function toast(m,undo){const t=$('#toast');clearTimeout(tt);t.innerHTML=`<span>${esc(m)}</span>`+(undo?'<button>되돌리기</button>':'');if(undo)t.querySelector('button').onclick=()=>{undo();t.hidden=true};t.hidden=false;tt=setTimeout(()=>t.hidden=true,6000)}
const urls=new Map;
async function hydrate(){for(const i of document.querySelectorAll('img[data-b]')){const k=i.dataset.b;delete i.dataset.b;if(!urls.has(k)){const b=await Store.get('b',k);if(!b)continue;urls.set(k,URL.createObjectURL(b))}i.src=urls.get(k)}}
const th=(m,big)=>`<img data-b="${esc(m.id)}${big?'':'t'}" alt="${m.type==='video'?'동영상':'사진'}">`;
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const lenK=t=>{t=Math.round(t);return t<60?`${t}초`:`${Math.floor(t/60)}분${t%60?` ${t%60}초`:''}`};
const firstPic=b=>b.slots.flatMap(x=>x.media)[0];

// 크롬이 설치할 수 있다고 알려 줄 때만 설치 단추를 보인다
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if($('#inst'))$('#inst').hidden=false});addEventListener('appinstalled',()=>{inst=null;if($('#inst'))$('#inst').hidden=true;toast('설치했어요. 홈 화면의 추억스케치로 여세요.')});

/* ---------- 책장 ---------- */
const COVER=`<svg viewBox="0 0 640 360" aria-hidden="true"><path d="M-900 300Q-300 330 0 262q160-50 330-22t310-22q300-50 900 40v110H-900z" fill="#fff"/><path d="M296 246q22-3 48-1 10 60 116 115H190q100-60 106-114z" fill="#ffe69a"/><g fill="none" stroke="#22201c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-900 300Q-300 330 0 262q160-50 330-22t310-22q300-50 900 40"/><path d="M296 246q-6 54-106 114M344 245q10 60 116 115"/><path d="M112 246l-4-92m14 90l-2-90M108 186l-22-26M121 178l24-28"/><path d="M116 158c-44 14-82-12-68-46-22-34 18-66 46-54 22-32 74-18 74 16 34 12 26 62-6 66-10 14-28 20-46 18z"/><path d="M70 104q12 14 26 8M118 84q14 10 26 2M92 134q16 8 30-2"/><path d="M528 232l4-70m10 69l-1-68"/><path d="M536 164c-40 8-64-20-46-46-10-34 30-52 50-36 28-20 62 6 52 34 20 24-10 54-56 48z"/><path d="M512 118q12 10 24 2M548 104q10 10 22 4"/><path d="M60 300l14-6M92 322l12 4M520 290l16-4M560 318l12 6M494 326l10-6"/></g>
<g stroke="#22201c" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path d="M282 284l-6 48M298 284l4 48" fill="none"/><path d="M268 286q-4-62 22-64t24 64z" fill="#e8402c"/><circle cx="290" cy="204" r="17" fill="#fff"/><path d="M273 204q-2-24 18-22t16 22q-16-10-34 0z" fill="#22201c"/><path d="M340 288l-4 50M356 288l6 50" fill="none"/><path d="M326 290q-4-72 22-74t26 74z" fill="#2350cc"/><circle cx="348" cy="196" r="18" fill="#fff"/><path d="M330 194q2-24 20-22t16 22q-18-8-36 0z" fill="#22201c"/><path d="M308 254q10 12 24 0" fill="none"/></g>
<g><path d="M420 96l128-82 16 24-128 82-28 8z" fill="#2350cc" stroke="#22201c" stroke-width="3.4" stroke-linejoin="round"/><path d="M420 96l16 24-28 8z" fill="#fff" stroke="#22201c" stroke-width="3.4" stroke-linejoin="round"/><path d="M412 118l3 6-7 4z" fill="#22201c"/><path d="M536 22l16 24" stroke="#22201c" stroke-width="3.4"/><path d="M408 128q-30 22-60 4t-62 10" fill="none" stroke="#2350cc" stroke-width="4" stroke-linecap="round"/></g></svg>`;
function home(){p=s=null;const l=books.sort((a,b)=>b.edited-a.edited);
 app.innerHTML=`<header class="cover"><div class="rings"></div><div class="wrap"><div class="txts"><h1>추억스케치</h1><p>함께 걸은 길, 함께 먹은 것, 함께 웃은 순간을 순서대로 놓으면 한 편의 영상이 됩니다.</p><div class="acts"><button class="go big" data-a="new">새 추억 그리기</button><button class="big" id="inst" data-a="install" hidden>휴대폰에 설치</button></div></div>${COVER}</div></header>
 <section class="wrap sec"><h2>추억 책장</h2><div class="shelf">${l.map(b=>{const f=firstPic(b),n=b.slots.filter(filled).length;return`<div><button class="book" style="width:100%" data-a="open" data-id="${b.id}"><div class="pg">${f?th(f):'<small>아직 사진이 없어요</small>'}</div><b>${esc(b.title||'이름 없는 추억')}</b><small>${b.sample?'견본, 지어낸 이야기':esc(dateK(b.date)||PATTERNS.find(x=>x.id===b.pat)?.n||'내 패턴')} · ${b.film?'영상 있음':n?`${n}칸 채움`:'비어 있음'}</small></button><button class="txt danger" data-a="delbook" data-id="${b.id}" aria-label="${esc(b.title||'이름 없는 추억')} 지우기">지우기</button></div>`}).join('')||'<p>아직 만든 추억이 없어요. 위의 ‘새 추억 그리기’를 눌러 시작하세요.</p>'}</div>
 <p style="padding-bottom:36px"><small>${window.Native&&Store.ok?'사진과 기록은 밖으로 보내지 않고 이 휴대폰 안에만 남아요. 앱을 지우면 함께 지워지니, 완성한 영상은 꼭 저장해 두세요.':Store.ok?'사진과 기록은 밖으로 보내지 않고 이 기기의 브라우저에만 남아요. 브라우저 기록을 지우면 함께 지워지니, 완성한 영상은 꼭 저장해 두세요.':'이 브라우저에서는 저장이 막혀 있어요. 창을 닫으면 만든 것이 사라지니, 영상을 꼭 저장해 두세요.'}</small></p></section>`;hydrate();if(inst)$('#inst').hidden=false}

/* ---------- 패턴 고르기 ---------- */
const days={korea:2,world:4};
function pick(){const card=(x,own)=>`<article class="pat"><h2>${esc(x.n)}</h2><p>${esc(x.d)}</p><ul class="seq">${x.s.map(k=>k==='DAYS'?'<li class="b">하루 묶음 × 날수</li>':`<li>${esc(own?k.split(':')[1]:k.split(':')[1]||KINDS[k][0])}</li>`).join('')}</ul>
 ${x.days?`<div class="step"><span>며칠 다녀왔나요?</span><button data-a="days" data-id="${x.id}" data-n="-1" aria-label="하루 줄이기">−</button><b id="d-${x.id}">${days[x.id]}일</b><button data-a="days" data-id="${x.id}" data-n="1" aria-label="하루 늘리기">+</button></div>`:''}
 <button class="go" data-a="start" data-id="${x.id}">이 패턴으로 시작</button>${own?`<button class="txt danger" data-a="delpat" data-id="${x.id}">이 패턴 지우기</button>`:''}</article>`;
 app.innerHTML=`<div class="wrap"><div class="top"><button class="txt" data-a="home">← 책장</button></div><h1 style="font-size:52px">어떤 나들이였나요?</h1><p>순서는 시작한 뒤에 얼마든지 바꿀 수 있어요.</p><div class="pats">${mine.map(x=>card(x,1)).join('')}${PATTERNS.map(x=>card(x)).join('')}</div></div>`}

/* ---------- 순서판 ---------- */
const GRIP='<svg width="18" height="24" viewBox="0 0 18 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="13" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="13" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="13" cy="19" r="2"/></svg>';
const ins=i=>`<div class="ins"><button data-a="ins" data-i="${i}" aria-label="여기에 칸 끼우기"><i>+</i></button></div>`;
function rows(){const n=p.slots.filter(filled).length;
 $('#board').innerHTML=p.slots.map((x,i)=>`<li data-id="${x.id}" class="${x.k==='day'?'day':filled(x)?'full':''}"><div class="row"><button class="grip" data-id="${x.id}" aria-label="${esc(x.n)} 옮기기. 위아래 화살표 키로도 옮길 수 있어요">${GRIP}</button><button class="open" data-a="slot" data-id="${x.id}"><b>${esc(x.n)}</b>${x.k==='day'?(x.place?`<span>${esc(x.place)}</span>`:''):`<span>${esc([x.move,x.place,clock(x.time)].filter(Boolean).join(' · '))||(filled(x)?'':'눌러서 채우기')}</span>${x.text?`<span class="say">“${esc(x.text.length>46?x.text.slice(0,45)+'…':x.text)}”</span>`:''}${x.voice?'<span>목소리 있음</span>':''}`}</button>${x.k==='day'?`<button class="txt danger" data-a="delslot" data-id="${x.id}">지우기</button>`:`<div class="thumbs">${x.media.slice(0,3).map(m=>th(m)).join('')}</div>`}</div>${ins(i+1)}</li>`).join('');
 const pl=plan(p);$('#sum').textContent=n?`${n}칸 채움 · 영상 길이 약 ${lenK(pl.dur)}`:'칸을 하나만 채워도 영상이 돼요.';$('#tofilm').disabled=!n;
 $('#tray').innerHTML=p.tray.length?`<p class="lab" style="margin-top:14px">아직 칸에 넣지 않은 사진 ${p.tray.length}장</p><div class="tray">${p.tray.map(m=>`<button data-a="trayto" data-id="${m.id}" aria-label="이 사진을 넣을 칸 고르기">${th(m)}</button>`).join('')}</div><small>사진을 누르면 넣을 칸을 고를 수 있어요.</small>`:'';hydrate()}
function board(){s=null;
 app.innerHTML=`<header class="head"><div class="wrap col"><div class="top"><button data-a="home">← 책장</button><button data-a="savepat">이 순서를 내 패턴으로 저장</button></div>
 <input id="title" data-f="title" maxlength="40" aria-label="추억 이름" placeholder="추억 이름을 적어 주세요" value="${esc(p.title)}">
 <div class="three"><label>날짜<input id="date" type="date" data-f="date" value="${esc(p.date)}"></label><label>함께한 사람<input id="who" data-f="who" maxlength="30" placeholder="예: 지은" value="${esc(p.who)}"></label></div>
 <div class="chips" style="margin-top:14px"><button data-a="when" data-v="now" aria-pressed="${p.when==='now'}">지금 떠나요</button><button data-a="when" data-v="past" aria-pressed="${p.when!=='now'}">이미 다녀왔어요</button></div>
 <label style="margin-top:12px"><span id="linel">${lineL()}</span><input id="line" data-f="line" maxlength="60" placeholder="영상 첫 화면에 나와요" value="${esc(p.line)}"></label></div></header>
 <div class="wrap col"><div class="acts" style="margin-top:18px"><button data-a="bulk">사진 한꺼번에 올려 두기</button></div><div id="tray"></div>${p.slots.length?'':ins(0)}<ol class="board" id="board"></ol>${PATTERNS.find(x=>x.id===p.pat)?.days||p.slots.some(x=>x.k==='day')?'<p style="margin-bottom:18px"><button data-a="addday">하루 더하기</button></p>':''}</div>
 <div class="bar"><div class="wrap col"><span id="sum"></span><button class="go" id="tofilm" data-a="film">영상 만들기</button></div></div>`;rows()}
const lineL=()=>p.when==='now'?'가장 기대되는 것 한 줄':'이날을 한 줄로 말하면';
const moveSlot=(from,to)=>{const[x]=p.slots.splice(from,1);p.slots.splice(to,0,x);save()};
const renumber=()=>{let i=0;p.slots.forEach(x=>{if(x.k==='day'&&/^\d+일째$/.test(x.n))x.n=++i+'일째';else if(x.k==='day')i++})};

app.addEventListener('pointerdown',e=>{const g=e.target.closest('.grip');if(!g)return;e.preventDefault();g.focus();const li=g.closest('li'),ul=li.parentNode;li.classList.add('drag');g.setPointerCapture(e.pointerId);let y=e.clientY,raf;
 const step=()=>{const edge=y<90?-9:y>innerHeight-130?9:0;if(edge)scrollBy(0,edge);
  // 끄는 줄은 그대로 두고 이웃 줄을 옮긴다. 끄는 줄을 떼었다 붙이면 손가락을 놓친다
  const mid=c=>{const r=c.getBoundingClientRect();return r.top+r.height/2},nx=li.nextElementSibling,pv=li.previousElementSibling;
  if(nx&&y>mid(nx))ul.insertBefore(nx,li);else if(pv&&y<mid(pv))li.after(pv);raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step);const mv=ev=>y=ev.clientY,up=()=>{cancelAnimationFrame(raf);g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',up);g.removeEventListener('pointercancel',up);
  const o=[...ul.children].map(c=>c.dataset.id);p.slots.sort((a,b)=>o.indexOf(a.id)-o.indexOf(b.id));renumber();save();rows()};
 g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)});
app.addEventListener('keydown',e=>{const g=e.target.closest('.grip');if(!g||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const i=p.slots.findIndex(x=>x.id===g.dataset.id),j=i+(e.key==='ArrowUp'?-1:1);if(j<0||j>=p.slots.length)return;moveSlot(i,j);renumber();rows();document.querySelector(`.grip[data-id="${g.dataset.id}"]`).focus()});

function open(html){dlg.innerHTML=html;if(!dlg.open)dlg.showModal();hydrate()}
const shut=()=>dlg.open&&dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)shut()});
const ask=(h,m,yes,f)=>{open(`<h2 id="dlgh">${esc(h)}</h2><p>${esc(m)}</p><div class="acts" style="margin-top:18px"><button class="go" id="yes">${esc(yes)}</button><button data-a="shut">그만두기</button></div>`);$('#yes').onclick=()=>{shut();f()}};
function insDlg(i){const pat=PATTERNS.find(x=>x.id===p.pat),sug=pat?pat.x:[],std=['move','place:목적지','tea','meal','rest','road','view','spot','play','group','gift','best','back','end'];
 const b=k=>`<button data-a="addslot" data-i="${i}" data-k="${esc(k)}">${esc(k.split(':')[1]||KINDS[k][0])}</button>`;
 open(`<h2 id="dlgh">어떤 칸을 끼울까요?</h2>${sug.length?`<p class="lab">이 나들이에 어울리는 칸</p><div class="chips" style="margin:8px 0 16px">${sug.map(b).join('')}</div>`:''}<p class="lab">모든 칸</p><div class="chips" style="margin:8px 0 16px">${std.map(b).join('')}</div><form id="own" class="fld"><label for="ownn">직접 이름 짓기</label><div class="time"><input class="in" id="ownn" maxlength="20" placeholder="예: 별 보기"><button class="go">끼우기</button></div></form><p style="margin-top:14px"><button data-a="shut">닫기</button></p>`);
 $('#own').onsubmit=e=>{e.preventDefault();const n=$('#ownn').value.trim();if(n)addSlot(i,'free:'+n.replace(/:/g,' '))}}
function addSlot(i,k){const x=slot(k);p.slots.splice(i,0,x);save();shut();board();const el=document.querySelector(`li[data-id="${x.id}"]`);el?.scrollIntoView({block:'center'});el?.querySelector('.open').focus({preventScroll:true})}

/* ---------- 칸 채우기 ---------- */
function photos(){$('#ph').innerHTML=s.media.map((m,i)=>`<figure>${th(m)}${m.type==='video'&&m.dur>6?`<small id="st-${m.id}">${(m.start||0).toFixed(0)}초부터 6초쯤</small><input type="range" data-start="${m.id}" aria-label="동영상 시작할 곳" min="0" max="${Math.max(0,m.dur-2).toFixed(1)}" step="0.5" value="${m.start||0}">`:''}<div class="ctl"><button data-a="mleft" data-i="${i}" ${i?'':'disabled'} aria-label="앞으로 옮기기">←</button><button data-a="mright" data-i="${i}" ${i<s.media.length-1?'':'disabled'} aria-label="뒤로 옮기기">→</button><button class="danger" data-a="mdel" data-i="${i}">빼기</button></div></figure>`).join('')+`<button class="add" data-a="add">사진·동영상<br>넣기</button>`;
 $('#trays').innerHTML=p.tray.length?`<small>올려 둔 사진에서 고르기</small><div class="tray">${p.tray.map(m=>`<button data-a="take" data-id="${m.id}" aria-label="이 칸에 넣기">${th(m)}</button>`).join('')}</div>`:'';
 const m=s.media.at(qi%Math.max(1,s.media.length));$('#askp').innerHTML=m?th(m):'';hydrate()}
function voice(){const v=s.voice;$('#voice').innerHTML=v?`<audio controls id="vo"></audio><div class="acts"><button data-a="delvoice">목소리 지우기</button></div>`:`<div class="acts"><button data-a="rec">목소리 녹음하기</button><button data-a="vfile">녹음 파일 넣기</button></div><small style="color:#4b463c">녹음은 1분까지 되고, 영상에 그대로 나와요.</small>`;
 if(v)Store.get('b',v.id).then(b=>{const a=$('#vo');if(a&&b){a.src=URL.createObjectURL(b)}})}
function slotView(){const i=p.slots.indexOf(s),K=KINDS[s.k];
 const nav=p.slots.filter(x=>x.k!=='day'),j=nav.indexOf(s);
 app.innerHTML=`<div class="wrap col" style="padding-bottom:28px"><div class="top"><button class="txt" data-a="board">← 순서판</button><button class="txt danger" data-a="delslot" data-id="${s.id}">이 칸 지우기</button></div>
 <input class="name" id="name" data-s="n" maxlength="20" aria-label="칸 이름" value="${esc(s.n)}">
 ${s.k==='day'?`<div class="fld"><label for="place">이날 간 곳</label><input class="in" id="place" data-s="place" maxlength="40" placeholder="예: 경주" value="${esc(s.place)}"></div>`:`
 ${s.k==='move'||s.k==='back'?`<div class="fld"><span class="lab">무엇을 타고 갔나요?</span><div class="chips">${MOVES.map(m=>`<button data-a="mv" data-v="${m}" aria-pressed="${s.move===m}">${m}</button>`).join('')}</div></div>`:''}
 <div class="two"><div class="fld"><label for="place">장소</label><input class="in" id="place" data-s="place" maxlength="40" placeholder="예: 공원 앞 찻집" value="${esc(s.place)}"></div>
 <div class="fld"><label for="time">시간</label><div class="time"><input class="in" type="time" id="time" data-s="time" value="${esc(s.time)}">${p.when==='now'?'<button data-a="nowt">지금</button>':''}</div></div></div>
 <div class="fld"><span class="lab">사진과 짧은 동영상</span><div class="ph" id="ph"></div><div id="trays"></div></div>
 <section class="ask"><div id="askp"></div><h2 id="q">${esc(K[1][qi%K[1].length])}</h2><textarea class="in" id="text" data-s="text" maxlength="200" aria-labelledby="q" placeholder="떠오르는 대로 짧게 적어도 좋아요. 영상 자막이 됩니다.">${esc(s.text)}</textarea>
 <div class="acts"><button id="say" data-a="say" ${dict?'':'hidden'}>말로 받아쓰기</button>${K[1].length>1?'<button class="txt" data-a="q">다른 질문 보기</button>':''}</div><div id="voice"></div></section>`}</div>
 <div class="bar"><div class="wrap col"><button data-a="slot" data-id="${nav[j-1]?.id||''}" ${j>0?'':'disabled'}>이전 칸</button><button data-a="board">순서판</button>${nav[j+1]?`<button class="go" data-a="slot" data-id="${nav[j+1].id}">다음 칸</button>`:'<button class="go" data-a="board">다 채웠어요</button>'}</div></div>`;
 if(s.k!=='day'){photos();voice()}leave=stopRec}
async function addFiles(files){const target=pickFor,list=[...files],bk=p;if(!list.length)return;let bad=0,big=0,n=0;const got=[];
 for(const f of list){toast(`사진을 넣고 있어요 (${++n}/${list.length})`);try{got.push(await importFile(f))}catch(e){e.message==='big'?big++:bad++}}
 got.sort((a,b)=>(a.at||'9')<(b.at||'9')?-1:(a.at||'9')>(b.at||'9')?1:0);const first=got.find(m=>m.at);
 if(!bk.date&&first)bk.date=first.at.slice(0,10);
 if(target==='tray'){bk.tray.push(...got);bk.tray.sort((a,b)=>(a.at||'9').localeCompare(b.at||'9'))}
 else{target.media.push(...got);if(!target.time&&first)target.time=first.at.slice(11)}
 bk.edited=Date.now();await Store.put('p',bk.id,bk).catch(()=>{});
 if(p===bk){if(s&&$('#ph')){photos();if(s===target)$('#time').value=s.time}else if($('#board'))board()}
 toast(bad||big?`${got.length}개를 넣었어요. ${bad?`${bad}개는 이 브라우저가 열지 못하는 형식이에요. JPG로 바꿔 다시 넣어 주세요. `:''}${big?`${big}개는 300MB가 넘는 동영상이에요.`:''}`:`${got.length}개를 넣었어요.`)}
$('#pick').onchange=e=>{const f=[...e.target.files];e.target.value='';addFiles(f)};
$('#pickv').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)setVoice(f,s)};
async function setVoice(blob,to){try{const c=new OfflineAudioContext(1,1,SR),a=await c.decodeAudioData(await blob.arrayBuffer());if(a.duration<.3)throw 0;const id=uid();await Store.put('b',id,new Blob([blob],{type:blob.type}));to.voice={id,dur:Math.min(60,a.duration)};save();if(s===to&&$('#voice'))voice()}catch{toast('이 녹음은 열 수 없었어요. 다른 파일로 해 보세요.')}}
let rec=null;
function stopRec(){rec?.stop();if($('#say')?.dataset.on)dict?.stop?.()}
async function record(){const to=s;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch{toast('여기서는 마이크를 쓸 수 없어요. 휴대폰 녹음 앱으로 녹음한 뒤 ‘녹음 파일 넣기’를 눌러 주세요.');return}
 if(s!==to){st.getTracks().forEach(t=>t.stop());return}
 const r=new MediaRecorder(st),b=[],t0=Date.now();r.ondataavailable=e=>e.data.size&&b.push(e.data);const iv=setInterval(()=>{const n=(Date.now()-t0)/1000;if($('#rt'))$('#rt').textContent=mmss(n);if(n>=60)rec?.stop()},250);
 r.onstop=()=>{clearInterval(iv);st.getTracks().forEach(t=>t.stop());rec=null;if($('#voice')&&s===to)voice();setVoice(new Blob(b,{type:r.mimeType}),to)};
 rec={stop(){if(r.state!=='inactive')r.stop()}};r.start();$('#voice').innerHTML='<div class="acts"><button class="rec" data-a="recstop">녹음 끝내기</button><b id="rt">0:00</b><span>녹음하고 있어요</span></div>'}

/* ---------- 영상 ---------- */
let film=null;
const OPT=[['look','분위기',[['','있는 그대로'],['warm','따뜻하게'],['old','오래된 사진처럼']]],['song','음악',[['calm','잔잔하게'],['happy','경쾌하게'],['warm','포근하게'],['','음악 없음']]],['len','길이',[[0,'알아서'],[30,'30초'],[60,'1분'],[120,'2분'],[180,'3분']]],['shape','화면 모양',[['wide','가로'],['tall','세로'],['square','정사각형']]],['stamp','시간 표시',[[true,'보이기'],[false,'숨기기']]]];
async function filmView(){s=null;let tl=plan(p);if(!tl.count){go('b-'+p.id);return}
 app.innerHTML=`<div class="wrap"><div class="top"><button class="txt" data-a="board">← 순서판에서 고치기</button></div><div class="film"><div><div class="stage" id="stage"></div><div class="play"><button class="go" id="pp">틀어 보기</button><input type="range" id="seek" min="0" max="1000" value="0" aria-label="영상 위치"><span id="now"></span></div><div id="res"></div></div>
 <div><h1 style="font-size:44px;margin-bottom:16px">${esc(p.title||'이름 없는 추억')}</h1>${OPT.map(([k,n,o])=>`<div class="fld"><span class="lab">${n}</span><div class="chips">${o.map(([v,l],i)=>`<button data-a="opt" data-k="${k}" data-i="${i}" aria-pressed="${(p[k]??o[0][0])===v}">${l}</button>`).join('')}</div>${k==='len'?'<small id="lenmsg"></small>':''}</div>`).join('')}
 ${tl.clips.length?`<div class="fld"><span class="lab">동영상 속 소리</span><div class="chips"><button data-a="clip" data-v="1" aria-pressed="${p.clipSound!==false}">넣기</button><button data-a="clip" data-v="" aria-pressed="${p.clipSound===false}">빼기</button></div></div>`:''}
 <p style="margin-top:24px"><button class="go big" id="make">영상 파일 만들기</button></p><div id="job"></div></div></div></div>`;
 const F=film={dead:false,assets:Assets()};let pt,t=0,playing=false,ctx=null,src=null,z=0,raf,audio=null,seq=0,dirty=true;
 const setT=()=>{$('#seek').value=t/tl.dur*1000;$('#now').textContent=`${mmss(t)} / ${mmss(Math.round(tl.dur))}`};
 const still=async()=>{const n=++seq;await pt.need(t,true);if(n===seq&&!F.dead&&!playing){pt.draw(t);setT()}};
 const rebuild=()=>{stop();tl=plan(p);audio=null;dirty=true;const[W,H]=SIZES[p.shape]||SIZES.wide,k=.5;pt=Painter(p,tl,F.assets,W*k,H*k);pt.cv.setAttribute('role','img');pt.cv.setAttribute('aria-label','영상 미리 보기');$('#stage').replaceChildren(pt.cv);t=Math.min(t,tl.dur-.1);const m=$('#lenmsg');m.textContent=!p.len||Math.abs(tl.dur-p.len)<1.5?`모두 ${lenK(tl.dur)}`:tl.dur>p.len?`자막과 목소리를 다 담으려면 ${lenK(tl.dur)}가 필요해요`:`사진이 적어서 ${lenK(tl.dur)}가 되었어요`;still()};
 const stop=()=>{playing=false;cancelAnimationFrame(raf);try{src?.stop()}catch{}src=null;$('#pp')&&($('#pp').textContent='틀어 보기');pt?.live(t,false)};
 const loop=()=>{if(!playing)return;t=Math.max(0,ctx.currentTime-z);if(t>=tl.dur){t=0;stop();still();return}pt.ahead(t);pt.live(t,true);pt.draw(t);setT();raf=requestAnimationFrame(loop)};
 const play=async()=>{const b=$('#pp');ctx||=new AudioContext;ctx.resume();b.disabled=true;b.textContent='준비 중';const mine=tl;try{audio||=await mix(p,tl)}catch{}if(F.dead)return;b.disabled=false;if(mine!==tl){b.textContent='틀어 보기';return}
  await pt.need(t);if(F.dead)return;src=ctx.createBufferSource();if(audio){src.buffer=audio;src.connect(ctx.destination)}z=ctx.currentTime+.05-t;if(audio)src.start(ctx.currentTime+.05,t);playing=true;b.textContent='멈추기';loop()};
 F.rebuild=rebuild;F.stop=stop;
 $('#pp').onclick=()=>playing?(stop(),still()):play();$('#seek').oninput=e=>{const was=playing;if(was)stop();t=Math.min(tl.dur-.05,e.target.value/1000*tl.dur);still()};
 $('#make').onclick=()=>make(F);leave=()=>{F.dead=true;F.cancel=true;stop();ctx?.close();F.assets.clear();film=null};
 $('#stage').innerHTML='<p style="padding:60px 0">장면을 준비하고 있어요.</p>';await fonts(p);if(F.dead)return;t=Math.min(3.8,tl.dur);rebuild();t=0;if(p.film)result()}
async function make(F){F.stop();F.busy=true;window.Native?.keepOn(true);F.cancel=false;const b=$('#make'),j=$('#job'),bk=p;b.disabled=true;document.querySelectorAll('[data-a=opt],[data-a=clip],#pp').forEach(x=>x.disabled=true);
 j.innerHTML='<p id="jm" role="status">준비하고 있어요</p><div class="prog"><i id="ji"></i></div><p style="margin-top:8px"><button id="jc">그만두기</button></p>';$('#jc').onclick=()=>F.cancel=true;
 try{const r=await makeVideo(bk,{cancelled:()=>F.cancel,onProgress:(k,m)=>{if(F.dead||!$('#ji'))return;$('#ji').style.width=k*100+'%';$('#jm').textContent=`${m} (${Math.round(k*100)}%)`}});
  if(r){const old=bk.film,id=uid();await Store.put('b',id,r.blob).catch(()=>toast('저장 공간이 부족해서 이 영상은 창을 닫기 전에 저장해 주세요.'));bk.film={id,ext:r.ext,dur:r.dur,size:r.blob.size};if(old)Store.del('b',old.id);bk.edited=Date.now();await Store.put('p',bk.id,bk).catch(()=>{});if(!F.dead){result();$('#res').scrollIntoView({block:'center'})}}
  if(!F.dead)j.innerHTML=r?'':'<p>만들기를 그만두었어요.</p>'}
 catch(e){console.error(e);if(!F.dead)j.innerHTML=`<p class="danger">${e.message==='nosupport'?'이 브라우저는 영상 만들기를 지원하지 않아요. 크롬이나 사파리 새 버전에서 열어 주세요.':'영상을 만들다가 멈췄어요. 다시 눌러 주세요. 계속 안 되면 사진 수를 줄여 보세요.'}</p>`}
 F.busy=false;window.Native?.keepOn(false);
 if(!F.dead){b.disabled=false;document.querySelectorAll('[data-a=opt],[data-a=clip],#pp').forEach(x=>x.disabled=false)}}
const shareable=(b,n)=>{try{return!window.claude&&!!navigator.canShare?.({files:[new File([b],n,{type:b.type})]})}catch{return false}};
async function result(){const f=p.film,b=await Store.get('b',f.id);if(!b||!$('#res'))return;const name=(p.title||'추억').replace(/[\\/:*?"<>|]/g,' ').trim()+'.'+f.ext;
 $('#res').innerHTML=`<div class="done"><h2>영상이 완성됐어요</h2><div class="stage"><video id="fv" controls playsinline></video></div><div class="acts"><button class="go" id="sv">${window.Native?'사진첩에 저장':'내 기기에 저장'}</button>${window.Native?'<button id="sh">카톡 등으로 보내기</button>':shareable(b,name)?'<button id="ws">카톡 등으로 보내기</button>':''}<small>${lenK(f.dur)} · ${(f.size/1048576).toFixed(1)}MB${f.ext==='webm'?' · webm 형식':''}. 내용을 고쳤다면 다시 만들어 주세요.</small></div></div>`;
 $('#fv').src=URL.createObjectURL(b);if(window.Native){let uri='';const put=async()=>{if(uri)return true;const bs=[$('#sv'),$('#sh')];bs.forEach(x=>x.disabled=true);
   try{if(!Native.saveBegin(name,b.type))throw 0;const n=786432;for(let i=0;i<b.size;i+=n){if(!Native.saveChunk(await b64(b.slice(i,i+n))))throw 0;toast(`저장하고 있어요 (${Math.round(Math.min(1,(i+n)/b.size)*100)}%)`)}uri=Native.saveEnd();if(!uri)throw 0;return true}
   catch{Native.saveCancel();toast('저장하지 못했어요. 휴대폰에 빈 공간이 있는지 확인해 주세요.');return false}finally{bs.forEach(x=>x.disabled=false)}};
  $('#sv').onclick=async()=>{const had=uri;if(await put())toast(had?'이미 사진첩에 저장했어요.':'사진첩의 ‘추억스케치’ 폴더에 저장했어요.')};$('#sh').onclick=async()=>{if(await put())Native.share(uri,b.type)};return}
 if($('#ws'))$('#ws').onclick=()=>navigator.share({files:[new File([b],name,{type:b.type})]}).catch(e=>e.name!=='AbortError'&&toast('보내지 못했어요. ‘내 기기에 저장’으로 저장한 뒤 카톡에서 보내 주세요.'));
 $('#sv').onclick=async()=>{if(!window.claude?.use){const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(b),download:name});a.click();toast('저장을 시작했어요. 휴대폰에서는 ‘다운로드’ 폴더나 사진첩에서 볼 수 있어요.');return}
  const d=await downloadsP;if(!d){toast('여기서는 바로 저장할 수 없어요. 컴퓨터나 휴대폰의 크롬, 사파리에서 열어 주세요.');return}
  try{await d.save({filename:name,data:b});toast('저장했어요.')}catch(e){if(e.code!=='declined')toast(e.code==='host_unavailable'?'이 앱에서는 저장할 수 없어요. 크롬이나 사파리에서 열어 주세요.':'저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.')}}}

/* ---------- 누르기 ---------- */
const A={home:()=>go(''),async install(){const e=inst;if(!e)return;inst=null;$('#inst').hidden=true;e.prompt()},new:()=>go('new'),shut,open:d=>go('b-'+d.id),board:()=>go('b-'+p.id),film:()=>go('v-'+p.id),slot:d=>d.id&&go(`s-${p.id}-${d.id}`),
 days(d){const n=days[d.id]=Math.min(14,Math.max(d.id==='korea'?2:1,days[d.id]+ +d.n));$('#d-'+d.id).textContent=n+'일'},
 async start(d){const own=mine.find(x=>x.id===d.id),x=own||PATTERNS.find(x=>x.id===d.id);p={id:uid(),pat:x.id,title:'',date:'',who:'',line:'',when:'past',slots:build(x.s,days[x.id]||1),tray:[],look:'',song:'calm',len:0,shape:'wide',stamp:true,edited:Date.now()};books.push(p);await flush();go('b-'+p.id)},
 delbook(d){const b=books.find(x=>x.id===d.id);ask('이 추억을 지울까요?',`‘${b.title||'이름 없는 추억'}’의 사진, 글, 영상이 이 기기에서 모두 지워지고 되돌릴 수 없어요. 원래 사진첩의 사진은 그대로 있어요.`,'지우기',async()=>{books=books.filter(x=>x!==b);await Store.del('p',b.id);for(const k of refs(b))await Store.del('b',k);home()})},
 delpat(d){const x=mine.find(q=>q.id===d.id);mine=mine.filter(q=>q!==x);Store.put('p','_mine',mine);pick();toast('패턴을 지웠어요.',()=>{mine.push(x);Store.put('p','_mine',mine);pick()})},
 when(d){p.when=d.v;save();document.querySelectorAll('[data-a=when]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===p.when));$('#linel').textContent=lineL()},
 savepat(){open(`<h2 id="dlgh">내 패턴으로 저장</h2><form id="pf" class="fld"><label for="pn">패턴 이름</label><input class="in" id="pn" maxlength="20" placeholder="예: 우리 부부 주말" required><div class="acts"><button class="go">저장</button><button type="button" data-a="shut">그만두기</button></div></form>`);$('#pf').onsubmit=async e=>{e.preventDefault();const n=$('#pn').value.trim();if(!n)return;mine.push({id:'m'+uid(),n,d:'내가 만든 순서',s:p.slots.map(x=>x.k+':'+x.n.replace(/:/g,' '))});await Store.put('p','_mine',mine).catch(()=>{});shut();toast('저장했어요. ‘새 추억 그리기’에 나와요.')}},
 bulk(){pickFor='tray';$('#pick').click()},add(){pickFor=s;$('#pick').click()},vfile:()=>$('#pickv').click(),
 ins:d=>insDlg(+d.i),addslot:d=>addSlot(+d.i,d.k),
 addday(){const n=p.slots.filter(x=>x.k==='day').length+1;let i=p.slots.findIndex(x=>x.k==='best'&&p.slots.slice(p.slots.indexOf(x)).every(y=>y.k!=='day'));if(i<0)i=p.slots.length;p.slots.splice(i,0,daySlot(n),...BUNDLE.map(slot));renumber();save();rows();toast(`${n}일째를 더했어요.`)},
 delslot(d){const i=p.slots.findIndex(x=>x.id===d.id),x=p.slots[i],bk=p,here=!!$('#board');p.slots.splice(i,1);renumber();save();if(here)rows();else go('b-'+p.id);toast(`‘${x.n}’ 칸을 지웠어요.`,()=>{bk.slots.splice(i,0,x);if(p===bk){renumber();save();if($('#board'))rows()}else Store.put('p',bk.id,bk)})},
 trayto(d){open(`<h2 id="dlgh">어느 칸에 넣을까요?</h2><div class="chips">${p.slots.map(x=>x.k==='day'?`<b style="width:100%">${esc(x.n)}</b>`:`<button data-a="putin" data-id="${d.id}" data-s="${x.id}">${esc(x.n)}</button>`).join('')}</div><div class="acts" style="margin-top:18px"><button class="danger" data-a="deltray" data-id="${d.id}">이 사진 빼기</button><button data-a="shut">닫기</button></div>`)},
 putin(d){take(d.id,p.slots.find(x=>x.id===d.s));shut();rows()},take(d){take(d.id,s);photos();$('#time').value=s.time},
 deltray(d){p.tray=p.tray.filter(m=>m.id!==d.id);save();shut();rows()},
 mv(d){s.move=s.move===d.v?'':d.v;save();document.querySelectorAll('[data-a=mv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s.move))},
 nowt(){const n=new Date;s.time=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;$('#time').value=s.time;save()},
 mleft:d=>swap(+d.i,-1),mright:d=>swap(+d.i,1),mdel(d){const i=+d.i,[m]=s.media.splice(i,1),to=s;save();photos();toast('사진을 뺐어요.',()=>{to.media.splice(i,0,m);save();if(s===to)photos()})},
 q(){qi++;const l=KINDS[s.k][1];$('#q').textContent=l[qi%l.length]},
 say(){if($('#say').dataset.on)dict.stop();else dict.start().catch(()=>toast('받아쓰기를 시작하지 못했어요. 글로 적어 주세요.'))},
 rec:record,recstop:()=>rec?.stop(),delvoice(){const v=s.voice,to=s;s.voice=null;save();voice();toast('목소리를 지웠어요.',()=>{to.voice=v;save();if(s===to)voice()})},
 opt(d){const o=OPT.find(x=>x[0]===d.k);p[d.k]=o[2][d.i][0];save();document.querySelectorAll(`[data-k="${d.k}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.i===d.i));film.rebuild()},
 clip(d){p.clipSound=!!d.v;save();document.querySelectorAll('[data-a=clip]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===d.v));film.rebuild()}};
const swap=(i,n)=>{const m=s.media;[m[i],m[i+n]]=[m[i+n],m[i]];save();photos()};
const take=(id,to)=>{const i=p.tray.findIndex(m=>m.id===id);if(i<0)return;const[m]=p.tray.splice(i,1);to.media.push(m);if(!to.time&&m.at)to.time=m.at.slice(11);save()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.({...b.dataset})});
app.addEventListener('input',e=>{const d=e.target.dataset;if(d.f){p[d.f]=e.target.value;save()}else if(d.s){s[d.s]=e.target.value;save()}else if(d.start){const m=s.media.find(m=>m.id===d.start);m.start=+e.target.value;$('#st-'+m.id).textContent=`${m.start.toFixed(0)}초부터 6초쯤`;save()}});
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();if(!e.dataTransfer.files.length||!p||film)return;pickFor=s&&s.k!=='day'?s:'tray';addFiles(e.dataTransfer.files)});

/* ---------- 휴대폰의 뒤로 가기 ---------- */
window.appBack=()=>{if(dlg.open){shut();return true}if(film?.busy){toast('영상을 만들고 있어요. 멈추려면 ‘그만두기’를 눌러 주세요.');return true}
 const v=location.hash.slice(1).split('-')[0];if(!v)return false;if((v==='s'||v==='v')&&p)go('b-'+p.id);else go('');return true};

/* ---------- 길 찾기 ---------- */
const refs=b=>[...b.slots.flatMap(x=>[...x.media,...(x.voice?[x.voice]:[])]),...b.tray,...(b.film?[b.film]:[])].flatMap(m=>[m.id,m.id+'t']);
function route(){if(timer)flush();leave();leave=()=>{};shut();const[v,id,sid]=location.hash.slice(1).split('-');
 if(v==='new'){pick();scrollTo(0,0);return}
 p=books.find(b=>b.id===id)||null;if(!p){home();scrollTo(0,0);return}
 if(v==='s'){s=p.slots.find(x=>x.id===sid);qi=0;if(s)slotView();else board()}else if(v==='v')filmView();else board();scrollTo(0,0)}
addEventListener('hashchange',route);
(async()=>{await Store.ready;let all=[];try{mine=await Store.get('p','_mine')||[];all=await Store.all();
  const used=new Set(all.flatMap(refs));for(const k of await Store.keys('b'))if(!used.has(k)&&Date.now()-born(k)>864e5)await Store.del('b',k)}catch(e){console.error(e)}
 books=all;
 try{if(!await Store.get('p','_seen')){const b={id:uid(),sample:true,pat:'date',title:'도시락 싸 들고, 가을 산책',date:'2026-11-07',who:'지은',line:'늦잠으로 시작한 토요일',when:'past',slots:[],tray:[],look:'',song:'calm',len:60,shape:'wide',stamp:true,edited:1};
   for(const[k,n,place,time,text,a,mv,a2]of SAMPLE){const x=slot(n?k+':'+n:k);Object.assign(x,{place,time,text,move:mv||''});for(const q of[a,a2])if(q)x.media.push(await sampleBlob(q));b.slots.push(x)}
   await Store.put('p',b.id,b).catch(()=>{});await Store.put('p','_seen',{t:1}).catch(()=>{});books.push(b)}}catch(e){console.error(e)}
 navigator.storage?.persist?.().catch(()=>{});route()})();
}
