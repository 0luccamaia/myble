let telaAtual=null;
function rota(){
  const p=location.hash.slice(2).split('/');fecharFolha();
  const de=telaAtual,para=['ler','livros','calendario','progresso'].includes(p[0])?p[0]:'hoje',foto=fotografar();
  if(p[0]==='ler'){const l=+p[1],c=+p[2],v=+p[3]||0;if(VERSOS[l]?.[c-1]&&v>=0&&v<=VERSOS[l][c-1]){fecharLeitor();abrirLeitor(l,c,v);telaAtual='ler';return trocarTela(de,'ler',foto)}return ir('#/livros')}
  fecharLeitor();aparencia();
  ({livros:telaLivros,calendario:telaCalendario,progresso:telaProgresso}[para]||telaHoje)();telaAtual=para;trocarTela(de,para,foto);
}
addEventListener('hashchange',rota);
let diaAberto=hoje();
document.addEventListener('visibilitychange',()=>{if(document.hidden){soltarTela();salvar();return}
  antes=Date.now();dia();salvar();if(L)prenderTela();else if(hoje()!==diaAberto){mes=null;diaSel=null;rota()}diaAberto=hoje()});
addEventListener('pagehide',salvar);
dia();salvar();rota();
navigator.storage?.persist?.();
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
