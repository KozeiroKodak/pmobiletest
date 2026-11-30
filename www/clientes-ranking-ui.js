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
 const reais=c=>Number.isSafeInteger(c)?
   new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(c/100):"—";
 const percentual=v=>typeof v==="number"&&Number.isFinite(v)?
   new Intl.NumberFormat("pt-BR",{minimumFractionDigits:0,maximumFractionDigits:2}).format(v*100)+"%":"—";
 function notaFinanceira(n){
   const avisos=[];
   if(n.operacional)avisos.push("Identificador operacional E/P/R: não somado ao subtotal.");
   if(n.numeroInvalido)avisos.push("Identificador de NF inválido: não somado ao subtotal.");
   if(n.conflitoValor)avisos.push("Valores da NF divergentes: excluída do subtotal até conferência.");
   if(n.valorCentavos===null&&!n.conflitoValor)avisos.push("Valor da NF não informado.");
   if(n.valorCentavos!==null&&n.valorCentavos<=0)avisos.push("Valor não positivo: não somado.");
   if(n.conflitoFrete)avisos.push("Fretes divergentes para a mesma NF.");
   if(n.conflitoEmbutido)avisos.push("Fretes embutidos divergentes para a mesma NF.");
   if(n.conflitoIndice)avisos.push("Índices de custo divergentes para a mesma NF.");
   const valores=n.conflitoValor?
     '<p class="clientes-financeiro-conflito">Valores encontrados: '+
     n.valoresOriginais.map(reais).map(html).join(" / ")+"</p>":"";
   return '<li class="clientes-financeiro-nf">'+
     '<div class="clientes-financeiro-nf-titulo"><strong>NF '+html(n.nota)+'</strong>'+
     '<span>Envio: '+html(dataBR(n.data))+'</span></div>'+
     '<dl class="clientes-financeiro-campos">'+
     '<div><dt>Valor da NF</dt><dd>'+html(n.conflitoValor?"Divergente":reais(n.valorCentavos))+'</dd></div>'+
     '<div><dt>Frete transporte</dt><dd>'+html(n.conflitoFrete?"Divergente":reais(n.freteCentavos))+'</dd></div>'+
     '<div><dt>Frete embutido</dt><dd>'+html(n.conflitoEmbutido?"Divergente":reais(n.embutidoCentavos))+'</dd></div>'+
     '<div><dt>Índice custo/NF</dt><dd>'+html(n.conflitoIndice?"Divergente":percentual(n.indiceCusto))+'</dd></div></dl>'+
     valores+(avisos.length?'<p class="clientes-financeiro-aviso">'+avisos.map(html).join(" ")+"</p>":"")+
     "</li>";
 }
 function criarLinha(cliente,i){
   const data=cliente.ultimoEnvio?dataBR(cliente.ultimoEnvio):"Não informada";
   const f=cliente.financeiro||{};
   const alertas=[
     f.notasComConflito?f.notasComConflito+" NF(s) com valores divergentes":null,
     f.notasOperacionais?f.notasOperacionais+" identificação(ões) E/P/R":null,
     f.notasSemValor?f.notasSemValor+" NF(s) sem valor válido":null,
     f.notasNumeroInvalido?f.notasNumeroInvalido+" NF(s) sem número válido":null
   ].filter(Boolean);
   const resumo='<div class="clientes-financeiro-resumo">'+
     '<div><small>Subtotal de NFs sem divergência</small><strong>'+html(reais(f.subtotalCentavos))+'</strong></div>'+
     '<div><small>Notas incluídas</small><strong>'+Number(f.notasIncluidas||0).toLocaleString("pt-BR")+
     " de "+cliente.quantidade.toLocaleString("pt-BR")+'</strong></div></div>';
   const notaLista=arr=>'<ul class="clientes-financeiro-notas">'+arr.map(notaFinanceira).join("")+"</ul>";
   const notas=notaLista(cliente.notas.slice(0,8));
   const extras=cliente.notas.length>8?
     '<details class="clientes-financeiro-mais"><summary>Ver outras '+(cliente.notas.length-8)+
     ' NF(s)</summary>'+notaLista(cliente.notas.slice(8))+"</details>":"";
   return '<article class="clientes-ranking-linha">'+
     '<div class="clientes-ranking-cabecalho"><span class="clientes-ranking-posicao">'+(i+1)+'º</span>'+
     '<div class="clientes-ranking-identidade"><strong>'+html(cliente.cliente)+'</strong>'+
     '<small>'+html(cliente.cidade)+(cliente.variacoes>1?' · '+cliente.variacoes+' grafias confirmadas/normalizadas':'')+'</small></div>'+
     '<div class="clientes-ranking-contagem"><strong>'+cliente.quantidade.toLocaleString("pt-BR")+'</strong><small>NFs distintas</small></div></div>'+
     '<div class="clientes-ranking-ultima"><span>Último envio: <strong>'+data+'</strong></span>'+
     '<span>NF: <strong>'+html(cliente.ultimaNF||"—")+'</strong></span></div>'+
     '<details class="clientes-ranking-detalhe"><summary>Informações financeiras das NFs</summary>'+
     resumo+(alertas.length?'<p class="clientes-financeiro-aviso">'+alertas.map(html).join(" · ")+"</p>":"")+
     '<p class="clientes-financeiro-nota">Subtotal estimado dos valores de NF, sem duplicar registros idênticos. '+
     'Exclui notas com valores conflitantes, números inválidos e identificadores operacionais E/P/R. '+
     'Fretes são exibidos separadamente e não adicionados ao subtotal. Não equivale ao faturamento fiscal confirmado.</p>'+
     notas+extras+'</details></article>';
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
