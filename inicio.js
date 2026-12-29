let telaAtual=null;
function rota(){
  const p=location.hash.slice(2).split('/');fecharFolha();$('#palco').scrollTop=0;
  const de=telaAtual,para=['ler','livros','calendario','progresso','temas','tema','pregar','memorizar','treino'].includes(p[0])?p[0]:'hoje',foto=fotografar();
  if(p[0]==='ler'){const l=+p[1],c=+p[2],v=+p[3]||0;if(VERSOS[l]?.[c-1]&&v>=0&&v<=VERSOS[l][c-1]){fecharLeitor();fecharPregar();fecharTreino();abrirLeitor(l,c,v);telaAtual='ler';return trocarTela(de,'ler',foto)}return ir('#/livros')}
  fecharLeitor();fecharPregar();fecharTreino();aparencia();
  ({livros:telaLivros,calendario:telaCalendario,progresso:telaProgresso,temas:telaTemas,tema:telaTema,pregar:telaPregar,memorizar:telaMemorizar,treino:telaTreino}[para]||telaHoje)(...(['tema','pregar','treino'].includes(para)?[p[1]]:[]));telaAtual=para;trocarTela(de,para,foto);
}
addEventListener('hashchange',rota);
let diaAberto=hoje();
document.addEventListener('visibilitychange',()=>{if(document.hidden){soltarTela();salvar();return}
  antes=Date.now();dia();salvar();if(L||PREGA)prenderTela();else if(!TREINO&&hoje()!==diaAberto){mes=null;diaSel=null;rota()}diaAberto=hoje()});
addEventListener('pagehide',salvar);
dia();salvar();rota();
navigator.storage?.persist?.();
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
