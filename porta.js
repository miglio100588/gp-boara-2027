// Chiede la password una volta, ne ricava la chiave e la lascia nel browser (non estraibile). I file li apre sw.js.
const m=t=>document.getElementById('m').textContent=t,f=document.querySelector('form')
const db=()=>new Promise((k,e)=>{const r=indexedDB.open('porta',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>k(r.result);r.onerror=()=>e(r.error)})
const su=(modo,fa)=>db().then(d=>new Promise((k,e)=>{const r=fa(d.transaction('c',modo).objectStore('c'));r.onsuccess=()=>k(r.result);r.onerror=()=>e(r.error)}))
async function prova(chiave){const b=await(await fetch('m.bin',{cache:'no-store'})).arrayBuffer();await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chiave,b.slice(12))}
async function entra(){m('Apro il gioco…');const entro=(p,ms)=>Promise.race([p,new Promise(k=>setTimeout(k,ms))]),reg=await entro(navigator.serviceWorker.register('sw.js'),6000)||await navigator.serviceWorker.getRegistration();await entro(reg.update().catch(()=>{}),4000);await entro(navigator.serviceWorker.ready,6000)
 for(let i=0;i<50&&(reg.installing||reg.waiting||reg.active?.state!=='activated');i++)await new Promise(k=>setTimeout(k,100))   // prima il programma nuovo, poi il gioco
 if(!navigator.serviceWorker.controller)await new Promise(k=>{navigator.serviceWorker.addEventListener('controllerchange',k,{once:true});setTimeout(k,3000)})
 location.replace('gioco.html'+location.search+location.hash)}
f.onsubmit=async e=>{e.preventDefault();m('Controllo…')
 try{const {sale,giri}=await(await fetch('sale.json',{cache:'no-store'})).json(),b=await crypto.subtle.importKey('raw',new TextEncoder().encode(document.getElementById('p').value.toLowerCase().replace(/\s+/g,'')),'PBKDF2',false,['deriveKey'])
  const c=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(atob(sale),x=>x.charCodeAt(0)),iterations:giri},b,{name:'AES-GCM',length:256},false,['decrypt'])
  try{await prova(c)}catch{return m('Password sbagliata.')}
  await su('readwrite',s=>s.put(c,'chiave'))
  // Qui con un programma gia' acceso si arriva solo se la password e' cambiata: quello ha in mano la chiave vecchia. Via, e si riparte puliti: al ritorno la chiave c'e' gia'.
  const vecchi=await navigator.serviceWorker.getRegistrations();if(vecchi.length){for(const r of vecchi)await r.unregister();return location.reload()}
  await entra()}catch(x){m('Non riesco ad aprire: '+x.message)}}
if(!('serviceWorker'in navigator)||!globalThis.DecompressionStream){m('Browser troppo vecchio: usa Chrome aggiornato.');f.querySelector('button').disabled=true}
else su('readonly',s=>s.get('chiave')).then(async c=>{if(c){try{await prova(c)}catch{return}await entra()}}).catch(()=>{})
