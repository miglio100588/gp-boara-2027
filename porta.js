// Si entra con la mail: la porta (strumenti/porta) manda un codice e rimanda qui con un biglietto usa e getta (#passo=), che il registro scambia con la chiave del gioco.
// La chiave resta nel browser, non estraibile; i file li apre sw.js. Gli indirizzi li mette cifra.cjs.
const PORTA='https://gp-boara-2027-porta.pages.dev/',REGISTRO='https://gp-boara-2027-registro.pages.dev'
const m=t=>{f.hidden=false;document.getElementById('apro').hidden=true;document.getElementById('m').textContent=t},f=document.querySelector('form')
const db=()=>new Promise((k,e)=>{const r=indexedDB.open('porta',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>k(r.result);r.onerror=()=>e(r.error)})
const su=(modo,fa)=>db().then(d=>new Promise((k,e)=>{const r=fa(d.transaction('c',modo).objectStore('c'));r.onsuccess=()=>k(r.result);r.onerror=()=>e(r.error)}))
async function prova(chiave){const b=await(await fetch('m.bin',{cache:'no-store'})).arrayBuffer();await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chiave,b.slice(12))}
async function entra(){f.hidden=true;document.getElementById('apro').hidden=false;const entro=(p,ms)=>Promise.race([p,new Promise(k=>setTimeout(k,ms))]),reg=await entro(navigator.serviceWorker.register('sw.js'),6000)||await navigator.serviceWorker.getRegistration();await entro(reg.update().catch(()=>{}),4000);await entro(navigator.serviceWorker.ready,6000)
 for(let i=0;i<50&&(reg.installing||reg.waiting||reg.active?.state!=='activated');i++)await new Promise(k=>setTimeout(k,100))   // prima il programma nuovo, poi il gioco
 if(!navigator.serviceWorker.controller)await new Promise(k=>{navigator.serviceWorker.addEventListener('controllerchange',k,{once:true});setTimeout(k,3000)})
 location.replace('gioco.html'+location.search+location.hash)}
const stanza=()=>{const s=new URLSearchParams(location.search).get('stanza')||'';return /^[A-HJ-NP-Z]{4}$/.test(s)?'?stanza='+s:''}
f.onsubmit=e=>{e.preventDefault();location.href=PORTA+stanza()}
async function scambia(passo){
 let r;try{r=await fetch(REGISTRO+'/passo',{method:'POST',body:JSON.stringify({passo})})}catch{return m('Non riesco a collegarmi. Controlla la linea e riprova.')}
 if(!r.ok)return m('Il codice è scaduto. Riprova: di solito non serve rimetterlo.')
 const {chiave,tessera,nome}=await r.json(),c=await crypto.subtle.importKey('raw',Uint8Array.from(atob(chiave),x=>x.charCodeAt(0)),'AES-GCM',false,['decrypt'])
 try{await prova(c)}catch{return m('Il gioco si sta aggiornando. Riprova fra qualche minuto.')}
 await su('readwrite',s=>s.put(c,'chiave'))
 try{localStorage.setItem('boara27-tessera',JSON.stringify(tessera));if(nome&&!localStorage.getItem('boara27-nome-rete'))localStorage.setItem('boara27-nome-rete',JSON.stringify(nome))}catch{}
 // Un programma gia' acceso ha in mano la chiave vecchia (quella della password). Via, e si riparte puliti: al ritorno la chiave c'e' gia'.
 const vecchi=await navigator.serviceWorker.getRegistrations();if(vecchi.length){for(const r of vecchi)await r.unregister();return location.reload()}
 await entra()}
(async()=>{
 const passo=new URLSearchParams(location.hash.slice(1)).get('passo');if(passo)history.replaceState(null,'',location.pathname+location.search)
 if(!('serviceWorker'in navigator)||!globalThis.DecompressionStream){m('Browser troppo vecchio: usa Chrome aggiornato.');f.querySelector('button').disabled=true;return}
 if(passo)return scambia(passo)
 const c=await su('readonly',s=>s.get('chiave')).catch(()=>{});if(!c)return m('')
 try{await prova(c)}catch(x){return m(x?.name==='OperationError'?'':'Non riesco a collegarmi. Controlla la linea e ricarica la pagina.')}
 await entra()
})().catch(x=>m('Non riesco ad aprire: '+x.message))
