// 장면 짜기, 그리기, 소리 섞기, 파일로 만들기
const FADE=.6,SR=48000,FPS=30;
const FONT_T='"Nanum Pen Script","Noto Sans KR",cursive',FONT_B='"Noto Sans KR",sans-serif';
const INK='#22201c';
const SIZES={wide:[1920,1080],tall:[1080,1920],square:[1080,1080]};

function plan(p){
 const secs=[];let day=null;
 for(const s of p.slots){if(s.k==='day'){day=s;continue}if(!filled(s))continue;if(day){secs.push({day});day=null}secs.push({s})}
 const need=s=>Math.max(s.text.trim()?1.8+s.text.trim().length/8:0,s.voice?s.voice.dur+1:0);
 for(const x of secs){if(x.day){x.d=x.min=2.2;continue}
  const s=x.s,n=need(s);x.lens=s.media.map(m=>m.type==='video'?Math.min(6,Math.max(1,m.dur-(m.start||0))):s.k==='best'?4.6:3.2);
  const sum=x.lens.reduce((a,b)=>a+b,0);x.d=Math.max(sum,n,s.media.length?0:3.2);x.min=Math.max(n,s.media.length*1.3,s.media.length?1.6:3)}
 const best=secs.find(x=>x.s?.k==='best'),top=Math.max(0,...secs.filter(x=>x.s&&x!==best).map(x=>x.d));
 if(best)best.d=Math.max(best.d,Math.min(12,top*1.1));
 const edge=7.5,tot=()=>secs.reduce((a,x)=>a+x.d,edge);
 if(p.len){for(let k=0;k<12;k++){const free=secs.filter(x=>!x.day&&!(x.d<=x.min+.01&&tot()>p.len)),f=free.reduce((a,x)=>a+x.d,0);if(!f)break;
  const r=(p.len-(tot()-f))/f;if(Math.abs(r-1)<.005)break;free.forEach(x=>x.d=Math.min(Math.max(x.min,x.d*Math.max(r,.05)),x.s.media.length?x.s.media.length*9+6:9))}}
 const sc=[],caps=[],voices=[],clips=[];let t=0;
 const allm=secs.flatMap(x=>x.s?x.s.media:[]),imgs=allm.filter(m=>m.type==='image');
 const add=(d,o)=>{sc.push({t0:t,d,...o});t+=d};
 add(4,{type:'title',m:imgs[0]});
 for(const x of secs){if(x.day){add(x.d,{type:'day',slot:x.day});continue}
  const s=x.s,t0=t;if(!s.media.length)add(x.d,{type:'text',slot:s});
  else{const sum=x.lens.reduce((a,b)=>a+b,0);s.media.forEach((m,i)=>{const d=x.d*x.lens[i]/sum;
   if(m.type==='video')clips.push({t,d:Math.min(d,m.dur-(m.start||0)),m});add(d,{type:'photo',m,slot:s,i})});caps.push({t0,t1:t,slot:s})}
  if(s.voice)voices.push({t:t0+.5,v:s.voice})}
 add(3.5,{type:'end',m:imgs.at(-1)});
 return{dur:t,scenes:sc,caps,voices,clips,count:secs.filter(x=>x.s).length}}

// 사진과 동영상을 필요할 때만 불러온다
function Assets(){
 const map=new Map;
 async function load(m){const b=await Store.get('b',m.id);if(!b)throw Error('missing');
  if(m.type==='video'){const v=Object.assign(document.createElement('video'),{muted:true,playsInline:true,preload:'auto'});v.src=URL.createObjectURL(b);v.load();if(v.readyState<2)await once(v,'loadeddata');
   return{v,src:v,w:v.videoWidth,h:v.videoHeight}}
  const i=await createImageBitmap(b).catch(()=>loadImg(b));return{src:i,w:i.width,h:i.height}}
 const drop=a=>{if(a.v){a.v.pause();URL.revokeObjectURL(a.v.src);a.v.removeAttribute('src');a.v.load()}else a.src?.close?.()};
 return{peek:m=>map.get(m.id)?.a||null,
  async get(m){let e=map.get(m.id);if(e){map.delete(m.id);map.set(m.id,e)}else{e={};e.p=load(m).then(a=>e.a=a,()=>e.a={bad:true});map.set(m.id,e);
    for(const[k,o]of map){if(map.size<=9)break;if(o.a){map.delete(k);drop(o.a)}}}
   await e.p;return e.a},
  each:f=>map.forEach(e=>e.a?.v&&f(e.a.v)),
  clear(){map.forEach(e=>e.a&&!e.a.bad&&drop(e.a));map.clear()}}}

const small=a=>a.small||=(()=>{const c=mkCanvas(20,20*a.h/a.w);c.getContext('2d').drawImage(a.src,0,0,c.width,c.height);return c})();
// 밑그림: 밝기를 흐린 밝기로 나누면 윤곽만 연필선처럼 남는다
const sketch=a=>a.sk||=(()=>{const w=a.w>=a.h?900:900*a.w/a.h,h=w*a.h/a.w,c=mkCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(a.src,0,0,c.width,c.height);const A=x.getImageData(0,0,c.width,c.height),s=mkCanvas(c.width/7,c.height/7);
 s.getContext('2d').drawImage(c,0,0,s.width,s.height);x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height);const B=x.getImageData(0,0,c.width,c.height).data,D=A.data;
 for(let i=0;i<D.length;i+=4){const g=D[i]*.3+D[i+1]*.59+D[i+2]*.11,b=B[i]*.3+B[i+1]*.59+B[i+2]*.11;let r=Math.min(1,(g+3)/(b+1));r=Math.pow(r,2.4);const y=i>>2,n=((y*7919+(y>>3)*104729)%17-8)*.7,q=.86+.14*g/255;
  const v=(44+r*q*211)+(r<.96?n:n*.3);D[i]=v;D[i+1]=v*.99;D[i+2]=v*.97}
 x.putImageData(A,0,0);return c})();

function wrap(c,text,max){const out=[];for(const para of text.split(/\n+/)){let l='';for(const w of para.trim().split(/\s+/)){
  if(l&&c.measureText(l+' '+w).width<=max){l+=' '+w;continue}if(l)out.push(l);l=w;
  while(c.measureText(l).width>max&&l.length>1){let n=l.length;while(n>1&&c.measureText(l.slice(0,n)).width>max)n--;out.push(l.slice(0,n));l=l.slice(n)}}
  if(l)out.push(l)}return out}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const clock=t=>{if(!t)return'';const[h,m]=t.split(':').map(Number);return`${h<12?'오전':'오후'} ${h%12||12}:${String(m).padStart(2,'0')}`};
const withWho=w=>{w=w.trim();const n=w.charCodeAt(w.length-1)-0xAC00;return w+(n>=0&&n<11172&&n%28?'과':'와')+' 함께'};
const dateK=d=>{const r=/^(\d+)-(\d+)-(\d+)/.exec(d||'');return r?`${+r[1]}년 ${+r[2]}월 ${+r[3]}일`:''};

function Painter(p,tl,assets,W,H){
 const cv=mkCanvas(W,H),c=cv.getContext('2d',{alpha:false}),off=mkCanvas(W,H),o=off.getContext('2d',{alpha:false}),U=Math.min(W,H)/100;
 const cover=(x,a,s,w,h,z)=>{const k=Math.max(W/w,H/h)*z;x.drawImage(s,(W-w*k)/2,(H-h*k)/2,w*k,h*k)};
 function pic(x,a,lt,d,i,still){
  const k=ease(lt/(d+FADE)),ar=a.w/a.h,AR=W/H,fit=Math.max(ar/AR,AR/ar);
  if(fit<1.4){const z=still?1:1.02+.06*(i%2?1-k:k);cover(x,a,a.src,a.w,a.h,z)}
  else{x.imageSmoothingQuality='high';const s=small(a);cover(x,a,s,s.width,s.height,1.15);x.fillStyle='#0004';x.fillRect(0,0,W,H);const q=Math.min(W/a.w,H/a.h)*(still?1:1+.035*(i%2?1-k:k));x.drawImage(a.src,(W-a.w*q)/2,(H-a.h*q)/2,a.w*q,a.h*q)}
  if(p.look==='warm'){x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,160,60,.38)';x.fillRect(0,0,W,H)}
  if(p.look==='old'){x.globalCompositeOperation='saturation';x.fillStyle='rgba(128,128,128,.6)';x.fillRect(0,0,W,H);x.globalCompositeOperation='multiply';x.fillStyle='rgb(250,232,203)';x.fillRect(0,0,W,H);x.globalCompositeOperation='screen';x.fillStyle='rgb(26,20,16)';x.fillRect(0,0,W,H)}
  x.globalCompositeOperation='source-over'}
 const paper=x=>{x.fillStyle='#fbfaf7';x.fillRect(0,0,W,H)};
 function lines(x,ls,size,y,font,color,lh=1.2){x.font=`${size}px ${font}`;x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';ls.forEach((l,i)=>x.fillText(l,W/2,y+i*size*lh))}
 function card(x,big,sub,bs,a=1){ // 가운데 종이 위 글
  x.save();x.globalAlpha=a;const max=W*.76;x.font=`${bs}px ${FONT_T}`;const L=wrap(x,big,max).slice(0,4),ss=U*3.5;x.font=`${ss}px ${FONT_B}`;const S=sub.filter(Boolean).flatMap(s=>wrap(x,s,max));
  const h1=L.length*bs*1.05,h2=S.length*ss*1.6,h=h1+h2+(S.length?U*2:0);
  x.font=`${bs}px ${FONT_T}`;let w=Math.max(...L.map(l=>x.measureText(l).width),0);x.font=`${ss}px ${FONT_B}`;w=Math.max(w,...S.map(l=>x.measureText(l).width));
  const pw=w+U*14,ph=h+U*10;x.fillStyle='#0002';x.fillRect((W-pw)/2+U*.8,(H-ph)/2+U*.9,pw,ph);x.fillStyle='#fffffff2';x.fillRect((W-pw)/2,(H-ph)/2,pw,ph);
  lines(x,L,bs,(H-h)/2+bs*.55,FONT_T,INK,1.05);lines(x,S,ss,(H-h)/2+h1+U*2+ss*.8,FONT_B,'#5c574f',1.6);x.restore()}
 function scene(x,s,lt){
  paper(x);const a=s.m&&assets.peek(s.m);
  if(s.type==='photo'){if(a&&!a.bad)pic(x,a,lt,s.d,s.i);return}
  if(s.type==='title'||s.type==='end'){
   if(a&&!a.bad){const k=s.type==='title'?ease((lt-2.1)/1.5):1-ease((lt-.3)/1.5);const sk=sketch(a);cover(x,a,sk,sk.width,sk.height,1.03);if(k>0){x.save();x.globalAlpha=k;pic(x,a,0,1,0,true);x.restore()}}
   if(s.type==='title')card(x,p.title||'이름 없는 추억',[p.line,[dateK(p.date),p.who&&withWho(p.who)].filter(Boolean).join(' · ')],U*12,ease(lt/.7));
   else card(x,p.title||'이름 없는 추억',[dateK(p.date)],U*9,ease((lt-.9)/.8));return}
  if(s.type==='day'){card(x,s.slot.n,[s.slot.place],U*13);return}
  if(s.type==='text'){const q=s.slot;x.font=`${U*8}px ${FONT_T}`;const L=wrap(x,q.text.trim()||'“ ”',W*.8).slice(0,6);lines(x,L,U*8,H/2-(L.length-1)*U*4.6,FONT_T,INK,1.15);lines(x,[[q.n,q.place,p.stamp!==false&&clock(q.time)].filter(Boolean).join(' · ')],U*3.2,H*.84,FONT_B,'#5c574f')}}
 function caption(k,t){
  const s=k.slot,al=Math.min(ease((t-k.t0-.15)/.5),ease((k.t1-t)/.4));if(al<=0)return;
  const info=[s.n!==KINDS[s.k][0]||!s.move?s.n:'',s.move,s.place,p.stamp!==false?clock(s.time):''].filter(Boolean).join(' · ');
  c.save();c.globalAlpha=al;const fs=U*(W>H?4.6:5.4),is=U*(W>H?2.9:3.5),pad=U*(H>W?14:7);c.font=`500 ${fs}px ${FONT_B}`;
  const L=s.text.trim()?wrap(c,s.text.trim(),W*.84):[],pages=Math.max(1,Math.ceil(L.length/2)),pg=Math.min(pages-1,Math.floor((t-k.t0)/(k.t1-k.t0)*pages)),now=L.slice(pg*2,pg*2+2);
  const h=now.length*fs*1.4+is*1.8+pad,g=c.createLinearGradient(0,H-h-U*14,0,H);g.addColorStop(0,'#0000');g.addColorStop(.55,'#0009');g.addColorStop(1,'#000b');c.fillStyle=g;c.fillRect(0,H-h-U*14,W,h+U*14);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe27a';c.font=`500 ${is}px ${FONT_B}`;c.fillText(info,W/2,H-h+is*.6,W*.9);
  c.fillStyle='#fff';c.font=`500 ${fs}px ${FONT_B}`;now.forEach((l,i)=>c.fillText(l,W/2,H-h+is*1.8+fs*(.7+i*1.4)));c.restore()}
 const at=t=>{let i=tl.scenes.findIndex(s=>t<s.t0+s.d);return i<0?tl.scenes.length-1:i};
 return{cv,at,
  async need(t,exact){const i=at(t),l=[tl.scenes[i]];if(i&&t-l[0].t0<FADE)l.push(tl.scenes[i-1]);
   for(const s of l)if(s.m){const a=await assets.get(s.m);if(exact&&a.v){const want=Math.min((s.m.start||0)+t-s.t0,a.v.duration-.05);if(Math.abs(a.v.currentTime-want)>.012){const w=once(a.v,'seeked',3000).catch(()=>{});a.v.currentTime=want;await w}}}},
  ahead(t){const i=at(t);for(const s of tl.scenes.slice(i,i+3))if(s.m)assets.get(s.m)},
  live(t,playing){const i=at(t),s=tl.scenes[i];assets.each(v=>{const on=s.m?.type==='video'&&assets.peek(s.m)?.v===v,want=(s.m?.start||0)+t-s.t0;
   if(!on){if(!v.paused)v.pause();return}if(Math.abs(v.currentTime-want)>(playing?.35:.05)&&!v.seeking&&want<v.duration)v.currentTime=want;if(playing&&v.paused&&want<v.duration-.05)v.play().catch(()=>{});if(!playing&&!v.paused)v.pause()})},
  draw(t){const i=at(t),s=tl.scenes[i],lt=t-s.t0;c.globalAlpha=1;
   if(i&&lt<FADE){const q=tl.scenes[i-1];scene(c,q,t-q.t0);scene(o,s,lt);c.globalAlpha=ease(lt/FADE);c.drawImage(off,0,0);c.globalAlpha=1}else scene(c,s,lt);
   for(const k of tl.caps)if(t>=k.t0&&t<k.t1)caption(k,t);
   const e=tl.dur-t;if(e<.5){c.fillStyle=`rgba(251,250,247,${1-e/.5})`;c.fillRect(0,0,W,H)}}}}

const fonts=p=>{const t=[p.title,p.line,p.who,dateK(p.date),'0123456789 와과 함께 이름 없는 추억 오전 오후 · : “ ”',...p.slots.flatMap(s=>[s.n,s.place,s.text,s.move])].join(' ');
 return Promise.race([Promise.all([document.fonts.load('40px "Nanum Pen Script"',t),document.fonts.load('500 40px "Noto Sans KR"',t)]).catch(()=>{}),new Promise(r=>setTimeout(r,6000))])};

// 앱이 직접 연주하는 음악. 빌려 온 곡이 없다.
const SONGS={calm:{bpm:76,ch:[[48,55,60,64,67],[43,55,59,62,67],[45,57,60,64,69],[41,53,57,60,65]],mel:[76,0,74,72,0,71,72,74,72,0,69,0,72,69,67,0],type:'triangle'},
 happy:{bpm:112,ch:[[48,60,64,67,72],[45,57,60,64,69],[41,57,60,65,69],[43,59,62,67,71]],mel:[79,76,72,76,79,0,81,79,77,0,76,74,76,74,71,0],type:'triangle',beat:1},
 warm:{bpm:62,ch:[[41,53,57,60,64],[40,55,59,62,67],[38,53,57,60,65],[43,53,59,62,65]],mel:[72,0,0,76,74,0,71,0,69,0,72,0,71,0,67,0],type:'sine',pad:1}};
const loops={};
async function songLoop(n){if(loops[n])return loops[n];const s=SONGS[n],b=60/s.bpm,len=16*b,x=new OfflineAudioContext(2,Math.round(len*2*SR),SR),out=x.createGain();out.connect(x.destination);
 const echo=x.createDelay(1),eg=x.createGain();echo.delayTime.value=b*.75;eg.gain.value=.22;out.connect(echo);echo.connect(eg);eg.connect(x.destination);
 const note=(m,t,d,v,type,atk=.006,pan=0)=>{const o=x.createOscillator(),g=x.createGain(),pn=x.createStereoPanner();o.type=type;o.frequency.value=440*2**((m-69)/12);pn.pan.value=pan;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(pn);pn.connect(out);o.start(t);o.stop(t+d+.02)};
 for(let r=0;r<2;r++)for(let i=0;i<4;i++){const t0=(r*16+i*4)*b,c=s.ch[i];note(c[0]-0,t0,b*4,.2,'sine',.02);if(s.beat)note(c[0]+7,t0+2*b,b*1.5,.12,'sine',.02);
  if(s.pad)c.slice(1).forEach((m,j)=>note(m,t0,b*4.6,.055,'sine',1.1,(j-1.5)*.3));
  for(let k=0;k<8;k++)note(c[1+[0,1,2,3,2,1,2,3][k]],t0+k*b/2,1.5,s.pad?.045:.085,s.type,.006,k%2?.3:-.3);
  for(let k=0;k<4;k++){const m=s.mel[i*4+k];if(m)note(m,t0+k*b,b*2.4,.12,'sine',.015,.08)}
  if(s.beat)for(let k=0;k<8;k++){const q=x.createBufferSource(),nb=x.createBuffer(1,2400,SR),d=nb.getChannelData(0);for(let j=0;j<2400;j++)d[j]=(Math.random()*2-1)*Math.exp(-j/350);q.buffer=nb;const g=x.createGain(),f=x.createBiquadFilter();f.type='highpass';f.frequency.value=6500;g.gain.value=k%2?.06:.025;q.connect(f);f.connect(g);g.connect(x.destination);q.start(t0+k*b/2)}}
 const all=await x.startRendering(),h=all.length/2|0,buf=new AudioBuffer({numberOfChannels:2,length:h,sampleRate:SR});for(let c=0;c<2;c++)buf.copyToChannel(all.getChannelData(c).subarray(h,h*2),c);
 return loops[n]=buf}
async function mix(p,tl){
 const x=new OfflineAudioContext(2,Math.ceil(tl.dur*SR),SR),lim=x.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=8;lim.connect(x.destination);
 const talk=[];
 const play=async(id,t,off,d,vol)=>{try{const b=await Store.get('b',id),a=await x.decodeAudioData(await b.arrayBuffer());let pk=.01;for(let c=0;c<a.numberOfChannels;c++){const q=a.getChannelData(c);for(let i=0;i<q.length;i+=16)pk=Math.max(pk,Math.abs(q[i]))}
   const s=x.createBufferSource(),g=x.createGain(),v=vol*Math.min(4,.85/pk);s.buffer=a;d=Math.min(d,a.duration-off);if(d<=0)return;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.08);g.gain.setValueAtTime(v,Math.max(t+.09,t+d-.2));g.gain.linearRampToValueAtTime(0,t+d);s.connect(g);g.connect(lim);s.start(t,off,d);return d}catch{return 0}};
 for(const v of tl.voices){const d=await play(v.v.id,v.t,0,v.v.dur+.2,1);if(d)talk.push([v.t,v.t+d,.16])}
 if(p.clipSound!==false)for(const k of tl.clips){const d=await play(k.m.id,k.t,k.m.start||0,k.d,.5);if(d)talk.push([k.t,k.t+d,.42])}
 if(SONGS[p.song]){const s=x.createBufferSource(),g=x.createGain(),dk=x.createGain();s.buffer=await songLoop(p.song);s.loop=true;const v=.62;g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(v,1.2);g.gain.setValueAtTime(v,tl.dur-3);g.gain.linearRampToValueAtTime(0,tl.dur-.1);
  const lv=t=>talk.reduce((m,[a,b,l])=>t>=a&&t<b?Math.min(m,l):m,1);dk.gain.setValueAtTime(lv(0),0);[...new Set(talk.flatMap(q=>[q[0],q[1]]))].sort((a,b)=>a-b).forEach(t=>dk.gain.setTargetAtTime(lv(t+.001),t,.18));
  s.connect(g);g.connect(dk);dk.connect(lim);s.start(0)}
 return x.startRendering()}

const tick=()=>new Promise(r=>{const m=new MessageChannel;m.port1.onmessage=()=>{m.port1.close();r()};m.port2.postMessage(0)});
async function makeVideo(p,{onProgress,cancelled}){
 const tl=plan(p),assets=Assets();
 try{await fonts(p);onProgress(0,'소리를 섞고 있어요');const audio=await mix(p,tl);let[W,H]=SIZES[p.shape]||SIZES.wide;
  let M=null;try{M=typeof Mediabunny!=='undefined'&&'VideoEncoder'in self&&'AudioEncoder'in self?Mediabunny:null;
   if(M&&!await M.canEncodeVideo('avc',{width:W,height:H,bitrate:8e6})){W=W*2/3;H=H*2/3;if(!await M.canEncodeVideo('avc',{width:W,height:H,bitrate:5e6}))M=null}}catch{M=null}
  const ac=M&&await M.getFirstEncodableAudioCodec(['aac','opus'],{numberOfChannels:2,sampleRate:SR,bitrate:160000}).catch(()=>null);
  if(M&&ac){
   const pt=Painter(p,tl,assets,W,H),out=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget});
   const vs=new M.CanvasSource(pt.cv,{codec:'avc',bitrate:W*H>1.5e6?8e6:5e6,keyFrameInterval:2}),as=new M.AudioBufferSource({codec:ac,bitrate:160000});
   out.addVideoTrack(vs,{frameRate:FPS});out.addAudioTrack(as);await out.start();
   const N=Math.floor(tl.dur*FPS);let ap=0;
   for(let f=0;f<N;f++){if(cancelled()){await out.cancel();return null}
    const t=f/FPS;await pt.need(t,true);if(f%15===0)pt.ahead(t);pt.draw(t);await vs.add(t,1/FPS);
    if(f%FPS===0&&ap<audio.length){const n=Math.min(SR,audio.length-ap),b=new AudioBuffer({numberOfChannels:2,length:n,sampleRate:SR});for(let c=0;c<2;c++)b.copyToChannel(audio.getChannelData(c).subarray(ap,ap+n),c);await as.add(b);ap+=n}
    if(f%5===0){onProgress(f/N,'장면을 그리고 있어요');await tick()}}
   onProgress(1,'마무리하고 있어요');await out.finalize();return{blob:new Blob([out.target.buffer],{type:'video/mp4'}),ext:'mp4',dur:tl.dur}}
  // 빠른 길이 없는 브라우저: 처음부터 끝까지 틀면서 녹화
  if(!('MediaRecorder'in self)||!HTMLCanvasElement.prototype.captureStream)throw Error('nosupport');
  const type=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!type)throw Error('nosupport');
  [W,H]=(SIZES[p.shape]||SIZES.wide).map(v=>v*2/3);const pt=Painter(p,tl,assets,W,H);await pt.need(0);pt.draw(0);
  const ctx=new AudioContext,dst=ctx.createMediaStreamDestination(),s=ctx.createBufferSource();s.buffer=audio;s.connect(dst);await ctx.resume();
  const rec=new MediaRecorder(new MediaStream([...pt.cv.captureStream(FPS).getVideoTracks(),...dst.stream.getAudioTracks()]),{mimeType:type,videoBitsPerSecond:5e6}),parts=[];rec.ondataavailable=e=>e.data.size&&parts.push(e.data);
  const done=new Promise(r=>rec.onstop=r);rec.start(1000);const z=ctx.currentTime+.05;s.start(z);
  let stop=false;while(true){const t=ctx.currentTime-z;if(cancelled()){stop=true;break}if(t>=tl.dur)break;if(t>=0){pt.ahead(t);pt.live(t,true);pt.draw(t);onProgress(t/tl.dur,'영상을 틀면서 담고 있어요. 이 화면을 켜 두세요')}await new Promise(r=>setTimeout(r,1000/FPS-4))}
  rec.stop();await done;await ctx.close();if(stop)return null;const mp4=type.startsWith('video/mp4');return{blob:new Blob(parts,{type:mp4?'video/mp4':'video/webm'}),ext:mp4?'mp4':'webm',dur:tl.dur}
 }finally{assets.clear()}}
