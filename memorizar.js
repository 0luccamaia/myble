// Memorizar: cada versículo passa por cinco etapas, com intervalos cada vez maiores. Três de completar o texto, uma de acertar a referência e uma de dizer de cabeça.
const VOLTA=[0,1,2,4,7,15],DEPOIS=[30,60,120,180]; // dias até a próxima revisão, por etapa e depois de decorado
const maisDias=n=>diaDe(somaDias(new Date(),n));
const memDe=(l,c,v)=>Object.keys(D.mem).find(r=>temRef(r,l,c,v));
const paraHoje=()=>Object.keys(D.mem).filter(r=>D.mem[r].q<=hoje()).sort((a,b)=>D.mem[a].q<D.mem[b].q?-1:D.mem[a].q>D.mem[b].q?1:D.mem[b].n-D.mem[a].n);
const decorados=()=>Object.values(D.mem).filter(m=>m.n>5).length;
const etapa=m=>m.n<4?'completar':m.n===4?'referencia':m.n===5?'cabeca':m.k%2?'cabeca':'referencia';
const ETAPA={completar:'Completar',referencia:'Referência',cabeca:'De cabeça'};
const POR_VEZ=10,minRev=rs=>Math.max(1,Math.round(rs.reduce((a,r)=>a+D.mem[r].p*.9+12,0)/60));
const faltaDias=q=>{const[a,m,d]=q.split('-').map(Number),h=new Date();return Math.max(0,Math.round((Date.UTC(a,m-1,d)-Date.UTC(h.getFullYear(),h.getMonth(),h.getDate()))/864e5))};
const quandoVolta=q=>{const n=faltaDias(q);return n===0?'hoje':n===1?'amanhã':`daqui a ${n} dias`};
const barras=(n,de=n)=>`<span class="etapas" role="img" aria-label="Etapa ${Math.min(n,5)} de 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''} ${i>de&&i<=n?'nova-e':''}"></i>`).join('')}</span>`;
function memorizar(r){if(D.mem[r])return false;D.mem[r]={n:1,k:0,q:hoje(),p:puro(textoRef(r,x=>x)).split(/\s+/).length};salvar();return true}
function botaoMemorizar(r,depois){memorizar(r);vibrar(10);depois?.();avisar(nomeRef(r)+' entrou em Memorizar',4200,['Ver',()=>ir('#/memorizar')])}

const CONHECIDOS=['18.23.1','42.3.16','19.3.5','44.8.28','5.1.9','49.4.6'];
function telaMemorizar(){nav(3);comBiblia('memorizar',()=>{
  const h=paraHoje(),hs=new Set(h),resto=Object.keys(D.mem).filter(r=>!hs.has(r)).sort((a,b)=>D.mem[a].q<D.mem[b].q?-1:1),todos=[...h,...resto],dec=decorados(),vez=h.slice(0,POR_VEZ);
  const sug=[...new Set([...D.temas.flatMap(t=>t.vs.map(v=>v.r)),...Object.keys(D.marcas),...CONHECIDOS])].filter(r=>!D.mem[r]&&textoRef(r)).slice(0,6);
  app.innerHTML=`<div class="quadro"><div class="tela mem ${h.length?'':'sem-rev'}"><div class="lin"><h1>Memorizar</h1><button class="red" id="msoma" aria-label="Adicionar versículo">${I('mais')}</button></div>
  ${todos.length?`<p class="m sub">${h.length?h.length+' para hoje':'Nada para hoje'}${dec?`, ${dec} já ${plural(dec,'decorado','decorados')}`:''}</p>
  <div class="itens">${todos.map(r=>{const m=D.mem[r];return`<button class="item" data-r="${r}"><span class="lin"><b>${nomeRef(r)}</b>${barras(m.n)}</span><span class="b">${textoRef(r)}</span><span class="pil etq">${hs.has(r)?ETAPA[etapa(m)]:(m.n>5?'Decorado, volta ':'Volta ')+quandoVolta(m.q)}</span></button>`}).join('')}</div>`
  :`<p style="font-size:19px;line-height:1.4;margin-top:16px">Escolha um versículo. O app mostra ele de novo nos dias certos, com menos palavras a cada vez, até você saber o texto e onde ele está.</p><div class="itens">${sug.map(r=>`<button class="item" data-novo="${r}"><span class="lin"><b>${nomeRef(r)}</b>${I('mais',20)}</span><span class="b">${textoRef(r)}</span></button>`).join('')}</div>`}</div>
  ${h.length?`<button class="bot rev" id="revisar">Começar revisão de ${minRev(vez)} min</button>`:''}</div>`;
  $('#msoma').onclick=()=>folhaBusca('Memorizar um versículo',r=>{if(D.mem[r])return avisar(nomeRef(r)+' já está aqui.');memorizar(r);fecharFolha();telaMemorizar();entrou(r)});
  if(h.length)$('#revisar').onclick=()=>ir('#/treino');
  $('.itens').onclick=e=>{const b=e.target.closest('.item');if(!b)return;if(b.dataset.novo){memorizar(b.dataset.novo);telaMemorizar();return entrou(b.dataset.novo)}opcoesMem(b.dataset.r,telaMemorizar)};
})}
function entrou(r){const e=$(`.item[data-r="${r}"]`);if(!e)return;const t=$('.tela'),a=e.getBoundingClientRect(),b=t.getBoundingClientRect();if(a.bottom>b.bottom-190)t.scrollTop+=a.top-b.top-160;mover(e,[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],460);mover($('.rev'),[{transform:'translateY(90px)'},{transform:'none'}],460,{easing:MOLA})}
function opcoesMem(r,depois){const m=D.mem[r],x=lerRef(r);
  abrirFolha(`<h2>${nomeRef(r)}</h2><p class="b" style="font-size:20px;line-height:1.42;margin:14px 0 18px">${textoRef(r)}</p><div class="lin" style="font-weight:500">${barras(m.n)}<span class="m">${m.n>5?'Decorado. ':''}Volta ${quandoVolta(m.q)}</span></div><button class="bot" data-o="treina" style="margin-top:24px">Treinar agora</button><div class="menu"><button data-o="ler">Ler no capítulo</button><button data-o="tira">Parar de memorizar</button></div>`);
  $('#folha .sheet').onclick=e=>{const o=e.target.closest('[data-o]')?.dataset.o;if(!o)return;fecharFolha();if(o==='treina')return ir('#/treino/'+r);if(o==='ler')return ir(`#/ler/${x.l}/${x.c}/${x.v}`);
    delete D.mem[r];salvar();depois?.();avisar(nomeRef(r)+' saiu de Memorizar',6000,['Desfazer',()=>{D.mem[r]=m;salvar();if(telaAtual==='memorizar')telaMemorizar();else botoes()}])}}

/* a revisão */
let TREINO=null;
const fecharTreino=()=>{TREINO=null};
function telaTreino(so){nav(null);comBiblia('treino',()=>{
  const h=paraHoje(),rs=so?(D.mem[so]?[so]:[]):h.slice(0,POR_VEZ);if(!rs.length)return ir('#/memorizar');
  TREINO={fila:rs.map(r=>({r,livre:!h.includes(r)})),i:0,feitos:[]};
  app.innerHTML=`<div class="treino"><div class="lin alto"><button class="red" id="tf" aria-label="Sair da revisão">${I('fechar',18)}</button><div class="passos" aria-hidden="true"></div><span style="width:44px"></span></div><div class="exer"></div></div>`;
  aparencia();$('#tf').onclick=()=>ir('#/memorizar');exercicio();
})}
function exercicio(){const T=TREINO,it=T.fila[T.i];if(!it||!D.mem[it.r])return fimTreino();
  $('.passos').innerHTML=T.fila.map((_,k)=>`<i class="${k<T.i?'foi':k===T.i?'vez':''}"></i>`).join('');const e=$('.exer');e.classList.remove('pronto');
  const m=D.mem[it.r],tipo=it.tipo||(it.tipo=etapa(m));({completar:exCompletar,referencia:exReferencia,cabeca:exCabeca})[tipo](e,it,m);segurar(e);mover(e,[{transform:'translateX(60px)',opacity:0},{transform:'none',opacity:1}],360)}
// resultado: acertou avança uma etapa; errou fica na mesma, volta amanhã e aparece mais uma vez hoje
function concluir(certo,frase){const T=TREINO,it=T.fila[T.i],m=D.mem[it.r],de=m.n;let t;
  if(it.rep||it.livre)t=certo?'Certo.':'Quase.';
  else{if(certo){if(m.n<=5){m.q=maisDias(VOLTA[m.n]);m.n++}else{m.q=maisDias(DEPOIS[Math.min(m.k,3)]);m.k++}}else{if(m.n>5)m.n=5;m.q=maisDias(1)}
    salvar();T.feitos.push({r:it.r,certo,de});t=(certo?m.n>5&&de===5?'Decorado! ':'Certo. ':'Quase. ')+`Volta ${quandoVolta(m.q)}.`}
  if(!certo&&!it.rep)T.fila.push({r:it.r,rep:true,tipo:it.tipo});
  vibrar(certo?12:[10,60,10]);const p=$('.passos').children[T.i];p.className='foi';pular(p,.5);
  const pe=$('.pe-treino');pe.innerHTML=`<p>${frase?frase+' ':''}${t}</p><button class="bot" id="prox">${T.i+1<T.fila.length?'Próximo':'Terminar'}</button>`;$('.exer').classList.add('pronto');segurar(pe);mover(pe,[{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],340);
  $('#prox').onclick=()=>{if(!TREINO)return;T.i++;T.i<T.fila.length?exercicio():fimTreino()}}
function fimTreino(){const T=TREINO,n=T.feitos.length,ok=T.feitos.filter(f=>f.certo).length,resta=paraHoje().length;$('.passos').innerHTML='';
  $('.exer').innerHTML=`<div class="corre"><h1 style="margin-top:10px">${resta?'Boa.':n?'Por hoje é isso.':'Treino feito.'}</h1><p style="font-size:18px;margin-top:12px">${n?ok===n?`${plural(n,'O versículo avançou','Os '+n+' versículos avançaram')} uma etapa.`:ok?`${ok} de ${n} versículos ${plural(ok,'avançou','avançaram')} uma etapa.`:'Nenhum avançou desta vez. Amanhã eles voltam.':'Esta revisão foi extra e não muda as datas.'}${resta?` ${plural(resta,'Falta','Faltam')} ${resta} para hoje.`:''}</p>
  <div class="itens" style="margin-top:22px">${T.feitos.map(f=>{const m=D.mem[f.r];return m?`<div class="item"><span class="lin"><b>${nomeRef(f.r)}</b>${barras(m.n,Math.min(f.de,m.n))}</span><span class="m" style="font-size:15px">${m.n>5?'Decorado. ':''}Volta ${quandoVolta(m.q)}</span></div>`:''}).join('')}</div></div><div class="pe-treino"><button class="bot" id="fimt">${resta?'Continuar':'Voltar'}</button></div>`;$('.exer').classList.add('pronto');
  document.querySelectorAll('.nova-e').forEach((e,i)=>mover(e,[{transform:'scaleX(0)'},{transform:'none'}],480,{delay:260+i*120}));mover($('.exer'),[{transform:'translateY(30px)',opacity:0},{transform:'none',opacity:1}],380);
  $('#fimt').onclick=()=>resta?telaTreino():ir('#/memorizar')}

/* completar palavras */
const embaralhar=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const VAZIAS=new Set('que para com por dos das nos nas aos uma uns umas seu sua seus suas pelo pela pelos pelas como mas mais este esta isto esse essa isso ele ela eles elas lhe lhes vos nos foi sao nao sem sob porque quando entao'.split(' '));
const pedacos=r=>puro(textoRef(r,x=>x)).split(/\s+/).map(t=>{const m=t.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);return{a:m[1],p:m[2],z:m[3]}});
const igual=(a,b)=>a.toLocaleLowerCase('pt-BR')===b.toLocaleLowerCase('pt-BR');
function lacunas(ps,n){const todas=ps.map((x,i)=>i).filter(i=>ps[i].p),fortes=todas.filter(i=>ps[i].p.length>2&&!VAZIAS.has(semAcento(ps[i].p))),q=Math.max(1,Math.min(Math.round(todas.length*[0,.22,.42,.68][n]),[0,8,14,24][n]));
  const f=embaralhar([...fortes]),o=embaralhar(todas.filter(i=>!fortes.includes(i)));return[...f,...o].slice(0,q).sort((a,b)=>a-b)}
const caixa=(t,i,c='')=>`<span class="lac ${c}" data-i="${i}" style="width:${Math.max(1.7,[...t].length*.54+.5).toFixed(2)}em"></span>`;
const junta=(x,i)=>`<span class="jt">${esc(x.a)}${caixa(x.p,i)}${esc(x.z)}</span>`; // a pontuação não se separa da palavra
// evita que um toque duplo acerte o botão que acabou de aparecer no mesmo lugar
const segurar=(e,ms=320)=>{e.inert=true;setTimeout(()=>{e.inert=false},ms)};
function verLacuna(e){const c=$('.corre'),a=e.getBoundingClientRect(),b=c.getBoundingClientRect();if(a.bottom>b.bottom-30||a.top<b.top+10)c.scrollTo({top:c.scrollTop+a.top-b.top-c.clientHeight*.35,behavior:calmo.matches?'auto':'smooth'})}
function exCompletar(e,it,m){
  const ps=pedacos(it.r),nivel=Math.min(m.n,3),gs=lacunas(ps,nivel),{l,c}=lerRef(it.r);let k=0,falhas=0;
  const pint=com=>ps.map((x,i)=>com&&gs.includes(i)?junta(x,i):esc(x.a+x.p+x.z)).join(' ');
  const inicio=nivel===1&&!it.rep;
  e.innerHTML=`<div class="corre"><h2>${nomeRef(it.r)}</h2><p class="b texto-ex">${pint(!inicio)}</p></div><div class="pe-treino">${inicio?'<p>Leia devagar, em voz alta, duas vezes.</p><button class="bot" id="comeca">Esconder palavras</button>':''}</div>`;
  const jogo=()=>{
    // as próximas palavras ficam à mão; a partir da segunda etapa entram duas que não são do versículo
    const doTexto=new Set(ps.map(x=>x.p.toLocaleLowerCase('pt-BR'))),fora=nivel>1?embaralhar([...new Set(BIBLIA.b[l][c-1].flatMap(t=>puro(t).match(/\p{L}{4,}/gu)||[]).map(x=>x.toLocaleLowerCase('pt-BR')))].filter(x=>!doTexto.has(x)&&!VAZIAS.has(semAcento(x)))).slice(0,2):[];
    let prox=Math.min(gs.length,nivel>1?4:5);const banco=embaralhar([...gs.slice(0,prox).map(i=>ps[i].p),...fora]);
    $('.pe-treino').innerHTML=`<div class="banco">${banco.map(p=>`<button class="pil b">${esc(p)}</button>`).join('')}</div><button class="pil claro-t" id="mostra">Mostrar esta palavra</button>`;
    const atual=()=>{document.querySelectorAll('.lac.vez').forEach(x=>x.classList.remove('vez'));const g=$(`.lac[data-i="${gs[k]}"]`);if(g){g.classList.add('vez');verLacuna(g)}};
    const preencher=(b,ajuda)=>{const i=gs[k],g=$(`.lac[data-i="${i}"]`),de=b.getBoundingClientRect(),s=document.createElement('span');s.className='feita'+(ajuda?' ajuda':'');s.textContent=ps[i].p;g.replaceWith(s);const pa=s.getBoundingClientRect();
      ajuda?mover(s,[{opacity:0},{opacity:1}],400):mover(s,[{transform:`translate(${de.left+de.width/2-pa.left-pa.width/2}px,${de.top+de.height/2-pa.top-pa.height/2}px)`},{transform:'none'}],360);
      if(prox<gs.length){b.textContent=ps[gs[prox++]].p;pular(b,.5)}else{b.disabled=true;b.classList.add('usada')}
      k++;if(k===gs.length)return concluir(falhas<=(gs.length<4?0:Math.max(1,Math.floor(gs.length*.25))));atual()};
    $('.banco').onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled||k>=gs.length)return;if(igual(b.textContent,ps[gs[k]].p)){vibrar(6);preencher(b)}else{falhas++;tremer(b);mover($('.lac.vez'),[{backgroundColor:'var(--hoje)'},{}],500)}};
    $('#mostra').onclick=()=>{if(k>=gs.length)return;falhas++;const b=[...$('.banco').children].find(x=>!x.disabled&&igual(x.textContent,ps[gs[k]].p));preencher(b,true)};
    atual();onda($('.banco').children,0,200,.7)};
  if(inicio)$('#comeca').onclick=()=>{$('.texto-ex').innerHTML=pint(true);document.querySelectorAll('.lac').forEach((x,i)=>mover(x,[{transform:'scaleX(0)'},{transform:'none'}],380,{delay:i*40}));jogo()};else jogo()}

/* onde está escrito? */
function opcoesRef(r){const{l,c,v,w}=lerRef(r),ja=new Set([r]),t=textoRef(r),sai=[],q=n=>Math.random()*n|0,poe=(a,b,d)=>{const f=Math.min(VERSOS[a][b-1],d+w-v),x=fazRef(a,b,d,f);if(sai.length<3&&!ja.has(x)&&textoRef(x)&&textoRef(x)!==t){ja.add(x);sai.push(x)}};
  // uma do mesmo livro, uma das que a pessoa também está decorando e o resto de livros vizinhos
  for(let i=0;i<20&&sai.length<1;i++){const b=1+q(VERSOS[l].length);poe(l,b,1+q(VERSOS[l][b-1]))}
  const m=embaralhar(Object.keys(D.mem).filter(x=>!ja.has(x)))[0];if(m){const y=lerRef(m);poe(y.l,y.c,y.v)}
  const[,,a,z]=SECOES[secaoDe(l)];for(let i=0;i<80&&sai.length<3;i++){const b=a+q(z-a),d=1+q(VERSOS[b].length);poe(b,d,1+q(VERSOS[b][d-1]))}
  return embaralhar([r,...sai])}
function exReferencia(e,it){const os=opcoesRef(it.r);
  e.innerHTML=`<div class="corre"><h2>Onde está escrito?</h2><p class="b texto-ex">${textoRef(it.r)}</p></div><div class="opcoes">${os.map(r=>`<button class="opc" data-r="${r}"><span>${nomeRef(r)}</span></button>`).join('')}</div><div class="pe-treino guarda-lugar"></div>`;
  $('.opcoes').onclick=ev=>{const b=ev.target.closest('.opc');if(!b||$('.opcoes').dataset.fim)return;$('.opcoes').dataset.fim=1;const certo=b.dataset.r===it.r;
    $('.opcoes').querySelectorAll('.opc').forEach(x=>{x.disabled=true;if(x.dataset.r===it.r){x.classList.add('certa');x.insertAdjacentHTML('beforeend',I('ok',20));pular($('svg',x),.3)}else x.classList.add(x===b?'errada':'longe')});if(!certo)tremer(b);
    concluir(certo,certo?'':`É ${nomeRef(it.r)}.`)}}

/* de cabeça */
function exCabeca(e,it){const ps=pedacos(it.r);
  e.innerHTML=`<div class="corre"><h2>${nomeRef(it.r)}</h2><p class="b texto-ex oculto">${ps.map((x,i)=>x.p?junta(x,i):esc(x.a+x.z)).join(' ')}</p></div><div class="pe-treino"><p>Diga em voz alta e depois confira.</p><div class="dois"><button class="pil claro-t" id="pista">Dar uma pista</button><button class="bot" id="confere">Conferir</button></div></div>`;
  $('#pista').onclick=ev=>{ev.currentTarget.disabled=true;document.querySelectorAll('.lac').forEach((x,i)=>{x.textContent=[...ps[+x.dataset.i].p][0];mover(x,[{color:'transparent'},{}],260,{delay:Math.min(i*14,500)})})};
  $('#confere').onclick=()=>{$('.texto-ex').innerHTML=textoRef(it.r);$('.texto-ex').classList.remove('oculto');mover($('.texto-ex'),[{opacity:0},{opacity:1}],420);
    const pe=$('.pe-treino');pe.innerHTML='<p>Você lembrou?</p><div class="dois"><button class="pil claro-t" id="naol">Ainda não</button><button class="bot" id="siml">Lembrei tudo</button></div>';segurar(pe);mover(pe,[{transform:'translateY(20px)',opacity:0},{transform:'none',opacity:1}],320);
    $('#naol').onclick=()=>concluir(false);$('#siml').onclick=()=>concluir(true)}}
