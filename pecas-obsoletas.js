/* Núcleo isolado de Peças Obsoletas. Sem efeitos globais ou acesso ao banco. */
(function(root){
"use strict";
function parse(workbook,XLSX){
 const sheet=workbook.Sheets["ESTOQUE DETALHADO"];
 if(!sheet) throw new Error("Aba ESTOQUE DETALHADO ausente");
 const rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:null,raw:true});
 const headers=rows.shift()||[];
 const required=["Filial","Codigo","Ref.","Descricao","Marca","Estoque","Dias Parados","CONSUMO ANUAL"];
 const idx=Object.fromEntries(required.map(k=>[k,headers.indexOf(k)]));
 if(required.some(k=>idx[k]<0)) throw new Error("Colunas obrigatórias ausentes");
 const result=[];
 for(const [i,r] of rows.entries()){
  if(r[idx.Codigo]==null||String(r[idx.Codigo]).trim()==="") continue;
  const days=r[idx["Dias Parados"]], stock=r[idx.Estoque], annual=r[idx["CONSUMO ANUAL"]];
  if(r[idx.Filial]==null||![days,stock,annual].every(v=>typeof v==="number"&&Number.isFinite(v))||days<0) throw new Error("Linha "+(i+2)+" inválida");
  result.push({branch:String(r[idx.Filial]),code:String(r[idx.Codigo]),reference:String(r[idx["Ref."]]??""),description:String(r[idx.Descricao]??""),brand:String(r[idx.Marca]??""),stock,days,annual});
 }
 if(!result.length) throw new Error("Planilha sem registros");
 return result;
}
function filter(rows,{months=0,branch="",query=""}={}){
 if(!Number.isInteger(months)||months<0) throw new Error("Período inválido");
 const q=String(query).trim().toLocaleLowerCase("pt-BR");
 return rows.filter(r=>(!branch||r.branch===branch)&&r.days>=months*30&&(!q||[r.code,r.reference,r.description].some(v=>v.toLocaleLowerCase("pt-BR").includes(q))));
}
const api=Object.freeze({parse,filter});
if(typeof module==="object"&&module.exports) module.exports=api;
else root.PMobilePecasObsoletas=api;
})(typeof globalThis!=="undefined"?globalThis:this);
