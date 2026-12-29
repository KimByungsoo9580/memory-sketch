// 이 기기의 브라우저 안에만 저장한다. 저장이 막힌 곳에서는 창을 닫을 때까지만 기억한다.
const Store=(()=>{
 let db=null;const mem={p:new Map,b:new Map};let ok=true;
 const ready=new Promise(r=>{try{const q=indexedDB.open('memory-sketch',1);
  q.onupgradeneeded=()=>{q.result.createObjectStore('p');q.result.createObjectStore('b')};
  q.onsuccess=()=>{db=q.result;r()};q.onerror=()=>{ok=false;r()}}catch{ok=false;r()}});
 const run=async(s,mode,f)=>{await ready;if(!db)return null;return new Promise((r,j)=>{const t=db.transaction(s,mode),q=f(t.objectStore(s));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})};
 const get=async(s,k)=>mem[s].get(k)??await run(s,'readonly',o=>o.get(k));
 const put=async(s,k,v)=>{await ready;if(!db){mem[s].set(k,v);return}try{await run(s,'readwrite',o=>o.put(v,k))}catch(e){mem[s].set(k,v);ok=false;throw e}};
 const del=async(s,k)=>{mem[s].delete(k);await run(s,'readwrite',o=>o.delete(k))};
 const keys=async s=>[...new Set([...mem[s].keys(),...(await run(s,'readonly',o=>o.getAllKeys())||[])])];
 const all=async()=>{const o=await run('p','readonly',o=>o.getAll())||[];return[...o.filter(p=>!mem.p.has(p.id)),...mem.p.values()].filter(p=>p.id)};
 return{get,put,del,keys,all,ready,get ok(){return ok&&!!db}};
})();

const mkCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
const toBlob=(c,q=.88)=>new Promise((r,j)=>c.toBlob(b=>b?r(b):j(Error('blob')),'image/jpeg',q));
const b64=b=>new Promise((r,j)=>{const f=new FileReader;f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=j;f.readAsDataURL(b)});
const loadImg=b=>new Promise((r,j)=>{const u=URL.createObjectURL(b),i=new Image;i.onload=()=>r(i);i.onerror=()=>{URL.revokeObjectURL(u);j(Error('image'))};i.src=u});
const once=(el,ev,ms=8000)=>new Promise((r,j)=>{const t=setTimeout(()=>j(Error('timeout '+ev)),ms);el.addEventListener(ev,()=>{clearTimeout(t);r()},{once:true});el.addEventListener('error',()=>{clearTimeout(t);j(Error('media'))},{once:true})});

// 사진 속에 남은 찍은 시간 읽기 (JPEG)
async function shotAt(file){try{
 const v=new DataView(await file.slice(0,262144).arrayBuffer());if(v.getUint16(0)!==0xFFD8)return'';
 let o=2;while(o<v.byteLength-12){const m=v.getUint16(o),n=v.getUint16(o+2);
  if(m===0xFFE1&&v.getUint32(o+4)===0x45786966){const b=o+10,le=v.getUint16(b)===0x4949,u2=x=>v.getUint16(b+x,le),u4=x=>v.getUint32(b+x,le);
   const find=(d,tag)=>{const c=u2(d);for(let i=0;i<c;i++)if(u2(d+2+i*12)===tag)return d+2+i*12;return 0};
   const d0=u4(4),ex=find(d0,0x8769);let e=ex&&find(u4(ex+8),0x9003);e=e||find(d0,0x132);if(!e)return'';
   let s='',p=u4(e+8);for(let i=0;i<19;i++)s+=String.fromCharCode(v.getUint8(b+p+i));
   const r=s.match(/^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d)/);return r&&+r[1]>1970?`${r[1]}-${r[2]}-${r[3]}T${r[4]}`:''}
  if((m&0xFF00)!==0xFF00)break;o+=2+n}
 }catch{}return''}

async function saveImage(src,w,h,at){
 const id=uid(),k=Math.min(1,1920/Math.max(w,h)),c=mkCanvas(w*k,h*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);
 const t=Math.min(1,360/Math.max(w,h)),s=mkCanvas(w*t,h*t);s.getContext('2d').drawImage(c,0,0,s.width,s.height);
 await Store.put('b',id,await toBlob(c));await Store.put('b',id+'t',await toBlob(s,.8));
 return{id,type:'image',w:c.width,h:c.height,at:at||''}}

async function importFile(f){
 if(f.type.startsWith('video/')||/\.(mp4|mov|webm|m4v)$/i.test(f.name)){
  if(f.size>300*1048576)throw Error('big');
  const v=Object.assign(document.createElement('video'),{muted:true,playsInline:true,preload:'auto'});v.src=URL.createObjectURL(f);
  try{v.load();if(v.readyState<2)await once(v,'loadeddata');
   v.currentTime=Math.min(.2,v.duration/2||0);await once(v,'seeked').catch(()=>{});
   const id=uid(),w=v.videoWidth,h=v.videoHeight;if(!w)throw Error('media');
   const t=360/Math.max(w,h),s=mkCanvas(w*t,h*t);s.getContext('2d').drawImage(v,0,0,s.width,s.height);
   await Store.put('b',id,new Blob([f],{type:f.type||'video/mp4'}));await Store.put('b',id+'t',await toBlob(s,.8));
   return{id,type:'video',w,h,dur:isFinite(v.duration)?v.duration:5,start:0,at:''}
  }finally{URL.revokeObjectURL(v.src);v.removeAttribute('src')}}
 const at=await shotAt(f);let b;
 let when=at;
 try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{try{b=await loadImg(f)}catch(e){
  if(!window.Native)throw e; // 휴대폰 앱: 브라우저가 못 여는 HEIC 사진은 휴대폰이 대신 연다
  const r=Native.toJpeg(await b64(f)),i=r.indexOf('|');if(i<0)throw e;when=r.slice(0,i);b=await loadImg(await(await fetch('data:image/jpeg;base64,'+r.slice(i+1))).blob())}}
 const m=await saveImage(b,b.width,b.height,when);b.close?.();return m}

async function sampleBlob(name){
 const i=await loadImg(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">${ART[name]}</svg>`],{type:'image/svg+xml'}));
 return saveImage(i,1200,900,'')}
