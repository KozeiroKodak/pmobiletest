/* Visualização financeira de Clientes: espelha Valores Totais por Ano, Mês e Transportadora.
 * Busca sob demanda apenas os lançamentos ativos e autorizados do cliente selecionado.
 */
(function(){
"use strict";
const F=window.PMobileClientesFrete;
if(!F)throw Error("Módulo financeiro de Clientes não carregado");
const escapar=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cache=new Map(),vinculos=new WeakMap();
function sessao(){
 const u=window.usuarioPmobileAtual,c=window.credencialPmobileAtual;
 if(!u||u.nivel!=="ADMIN"||!u.usuario||!c||!window.clienteSupabase)
  throw Error("Acesso administrativo ao Supabase indisponível.");
 return {p_usuario:u.usuario,p_credencial:c};
}
function cartoes(v){
 return '<div class="clientes-vt-grade">'+F.campos.map(([key,rotulo])=>{
  const cor=key==="percentual_final"?F.corPercentual(v.percentual_final):"";
  const valor=key==="percentual_final"?F.percentual(v[key]):F.moedaCentavos(v[key]);
  return '<div class="clientes-vt-cartao'+(key==="custo_final"?" destaque":"")+
   (key==="percentual_final"?" porcentagem "+cor:"")+'">'+
   '<div class="clientes-vt-legenda">'+escapar(rotulo)+'</div>'+
   '<strong>'+escapar(valor)+'</strong></div>';
 }).join("")+"</div>";
}
function repetidas(linhas){
 const vistos=new Set();let repeticoes=0;
 for(const r of linhas){
  const chave=String(r.notas_fiscais??"").trim().toUpperCase();
  if(!chave)continue;
  if(vistos.has(chave))repeticoes++;else vistos.add(chave);
 }
 return repeticoes;
}
function mostrarModo(painel,modo){
 const dados=vinculos.get(painel);
 if(!dados||!["ano","mes","transportadora"].includes(modo))return;
 dados.modo=modo;
 for(const botao of painel.querySelectorAll("[data-pm-fin-modo]")){
  const ativo=botao.dataset.pmFinModo===modo;
  botao.classList.toggle("ativo",ativo);
  botao.setAttribute("aria-pressed",String(ativo));
 }
 const secao=painel.querySelector(".clientes-vt-conteudo");
 if(!secao)return;
 const grupos=F.grupos(dados.linhas,modo);
 const titulo=modo==="ano"?"Valores por ano":modo==="mes"?"Valores por mês":"Valores por transportadora";
 secao.innerHTML='<h4>'+titulo+'</h4>'+
  (grupos.length?grupos.map((g,i)=>{
   return '<details class="clientes-vt-periodo"'+(i===0?' open':'')+'><summary>'+
    escapar(g.rotulo)+' · '+g.quantidade.toLocaleString("pt-BR")+
    ' lançamentos</summary>'+cartoes(g)+'</details>';
  }).join(""):'<p>Nenhum lançamento disponível para este agrupamento.</p>');
}
function montar(painel,linhas){
 vinculos.set(painel,{linhas,modo:"mes"});
 const total=F.resumo(linhas),repeticoes=repetidas(linhas);
 painel.innerHTML='<div class="clientes-vt-resumo">'+cartoes(total)+'</div>'+
  '<div class="clientes-vt-legenda-secao">VISUALIZAR POR</div>'+
  '<div class="clientes-vt-botoes" role="group" aria-label="Visualizar valores do cliente por">'+
  ['ano','mes','transportadora'].map(m=>'<button type="button" data-pm-fin-modo="'+m+'">'+
    (m==="ano"?"Ano":m==="mes"?"Mês":"Transportadora")+'</button>').join("")+'</div>'+
  '<div class="clientes-vt-conteudo"></div>'+
  '<p class="clientes-vt-aviso">Mesmos indicadores e critérios da área Valores Totais: '+
  'lançamentos ativos do Rastreio por cliente. Custo final e % Final não significam lucro. '+
  'Não equivale ao faturamento fiscal conciliado.'+
  (repeticoes?' Atenção: '+repeticoes+' ocorrência(s) com número de NF repetido(s) neste cliente.':'')+
  '</p>';
 mostrarModo(painel,"mes");
}
async function abrir(painel,ids){
 if(!painel||!Array.isArray(ids))return;
 if(vinculos.has(painel))return;
 const validos=[...new Set(ids.filter(x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)))];
 if(validos.length===0){painel.textContent="Não há IDs de rastreio disponíveis para este cliente.";return;}
 if(validos.length>2000){painel.textContent="Este cliente possui mais de 2.000 lançamentos. Restrinja o período antes de consultar.";return;}
 const chave=validos.slice().sort().join("|");
 try{
  const auth=sessao();
  painel.textContent="Carregando indicadores financeiros do Supabase...";
  let linhas=cache.get(chave);
  if(!linhas){
   const resposta=await window.clienteSupabase.rpc("pmobile_clientes_financeiro_detalhe",{
    ...auth,p_ids:validos
   });
   if(resposta.error)throw resposta.error;
   if(!Array.isArray(resposta.data))throw Error("Formato inesperado dos indicadores financeiros");
   linhas=resposta.data;
   if(cache.size>24)cache.clear();
   cache.set(chave,linhas);
  }
  if(!painel.isConnected)return;
  if(!linhas.length){painel.textContent="Nenhum lançamento financeiro ativo encontrado para este cliente.";return;}
  montar(painel,linhas);
 }catch(e){if(painel.isConnected)painel.textContent="Não foi possível carregar informações financeiras: "+(e.message||e);}
}
document.addEventListener("click",event=>{
 const botao=event.target.closest("[data-pm-fin-modo]");
 if(!botao)return;
 const painel=botao.closest(".clientes-vt-painel");
 if(painel)mostrarModo(painel,botao.dataset.pmFinModo);
});
window.addEventListener("pmobile:sessao-alterada",()=>cache.clear());
window.PMobileClientesFreteUI=Object.freeze({abrir});
})();
