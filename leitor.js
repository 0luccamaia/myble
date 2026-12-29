// Leitura: por versículo (rolando) ou por página (como no Kindle).
let L=null; // {l,c,v,cap(último capítulo carregado),pag,np}
let ultimoGesto=0,seguidosSeg=0;
const tamPag=()=>Math.round(D.cfg.tam*.68);

function abrirLeitor(l,c,v){
  app.innerHTML=`<div class="leitor"><p class="m" style="position:absolute;inset:0;display:grid;place-items:center">Abrindo…</p></div>`;
  nav(null);L={l,c,v};ultimoGesto=Date.now();
  carregar().then(()=>document.fonts.load('400 30px Literata').catch(()=>{})).then(()=>{if(L&&L.l===l&&L.c===c)montar()}).catch(()=>{if(L)app.innerHTML=`<div class="leitor"><div style="position:absolute;inset:0;display:grid;place-content:center;gap:18px;padding:40px;text-align:center"><p style="font-size:18px">A Bíblia ainda não foi baixada neste celular. Conecte à internet e tente de novo.</p><button class="bot" onclick="abrirLeitor(${l},${c},${v})">Tentar de novo</button><button onclick="ir('#/hoje')" style="min-height:44px;text-align:center">Voltar</button></div></div>`});
}
function fecharLeitor(){if(!L)return;clearTimeout(tVisto);obs&&obs.disconnect();L=null;soltarTela();salvar()}
const topo=()=>`<div class="topo"><button class="red" data-a="casa" aria-label="Início">${I('casa',20)}</button><button class="pil" data-a="livros"><span id="onde"></span>${I('baixo',17)}</button><button class="pil" data-a="letra" aria-label="Ajustes de leitura" style="font-size:19px;padding:0 15px;gap:5px"><span style="font-size:15px">A</span>A</button></div>`;
function montar(){D.cfg.modo==='p'?montarPagina():montarFeed();prenderTela();
  app.firstChild.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;e.stopPropagation();
    if(a==='casa')ir('#/hoje');if(a==='livros'){abertos={sec:secaoDe(L.l),liv:L.l,marcar:false};termo='';ir('#/livros')}if(a==='letra')ajustes();if(naCapa())return;if(a==='marca')alternarMarca(L.l,L.c,L.v);if(a==='guarda')folhaGuardar(L.l,L.c,L.v,botoes);if(a==='mem'){const r=memDe(L.l,L.c,L.v);r?opcoesMem(r,botoes):BIBLIA.b[L.l][L.c-1][L.v-1]?botaoMemorizar(fazRef(L.l,L.c,L.v),()=>{botoes();mover($('[data-a=mem] svg'),[{transform:'scale(.5) rotate(-90deg)'},{transform:'none'}],520,{easing:MOLA})}):avisar('Esse versículo não tem texto nesta tradução.')}if(a==='env')mover($('[data-a=env] svg'),[{transform:'none'},{transform:'translateY(-7px)',offset:.4},{transform:'none'}],420,{easing:'ease-out'}),compartilhar(L.l,L.c,L.v)})}
const naCapa=()=>D.cfg.modo==='v'&&!!$('.vs.a')?.classList.contains('capa');
// a barra mostra o que já foi feito com o versículo da tela
function botoes(){const b=$('.barra');if(!b||!L)return;const capa=naCapa(),{l,c,v}=L,g=!capa&&guardadoEm(l,c,v).length>0,m=!capa&&!!mk(l,c,v);b.classList.toggle('vazia',capa);
  const x=$('[data-a=guarda]',b);x.setAttribute('aria-pressed',g);$('span',x).textContent=g?'Guardado':'Guardar';const w=$('[data-a=mem]',b),d=!capa&&!!memDe(l,c,v);w.setAttribute('aria-pressed',d);w.setAttribute('aria-label',d?'Memorizando, ver etapa':'Memorizar');const y=$('[data-a=marca]',b);y.setAttribute('aria-pressed',m);y.setAttribute('aria-label',m?'Tirar a marca':'Marcar')}
let tGuarda;
function posicao(l,c,v){L.l=l;L.c=c;L.v=v;D.pos={l,c,v};const o=$('#onde');if(o)o.textContent=nomeCap(l,c);clearTimeout(tGuarda);tGuarda=setTimeout(()=>{salvar();if(L)try{history.replaceState(null,'',`#/ler/${L.l}/${L.c}/${L.v}`)}catch(e){}},400)}
const seguinte=(l,c)=>c<VERSOS[l].length?[l,c+1]:l<65?[l+1,1]:null;
const anterior=(l,c)=>c>1?[l,c-1]:l>0?[l-1,VERSOS[l-1].length]:null;
const texto=(l,c,v)=>{const t=BIBLIA.b[l][c-1][v-1];return t?html(t):'<span class="falta">Este versículo não aparece no texto que esta tradução segue.</span>'};
const mk=(l,c,v)=>D.marcas[`${l}.${c}.${v}`]?'mk':'';

/* por versículo */
let obs,tVisto;
function capitulo(l,c){
  const t=BIBLIA.t[chave(l,c)],a=anterior(l,c);
  return`<section class="vs capa" data-r="${l}.${c}.0"><h2>${l===18?'Salmo':NOMES[l]}</h2><div class="b num">${c}</div>${t?`<p class="b tit">${html(t)}</p>`:''}${a?`<button class="pil" data-volta="${a}" style="margin-top:26px;color:var(--tinta)">${I('esq',16)} ${nomeCap(...a)}</button>`:''}</section>`+
  BIBLIA.b[l][c-1].map((_,i)=>`<section class="vs" data-r="${l}.${c}.${i+1}"><div class="n">${i+1}</div><p class="b"><span class="tx ${mk(l,c,i+1)}">${texto(l,c,i+1)}</span></p></section>`).join('')}
function ajustar(secs){ // a letra diminui um pouco nos versículos compridos; se ainda não couber, o versículo rola
  const f=$('.feed'),cabe=f.clientHeight-(280),max=D.cfg.tam,min=Math.max(22,Math.round(max*.74)),ps=secs.filter(s=>!s.classList.contains('capa')).map(s=>[s,$('p',s)]);
  ps.forEach(([s,p])=>{s.classList.remove('longo');p.style.fontSize=max+'px'});
  let alt=ps.map(([,p])=>p.offsetHeight),rest=ps.map((x,i)=>i).filter(i=>alt[i]>cabe);
  for(let g=max-2;rest.length&&g>=min;g-=2){rest.forEach(i=>ps[i][1].style.fontSize=g+'px');rest=rest.filter(i=>ps[i][1].offsetHeight>cabe)}
  rest.forEach(i=>ps[i][0].classList.add('longo'))}
function montarFeed(){
  const{l,c,v}=L;
  app.innerHTML=`<div class="leitor">${topo()}<div class="feed" tabindex="0">${capitulo(l,c)}</div><div class="regua" aria-hidden="true"></div><div class="barra"><button data-a="guarda" aria-pressed="false">${I('pasta')}<span>Guardar</span></button><button data-a="mem" aria-pressed="false">${I('mente')}<span>Memorizar</span></button><button class="so" data-a="marca" aria-pressed="false" aria-label="Marcar">${I('marca')}</button><button class="so" data-a="env" aria-label="Compartilhar">${I('env')}</button></div></div>`;
  const f=$('.feed');L.fim=[l,c];ajustar([...f.children]);
  obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)ativar(e.target)}),{root:f,rootMargin:'-49.500% 0px -49.500% 0px'});
  [...f.children].forEach(s=>obs.observe(s));
  irVerso(l,c,v);
  f.addEventListener('click',e=>{const b=e.target.closest('[data-volta]');if(b){const[x,y]=b.dataset.volta.split(',');ir(`#/ler/${x}/${y}`)}});
}
function irVerso(l,c,v){const f=$('.feed'),s=$(`[data-r="${l}.${c}.${v}"]`,f);if(!s)return;
  f.scrollTop=s.classList.contains('longo')?s.offsetTop-90:s.offsetTop-(f.clientHeight-s.offsetHeight)/2;ativar(s)}
function ativar(s){
  if(!L||s===L.sec&&s.classList.contains('a'))return;
  $('.vs.a')?.classList.remove('a');s.classList.add('a');L.sec=s;
  const[l,c,v]=s.dataset.r.split('.').map(Number);posicao(l,c,v||1);regua(l,c,v);
  botoes();
  clearTimeout(tVisto);if(v)tVisto=setTimeout(()=>{if(L&&!document.hidden)verVersos(l,c,[v])},900);
  const[fl,fc]=L.fim;if(l===fl&&c===fc&&v>=VERSOS[l][c-1]-4){const p=seguinte(l,c);if(p){const f=$('.feed'),d=document.createElement('div');d.innerHTML=capitulo(...p);const n=[...d.children];f.append(...n);ajustar(n);n.forEach(x=>obs.observe(x));L.fim=p}}
}
function regua(l,c,v){const n=VERSOS[l][c-1],r=$('.regua');if(!r)return;const q=Math.min(n,44),a=v?Math.max(1,Math.round(v/n*q)):0;
  if(r.dataset.k!==l+'.'+c){r.dataset.k=l+'.'+c;r.innerHTML='<i></i>'.repeat(q);r.style.height=q>1?`min(${(q-1)*12+3}px, calc(100% - 300px))`:'3px'}
  [...r.children].forEach((e,i)=>e.className=i+1<a?'f':i+1===a?'a':'')}

/* por página */
function montarPagina(naUltima){
  const{l,c,v}=L,t=BIBLIA.t[chave(l,c)],tam=tamPag(),lh=Math.round(tam*1.6);
  app.innerHTML=`<div class="leitor pag">${topo()}<div class="cabec"><span>${NOMES[l]}</span><span>Bíblia Livre</span></div><div class="janela"><div class="rolo b" style="font-size:${tam}px;line-height:${lh}px"><div class="num" style="height:${lh*2}px">${c}</div>${t?`<p class="tit" style="margin-bottom:${lh}px">${html(t)}</p>`:''}<p>${BIBLIA.b[l][c-1].map((_,i)=>`<span data-v="${i+1}" class="${mk(l,c,i+1)}"><sup>${i+1}</sup>${texto(l,c,i+1)}</span>`).join(' ')}</p></div></div><div class="rodape"><span id="falta"></span><span id="npag"></span></div></div>`;
  const tela=$('.leitor'),j=$('.janela'),r=$('.rolo'),w=j.clientWidth,alt=tela.clientHeight-j.offsetTop-parseFloat(getComputedStyle($('.rodape')).bottom)-46;
  j.style.height=Math.floor(alt/lh)*lh+'px';r.style.columnWidth=w+'px';r.style.columnGap='40px';
  L.passo=w+40;L.np=Math.max(1,Math.round((r.scrollWidth+40)/L.passo));
  const x0=r.getBoundingClientRect().left;L.mapa=[...r.querySelectorAll('[data-v]')].map(s=>{const q=[...s.getClientRects()].filter(k=>k.width>0),p=k=>Math.floor((k.left-x0+2)/L.passo);return[p(q[0]),p(q[q.length-1])]});
  mostrarPag(naUltima?L.np-1:v>1?L.mapa[v-1][0]:0,true);if(!naUltima&&v>1)posicao(l,c,v);gestosPagina(tela);
  if(!D.dica){D.dica=1;salvar();avisar('Toque nos lados para virar a página e no meio para ver os botões.',5200)}
}
function mostrarPag(p,parado){
  const ro=$('.rolo');L.pag=p;ro.style.transition=parado||calmo.matches?'none':`transform .34s ${SAI}`;ro.style.transform=`translateX(${-p*L.passo}px)`;
  const{l,c}=L,vs=L.mapa.map((m,i)=>[i+1,...m]),aqui=vs.find(x=>x[1]===p)||vs.find(x=>x[1]<=p&&x[2]>=p)||vs[0];posicao(l,c,aqui[0]);
  $('#npag').textContent=`Página ${p+1} de ${L.np}`;const m=Math.ceil(PALAVRAS[l][c-1]*(1-p/L.np)/PPM);$('#falta').textContent=m<=1?'Falta 1 min no capítulo':`Faltam ${m} min no capítulo`;
  clearTimeout(tVisto);const fim=vs.filter(x=>x[2]===p).map(x=>x[0]);tVisto=setTimeout(()=>{if(L&&!document.hidden)verVersos(l,c,fim)},2500);
}
function virar(d){
  if(!L||D.cfg.modo!=='p')return;const p=L.pag+d;if(p>=0&&p<L.np)return mostrarPag(p);
  const x=d>0?seguinte(L.l,L.c):anterior(L.l,L.c);if(!x)return mostrarPag(L.pag);clearTimeout(tVisto);[L.l,L.c]=x;L.v=1;montarPagina(d<0);ligarTopo();mover($('.rolo'),[{transform:`translateX(${-L.pag*L.passo+d*L.passo}px)`},{transform:`translateX(${-L.pag*L.passo}px)`}],340);mover($('.cabec'),[{opacity:0},{opacity:1}],340)}
function ligarTopo(){app.firstChild.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='casa')ir('#/hoje');if(a==='livros'){abertos={sec:secaoDe(L.l),liv:L.l,marcar:false};termo='';ir('#/livros')}if(a==='letra')ajustes()})}
function gestosPagina(t){
  let x,y,tp,feito,puxa,preso;const larga=()=>{clearTimeout(tp);preso?.classList.remove('segura');preso=null};
  t.addEventListener('pointerdown',e=>{if(e.target.closest('.topo'))return x=null;x=e.clientX;y=e.clientY;feito=false;puxa=false;const s=[0,-9,9].map(k=>document.elementFromPoint(x,y+k)?.closest('[data-v]')).find(Boolean);larga();if(s){preso=s;s.classList.add('segura')}if(s)tp=setTimeout(()=>{feito=true;larga();vibrar(12);opcoes(L.l,L.c,+s.dataset.v)},480)});
  t.addEventListener('pointermove',e=>{if(x==null||feito)return;const dx=e.clientX-x,dy=e.clientY-y;if(Math.hypot(dx,dy)>12)larga();if(!puxa&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy))puxa=true;
    if(puxa){const r=$('.rolo'),fim=(dx<0&&L.pag===L.np-1&&!seguinte(L.l,L.c))||(dx>0&&L.pag===0&&!anterior(L.l,L.c));r.style.transition='none';r.style.transform=`translateX(${-L.pag*L.passo+(fim?dx/5:dx)}px)`}});
  t.addEventListener('pointercancel',()=>{larga();x=null;if(puxa)mostrarPag(L.pag)});
  t.addEventListener('pointerup',e=>{larga();if(x==null||feito)return;const dx=e.clientX-x,dy=e.clientY-y;x=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))return virar(dx<0?1:-1);if(puxa)return mostrarPag(L.pag);if(Math.hypot(dx,dy)>12)return;
    const r=t.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;if(f<.28)virar(-1);else if(f>.6)virar(1);else t.classList.toggle('ver')});
  t.addEventListener('contextmenu',e=>e.preventDefault());t.style.touchAction='none';
}
function opcoes(l,c,v){abrirFolha(`<h2>${nomeCap(l,c)}:${v}</h2><p class="b" style="font-size:19px;line-height:1.45;margin:14px 0 22px">${texto(l,c,v)}</p><button class="bot" data-g>${guardadoEm(l,c,v).length?'Guardado. Mudar temas':'Guardar em um tema'}</button><div class="dupla"><button class="pil" data-d>${I('mente')}${memDe(l,c,v)?'Memorizando':'Memorizar'}</button><button class="pil" data-m>${I('marca')}${mk(l,c,v)?'Desmarcar':'Marcar'}</button></div><div class="dupla"><button class="pil" data-e>${I('env')}Compartilhar</button></div>`);
  $('#folha [data-g]').onclick=()=>folhaGuardar(l,c,v);$('#folha [data-d]').onclick=()=>{fecharFolha();const r=memDe(l,c,v);r?opcoesMem(r,botoes):BIBLIA.b[l][c-1][v-1]?botaoMemorizar(fazRef(l,c,v)):avisar('Esse versículo não tem texto nesta tradução.')};$('#folha [data-m]').onclick=()=>{fecharFolha();alternarMarca(l,c,v)};$('#folha [data-e]').onclick=()=>{fecharFolha();compartilhar(l,c,v)}}

/* comuns */
function alternarMarca(l,c,v){const k=`${l}.${c}.${v}`,on=!D.marcas[k];on?D.marcas[k]=1:delete D.marcas[k];salvar();
  const e=$(`[data-r="${k}"] .tx`)||$(`.rolo [data-v="${v}"]`);if(e){on?e.dataset.on=1:delete e.dataset.on;riscar(e,on)}vibrar(10);const m=$('[data-a=marca]');if(m){mover($('svg',m),[{transform:'scale(.5) rotate(-14deg)'},{transform:'none'}],460,{easing:MOLA});botoes()}}
async function compartilhar(l,c,v){const t=puro(BIBLIA.b[l][c-1][v-1]);if(!t)return;const m=`“${t}”\n${nomeCap(l,c)}:${v} (Bíblia Livre)`;
  if(navigator.share)try{await navigator.share({text:m});return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(m);avisar('Versículo copiado')}catch(e){avisar('Não consegui compartilhar neste navegador.')}}
function ajustes(){
  const c=D.cfg;aoFechar=()=>{};
  abrirFolha(`<div class="seg"><button data-modo="v" aria-pressed="${c.modo==='v'}">Versículo</button><button data-modo="p" aria-pressed="${c.modo==='p'}">Página</button></div>
  <label class="lin b" style="gap:16px;margin-top:24px"><span style="font-size:17px">A</span><input type="range" id="tam" min="26" max="52" step="1" value="${c.tam}" aria-label="Tamanho da letra"><span style="font-size:32px">A</span></label>
  <div class="papeis">${[['papel','Papel','#E6E5DD','#1E1F24'],['sepia','Sépia','#E9DCC0','#35291A'],['cinza','Cinza','#CACCCA','#1E1F24'],['noite','Noite','#17171A','#D6CDB8']].map(x=>`<button data-papel="${x[0]}" aria-pressed="${c.papel===x[0]}"><i style="background:${x[2]};color:${x[3]}">Aa</i>${x[1]}</button>`).join('')}</div>
  <label class="lin" style="gap:16px;margin-top:22px;font-weight:500">Luz quente<input type="range" id="quente" min="0" max="100" value="${c.luz}" style="--trilho:linear-gradient(90deg,#E7EAEC,#F1B56B)"></label>
  <button class="lin" id="desc" role="switch" aria-checked="${c.descanso}" style="width:100%;margin-top:16px;font-weight:500"><span>Descansar os olhos<span class="m" style="display:block;font-size:14px;font-weight:400">Um aviso a cada 20 minutos de leitura</span></span><span class="chave"></span></button>`);
  const f=$('#folha'),tam=$('#tam'),pinta=()=>tam.style.setProperty('--v',(c.tam-26)/26*100+'%');pinta();
  const refaz=()=>{const{l,c:cc,v}=L;obs&&obs.disconnect();L={l,c:cc,v};montar()};let t;
  tam.oninput=()=>{c.tam=+tam.value;pinta();clearTimeout(t);t=setTimeout(()=>{salvar();if(L)refaz()},120)};
  $('#quente').oninput=e=>{c.luz=+e.target.value;aparencia();salvar()};
  $('#desc').onclick=e=>{c.descanso=!c.descanso;e.currentTarget.setAttribute('aria-checked',c.descanso);seguidosSeg=0;salvar()};
  f.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{c.modo=b.dataset.modo;salvar();f.querySelectorAll('[data-modo]').forEach(x=>x.setAttribute('aria-pressed',x===b));refaz();mover(app,[{opacity:0},{opacity:1}],320)});
  f.querySelectorAll('[data-papel]').forEach(b=>b.onclick=()=>{c.papel=b.dataset.papel;salvar();aparencia();f.querySelectorAll('[data-papel]').forEach(x=>x.setAttribute('aria-pressed',x===b));pular($('i',b),.86)});
}
function aparencia(){document.documentElement.dataset.papel=D.cfg.papel;$('#luz').style.opacity=D.cfg.luz/100*.34;$('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue(TREINO?'--ceu':PREGA?'--ler':L?(D.cfg.modo==='p'?'--pagina':'--ler'):'--papel').trim()}

/* tempo: conta só com a leitura aberta na tela e um toque nos últimos 2 minutos */
let trava=null,pausa=false;
async function prenderTela(){aparencia();if(!trava&&navigator.wakeLock&&!document.hidden)try{const t=await navigator.wakeLock.request('screen');if(!L&&!PREGA)return t.release();trava=t;t.addEventListener('release',()=>{if(trava===t)trava=null})}catch(e){}}
function soltarTela(){trava?.release().catch(()=>{});trava=null}
['pointerdown','touchmove','wheel','keydown'].forEach(e=>addEventListener(e,()=>{ultimoGesto=Date.now();if((L||PREGA)&&!trava)prenderTela()},{passive:true}));
document.addEventListener('scroll',()=>{ultimoGesto=Date.now()},{passive:true,capture:true});
let antes=Date.now(),desdeSalvo=0;
function bater(){
  const n=Date.now(),dt=Math.min(3,(n-antes)/1000);antes=n;if(!L||!BIBLIA||document.hidden||pausa)return;
  if(n-ultimoGesto>120000){soltarTela();return}
  const d=dia(),a=d.s;d.s=Math.round((d.s+dt)*10)/10;desdeSalvo+=dt;seguidosSeg+=dt;
  if(a<META&&d.s>=META)avisar('15 minutos. O dia de hoje conta.',4000);
  if(desdeSalvo>5){desdeSalvo=0;salvar()}
  if(D.cfg.descanso&&seguidosSeg>=1200&&$('#folha').hidden)descansar()}
setInterval(bater,1000);
function descansar(){pausa=true;seguidosSeg=0;let n=20;
  aoFechar=()=>{pausa=false;clearInterval(t);ultimoGesto=Date.now()};
  abrirFolha(`<h2>Descanse os olhos</h2><p style="font-size:18px;margin-top:12px">Você está lendo há 20 minutos. Olhe para algo longe por alguns segundos.</p><div class="passo"><b>${n}</b></div><button class="bot">Continuar lendo</button>`);$('#folha .bot').onclick=fecharFolha;
  const t=setInterval(()=>{n--;const b=$('#folha .passo b');if(b)b.textContent=Math.max(0,n);if(n<=0)clearInterval(t)},1000)}
addEventListener('keydown',e=>{if(e.key==='Escape')return fecharFolha();if(!L||!$('#folha').hidden)return;
  const d=['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)?1:['ArrowUp','ArrowLeft','PageUp'].includes(e.key)?-1:0;if(!d||e.target.closest('button'))return;e.preventDefault();
  if(D.cfg.modo==='p')virar(d);else{const s=d>0?L.sec?.nextElementSibling:L.sec?.previousElementSibling;s?.scrollIntoView({block:s.classList.contains('longo')?'start':'center',behavior:'smooth'})}});
let largura=innerWidth,altura=innerHeight,tRed;
addEventListener('resize',()=>{clearTimeout(tRed);tRed=setTimeout(()=>{if(innerWidth===largura&&Math.abs(innerHeight-altura)<120)return;largura=innerWidth;altura=innerHeight;if(L&&BIBLIA){const{l,c,v}=L;obs&&obs.disconnect();L={l,c,v};montar()}},250)});
