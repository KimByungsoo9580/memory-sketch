// 앱 파일을 휴대폰에 담아 인터넷 없이도 열리게 한다. 사진과 기록은 다루지 않는다.
// 파일을 고치면 판 번호를 올린다.
const V='sketch-1',FILES=['./','app.webmanifest','NanumPen.ttf','icon-192.png','icon-512.png','js/data.js','js/store.js','js/mediabunny-1.25.0.min.js','js/video.js','js/app.js'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sketch-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request)))});
