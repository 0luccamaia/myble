const P={casa:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',livro:'M12 6c-2-1.600-5-2-8-2v14c3 0 6 .4 8 2 2-1.600 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14',baixo:'M6 9l6 6 6-6',dir:'M9 5l7 7-7 7',esq:'M15 5l-7 7 7 7',env:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',busca:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',fechar:'M6 6l12 12M18 6L6 18',marca:'M7 4h10v16l-5-4-5 4z',pasta:'M3 7c0-1 .8-2 2-2h4l2 3h8c1.200 0 2 .8 2 2v8c0 1-.8 2-2 2H5c-1.200 0-2-1-2-2z',mais:'M12 5v14M5 12h14',ok:'M5 12.500l4.500 4.500L19 7',lapis:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',arr:'M5 8h14M5 12h14M5 16h14',mente:'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8M17 4h3v3'};
const I=(n,t=22)=>`<svg class="i" viewBox="0 0 24 24" style="width:${t}px;height:${t}px" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const app=document.getElementById('app'),$=(s,e=document)=>e.querySelector(s);
const ir=h=>{location.hash=h};
$('#nav').innerHTML=[['hoje','casa','Hoje'],['livros','livro','Ler'],['temas','pasta','Temas'],['memorizar','mente','Memorizar']].map(x=>`<a href="#/${x[0]}">${I(x[1])}${x[2]}</a>`).join('');$('#nav').style.setProperty('--n',$('#nav').children.length);
function nav(a){const n=$('#nav');n.classList.toggle('fora',a===null);n.inert=a===null;if(a===null)return;n.style.setProperty('--a',a);[...n.children].forEach((x,i)=>i===a?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'))}
const plural=(n,a,b)=>n===1?a:b;
const pct=()=>{const x=lidosTotal()/TOTAL*100;return x===0?'0':x<1?'<1':x>99&&x<100?'99':String(Math.round(x))};
const classeDia=k=>{const d=D.dias[k];return !d?'':d.s>=META?'cheia':k===hoje()?'cone':'pouco'};
const pDia=k=>Math.min(1,(D.dias[k]?.s||0)/META).toFixed(3);

function telaHoje(){
  const s=dia().s,m=Math.floor(s/60),f=Math.max(1,Math.ceil((META-s)/60)),n=seguidos(),pos=D.pos||{l:42,c:1,v:1},h=new Date(),tv=temaDaVez(),rv=paraHoje();
  app.innerHTML=`<div class="tela"><div class="lin" style="align-items:flex-start"><div><h1 class="min">${m} min</h1><p style="font-size:17px;margin-top:8px">${s>=META?'O dia de hoje já conta.':m?`${plural(f,'Falta','Faltam')} ${f} para o dia de hoje contar.`:'Leia 15 minutos para o dia contar.'}</p></div><div class="anel cone" style="--p:${pDia(hoje())}" aria-hidden="true"></div></div>
  <div class="sem">${Array.from({length:7},(_,i)=>{const d=somaDias(h,i-6),k=diaDe(d);return`<div><span class="bola ${classeDia(k)}" style="--p:${pDia(k)}"></span>${'DSTQQSS'[d.getDay()]}</div>`}).join('')}</div>
  <div class="lin atalhos"><a href="#/calendario">${n?`${n} ${plural(n,'dia seguido','dias seguidos')}`:'Calendário'}${I('dir',17)}</a><a href="#/progresso">${pct()}% da Bíblia${I('dir',17)}</a></div>
  <div class="pilha">${rv.length?`<a class="cart" href="#/treino" style="background:var(--areia)"><span class="lin"><b>Revisar ${nVers(rv.length)}</b><span class="nq">${minRev(rv.slice(0,POR_VEZ))} min</span></span></a>`:''}${tv?`<a class="cart" href="#/tema/${tv.id}" style="background:var(--lilas)"><span class="lin"><b class="corta">Tema: ${esc(maiusc(tv.nome))}</b><span class="nq">${tv.vs.length?nVers(tv.vs.length):'pasta vazia'}</span></span></a>`:''}
  <div class="cart" style="background:var(--agua)"><div class="lin"><b>${nomeCap(pos.l,pos.c)}</b><span>versículo ${pos.v} de ${VERSOS[pos.l][pos.c-1]}</span></div><p class="b trecho"></p><button class="bot" id="cont">${D.pos?'Continuar lendo':'Começar a ler'}</button></div></div></div>`;nav(0);
  mover($('.anel'),[{'--p':0},{'--p':+pDia(hoje())}],900);
  $('#cont').onclick=()=>ir(`#/ler/${pos.l}/${pos.c}/${pos.v}`);
  carregar().then(()=>{const e=$('.trecho');if(e)e.innerHTML=html(BIBLIA.b[pos.l][pos.c-1][pos.v-1])}).catch(()=>{const e=$('.trecho');if(e)e.textContent='Conecte à internet uma vez para baixar a Bíblia.'});
}

let abertos={sec:null,liv:null,marcar:false},termo='';
function telaLivros(){
  if(abertos.sec===null){abertos.liv=D.pos?.l??42;abertos.sec=secaoDe(abertos.liv)}
  app.innerHTML=`<div class="tela"><div class="lin" id="cab"></div><div id="corpo"></div></div>`;nav(1);cabLivros(!!termo);corpoLivros();
}
function cabLivros(buscando){
  $('#cab').innerHTML=buscando?`<input class="busca" type="search" placeholder="João 15:5 ou uma palavra" aria-label="Buscar" autocomplete="off" autocorrect="off" enterkeyhint="search"><button class="red" aria-label="Fechar busca">${I('fechar',18)}</button>`:`<h1>Livros</h1><button class="red" aria-label="Buscar">${I('busca')}</button>`;
  const i=$('.busca');$('#cab button').onclick=()=>{termo='';cabLivros(!buscando);corpoLivros();buscando?mover($('#cab h1'),[{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],260):mover($('.busca'),[{clipPath:'inset(0 0 0 82% round 24px)'},{clipPath:'inset(0 0 0 0% round 24px)'}],380);pular($('#cab button svg'),.4)};
  if(i){i.value=termo;let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{termo=i.value;corpoLivros()},220)};i.onkeydown=e=>{if(e.key==='Enter')i.blur()};i.focus()}
}
function corpoLivros(){
  const e=$('#corpo');if($('.busca')&&termo.trim()){resultados(e,termo.trim());return}
  e.innerHTML=`<div class="secs">${SECOES.map(([n,cor,a,z],i)=>{let q=0;for(let l=a;l<z;l++)if(lidosDe(l)===VERSOS[l].length)q++;
    return`<section class="sec" style="background:var(--${cor})"><button data-sec="${i}" aria-expanded="${abertos.sec===i}"><b>${n}</b><span>${q} de ${z-a}</span></button>${abertos.sec===i?miolo(a,z):''}</section>`}).join('')}</div>
  <p class="m" style="font-size:14px;margin-top:22px">Texto: Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles, 2018, licença <a style="color:inherit" href="https://creativecommons.org/licenses/by/3.0/br/" target="_blank" rel="noopener">CC BY 3.0 BR</a>, via eBible.org. Palavras em itálico foram acrescentadas pelos tradutores. As notas de rodapé não aparecem aqui.</p>`;
  e.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset,alt=[...e.querySelectorAll('.sec')].map(s=>s.offsetHeight);
    if(d.sec){const s=+d.sec;abertos.sec=abertos.sec===s?-1:s;abertos.marcar=false;if(abertos.sec>=0&&secaoDe(abertos.liv)!==s)abertos.liv=SECOES[s][2]}
    else if(d.liv){abertos.liv=+d.liv}
    else if(d.cap){const l=abertos.liv,c=+d.cap;if(!abertos.marcar)return ir(`#/ler/${l}/${c}${D.pos?.l===l&&D.pos.c===c?'/'+D.pos.v:''}`);marcarLido(l,c,!D.lidos[chave(l,c)])}
    else if(d.marcar)abertos.marcar=!abertos.marcar;
    else if(d.todos){const l=abertos.liv,cheio=lidosDe(l)===VERSOS[l].length;VERSOS[l].forEach((_,i)=>{const k=chave(l,i+1);if(cheio)delete D.lidos[k];else if(!D.lidos[k])D.lidos[k]=hoje()});salvar()}
    const y=$('.tela').scrollTop;corpoLivros();$('.tela').scrollTop=y;
    // a pilha abre e fecha como pastas; os capítulos respondem a partir do que foi tocado
    [...e.querySelectorAll('.sec')].forEach((s,i)=>{const n=s.offsetHeight;if(n!==alt[i]){s.style.overflow='clip';const a=mover(s,[{height:alt[i]+'px'},{height:n+'px'}],420);a?a.finished.finally(()=>s.style.overflow=''):s.style.overflow=''}});
    const cs=e.querySelectorAll('.caps button');
    if(d.cap){pular(e.querySelector(`[data-cap="${d.cap}"]`),.55);vibrar(8)}else if(d.todos)onda(cs,0,420);else if(d.liv){pular(e.querySelector('.livs .on'),.88);onda(cs,0,200,.8)}else if(d.marcar)onda(cs,0,220,.86);else if(d.sec)mover(e.querySelector('.aberta'),[{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],420)};
}
function miolo(a,z){const l=abertos.liv,cheio=lidosDe(l)===VERSOS[l].length;
  return`<div class="aberta"><div class="livs">${Array.from({length:z-a},(_,i)=>`<button data-liv="${a+i}" class="${a+i===l?'on':''} ${lidosDe(a+i)===VERSOS[a+i].length?'fim':''}" aria-pressed="${a+i===l}">${NOMES[a+i]}</button>`).join('')}</div>
  <div class="caps">${VERSOS[l].map((_,i)=>{const c=i+1,li=D.lidos[chave(l,c)],aq=D.pos?.l===l&&D.pos.c===c;return`<button data-cap="${c}" class="${li?'lido':aq?'aqui':''}" aria-label="${nomeCap(l,c)}${li?', lido':''}">${c}</button>`}).join('')}</div>
  <div class="acoes-liv">${abertos.marcar?`<button data-todos="1">${cheio?'Desmarcar o livro todo':'Marcar o livro todo'}</button><button data-marcar="1">Pronto</button>`:`<button data-marcar="1">Marcar o que já li</button>`}</div>${abertos.marcar?'<p style="font-size:15px;margin-top:12px">Toque nos capítulos que você já leu.</p>':''}</div>`}
let INDICE=null;
function resultados(e,t,{vale=()=>termo.trim()===t,soVerso=false,escolher=h=>ir(h)}={}){
  const q=semAcento(t).replace(/\s+/g,' '),m=q.match(/^((?:[123] ?)?[a-z][a-z ]*?) ?(?:(\d+)(?: ?[:., ] ?(\d+))?)?$/),itens=[],cru=t.normalize('NFC').toLowerCase().replace(/[\d:., ]+$/,'');
  if(m){const n=m[1].replace(/ /g,''),c=+m[2]||0,v=+m[3]||0;
    NOMES.forEach((x,l)=>{const y=semAcento(x).replace(/ /g,''),ab=semAcento(ABREV[l]);if(!(y.startsWith(n)||ab===n))return;if((soVerso&&!v)||c>VERSOS[l].length||(v&&v>VERSOS[l][c-1]))return;
      itens.push({o:x.toLowerCase()===cru?-1:ab===n&&l!==17?0:y===n?1:2,h:`<button class="res" data-ir="#/ler/${l}/${c||1}${v?'/'+v:''}"><b style="font-size:20px">${c?nomeCap(l,c)+(v?':'+v:''):x}</b></button>`})})}
  itens.sort((a,b)=>a.o-b.o);e.innerHTML=`<div style="margin-top:14px">${itens.map(x=>x.h).join('')}<div class="txt"></div></div>`;const txt=$('.txt',e);
  e.onclick=ev=>{const b=ev.target.closest('[data-ir]');if(b)escolher(b.dataset.ir)};
  if(q.length<3||/\d/.test(q)){if(!itens.length)txt.innerHTML=`<p class="m" style="padding-top:16px">${soVerso?'Escreva o livro, o capítulo e o versículo, como "João 3:16", ou uma palavra.':'Nada com esse nome. Tente "João 3:16", "Sl 23" ou uma palavra.'}</p>`;return}
  carregar().then(()=>{if(!vale())return;
    if(!INDICE){INDICE=[];BIBLIA.b.forEach((b,l)=>b.forEach((c,ci)=>c.forEach((x,vi)=>INDICE.push([l,ci+1,vi+1,semAcento(puro(x))]))))}
    let n=0,h='';for(const[l,c,v,x]of INDICE){const p=x.indexOf(q);if(p<0)continue;n++;if(n>60)continue;
      const o=puro(BIBLIA.b[l][c-1][v-1]),ini=p>70?o.lastIndexOf(' ',p-40)+1:0,mesmo=o.normalize('NFC').length===x.length;
      h+=`<button class="res" data-ir="#/ler/${l}/${c}/${v}"><b>${nomeCap(l,c)}:${v}</b><p class="b">${ini?'… ':''}${mesmo?esc(o.slice(ini,p))+'<mark>'+esc(o.slice(p,p+q.length))+'</mark>'+esc(o.slice(p+q.length)):esc(o)}</p></button>`}
    txt.innerHTML=n?`<p class="m" style="padding:18px 0 4px">${n===1?'1 versículo':n.toLocaleString('pt-BR')+' versículos'}${n>60?', mostrando os 60 primeiros':''}</p>${h}`:itens.length?'':'<p class="m" style="padding-top:16px">Nenhum versículo com esse texto na Bíblia Livre.</p>'}).catch(()=>avisar('Não consegui abrir a Bíblia. Verifique a internet.'));
}

let mes=null,diaSel=null;
function telaCalendario(){
  const h=new Date();if(!mes)mes=new Date(h.getFullYear(),h.getMonth(),1);if(!diaSel)diaSel=hoje();
  const a=mes.getFullYear(),m=mes.getMonth(),n=new Date(a,m+1,0).getDate(),pre=mes.getDay(),hk=hoje(),pref=a+'-'+dois(m+1)+'-';
  let q=0,c='';for(let d=1;d<=n;d++){const k=pref+dois(d),fut=k>hk;if(contou(k))q++;
    c+=`<button data-d="${k}" ${fut?'disabled':''} class="${fut?'fut':classeDia(k)} ${k===diaSel?'sel':''}" style="--p:${pDia(k)};${d===1?`grid-column-start:${pre+1}`:''}" aria-label="${d}, ${Math.floor((D.dias[k]?.s||0)/60)} minutos">${d}</button>`}
  const nm=mes.toLocaleDateString('pt-BR',{month:'long'}),atual=a===h.getFullYear()&&m===h.getMonth(),sd=diaSel.startsWith(pref)?diaSel:null,x=sd&&D.dias[sd],dt=sd&&new Date(a,m,+sd.slice(8)),sem=dt&&dt.toLocaleDateString('pt-BR',{weekday:'long'}).replace('-feira','');
  app.innerHTML=`<div class="tela sem-nav"><div class="lin"><button class="red" id="volta" aria-label="Voltar">${I('esq')}</button><div class="pil" style="padding:0 4px;gap:0"><button class="red" id="ant" style="background:none" aria-label="Mês anterior">${I('esq',18)}</button><span style="min-width:92px;text-align:center">${nm[0].toUpperCase()+nm.slice(1)}${a!==h.getFullYear()?' '+a:''}</span><button class="red" id="prox" style="background:none;${atual?'opacity:.25':''}" ${atual?'disabled':''} aria-label="Próximo mês">${I('dir',18)}</button></div></div>
  <div class="lin" style="align-items:flex-end;margin-top:34px"><div class="gigante" style="font-size:clamp(110px,38vw,150px)">${q}</div>${recorde()?`<div style="text-align:right;font-size:17px;font-weight:600;line-height:1.3">${seguidos()} ${plural(seguidos(),'seguido','seguidos')}<div class="m" style="font-weight:500">recorde: ${recorde()}</div></div>`:''}</div>
  <p style="font-size:20px;font-weight:600;letter-spacing:-.025em;margin-top:26px">${plural(q,'dia','dias')} com 15 minutos ou mais</p>
  <div class="cal">${[...'DSTQQSS'].map(y=>`<span>${y}</span>`).join('')}${c}</div>
  <div class="leg"><span><i class="cheia"></i>15 min ou mais</span><span><i class="pouco"></i>Leu menos</span><span><i></i>Não entrou</span></div>
  ${sd?`<div class="fundo"><div class="cart lin" style="background:var(--agua);min-height:84px"><div><b style="font-size:19px">${sem[0].toUpperCase()+sem.slice(1)}, ${dt.getDate()}</b><div style="font-size:15px">${!x?'Você não entrou neste dia':x.c.length?listaCaps(x.c):x.s>=60?'Nenhum capítulo terminado':sd===hk?'Ainda sem leitura':'Entrou, mas não leu'}</div></div><b style="white-space:nowrap">${x?Math.floor(x.s/60):0} min</b></div></div>`:''}</div>`;
  nav(null);
  const outro=d=>{mes=new Date(a,m+d,1);telaCalendario();const lado=[{transform:`translateX(${d*56}px)`,opacity:0},{transform:'none',opacity:1}];mover($('.cal'),lado,360);mover($('.pil span'),[{transform:`translateX(${d*16}px)`,opacity:0},{transform:'none',opacity:1}],300);rolar($('.gigante'),d);pular($(d<0?'#ant svg':'#prox svg'),.6)};
  $('#volta').onclick=()=>ir('#/hoje');$('#ant').onclick=()=>outro(-1);$('#prox').onclick=()=>outro(1);
  $('.cal').onclick=e=>{const b=e.target.closest('[data-d]');if(b&&!b.disabled){diaSel=b.dataset.d;const y=$('.tela').scrollTop;telaCalendario();$('.tela').scrollTop=y;pular($('.cal .sel'),.7);mover($('.fundo .cart'),[{transform:'translateY(16px)',opacity:.3},{transform:'none',opacity:1}],340);vibrar(5)}};
}

const horas=m=>m<60?`${Math.max(1,Math.round(m))} minutos`:`${Math.round(m/60)} ${plural(Math.round(m/60),'hora','horas')}`;
const fimEm=r=>{const f=TOTAL-lidosTotal();return somaDias(new Date(),Math.max(0,Math.ceil(f/r)-1)).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})};
function estante(a,z,alt){let b='';for(let l=a;l<z;l++){const n=VERSOS[l].length,h=Math.round(alt*.27+Math.sqrt(n/150)*alt*.73),p=lidosDe(l)/n*100;b+=`<i style="height:${h}px;background:linear-gradient(to top,var(--${SECOES[secaoDe(l)][1]}) ${p}%,var(--vazio) 0)"></i>`}return`<div class="estante" style="height:${alt+4}px" aria-hidden="true">${b}</div>`}
function telaProgresso(quieto){
  const t=lidosTotal(),f=TOTAL-t,sm=(a,z)=>{let x=0,y=0;for(let l=a;l<z;l++){x+=lidosDe(l);y+=VERSOS[l].length}return`${x} de ${y}`};
  app.innerHTML=`<div class="tela sem-nav"><div class="lin"><button class="red" id="volta" aria-label="Voltar">${I('esq')}</button></div>
  <div class="gigante" style="font-size:clamp(88px,29vw,114px);margin-top:32px">${pct()}%</div>
  <p style="font-size:20px;font-weight:600;letter-spacing:-.025em;margin-top:24px;line-height:1.3">${f?`da Bíblia lida. ${plural(f,'Falta 1 capítulo',`Faltam ${f.toLocaleString('pt-BR')} capítulos`)}, cerca de ${horas(minutosFaltando())} de leitura.`:'Você leu a Bíblia inteira.'}</p>
  ${estante(0,39,122)}<div class="lin" style="margin-top:9px;font-size:15px;font-weight:500"><span>Antigo Testamento</span><span class="m">${sm(0,39)}</span></div>
  ${estante(39,66,82)}<div class="lin" style="margin-top:9px;font-size:15px;font-weight:500"><span>Novo Testamento</span><span class="m">${sm(39,66)}</span></div>
  ${t?'':'<button class="pil" id="jali" style="margin-top:22px;align-self:flex-start">Já li uma parte</button>'}
  ${f?`<div class="fundo"><button class="cart" id="ritmo" style="background:var(--manteiga)"><span style="font-size:15px;font-weight:500">Com ${D.ritmo} ${plural(D.ritmo,'capítulo','capítulos')} por dia, você termina em</span><b style="font-size:27px;display:block;margin-top:6px">${fimEm(D.ritmo)}</b><span class="lin" style="margin-top:14px;font-size:15px;font-weight:600;align-items:center">Mudar o ritmo ${I('dir',18)}</span></button></div>`:''}</div>`;
  nav(null);if(!quieto){contar($('.gigante'),Number(pct()));document.querySelectorAll('.estante').forEach((s,k)=>[...s.children].forEach((b,i)=>mover(b,[{transform:'scaleY(0)'},{transform:'none'}],520,{delay:90*k+i*8})))}
  $('#volta').onclick=()=>ir('#/hoje');
  if($('#jali'))$('#jali').onclick=()=>{abertos.sec??=0;abertos.liv??=0;abertos.marcar=true;ir('#/livros')};
  if($('#ritmo'))$('#ritmo').onclick=()=>{const des=()=>{const med=(TOTAL-lidosTotal())?minutosFaltando()/(TOTAL-lidosTotal()):0;
    abrirFolha(`<h2>Capítulos por dia</h2><div class="passo"><button class="red" data-r="-1" aria-label="Menos">−</button><b>${D.ritmo}</b><button class="red" data-r="1" aria-label="Mais">+</button></div><p style="text-align:center;font-size:17px">Cerca de ${Math.max(1,Math.round(med*D.ritmo))} minutos por dia.<br>Você termina em ${fimEm(D.ritmo)}.</p><button class="bot" data-ok style="margin-top:26px">Pronto</button>`);
    $('#folha').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{D.ritmo=Math.min(40,Math.max(1,D.ritmo+ +b.dataset.r));salvar();des();rolar($('#folha .passo b'),+b.dataset.r);vibrar(5)});$('#folha [data-ok]').onclick=fecharFolha};aoFechar=()=>{telaProgresso(true);rolar($('#ritmo b'),1)};des()};
}

let aoFechar=null;
function abrirFolha(h){const f=$('#folha'),ja=!f.hidden;f.innerHTML=`<button class="veu" aria-label="Fechar"></button><div class="sheet" role="dialog" aria-modal="true"><div class="pux"></div>${h}</div>`;f.hidden=false;if(!ja)folhaEntra(f);puxarFolha(f);const v=$('.veu',f);let desceu=false;v.onpointerdown=()=>{desceu=true};v.onclick=e=>{if(desceu||e.detail===0)fecharFolha()}} // só fecha se o toque começou ali: soltar um toque longo não fecha
function fecharFolha(){const f=$('#folha');if(f.hidden)return;folhaSai(f);f.hidden=true;f.innerHTML='';const a=aoFechar;aoFechar=null;a&&a()}
