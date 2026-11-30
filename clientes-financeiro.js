/* Mesma composição de indicadores da tela Valores Totais, filtrada por IDs do cliente.
 * Data e transportadora são do rastreio ativo; valores NÃO são lucro nem faturamento fiscal conciliado.
 */
(function(root){
"use strict";
const campos=[
 ["valor_notas","Total das notas fiscais"],
 ["fretes_embutidos","Fretes embutidos (cliente paga)"],
 ["total_fretes","Total dos fretes"],
 ["custo_nunes","Custo do frete Nunes"],
 ["custo_final","Custo final"],
 ["percentual_final","% Final"]
];
const meses=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto",
 "setembro","outubro","novembro","dezembro"];
function centavos(v){
 if(v===null||v===undefined||String(v).trim()==="")return null;
 const s=String(v).trim(),m=/^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(s);
 if(!m)return null;
 const n=Number(m[2])*100+Number((m[3]||"").padEnd(2,"0"));
 return Number.isSafeInteger(n)?(m[1]?-n:n):null;
}
function resumo(registros){
 const resposta={quantidade:registros.length};
 const fontes={
  valor_notas:"valor_nf",fretes_embutidos:"valor_frete_embutido",
  total_fretes:"valor_frete",custo_nunes:"custo_nunes",custo_final:"custo_final"
 };
 for(const [destino,origem] of Object.entries(fontes)){
  const lista=registros.map(x=>centavos(x[origem]));
  resposta[destino]=lista.length&&lista.every(x=>x!==null)?
    lista.reduce((a,b)=>a+b,0):null;
 }
 resposta.percentual_final=resposta.custo_final!==null&&resposta.valor_notas!==null&&resposta.valor_notas!==0?
   resposta.custo_final/resposta.valor_notas:null;
 return resposta;
}
const validarData=d=>/^\d{4}-\d{2}-\d{2}$/.test(String(d||""))?String(d):"";
function grupos(registros,modo="mes"){
 if(!["ano","mes","transportadora"].includes(modo))throw Error("Modo de visualização inválido");
 const buckets=new Map();
 for(const r of registros){
  const data=validarData(r.data_envio);
  if(!data)continue;
  const ano=+data.slice(0,4),mes=+data.slice(5,7);
  if(mes<1||mes>12)continue;
  const transporte=String(r.transportadora||"Não informada").trim()||"Não informada";
  const chave=modo==="ano"?String(ano):modo==="mes"?ano+"-"+String(mes).padStart(2,"0"):transporte;
  const rotulo=modo==="ano"?String(ano):modo==="mes"?meses[mes-1]+" de "+ano:transporte;
  if(!buckets.has(chave))buckets.set(chave,{chave,rotulo,linhas:[]});
  buckets.get(chave).linhas.push(r);
 }
 const saida=[...buckets.values()];
 saida.sort((a,b)=>modo==="transportadora"?a.rotulo.localeCompare(b.rotulo,"pt-BR"):
  b.chave.localeCompare(a.chave,"pt-BR"));
 return saida.map(g=>({...g,...resumo(g.linhas)}));
}
function corPercentual(valor){
 const n=Number(valor);
 if(valor==null||!Number.isFinite(n)||n<0||n>1)return "";
 return n>0.045?"alto":n>0.04?"medio":"baixo";
}
const moedaCentavos=v=>v===null||!Number.isSafeInteger(v)?"—":
 new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(v/100);
const percentual=v=>v===null||!Number.isFinite(v)?"—":
 new Intl.NumberFormat("pt-BR",{maximumFractionDigits:2}).format(v*100)+"%";
const api=Object.freeze({campos,meses,centavos,resumo,grupos,corPercentual,moedaCentavos,percentual});
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(root)root.PMobileClientesFrete=api;
})(typeof window!=="undefined"?window:null);
