/* PMobile — Ranking de Clientes. Analisa NFs da base de Rastreio sem gravar nela.
 * "Último envio" é data_envio; não equivale a data de venda ou emissão fiscal.
 */
(function(root){
 "use strict";
 const normalizar=x=>String(x??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
   .toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().replace(/\s+/g," ");
 const dataISO=x=>/^\d{4}-\d{2}-\d{2}$/.test(String(x||""))?String(x):"";
 const inicioPeriodo=(periodo,hoje)=>{
   if(periodo==="todos")return "";
   const dias={"30":30,"90":90,"365":365}[periodo];
   if(!dias)throw Error("Período inválido.");
   const data=dataISO(hoje);
   if(!data)throw Error("Data de referência inválida.");
   const d=new Date(data+"T12:00:00Z");
   d.setUTCDate(d.getUTCDate()-dias+1);
   return d.toISOString().slice(0,10);
 };
 const chaveNota=v=>String(v??"").trim().toUpperCase().replace(/\s+/g,"");
 function calcular(registros,decisoes=new Map(),opcoes={}){
   const periodo=String(opcoes.periodo||"todos"),hoje=String(opcoes.hoje||new Date().toISOString().slice(0,10));
   const inicio=inicioPeriodo(periodo,hoje),fim=dataISO(hoje),dados=new Map(),porCidade=new Map();
   for(const r of registros||[]){
     const cidade=normalizar(r.regiao),nome=normalizar(r.cliente),nota=chaveNota(r.notas_fiscais);
     if(!cidade||!nome||!nota||/^TOTAL(?: GERAL)?$/.test(nome))continue;
     const key=cidade+"|"+nome;
     let item=dados.get(key);
     if(!item){
       item={key,cidade,nome,linhas:[],labels:new Map(),cidades:new Map()};
       dados.set(key,item);
       if(!porCidade.has(cidade))porCidade.set(cidade,new Map());
       porCidade.get(cidade).set(nome,key);
     }
     item.linhas.push({nota,data:dataISO(r.data_envio),nome:String(r.cliente).trim(),cidadeOriginal:String(r.regiao).trim()});
     item.labels.set(r.cliente,(item.labels.get(r.cliente)||0)+1);
     item.cidades.set(r.regiao,(item.cidades.get(r.regiao)||0)+1);
   }
   const pais=new Map([...dados.keys()].map(k=>[k,k]));
   const achar=k=>{let p=pais.get(k);while(p!==pais.get(p)){pais.set(p,pais.get(p));p=pais.get(p);}return p;};
   const bloqueios=[],confirmados=[];
   for(const [key,status] of decisoes instanceof Map?decisoes:[]){
     const partes=String(key).split("|");
     if(partes.length!==3)continue;
     const [cidade,a,b]=partes;
     const nomes=porCidade.get(cidade);
     if(!nomes||!nomes.has(a)||!nomes.has(b)||a===b)continue;
     const par=[nomes.get(a),nomes.get(b)];
     if(status==="DIFERENTES")bloqueios.push(par);
     if(status==="MESMO")confirmados.push(par);
   }
   // Aprovações nunca devem atravessar uma decisão "clientes diferentes",
   // nem mesmo indiretamente por uma terceira grafia.
   for(const [a,b] of confirmados){
     const ra=achar(a),rb=achar(b);
     if(ra===rb)continue;
     if(bloqueios.some(([x,y])=>(achar(x)===ra&&achar(y)===rb)||(achar(x)===rb&&achar(y)===ra)))continue;
     pais.set(rb,ra);
   }
   const grupos=new Map();
   for(const item of dados.values()){
     const root=achar(item.key);
     let grupo=grupos.get(root);
     if(!grupo){grupo={cidade:item.cidade,nomes:new Map(),cidades:new Map(),nfs:new Map()};grupos.set(root,grupo);}
     for(const l of item.linhas){
       if(inicio&&(!l.data||l.data<inicio||l.data>fim))continue;
       if(l.data&&fim&&l.data>fim)continue;
       grupo.nomes.set(l.nome,(grupo.nomes.get(l.nome)||0)+1);
       grupo.cidades.set(l.cidadeOriginal,(grupo.cidades.get(l.cidadeOriginal)||0)+1);
       const nota=grupo.nfs.get(l.nota);
       if(!nota||(!nota.data&&l.data)||(l.data&&nota.data&&l.data>nota.data))
         grupo.nfs.set(l.nota,{nota:l.nota,data:l.data});
     }
   }
   const entradaMaior=m=>[...m].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),"pt-BR"))[0]?.[0]||"";
   const resultado=[];
   for(const grupo of grupos.values()){
     if(!grupo.nfs.size)continue;
     const ultimas=[...grupo.nfs.values()].sort((a,b)=>b.data.localeCompare(a.data)||a.nota.localeCompare(b.nota,"pt-BR"));
     resultado.push({cliente:entradaMaior(grupo.nomes),cidade:entradaMaior(grupo.cidades),
       cidadeChave:grupo.cidade,quantidade:grupo.nfs.size,ultimoEnvio:ultimas[0]?.data||"",
       ultimaNF:ultimas[0]?.nota||"",variacoes:grupo.nomes.size,
       notas:ultimas});
   }
   resultado.sort((a,b)=>b.quantidade-a.quantidade||b.ultimoEnvio.localeCompare(a.ultimoEnvio)||
     a.cliente.localeCompare(b.cliente,"pt-BR"));
   const busca=normalizar(opcoes.busca||""),cidadeFiltro=normalizar(opcoes.cidade||"");
   const filtrado=resultado.filter(r=>(!cidadeFiltro||r.cidadeChave===cidadeFiltro)&&
     (!busca||normalizar(r.cliente).includes(busca)||normalizar(r.cidade).includes(busca)||
       r.notas.some(n=>normalizar(n.nota).includes(busca))));
   const ordem=opcoes.ordem||"quantidade";
   if(ordem==="recentes")filtrado.sort((a,b)=>b.ultimoEnvio.localeCompare(a.ultimoEnvio)||b.quantidade-a.quantidade);
   if(ordem==="antigos")filtrado.sort((a,b)=>(a.ultimoEnvio||"9999").localeCompare(b.ultimoEnvio||"9999")||b.quantidade-a.quantidade);
   return {clientes:filtrado,total:resultado.length,totalNotas:resultado.reduce((s,r)=>s+r.quantidade,0),
     cidades:[...new Set(resultado.map(r=>r.cidadeChave))].sort(),inicio,fim};
 }
 const api=Object.freeze({calcular,normalizar,inicioPeriodo,chaveNota});
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.PMobileClientesRanking=api;
})(typeof window!=="undefined"?window:null);
