// Dados do leitor: ficam só neste aparelho.
const META=900,PPM=180; // 15 minutos; palavras por minuto numa leitura calma
const CHAVE='myble.v1';
// nome antigo do app: traz o progresso que já existia
try{const a=localStorage.getItem('vereda.v1');if(a){if(!localStorage.getItem(CHAVE))localStorage.setItem(CHAVE,a);localStorage.removeItem('vereda.v1')}}catch(e){}
const PADRAO={v:1,dias:{},lidos:{},vistos:{},marcas:{},pos:null,ritmo:4,dica:0,temas:[],mem:{},cfg:{modo:'v',tam:33,papel:'papel',luz:0,descanso:true,pulpito:34}};
let D=(()=>{try{const g=JSON.parse(localStorage.getItem(CHAVE)||'{}');return{...structuredClone(PADRAO),...g,cfg:{...PADRAO.cfg,...(g.cfg||{})}}}catch(e){return structuredClone(PADRAO)}})();
let avisouErro=false;
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(D))}catch(e){if(!avisouErro){avisouErro=true;avisar('Não consegui guardar seu progresso. Veja se o navegador está em modo anônimo.')}}}

const SECOES=[['Lei','areia',0,5],['História','damasco',5,17],['Poesia','manteiga',17,22],['Profetas','lilas',22,39],['Evangelhos e Atos','agua',39,44],['Cartas','barro',44,65],['Apocalipse','brasa',65,66]];
const secaoDe=l=>SECOES.findIndex(s=>l>=s[2]&&l<s[3]);
const nomeCap=(l,c)=>(l===18?'Salmo':NOMES[l])+' '+c;
const chave=(l,c)=>l+'.'+c;
const TOTAL=VERSOS.reduce((a,b)=>a+b.length,0);
const lidosDe=l=>VERSOS[l].reduce((a,_,i)=>a+(D.lidos[chave(l,i+1)]?1:0),0);
const lidosTotal=()=>Object.keys(D.lidos).length;
const minutosFaltando=()=>{let p=0;PALAVRAS.forEach((b,l)=>b.forEach((n,i)=>{if(!D.lidos[chave(l,i+1)])p+=n}));return p/PPM};

const dois=n=>String(n).padStart(2,'0');
const diaDe=d=>d.getFullYear()+'-'+dois(d.getMonth()+1)+'-'+dois(d.getDate());
const hoje=()=>diaDe(new Date());
const somaDias=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);return x};
function dia(k=hoje()){return D.dias[k]||(D.dias[k]={s:0,c:[]})}
const contou=k=>(D.dias[k]?.s||0)>=META;
function seguidos(){let d=new Date(),n=0;if(!contou(diaDe(d)))d=somaDias(d,-1);while(contou(diaDe(d))){n++;d=somaDias(d,-1)}return n}
function recorde(){let m=0,n=0,ant=null;for(const k of Object.keys(D.dias).filter(contou).sort()){const[a,b,c]=k.split('-').map(Number),d=new Date(a,b-1,c);n=ant&&diaDe(somaDias(ant,1))===k?n+1:1;ant=d;m=Math.max(m,n)}return m}

function marcarLido(l,c,v,noDia){const k=chave(l,c);if(v){if(!D.lidos[k])D.lidos[k]=hoje();delete D.vistos[k];if(noDia&&!dia().c.includes(k))dia().c.push(k)}else delete D.lidos[k];salvar()}
// O capítulo conta quando você passou com calma por quase todos os versículos e chegou ao último.
function verVersos(l,c,lista){
  const k=chave(l,c),n=VERSOS[l][c-1],s=new Set(D.vistos[k]||[]);lista.forEach(v=>s.add(v));
  if(s.has(n)&&s.size>=n*.9){const novo=!dia().c.includes(k),antes=lidosTotal();marcarLido(l,c,true,true);if(novo)avisar(nomeCap(l,c)+' lido'+(antes<TOTAL&&lidosTotal()===TOTAL?'. Você leu a Bíblia inteira!':''));return true}
  D.vistos[k]=[...s];salvar();return false}

// "João 13 e 14, Salmo 23"
function listaCaps(cs){const g=new Map();cs.forEach(k=>{const[l,c]=k.split('.').map(Number);g.has(l)?g.get(l).push(c):g.set(l,[c])});
  return[...g].map(([l,c])=>{c.sort((a,b)=>a-b);const t=c.length>3&&c[c.length-1]-c[0]===c.length-1?c[0]+' a '+c[c.length-1]:c.length>1?c.slice(0,-1).join(', ')+' e '+c[c.length-1]:c[0];return(l===18&&c.length===1?'Salmo':NOMES[l])+' '+t}).join(', ')}

let BIBLIA=null;
let esperaBiblia=null;
const carregar=()=>esperaBiblia||(esperaBiblia=fetch('biblia.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(j=>BIBLIA=j).catch(e=>{esperaBiblia=null;throw e}));
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const html=t=>esc(t).replace(/\[/g,'<i>').replace(/\]/g,'</i>'); // itálico = palavra acrescentada pelos tradutores
const puro=t=>t.replace(/[[\]]/g,'');
const semAcento=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

let tAviso;function avisar(t,ms=2600,acao){const a=document.getElementById('aviso');a.textContent=t;a.classList.toggle('com',!!acao);if(acao){const b=document.createElement('button');b.textContent=acao[0];b.onclick=()=>{a.classList.remove('on');acao[1]()};a.append(b)}a.classList.add('on');clearTimeout(tAviso);tAviso=setTimeout(()=>a.classList.remove('on'),ms)}
