// Apre i file cifrati al volo. I nomi veri stanno nell'elenco m.bin, cifrato anche lui; i file gia' scaricati restano nel browser, cifrati.
const BASE=new URL('./',self.location).pathname,LIBERI=new Set(['','index.html','porta.js','sw.js','m.bin','404.html'])
let elenco,chiave
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
const dorme=t=>new Promise(k=>setTimeout(k,t))
// Uno scaricamento ogni tanto cade, anche a meta': quattro tentativi prima di arrendersi. Un 404 non si riprova, vuol dire che e' uscita una versione nuova.
async function scarica(u,o){for(let n=0;;n++){let r;try{r=await fetch(u,o);if(r.ok)return await r.arrayBuffer()}catch(e){if(n>2)throw e}if(r&&(r.status===404||n>2))throw Error(r.status);await dorme(500*2.4**n)}}
const prendi=()=>new Promise((k,e)=>{const r=indexedDB.open('porta',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onerror=()=>e(r.error);r.onsuccess=()=>{const q=r.result.transaction('c').objectStore('c').get('chiave');q.onsuccess=()=>{r.result.close();k(q.result)};q.onerror=()=>e(q.error)}})
// Se non si apre, la chiave puo' essere cambiata mentre questo programma era gia' acceso: si rilegge la chiave e si riprova.
const chiaro=async b=>{const x=()=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chiave,b.slice(12));chiave??=await prendi().catch(()=>{});try{return await x()}catch(g){const k=await prendi().catch(()=>{});if(!k)throw Error(chiave?'apertura':'chiave');chiave=k;return x()}}
// La pagina d'ingresso consegna la chiave anche a mano: su certi Safari questo programma non riesce a leggerla dal magazzino del browser.
self.addEventListener('message',e=>{if(e.data?.chiave){chiave=e.data.chiave;e.ports[0]?.postMessage(1)}})
// Il file si apre tutto prima di consegnarlo: passarlo a flusso, su Safari, puo' lasciare la pagina appesa.
async function apri(b){return new Response(await new Response(new Blob([await chiaro(b)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
async function leggi(){elenco=await(await apri(await scarica(BASE+'m.bin',{cache:'no-store'}))).json()
 const c=await caches.open('pezzi'),vivi=new Set(Object.values(elenco).map(x=>new URL(BASE+'d/'+x[0],self.location).href));for(const r of await c.keys())if(!vivi.has(r.url))await c.delete(r)}
async function dai(nome){
 if(nome==='gioco.html'||!elenco)await leggi()
 if(!elenco[nome])return new Response('',{status:404})
 try{return await pezzo(elenco[nome])}catch{await leggi();if(!elenco[nome])return new Response('',{status:404});return pezzo(elenco[nome])}}
async function pezzo(x){
 const c=await caches.open('pezzi'),u=BASE+'d/'+x[0];const r=await c.match(u);let b
 if(r)b=await r.arrayBuffer();else{b=await scarica(u);try{await c.put(u,new Response(b))}catch{}}
 let a;try{a=await apri(b)}catch(e){await c.delete(u);throw e}   // rovinato: via dal browser, si riscarica
 return new Response(a.body,{headers:{'content-type':x[1],'cache-control':'no-store'}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin)return
 if(u.pathname==='/vivo')return e.respondWith(new Response(null,{status:204}))
 if(!u.pathname.startsWith(BASE))return;const n=decodeURIComponent(u.pathname.slice(BASE.length));if(LIBERI.has(n)||n.startsWith('d/'))return
 e.respondWith(dai(n).catch(x=>e.request.mode==='navigate'?Response.redirect(BASE+'index.html?'+new URLSearchParams({...(u.searchParams.get('stanza')&&{stanza:u.searchParams.get('stanza')}),guasto:String(x?.message||x).slice(0,60)})):new Response('',{status:500})))})
