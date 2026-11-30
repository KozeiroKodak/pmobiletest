/* UI Ranking de Clientes — somente leitura de dados já recebidos do rastreio. */
(function(){
 "use strict";
 const Analise=window.PMobileClientesRanking;
 if(!Analise)throw Error("Módulo de ranking de clientes indisponível.");
 const $=id=>document.getElementById(id);
 const html=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const dataBR=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"Não informada";
 const hoje=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
 const estado={linhas:[],decisoes:new Map(),pagina:30,aba:"conferencia",pronto:false,ultimoResultado:null};
 function trocar(nome){
   if(nome!=="ranking"&&nome!=="conferencia")return;
   estado.aba=nome;
   const ranking=$("clientesRankingPainel"),auditoria=$("clientesConferencia");
   if(ranking)ranking.hidden=nome!=="ranking";
   if(auditoria)auditoria.hidden=nome!=="conferencia";
   for(const btn of document.querySelectorAll("[data-clientes-tab]")){
     btn.setAttribute("aria-selected",String(btn.dataset.clientesTab===nome));
     btn.classList.toggle("ativo",btn.dataset.clientesTab===nome);
   }
   if(nome==="ranking")desenhar();
 }
 function preencherCidades(resultado){
   const el=$("clientesRankingCidade");if(!el)return;
   const atual=el.value;
   const nomes=new Map();
   for(const c of resultado.clientes)if(!nomes.has(c.cidadeChave))nomes.set(c.cidadeChave,c.cidade);
   el.replaceChildren(new Option("Todas as cidades / regiões",""));
   for(const [chave,nome] of [...nomes].sort((a,b)=>a[1].localeCompare(b[1],"pt-BR")))el.add(new Option(nome,chave));
   el.value=nomes.has(atual)?atual:"";
 }
 function criarLinha(cliente,i){
   const data=cliente.ultimoEnvio?dataBR(cliente.ultimoEnvio):"Não informada";
   return '<article class="clientes-ranking-linha">'+
     '<div class="clientes-ranking-cabecalho"><span class="clientes-ranking-posicao">'+(i+1)+'º</span>'+
     '<div class="clientes-ranking-identidade"><strong>'+html(cliente.cliente)+'</strong>'+
     '<small>'+html(cliente.cidade)+(cliente.variacoes>1?' · '+cliente.variacoes+' grafias confirmadas/normalizadas':'')+'</small></div>'+
     '<div class="clientes-ranking-contagem"><strong>'+cliente.quantidade.toLocaleString("pt-BR")+'</strong>'+
     '<small>NFs distintas</small></div></div>'+
     '<div class="clientes-ranking-ultima"><span>Último envio: <strong>'+data+'</strong></span>'+
     '<span>NF: <strong>'+html(cliente.ultimaNF||"—")+'</strong></span></div>'+
     '<details class="clientes-ranking-detalhe" data-fin-index="'+i+'">'+
     '<summary>Informações financeiras das NFs</summary>'+
     '<div class="clientes-vt-painel" aria-live="polite">'+
     'Abra para consultar os valores do cliente por ano, mês e transportadora.</div>'+
     '</details></article>';
 }
 function desenhar(reconstituirCidades=false){
   const status=$("clientesRankingStatus"),lista=$("clientesRankingResultados"),
     resumo=$("clientesRankingResumo"),mais=$("clientesRankingMais");
   if(!lista)return;
   if(!estado.pronto){
     if(status)status.textContent="Os registros serão carregados ao abrir Clientes.";
     lista.replaceChildren();if(mais)mais.hidden=true;return;
   }
   const parametros={periodo:$("clientesRankingPeriodo")?.value||"todos",
     cidade:$("clientesRankingCidade")?.value||"",busca:$("clientesRankingBusca")?.value||"",
     ordem:$("clientesRankingOrdem")?.value||"quantidade",hoje:hoje()};
   try{
     if(reconstituirCidades){
       const inicial=Analise.calcular(estado.linhas,estado.decisoes,{periodo:parametros.periodo,hoje:parametros.hoje});
       preencherCidades(inicial);
       parametros.cidade=$("clientesRankingCidade")?.value||"";
     }
     const r=Analise.calcular(estado.linhas,estado.decisoes,parametros);
     estado.ultimoResultado=r;
     if(status)status.textContent="Ranking baseado nas NFs registradas no rastreio. Data apresentada = envio, não venda ou emissão fiscal.";
     if(resumo)resumo.textContent=r.clientes.length.toLocaleString("pt-BR")+" cliente(s)/localidade(s) · "+
       r.clientes.reduce((s,c)=>s+c.quantidade,0).toLocaleString("pt-BR")+" NF(s) distintas neste filtro.";
     const visiveis=r.clientes.slice(0,estado.pagina);
     lista.innerHTML=visiveis.map((c,i)=>criarLinha(c,i)).join("")||
       '<div class="clientes-vazio">Nenhuma NF encontrada com estes filtros.</div>';
     if(mais){mais.hidden=r.clientes.length<=estado.pagina;
       mais.textContent="Mostrar mais ("+(r.clientes.length-estado.pagina)+")";}
   }catch(e){if(status)status.textContent="Não foi possível calcular o ranking: "+(e.message||e);}
 }
 function iniciar(){
   const nave=$("clientesSubabas");
   if(!nave)return;
   nave.addEventListener("click",e=>{
     const btn=e.target.closest("[data-clientes-tab]");
     if(btn&&nave.contains(btn))trocar(btn.dataset.clientesTab);
   });
   for(const id of ["clientesRankingPeriodo","clientesRankingCidade","clientesRankingBusca","clientesRankingOrdem"]){
     const el=$(id);if(!el)continue;
     el.addEventListener(id==="clientesRankingBusca"?"input":"change",()=>{
       estado.pagina=30;desenhar(id==="clientesRankingPeriodo");
     });
   }
   $("clientesRankingResultados")?.addEventListener("toggle",e=>{
     const detalhe=e.target;
     if(!detalhe.matches?.("details.clientes-ranking-detalhe")||!detalhe.open)return;
     const i=Number(detalhe.dataset.finIndex),cliente=estado.ultimoResultado?.clientes?.[i];
     if(!Number.isSafeInteger(i)||!cliente)return;
     const painel=detalhe.querySelector(".clientes-vt-painel");
     window.PMobileClientesFreteUI?.abrir(painel,cliente.ids);
   },true);
   $("clientesRankingMais")?.addEventListener("click",()=>{estado.pagina+=30;desenhar();});
   trocar("conferencia");
 }
 window.addEventListener("pmobile:clientes-dados",e=>{
   estado.linhas=Array.isArray(e.detail?.linhas)?e.detail.linhas:[];
   estado.decisoes=e.detail?.decisoes instanceof Map?new Map(e.detail.decisoes):new Map();
   estado.pronto=Boolean(e.detail?.pronto);
   estado.pagina=30;
   if(estado.aba==="ranking")desenhar(true);
 });
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);
 else iniciar();
})();
