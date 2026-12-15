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
  result.push({branch:String(r[idx.Filial]),code:String(r[idx.Codigo]),reference:String(r[idx["Ref."]]??""),description:String(r[idx.Descricao]??""),brand:String(r[idx.Marca]??""),supplier:String(r[headers.indexOf("Fornecedor")]??"").trim(),stock,days,annual});
 }
 if(!result.length) throw new Error("Planilha sem registros");
 return result;
}
function invalidDate(r){return r.days>=36525;}
function filter(rows,{months=0,branch="",supplier="",query="",referenceDate="",invalidOnly=false}={}){
 if(!Number.isInteger(months)||months<0) throw new Error("Período inválido");
 let threshold=Math.round(months*365.2425/12);
 if(referenceDate){const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(referenceDate);if(m){const day=+m[1],month=+m[2]-1,year=+m[3];const end=new Date(Date.UTC(year,month,day));if(end.getUTCDate()===day&&end.getUTCMonth()===month){const start=new Date(Date.UTC(year,month-months,1));start.setUTCDate(Math.min(day,new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()));threshold=(end-start)/86400000;}}}
 const q=String(query).trim().toLocaleLowerCase("pt-BR");
 return rows.filter(r=>(!branch||r.branch===branch)&&(!supplier||r.supplier===supplier)&&(invalidOnly?invalidDate(r):!invalidDate(r)&&r.days>=threshold)&&(!q||[r.code,r.reference,r.description].some(v=>v.toLocaleLowerCase("pt-BR").includes(q))));
}
function transfers(selected,rows,destination=""){
 const demand=new Map();
 for(const r of rows){if(r.annual<=0)continue;if(!demand.has(r.code))demand.set(r.code,[]);demand.get(r.code).push(r);}
 return selected.filter(r=>r.stock>0&&!invalidDate(r)).flatMap(origin=>(demand.get(origin.code)||[]).filter(d=>d.branch!==origin.branch&&(!destination||d.branch===destination)).map(dest=>({origin,dest,coverage:Math.max(0,dest.stock)/dest.annual*12}))).sort((a,b)=>a.coverage-b.coverage||b.dest.annual-a.dest.annual);
}
const api=Object.freeze({parse,filter,invalidDate,transfers});
if(typeof module==="object"&&module.exports) module.exports=api;
else root.PMobilePecasObsoletas=api;
})(typeof globalThis!=="undefined"?globalThis:this);
