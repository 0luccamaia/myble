// Temas de pregação: pastas com versículos, na ordem da mensagem, e anotações de quem prega.
const CORES=['manteiga','agua','lilas','damasco','musgo','barro','areia'];
const lerRef=r=>{const m=r.match(/^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$/);return{l:+m[1],c:+m[2],v:+m[3],w:+(m[4]||m[3])}};
const fazRef=(l,c,v,w=v)=>`${l}.${c}.${v}${w>v?'-'+w:''}`;
const nomeRef=r=>{const{l,c,v,w}=lerRef(r);return`${nomeCap(l,c)}:${v}${w>v?'-'+w:''}`};
const textoRef=(r,f=html)=>{const{l,c,v,w}=lerRef(r);return BIBLIA.b[l][c-1].slice(v-1,w).filter(Boolean).map(f).join(' ')};
const temRef=(r,l,c,v)=>{const x=lerRef(r);return x.l===l&&x.c===c&&v>=x.v&&v<=x.w};
const temaDe=id=>D.temas.find(t=>t.id===id);
const diaLongo=k=>{const[a,m,d]=k.split('-').map(Number),x=new Date(a,m-1,d),s=x.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}).replace('-feira','');return s[0].toUpperCase()+s.slice(1)};
const maiusc=t=>t?t[0].toUpperCase()+t.slice(1):t;
const nVers=n=>`${n} ${plural(n,'versículo','versículos')}`;
function temaDaVez(){const h=hoje(),f=D.temas.filter(t=>t.data&&t.data>=h).sort((a,b)=>a.data<b.data?-1:1)[0];return f||[...D.temas].sort((a,b)=>b.mexido-a.mexido)[0]||null}
function criarTema(nome,data=''){nome=nome.trim().replace(/\s+/g,' ').slice(0,40);if(!nome)return null;const ja=D.temas.find(t=>semAcento(t.nome)===semAcento(nome));if(ja)return ja;
  const usos=CORES.map(c=>D.temas.filter(t=>t.cor===c).length),cor=CORES[usos.indexOf(Math.min(...usos))],t={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),nome,data,cor,ideia:'',vs:[],mexido:Date.now()};D.temas.push(t);salvar();return t}
const mexer=t=>{t.mexido=Date.now();salvar()};
function comBiblia(t,f){if(BIBLIA)return f();app.innerHTML='<div class="tela"></div>';
  carregar().then(()=>{if(telaAtual===t)f()}).catch(()=>{if(telaAtual===t)app.innerHTML='<div class="tela"><p style="font-size:18px;margin-top:40px">A Bíblia ainda não foi baixada neste celular. Conecte à internet e abra o app de novo.</p></div>'})}

/* a forma da pasta */
const larguraPasta=()=>app.clientWidth-32;
function forma(W,H,x,w,cor,aberta){const h=38,r=14,topo=`Q0 ${h} ${r} ${h}H${x}C${x+13} ${h} ${x+11} 1 ${x+26} 1H${x+w-26}C${x+w-11} 1 ${x+w-13} ${h} ${x+w} ${h}H${W-r}Q${W} ${h} ${W} ${h+r}`;
  return`<svg class="forma" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${aberta?`M0 ${H}V${h+r}${topo}V${H}`:`M0 ${H-22}V${h+r}${topo}V${H-22}Q${W} ${H} ${W-22} ${H}H22Q0 ${H} 0 ${H-22}Z`}" style="fill:${cor}"/></svg>`}
function aba(t,i,W,max=W-40){const n=t.nome.length>17?t.nome.slice(0,16)+'…':t.nome,w=Math.min(max,Math.round((n.length+4)*9.4+66)),x=i%2?W-w-16:16;return{x,w,txt:`<span class="aba mono" style="left:${x+32}px;width:${w-64}px"><span>${dois(t.vs.length)}</span><span>${esc(n)}</span></span>`}}

let frente=null;
function telaTemas(){nav(2);comBiblia('temas',()=>{
  const ts=D.temas,W=larguraPasta();if(!temaDe(frente))frente=temaDaVez()?.id??null;
  const fr=temaDe(frente),tras=ts.filter(t=>t!==fr),P=38,yF=P*(tras.length+1),lado=tras.length?ts.indexOf(tras[0]):fr?ts.indexOf(fr):0,wN=128,xN=lado%2?16:W-wN-16;
  app.innerHTML=`<div class="tela"><h1>Temas</h1><div class="pastas" style="min-height:${yF+430}px">
  <button class="pasta novo" data-novo style="top:0;height:110px">${forma(W,110,xN,wN,'var(--botao)')}<span class="aba mono" style="left:${xN}px;width:${wN}px;justify-content:center;color:var(--no-botao)">+ novo</span></button>
  ${tras.map((t,i)=>{const a=aba(t,ts.indexOf(t),W);return`<button class="pasta" data-t="${t.id}" style="top:${P*(i+1)}px;height:110px" aria-label="${esc(t.nome)}, ${nVers(t.vs.length)}">${forma(W,110,a.x,a.w,'var(--papel)')}${a.txt}</button>`}).join('')}
  ${fr?pastaDaFrente(fr,yF,W):`<div class="pasta frente vazia" style="top:${yF}px;height:400px">${forma(W,400,16,172,'var(--manteiga)')}<span class="aba mono" style="left:16px;width:172px;justify-content:center">primeira</span><div class="dentro"><p class="mao" style="font-size:29px">Sobre o que você vai falar?</p><p style="margin-top:14px">Crie uma pasta e vá guardando nela os versículos que encontrar na leitura.</p><div class="fichas" style="margin-top:20px">${['esperança','oração','família','perdão','graça','fé'].map(x=>`<button class="pil" data-cria="${x}">${x}</button>`).join('')}</div></div></div>`}</div></div>`;
  const d=$('.frente .dentro'),fp=$('.frente');let H=fp.offsetHeight;if(fr&&d.offsetHeight>H){H=d.offsetHeight;fp.style.height=H+'px';const a=aba(fr,ts.indexOf(fr),W);$('.forma',fp).outerHTML=forma(W,H,a.x,a.w,`var(--${fr.cor})`)}$('.pastas').style.minHeight=yF+H+'px';
  $('.pastas').onclick=e=>{const n=e.target.closest('[data-novo]'),c=e.target.closest('[data-cria]'),b=e.target.closest('[data-t]');
    if(n)return folhaTema(null);if(c){frente=criarTema(c.dataset.cria).id;ir('#/tema/'+frente);return}if(b)puxarPasta(b.dataset.t)};
})}
function pastaDaFrente(t,y,W){const a=aba(t,D.temas.indexOf(t),W),m=t.vs.slice(0,5),H=Math.max(400,170+m.length*46+(t.ideia?Math.ceil(t.ideia.slice(0,150).length/27)*32:0));
  return`<a class="pasta frente" href="#/tema/${t.id}" data-cor="${t.cor}" style="top:${y}px;height:${H}px" aria-label="Abrir ${esc(t.nome)}">${forma(W,H,a.x,a.w,`var(--${t.cor})`)}${a.txt}<div class="dentro">${t.ideia?`<p class="mao" style="font-size:29px;margin-bottom:20px">${esc(t.ideia.length>150?t.ideia.slice(0,148).replace(/\s\S*$/,'')+'…':t.ideia)}</p>`:''}
  ${m.length?m.map(v=>`<div class="linha"><b>${nomeRef(v.r)}</b><span class="b">${textoRef(v.r)}</span></div>`).join('')+(t.vs.length>5?`<div class="linha"><span>e mais ${nVers(t.vs.length-5)}</span></div>`:''):'<p>Pasta vazia. Na leitura, toque em Guardar para trazer um versículo para cá.</p>'}</div></a>`}
// a pasta tocada sai da pilha e vem para a frente
function puxarPasta(id){const pos={};document.querySelectorAll('.pasta').forEach(p=>{const k=p.dataset.t||p.getAttribute('href')?.slice(7);if(k)pos[k]=p.offsetTop});const y=$('.tela').scrollTop;frente=id;vibrar(6);telaTemas();$('.tela').scrollTop=y;
  document.querySelectorAll('.pasta').forEach(p=>{const k=p.dataset.t||p.getAttribute('href')?.slice(7);if(!(k in pos))return;const d=pos[k]-p.offsetTop;
    if(k===id){mover(p,[{transform:`translateY(${d}px)`},{transform:`translateY(${d-46}px)`,offset:.32,easing:VAI},{transform:'none'}],520,{easing:'ease-out'});mover($('.dentro',p),[{opacity:0},{opacity:0,offset:.4},{opacity:1}],560)}
    else if(d)mover(p,[{transform:`translateY(${d}px)`},{transform:'none'}],420)})}

/* criar e editar */
function folhaTema(t,depois){
  let cor=t?.cor;abrirFolha(`<h2>${t?'Editar tema':'Novo tema'}</h2><label class="campo">Nome<input id="tnome" maxlength="40" autocomplete="off" placeholder="esperança" value="${t?esc(t.nome).replace(/"/g,'&quot;'):''}"></label>
  <label class="campo">Dia da pregação, se já souber<input id="tdata" type="date" value="${t?.data||''}"></label>
  ${t?`<div class="cores">${CORES.map(c=>`<button data-c="${c}" style="background:var(--${c})" aria-pressed="${c===cor}" aria-label="Cor ${c}"></button>`).join('')}</div>`:''}
  <button class="bot" id="tok">${t?'Salvar':'Criar tema'}</button>${t?'<button class="texto" id="tapaga">Apagar este tema</button>':''}`);
  const n=$('#tnome');if(!t)n.focus({preventScroll:true});
  $('#folha').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cor=b.dataset.c;$('#folha').querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b));pular(b)});
  n.onkeydown=e=>{if(e.key==='Enter')$('#tok').click()};
  $('#tok').onclick=()=>{const nome=n.value.trim();if(!nome){tremer(n);n.focus();return}const data=$('#tdata').value;
    if(t){const outro=D.temas.find(x=>x!==t&&semAcento(x.nome)===semAcento(nome));if(outro){tremer(n);return avisar('Já existe um tema com esse nome.')}Object.assign(t,{nome,data,cor});mexer(t);fecharFolha();telaTema(t.id)}
    else{const antes=D.temas.length,x=criarTema(nome,data);if(D.temas.length===antes)avisar('Esse tema já existia. Abri para você.');frente=x.id;fecharFolha();ir('#/tema/'+x.id)}};
  if(t)$('#tapaga').onclick=()=>{const i=D.temas.indexOf(t);D.temas.splice(i,1);frente=null;salvar();fecharFolha();ir('#/temas');avisar(`Tema ${t.nome} apagado`,7000,['Desfazer',()=>{D.temas.splice(i,0,t);frente=t.id;salvar();if(telaAtual==='temas')telaTemas();else if(telaAtual==='hoje')telaHoje()}])};
}

/* tema aberto */
const crescer=a=>{a.style.height='auto';a.style.height=a.scrollHeight+'px'};
function telaTema(id){const t=temaDe(id);if(!t)return ir('#/temas');nav(null);frente=id;comBiblia('tema',()=>{
  const W=larguraPasta(),a=aba(t,1,W,W-90);
  app.innerHTML=`<div class="tela tema"><div class="capa-tema"><button class="red" id="volta" aria-label="Voltar aos temas">${I('esq')}</button>${forma(W,60,a.x,a.w,`var(--${t.cor})`,true)}${a.txt}</div>
  <div class="corpo-tema" style="--cor:var(--${t.cor});background:var(--cor)"><div class="lin" style="align-items:flex-start"><h2 style="font-size:36px;overflow-wrap:anywhere">${esc(maiusc(t.nome))}</h2><button class="red claro" id="edita" aria-label="Editar tema">${I('lapis',20)}</button></div>
  <button id="quando" class="quando">${t.data?diaLongo(t.data):'Marcar o dia'}</button>
  <textarea class="mao ideia" rows="1" maxlength="600" aria-label="Ideia central" placeholder="A ideia central da mensagem">${esc(t.ideia)}</textarea>
  <ol class="vts">${t.vs.map(v=>`<li><div class="lin"><button class="rf">${nomeRef(v.r)} ${I('baixo',15)}</button><button class="pega" aria-label="Arrastar ${nomeRef(v.r)} para mudar a ordem">${I('arr',19)}</button></div><p class="b">${textoRef(v.r)}</p><textarea class="mao nota" rows="1" maxlength="600" aria-label="Anotação de ${nomeRef(v.r)}" placeholder="anotar…">${esc(v.nota)}</textarea></li>`).join('')}</ol>
  ${t.vs.length?'':'<p style="font-size:17px;margin-top:22px">Nenhum versículo ainda. Toque em + para buscar um, ou em Guardar durante a leitura.</p>'}</div>
  </div><div class="pe-tema"><button class="bot" id="pregar" ${t.vs.length||t.ideia?'':'disabled'}>Abrir para pregar</button><button class="bot" id="soma" aria-label="Adicionar versículo">${I('mais')}</button></div>`;
  // os dois filhos ficam num só quadro para a troca de telas
  const q=document.createElement('div');q.className='quadro';q.append(...app.children);app.append(q);
  const ol=$('.vts');[...ol.children].forEach((li,i)=>li._v=t.vs[i]);app.querySelectorAll('textarea').forEach(crescer);document.fonts.load('500 26px Caveat').then(()=>app.querySelectorAll('textarea').forEach(crescer)).catch(()=>{});
  $('#volta').onclick=()=>ir('#/temas');$('#edita').onclick=$('#quando').onclick=()=>folhaTema(t);$('#pregar').onclick=()=>ir('#/pregar/'+id);
  $('#soma').onclick=()=>folhaBusca('Adicionar a '+t.nome,r=>{if(t.vs.some(v=>v.r===r))return avisar(nomeRef(r)+' já está neste tema.');t.vs.push({r,nota:''});mexer(t);fecharFolha();telaTema(id);const li=$('.vts').lastElementChild;li.scrollIntoView({block:'center'});mover(li,[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],460)});
  let g;app.oninput=e=>{const a=e.target;if(!a.matches('textarea'))return;crescer(a);a.classList.contains('ideia')?t.ideia=a.value:a.closest('li')._v.nota=a.value;t.mexido=Date.now();$('#pregar').disabled=!(t.vs.length||t.ideia);clearTimeout(g);g=setTimeout(salvar,350)};
  ol.onclick=e=>{const b=e.target.closest('.rf');if(b)opcoesVt(t,b.closest('li')._v)};
  arrastarOrdem(ol,()=>{t.vs=[...ol.children].map(x=>x._v);mexer(t)});
})}
function opcoesVt(t,v){const i=t.vs.indexOf(v),x=lerRef(v.r),n=VERSOS[x.l][x.c-1];
  abrirFolha(`<h2>${nomeRef(v.r)}</h2><div class="menu">${x.w<n?`<button data-o="mais">Incluir o versículo ${x.w+1}</button>`:''}${x.w>x.v?`<button data-o="menos">Tirar o versículo ${x.w}</button>`:''}<button data-o="ler">Ler no capítulo</button><button data-o="mem">${D.mem[v.r]?'Ver em Memorizar':'Memorizar'}</button>${i?'<button data-o="sobe">Mover para cima</button>':''}${i<t.vs.length-1?'<button data-o="desce">Mover para baixo</button>':''}<button data-o="tira">Tirar deste tema</button></div>`);
  $('#folha .menu').onclick=e=>{const o=e.target.closest('[data-o]')?.dataset.o;if(!o)return;const y=$('.tela').scrollTop,re=()=>{mexer(t);fecharFolha();telaTema(t.id);$('.tela').scrollTop=y};
    if(o==='ler'){fecharFolha();return ir(`#/ler/${x.l}/${x.c}/${x.v}`)}
    if(o==='mem'){fecharFolha();return D.mem[v.r]?ir('#/memorizar'):botaoMemorizar(v.r)}
    if(o==='mais'||o==='menos'){const r=fazRef(x.l,x.c,x.v,x.w+(o==='mais'?1:-1));if(t.vs.some(k=>k!==v&&k.r===r))return avisar(nomeRef(r)+' já está neste tema.');v.r=r;re();return mover($('.vts').children[i]?.querySelector('p'),[{opacity:.2},{opacity:1}],400)}
    if(o==='sobe'||o==='desce'){const j=i+(o==='sobe'?-1:1),alt=[...$('.vts').children].map(l=>l.offsetHeight);[t.vs[i],t.vs[j]]=[t.vs[j],t.vs[i]];re();const s=o==='sobe'?1:-1;mover($('.vts').children[j],[{transform:`translateY(${s*alt[j]}px)`},{transform:'none'}],380);mover($('.vts').children[i],[{transform:`translateY(${-s*alt[i]}px)`},{transform:'none'}],380);return}
    t.vs.splice(i,1);re();avisar(nomeRef(v.r)+' saiu do tema',6000,['Desfazer',()=>{t.vs.splice(i,0,v);mexer(t);if(telaAtual==='tema'&&frente===t.id)telaTema(t.id);else if(telaAtual==='temas')telaTemas()}])}}
function arrastarOrdem(ol,fim){ol.onpointerdown=e=>{const h=e.target.closest('.pega');if(!h||ol.children.length<2)return;e.preventDefault();const li=h.closest('li'),tela=$('.tela');let y0=e.clientY,y=y0;h.setPointerCapture(e.pointerId);li.classList.add('leva');vibrar(8);
  const por=()=>{li.style.transform=`translateY(${y-y0}px)`};
  const troca=(v,desce)=>{const a=li.offsetTop,va=v.getBoundingClientRect().top;desce?li.before(v):li.after(v);y0+=li.offsetTop-a;por();mover(v,[{transform:`translateY(${va-v.getBoundingClientRect().top}px)`},{transform:'none'}],280);vibrar(4)};
  const ver=()=>{por();const r=li.getBoundingClientRect(),n=li.nextElementSibling,p=li.previousElementSibling;if(n){const k=n.getBoundingClientRect();if(r.top+Math.min(r.height,90)>k.top+k.height*.5||r.bottom>k.top+k.height*.6)return troca(n,true)}if(p){const k=p.getBoundingClientRect();if(r.top<k.top+k.height*.4)troca(p,false)}};
  const laço=setInterval(()=>{const r=tela.getBoundingClientRect(),d=y<r.top+110?-9:y>r.bottom-150?9:0;if(!d)return;const a=tela.scrollTop;tela.scrollTop+=d;y0-=tela.scrollTop-a;if(tela.scrollTop!==a)ver()},16);
  h.onpointermove=e=>{y=e.clientY;ver()};
  h.onpointerup=h.onpointercancel=()=>{clearInterval(laço);h.onpointermove=h.onpointerup=h.onpointercancel=null;const de=li.style.transform;li.style.transform='';mover(li,[{transform:de},{transform:'none'}],320,{easing:MOLA});li.classList.remove('leva');fim()}}}

/* escolher um versículo por busca (usado aqui e em Memorizar) */
function folhaBusca(titulo,escolher){
  abrirFolha(`<h2 style="overflow-wrap:anywhere">${esc(titulo)}</h2><input class="busca" type="search" placeholder="João 15:5 ou uma palavra" aria-label="Buscar versículo" autocomplete="off" autocorrect="off" enterkeyhint="search" style="width:100%;margin-top:18px;background:var(--vazio)"><div class="achados"></div>`);
  $('#folha .sheet').style.height='88%';const i=$('#folha .busca'),e=$('#folha .achados');i.focus({preventScroll:true});let t;
  i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const q=i.value.trim();if(!q){e.innerHTML='';return}resultados(e,q,{vale:()=>i.isConnected&&i.value.trim()===q,soVerso:true,escolher:h=>{const[,,l,c,v]=h.split('/').map(Number);if(!BIBLIA.b[l][c-1][v-1])return avisar('Esse versículo não tem texto nesta tradução.');escolher(fazRef(l,c,v))}})},220)};
}

/* guardar, a partir da leitura */
const guardadoEm=(l,c,v)=>D.temas.filter(t=>t.vs.some(x=>temRef(x.r,l,c,v)));
function folhaGuardar(l,c,v,depois){
  if(!BIBLIA.b[l][c-1][v-1])return avisar('Esse versículo não tem texto nesta tradução.');
  let w=v,criando=false;const n=VERSOS[l][c-1],ref=()=>fazRef(l,c,v,w),tem=t=>t.vs.some(x=>x.r===ref());let sel=new Set(D.temas.filter(tem).map(t=>t.id));
  abrirFolha(`<h2 id="gt"></h2><div class="fichas" id="gf" style="margin-top:12px"></div><p class="m" style="margin-top:22px;font-weight:500">Em quais temas?</p><div class="fichas" id="gc" style="margin-top:10px"></div>
  <textarea class="mao gnota" rows="2" maxlength="600" placeholder="Anotação, se quiser" aria-label="Anotação"></textarea><button class="bot" id="gok"></button>`);
  const mudou=()=>D.temas.filter(t=>tem(t)!==sel.has(t.id));
  const pinta=()=>{$('#gt').textContent='Guardar '+nomeRef(ref());$('#gf').innerHTML=`${w<n?`<button class="pil mini" data-w="1">Incluir o ${w+1}</button>`:''}${w>v?`<button class="pil mini" data-w="-1">Tirar o ${w}</button>`:''}`;
    $('#gc').innerHTML=[...D.temas].sort((a,b)=>b.mexido-a.mexido).map(t=>`<button class="pil ficha" data-g="${t.id}" aria-pressed="${sel.has(t.id)}" style="background:var(--${t.cor})">${sel.has(t.id)?I('ok',17):''}${esc(t.nome)}</button>`).join('')+(criando||!D.temas.length?`<form class="nova"><input maxlength="40" placeholder="nome do tema" aria-label="Nome do novo tema" autocomplete="off"><button class="red" aria-label="Criar tema" style="background:var(--botao);color:var(--no-botao)">${I('ok',18)}</button></form>`:`<button class="pil contorno" data-nova>${I('mais',17)}Novo tema</button>`);
    const m=mudou(),k=sel.size,b=$('#gok');b.disabled=!m.length;b.textContent=!m.length?(k?'Já guardado':'Escolha um tema'):k?`Guardar em ${k===1?temaDe([...sel][0]).nome:k+' temas'}`:'Tirar dos temas';
    const f=$('.nova');if(f)f.onsubmit=e=>{e.preventDefault();const t=criarTema($('input',f).value);if(!t)return tremer($('input',f));sel.add(t.id);criando=false;pinta();pular($(`[data-g="${t.id}"]`),.5)}};
  pinta();
  $('#gf').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;w+=+b.dataset.w;sel=new Set([...sel,...D.temas.filter(tem).map(t=>t.id)]);pinta();rolar($('#gt'),+b.dataset.w)};
  $('#gc').onclick=e=>{const b=e.target.closest('[data-g]');if(b){const id=b.dataset.g;sel.has(id)?sel.delete(id):sel.add(id);vibrar(6);pinta();pular($(`[data-g="${id}"]`),.86)}else if(e.target.closest('[data-nova]')){criando=true;pinta();mover($('.nova'),[{clipPath:'inset(0 70% 0 0 round 22px)'},{clipPath:'inset(0 0 0 0 round 22px)'}],320);$('.nova input').focus()}};
  $('#gok').onclick=()=>{const nota=$('.gnota').value.trim(),r=ref(),entrou=[];mudou().forEach(t=>{if(sel.has(t.id)){t.vs.push({r,nota});entrou.push(t.nome)}else t.vs=t.vs.filter(x=>x.r!==r);t.mexido=Date.now()});salvar();fecharFolha();avisar(entrou.length?`${nomeRef(r)} guardado em ${entrou.length>2?entrou.length+' temas':entrou.join(' e ')}`:nomeRef(r)+' saiu dos temas');depois?.()};
}

/* para pregar: letra grande, um versículo por vez, tela sempre acesa */
let PREGA=null;
function fecharPregar(){if(!PREGA)return;clearInterval(PREGA.rel);PREGA=null;soltarTela()}
function telaPregar(id){const t=temaDe(id);if(!t)return ir('#/temas');nav(null);comBiblia('pregar',()=>{
  PREGA={t,i:0,ini:Date.now(),n:t.vs.length+1};
  app.innerHTML=`<div class="leitor pulpito"><div class="topo"><button class="red" id="pf" aria-label="Fechar">${I('fechar',18)}</button><span class="pil" id="prel" aria-label="Tempo desde que abriu">0:00</span><span class="pil" style="padding:0 4px;gap:0"><button class="red" id="pm" aria-label="Letra menor" style="font-size:15px;background:none">A</button><button class="red" id="pp" aria-label="Letra maior" style="font-size:22px;background:none">A</button></span></div><div class="folhao"></div><div class="rodape"><span id="pn"></span><span id="pd"></span></div></div>`;
  $('#pf').onclick=()=>ir('#/tema/'+id);const letra=d=>{D.cfg.pulpito=Math.min(64,Math.max(26,D.cfg.pulpito+d*4));salvar();$('.folhao').style.fontSize=D.cfg.pulpito+'px';rolar($('.folhao>div'),d*.3)};$('#pm').onclick=()=>letra(-1);$('#pp').onclick=()=>letra(1);
  PREGA.rel=setInterval(()=>{const s=Math.floor((Date.now()-PREGA.ini)/1000),e=$('#prel');if(e)e.textContent=Math.floor(s/60)+':'+dois(s%60)},500);
  lamina(0);prenderTela();const f=$('.folhao');let x=null,y;
  f.onpointerdown=e=>{x=e.clientX;y=e.clientY};f.onpointercancel=()=>{x=null};f.onpointerup=e=>{if(x===null)return;const dx=e.clientX-x,dy=e.clientY-y;x=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))return passar(dx<0?1:-1);if(Math.hypot(dx,dy)<12){const r=f.getBoundingClientRect();passar((e.clientX-r.left)/r.width<.3?-1:1)}};
})}
function lamina(d){const{t,i,n}=PREGA,f=$('.folhao'),v=t.vs[i-1];f.style.fontSize=D.cfg.pulpito+'px';
  f.innerHTML=`<div>${i?`<p class="onde">${nomeRef(v.r)}</p><p class="b">${textoRef(v.r)}</p>${v.nota?`<p class="mao">${esc(v.nota)}</p>`:''}`:`<h1>${esc(maiusc(t.nome))}</h1>${t.ideia?`<p class="mao">${esc(t.ideia)}</p>`:''}`}</div>`;f.scrollTop=0;
  $('#pn').textContent=i?`${i} de ${n-1}`:nVers(n-1);$('#pd').textContent=i<n-1?'Depois: '+nomeRef(t.vs[i].r):'Fim';if(d)mover(f.firstChild,[{transform:`translateX(${d*70}%)`,opacity:0},{transform:'none',opacity:1}],340)}
function passar(d){if(!PREGA)return;const j=PREGA.i+d;if(j<0||j>=PREGA.n)return mover($('.folhao>div'),[{transform:'none'},{transform:`translateX(${-d*18}px)`,offset:.4},{transform:'none'}],280);PREGA.i=j;lamina(d)}
addEventListener('keydown',e=>{if(!PREGA||!$('#folha').hidden)return;const d=['ArrowRight','PageDown',' '].includes(e.key)?1:['ArrowLeft','PageUp'].includes(e.key)?-1:0;if(!d||(e.key===' '&&e.target.closest('button')))return;e.preventDefault();passar(d)});
