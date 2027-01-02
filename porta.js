// Si entra con la mail: la porta (strumenti/porta) manda un codice e rimanda qui con un biglietto usa e getta (#passo=), che il registro scambia con la chiave del gioco.
// La chiave resta nel browser, non estraibile; i file li apre sw.js. Gli indirizzi li mette cifra.cjs.
const PORTA='https://gp-boara-2027-porta.pages.dev/',REGISTRO='https://gp-boara-2027-registro.pages.dev'
const m=t=>{f.hidden=false;document.getElementById('apro').hidden=true;document.getElementById('m').textContent=t},f=document.querySelector('form')
const db=()=>new Promise((k,e)=>{const r=indexedDB.open('porta',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>k(r.result);r.onerror=()=>e(r.error)})
const su=(modo,fa)=>db().then(d=>new Promise((k,e)=>{const r=fa(d.transaction('c',modo).objectStore('c'));r.onsuccess=()=>k(r.result);r.onerror=()=>e(r.error)}))
async function prova(chiave){const b=await(await fetch('m.bin',{cache:'no-store'})).arrayBuffer();await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chiave,b.slice(12))}
// Cosa manca a questo browser, in parole da seguire. Su iPhone tutti i browser usano il motore di Safari: conta la versione di iOS.
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,DENTRO=/FBAN|FBAV|Instagram|Line\/|MicroMessenger|TikTok|; wv\)/.test(navigator.userAgent)
const AGGIORNA=IOS?'Serve iOS 16.4 o più nuovo: Impostazioni, Generali, Aggiornamento Software. Poi apri il link con Safari.':'Serve un browser aggiornato: Chrome, Edge, Firefox o Safari recenti.'
function manca(){
 if(DENTRO&&!('serviceWorker'in navigator))return 'Questa finestra è dentro un\'altra app e il gioco qui non parte. Apri il link con '+(IOS?'Safari.':'Chrome.')
 if(!('serviceWorker'in navigator)||!globalThis.caches||!globalThis.indexedDB)return IOS?'Il gioco non parte nelle finestre private. Apri il link con Safari in una finestra normale. Se lo è già: '+AGGIORNA:'Il gioco non parte in incognito o con un browser vecchio. '+AGGIORNA
 if(!globalThis.DecompressionStream)return AGGIORNA
 let g;try{g=document.createElement('canvas').getContext('webgl2')}catch{}
 if(g)GPU=(()=>{try{return String(g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||g.RENDERER))}catch{return''}})()
 if(!g)return 'Qui manca la grafica 3D (WebGL 2). '+AGGIORNA
 g.getExtension('WEBGL_lose_context')?.loseContext();return ''}
// Per i guasti: apparecchio e browser vanno nel registro a ogni ingresso (lo dice la pagina d'entrata). Se non arriva pazienza, non si aspetta mai.
let GPU='',io=''
async function apparecchio(){
 const u=navigator.userAgent,x=(r,d='')=>(u.match(r)||[])[1]?.replace(/_/g,'.')||d,A=await Promise.race([navigator.userAgentData?.getHighEntropyValues?.(['model','platformVersion']).catch(()=>{}),new Promise(k=>setTimeout(k,300))])
 const sistema=IOS?'iOS '+x(/OS (\d+[_\d]*) like/,'(iPad)'):/Android/.test(u)?'Android '+(A?.platformVersion?.split('.')[0]||x(/Android ([\d.]+)/)):/Windows/.test(u)?'Windows'+(A?.platformVersion?(parseInt(A.platformVersion)>=13?' 11':' 10'):''):/Mac OS X/.test(u)?'macOS '+(A?.platformVersion||''):/CrOS/.test(u)?'ChromeOS':'Linux'
 const B=[['Instagram',/Instagram ([\d.]+)/],['Facebook',/FBAV\/([\d.]+)/],['Edge',/Edg(?:e|A|iOS)?\/([\d.]+)/],['Opera',/OPR\/([\d.]+)/],['Samsung Internet',/SamsungBrowser\/([\d.]+)/],['Firefox',/(?:Firefox|FxiOS)\/([\d.]+)/],['Chrome',/(?:Chrome|CriOS)\/([\d.]+)/],['Safari',/Version\/([\d.]+)/]].find(([,r])=>r.test(u))
 return{sistema:sistema.trim(),browser:B?B[0]+' '+u.match(B[1])[1].split('.').slice(0,2).join('.'):'altro',modello:A?.model||(/iPhone/.test(u)?'iPhone':IOS?'iPad':''),schermo:innerWidth+'x'+innerHeight+'@'+Math.round(devicePixelRatio*100)/100,grafica:GPU}}
async function segna(esito){try{const tessera=JSON.parse(localStorage.getItem('boara27-tessera')||'null');if(!tessera)return;io||=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('')
 const d=await apparecchio();fetch(REGISTRO+'/ingresso',{method:'POST',keepalive:true,body:JSON.stringify({tessera,id:io,esito,...d})}).catch(()=>{})}catch{}}
// Messaggio al posto di "Apro il gioco", con il tasto per riprovare.
function avviso(t,cod){if(cod)segna(cod);const a=document.getElementById('apro');f.hidden=true;a.hidden=false;a.style.cssText='width:min(320px,86vw);line-height:1.45';a.textContent=t;if(cod){const s=document.createElement('small');s.textContent=' (codice: '+cod+')';a.append(s)}
 const b=document.createElement('button');b.textContent='Riprova';b.style.cssText='display:block;width:100%;margin-top:14px';b.onclick=()=>location.replace(location.pathname+stanza());a.append(b)}
const consegna=c=>new Promise(k=>{const q=new MessageChannel();q.port1.onmessage=()=>k();setTimeout(k,1500);try{navigator.serviceWorker.controller.postMessage({chiave:c},[q.port2])}catch{k()}})
async function entra(c){f.hidden=true;document.getElementById('apro').hidden=false;const entro=(p,ms)=>Promise.race([p,new Promise(k=>setTimeout(k,ms))]),reg=await entro(navigator.serviceWorker.register('sw.js'),6000)||await navigator.serviceWorker.getRegistration();await entro(reg.update().catch(()=>{}),4000);await entro(navigator.serviceWorker.ready,6000)
 for(let i=0;i<50&&(reg.installing||reg.waiting||reg.active?.state!=='activated');i++)await new Promise(k=>setTimeout(k,100))   // prima il programma nuovo, poi il gioco
 if(!navigator.serviceWorker.controller)await new Promise(k=>{navigator.serviceWorker.addEventListener('controllerchange',k,{once:true});setTimeout(k,3000)})
 await segna('entra');await consegna(c)
 const a=document.getElementById('apro');setTimeout(()=>{a.textContent='Scarico il gioco… La prima volta può volerci un minuto.'},8000)
 setTimeout(()=>avviso('Il gioco non si apre. Controlla la linea, chiudi le altre schede e riprova. '+(IOS?'Usa Safari in una finestra normale, con iOS aggiornato.':'Se non va, usa Chrome aggiornato.'),'attesa'),60000)
 const q=new URLSearchParams(location.search);q.delete('guasto');const s=q.toString();location.replace('gioco.html'+(s?'?'+s:'')+location.hash)}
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
 await entra(c)}
(async()=>{
 const passo=new URLSearchParams(location.hash.slice(1)).get('passo');if(passo)history.replaceState(null,'',location.pathname+location.search)
 const no=manca();if(no){m(no);f.querySelector('button').disabled=true;return}
 const guasto=new URLSearchParams(location.search).get('guasto');if(guasto!==null){const q=new URLSearchParams(location.search);q.delete('guasto');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}
 if(passo)return scambia(passo)
 const c=await su('readonly',s=>s.get('chiave')).catch(()=>{});if(!c)return m('')
 try{await prova(c)}catch(x){return m(x?.name==='OperationError'?'':'Non riesco a collegarmi. Controlla la linea e ricarica la pagina.')}
 if(guasto!==null){   // il gioco non si e' aperto: una volta si riparte puliti da soli, la seconda si dice cosa fare. Mai in tondo all'infinito
  let n=1;try{const v=JSON.parse(sessionStorage.getItem('boara-guasti')||'null');if(v&&Date.now()-v.t<180000)n=v.n+1;sessionStorage.setItem('boara-guasti',JSON.stringify({n,t:Date.now()}))}catch{n=2}
  if(n>1){try{sessionStorage.removeItem('boara-guasti')}catch{};return avviso('Il gioco non si apre su questo browser. '+(IOS?'Prova così: link aperto in Safari, finestra normale e non privata, iOS aggiornato.':'Prova con Chrome aggiornato, in una finestra normale.')+' Se non va ancora, manda ad Alberto una foto di questa schermata.',guasto||'apertura')}
  for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();return location.reload()}
 await entra(c)
})().catch(x=>m('Non riesco ad aprire: '+x.message))
