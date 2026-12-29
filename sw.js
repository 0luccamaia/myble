// Guarda o app no celular. O que muda (telas) vem da internet quando há sinal; o que não muda (Bíblia, letras) vem sempre do celular.
const GUARDA='myble-3';
const TELAS=['./','index.html','app.css','livros.js','dados.js','movimento.js','telas.js','leitor.js','temas.js','memorizar.js','inicio.js','manifest.webmanifest'];
const FIXOS=['biblia.json','fontes/geist.woff2','fontes/literata.woff2','fontes/literata-italico.woff2','fontes/caveat.woff2','fontes/geist-mono.woff2','icones/icone-180.png','icones/icone-192.png','icones/icone-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(GUARDA).then(c=>c.addAll([...TELAS,...FIXOS].map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^(myble|vereda)-/.test(x)&&x!==GUARDA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const fixo=FIXOS.some(f=>u.pathname.endsWith(f));
  e.respondWith((async()=>{
    const c=await caches.open(GUARDA),guardado=await c.match(e.request,{ignoreSearch:true});
    if(fixo&&guardado)return guardado;
    const rede=fetch(e.request,fixo?{}:{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!guardado)return rede;
    rede.catch(()=>{});
    return Promise.race([rede.catch(()=>guardado),new Promise(ok=>setTimeout(()=>ok(guardado),2500))]);
  })());
});
