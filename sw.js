// Apre i file cifrati al volo. I nomi veri stanno nell'elenco m.bin, cifrato anche lui; i file gia' scaricati restano nel browser, cifrati.
const BASE=new URL('./',self.location).pathname,LIBERI=new Set(['','index.html','porta.js','sw.js','m.bin','sale.json','404.html'])
let elenco,chiave
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
const prendi=()=>new Promise((k,e)=>{const r=indexedDB.open('porta',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onerror=()=>e(r.error);r.onsuccess=()=>{const q=r.result.transaction('c').objectStore('c').get('chiave');q.onsuccess=()=>{r.result.close();k(q.result)};q.onerror=()=>e(q.error)}})
async function apri(b){chiave??=await prendi();return new Response(new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chiave,b.slice(12))]).stream().pipeThrough(new DecompressionStream('gzip')))}
async function leggi(){elenco=await(await apri(await(await fetch(BASE+'m.bin',{cache:'no-store'})).arrayBuffer())).json()
 const c=await caches.open('pezzi'),vivi=new Set(Object.values(elenco).map(x=>new URL(BASE+'d/'+x[0],self.location).href));for(const r of await c.keys())if(!vivi.has(r.url))await c.delete(r)}
async function dai(nome){
 if(nome==='gioco.html'||!elenco)await leggi()
 const x=elenco[nome];if(!x)return new Response('',{status:404})
 const c=await caches.open('pezzi'),u=BASE+'d/'+x[0];let r=await c.match(u);if(!r){r=await fetch(u);if(!r.ok)return r;try{await c.put(u,r.clone())}catch{}}
 return new Response((await apri(await r.arrayBuffer())).body,{headers:{'content-type':x[1],'cache-control':'no-store'}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin)return
 if(u.pathname==='/vivo')return e.respondWith(new Response(null,{status:204}))
 if(!u.pathname.startsWith(BASE))return;const n=decodeURIComponent(u.pathname.slice(BASE.length));if(LIBERI.has(n)||n.startsWith('d/'))return
 e.respondWith(dai(n).catch(()=>e.request.mode==='navigate'?Response.redirect(BASE+'index.html'):new Response('',{status:500})))})
