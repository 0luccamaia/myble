// Movimento: todo toque responde na hora e mostra o que mudou. Nada aqui atrasa a ação.
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
const SAI='cubic-bezier(.22,1,.36,1)',MOLA='cubic-bezier(.34,1.56,.64,1)',VAI='cubic-bezier(.4,0,.2,1)';
const mover=(e,q,ms=300,o={})=>{if(!e||calmo.matches||!e.animate)return null;return e.animate(q,{duration:ms,easing:SAI,fill:'backwards',...o})};
const pular=(e,de=.72,ms=380,o)=>mover(e,[{transform:`scale(${de})`},{transform:'none'}],ms,{easing:MOLA,...o});
const onda=(es,ini=0,total=260,de=.6)=>{const a=[...es],p=Math.min(16,total/Math.max(1,a.length));a.forEach((e,i)=>pular(e,de,320,{delay:Math.abs(i-ini)*p}))};
const rolar=(e,d)=>mover(e,[{transform:`translateY(${d*.32}em)`,opacity:0},{transform:'none',opacity:1}],320);
const tremer=e=>{vibrar(14);mover(e,[0,-9,8,-6,4,0].map(x=>({transform:`translateX(${x}px)`})),360,{easing:'ease-out'})};
const vibrar=n=>{try{navigator.vibrate?.(n)}catch(e){}};

/* aperto: afunda ao encostar, volta com mola ao soltar */
const TOCAVEL='button:not(.veu):not(:disabled),a,label.lin';let apertado=null,desde=0;
const soltar=()=>{const e=apertado;if(!e)return;apertado=null;setTimeout(()=>e.classList.remove('aperta'),Math.max(0,90-(Date.now()-desde)))};
addEventListener('pointerdown',e=>{const t=e.target.closest?.(TOCAVEL);if(!t)return;soltar();apertado=t;desde=Date.now();t.classList.add('aperta')},{passive:true,capture:true});
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,soltar,{passive:true,capture:true}));

/* de onde veio o toque: a tela nova nasce do que foi tocado */
let gatilho=null;
const retrato=e=>{if(!e)return null;const p=document.getElementById('palco').getBoundingClientRect(),r=e.getBoundingClientRect();if(r.bottom<p.top+20||r.top>p.bottom-20||!r.width)return null;const c=getComputedStyle(e),k=e.dataset.cor;
  return{t:r.top-p.top,d:p.right-r.right,b:p.bottom-r.bottom,e:r.left-p.left,raio:k?14:Math.min(parseFloat(c.borderTopLeftRadius)||0,r.height/2),cor:k?`var(--${k})`:c.backgroundColor}};
addEventListener('click',e=>{const t=e.target.closest?.('.cart,.atalhos>a,[data-cap],.res,.pasta.frente,#pregar,#revisar');gatilho=t?{...retrato(t),quando:Date.now()}:null},true);

const NIVEL={hoje:0,livros:0,temas:0,memorizar:0,calendario:1,progresso:1,tema:1,treino:1,ler:2,pregar:2},ABAS=['hoje','livros','temas','memorizar'];
let limpar=null;
function fotografar(){const v=app.firstElementChild;if(!v||calmo.matches)return null;const s=[v,...v.querySelectorAll('.feed,.tela')].map(e=>[e,e.scrollTop]);return{v,s}}
function trocarTela(de,para,foto){
  limpar?.();if(!foto||!de)return;
  const vl=document.getElementById('velho'),cor=document.getElementById('cor'),g=gatilho&&Date.now()-gatilho.quando<700?gatilho:null;gatilho=null;
  vl.replaceChildren(foto.v);foto.s.forEach(([e,t])=>e.scrollTop=t);
  const as=[],fim=()=>{if(limpar!==fim)return;limpar=null;as.forEach(a=>a?.cancel());vl.replaceChildren();vl.style.zIndex='';cor.style.display='none'};limpar=fim;
  const corte=r=>`inset(${r.t}px ${r.d}px ${r.b}px ${r.e}px round ${r.raio}px)`,todo='inset(0px 0px 0px 0px round 0px)',a=NIVEL[de]??0,b=NIVEL[para]??0;
  if(de===para){vl.replaceChildren();as.push(mover(app,[{transform:'translateY(-26px)',opacity:0},{transform:'none',opacity:1}],320))}
  else if(b>a&&g?.cor){cor.style.display='block';cor.style.background=g.cor;
    as.push(mover(app,[{clipPath:corte(g)},{clipPath:todo}],420),mover(cor,[{clipPath:corte(g),opacity:1},{opacity:.0,offset:.55},{clipPath:todo,opacity:0}],420,{fill:'both'}),mover(vl,[{transform:'none'},{transform:'scale(.965)'}],420))}
  else if(b<a){vl.style.zIndex=3;const alvo=de==='ler'?(para==='livros'?`[data-cap="${D.pos?.c}"]`:'.pilha>.cart:last-child'):de==='tema'?'.pasta.frente':de==='pregar'?'#pregar':de==='treino'?'#revisar':`.atalhos>[href="#/${de}"]`,r=retrato(app.querySelector(alvo));
    if(r){cor.style.display='block';cor.style.background=r.cor;as.push(mover(vl,[{clipPath:todo,opacity:1},{opacity:1,offset:.7},{clipPath:corte(r),opacity:0}],360,{easing:VAI,fill:'both'}),mover(cor,[{clipPath:todo,opacity:0},{opacity:.9,offset:.8},{clipPath:corte(r),opacity:0}],360,{easing:VAI,fill:'both'}))}
    else as.push(mover(vl,[{transform:'none',opacity:1},{transform:'translateY(60px)',opacity:0}],260,{easing:VAI,fill:'both'}));
    as.push(mover(app,[{transform:'scale(.965)'},{transform:'none'}],360))}
  else if(a===b){const d=ABAS.indexOf(para)>ABAS.indexOf(de)?1:-1;as.push(mover(app,[{transform:`translateX(${d*100}%)`},{transform:'none'}],380),mover(vl,[{transform:'none'},{transform:`translateX(${-d*100}%)`}],380,{fill:'both'}))}
  else as.push(mover(app,[{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],320));
  Promise.allSettled(as.filter(Boolean).map(x=>x.finished)).then(fim);
}

/* folha: sobe, acompanha o dedo e desce */
function folhaEntra(f){mover(f.querySelector('.veu'),[{opacity:0},{opacity:1}],220);mover(f.querySelector('.sheet'),[{transform:'translateY(100%)'},{transform:'none'}],420)}
function folhaSai(f){
  if(calmo.matches){f.replaceChildren();return}
  const c=document.createElement('div');c.className='folha-sai';c.inert=true;const s=f.querySelector('.sheet'),y=s?.style.transform||'none',t=s?.scrollTop;c.append(...f.childNodes);document.body.append(c);if(s)s.scrollTop=t;
  mover(c.querySelector('.veu'),[{opacity:1},{opacity:0}],240,{fill:'both'});const a=mover(s,[{transform:y},{transform:'translateY(105%)'}],260,{easing:VAI,fill:'both'});a?a.finished.finally(()=>c.remove()):c.remove()}
function puxarFolha(f){const p=f.querySelector('.pux'),s=f.querySelector('.sheet');let y0=null,t0,dy=0;
  p.onpointerdown=e=>{y0=e.clientY;t0=Date.now();dy=0;p.setPointerCapture(e.pointerId)};
  p.onpointermove=e=>{if(y0===null)return;dy=e.clientY-y0;s.style.transform=`translateY(${dy>0?dy:dy/8}px)`};
  p.onpointerup=p.onpointercancel=()=>{if(y0===null)return;y0=null;if(dy>100||(dy>24&&dy/(Date.now()-t0)>.5))return fecharFolha();const de=s.style.transform;s.style.transform='';if(de)mover(s,[{transform:de},{transform:'none'}],380,{easing:MOLA})}}

/* marca-texto: corre linha por linha, como a caneta */
function riscar(e,on){if(!e)return;const ms=Math.min(900,260+e.textContent.length*4);
  if(on){e.classList.add('mk');mover(e,[{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],ms,{easing:'cubic-bezier(.45,.05,.4,1)'})}
  else{const a=mover(e,[{backgroundSize:'100% 100%'},{backgroundSize:'0% 100%'}],ms*.6,{easing:VAI,fill:'both'});if(!a)return e.classList.remove('mk');a.finished.then(()=>{if(!e.dataset.on)e.classList.remove('mk');a.cancel()},()=>{})}}
function contar(e,ate){if(calmo.matches||!Number.isFinite(ate)||ate<2)return;const t0=performance.now(),ms=650;(function q(t){const p=Math.min(1,(t-t0)/ms),v=Math.round(ate*(1-Math.pow(1-p,4)));if(!e.isConnected)return;e.textContent=v+'%';if(p<1)requestAnimationFrame(q);else e.textContent=ate+'%'})(t0)}
