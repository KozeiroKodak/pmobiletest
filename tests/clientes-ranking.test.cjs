const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const R=require("../clientes-ranking.js");
const A=require("../clientes-analise.js");
const l=(cliente,regiao,notas_fiscais,data_envio,transportadora="RM EXPRESS")=>({cliente,regiao,notas_fiscais,data_envio,transportadora});
const hoje="2026-11-30";

test("Ranking: uma NF repetida no rastreio conta somente uma vez",()=>{
 const r=R.calcular([l("JOAO H C NUNES","PORTO ALEGRE","123","2026-11-25"),l("JOAO H C NUNES","PORTO ALEGRE","123","2026-11-27"),
  l("JOAO H C NUNES","PORTO ALEGRE","124","2026-11-28")],new Map(),{hoje});
 assert.equal(r.clientes.length,1);
 assert.equal(r.clientes[0].quantidade,2);
 assert.equal(r.clientes[0].ultimoEnvio,"2026-11-28");
 assert.equal(r.clientes[0].ultimaNF,"124");
});
test("Ranking: variantes equivalentes só agregam se forem normalizadas ou aprovadas",()=>{
 const linhas=[l("STUMPF TRANSP.","MONTENEGRO","10","2026-11-25"),l("TRANSP.STUMPF","MONTENEGRO","11","2026-11-26")];
 assert.equal(R.calcular(linhas,new Map(),{hoje}).clientes.length,2);
 const ok=new Map([[A.chave("MONTENEGRO","STUMPF TRANSP.","TRANSP.STUMPF"),"MESMO"]]);
 const unido=R.calcular(linhas,ok,{hoje});
 assert.equal(unido.clientes.length,1);
 assert.equal(unido.clientes[0].quantidade,2);
});
test("Ranking: decisão DIFERENTES bloqueia fusão transitiva",()=>{
 const linhas=[l("CLIENTE ALFA","MONTENEGRO","1","2026-11-25"),l("CLIENTE A LF A","MONTENEGRO","2","2026-11-26"),l("CLIENTE ALF A","MONTENEGRO","3","2026-11-27")];
 const c=(a,b)=>A.chave("MONTENEGRO",a,b);
 const d=new Map([
  [c("CLIENTE ALFA","CLIENTE A LF A"),"MESMO"],
  [c("CLIENTE A LF A","CLIENTE ALF A"),"MESMO"],
  [c("CLIENTE ALFA","CLIENTE ALF A"),"DIFERENTES"]
 ]);
 const r=R.calcular(linhas,d,{hoje});
 assert.equal(r.clientes.length,2);
 assert.equal(r.clientes.reduce((n,x)=>n+x.quantidade,0),3);
});
test("Ranking: cidades distintas nunca se misturam",()=>{
 const r=R.calcular([l("MOLAS RIO GRANDENSE","PORTO ALEGRE","91","2026-11-20"),l("MOLAS RIO GRANDENSE","MONTENEGRO","92","2026-11-21")],new Map(),{hoje});
 assert.equal(r.clientes.length,2);
});
test("Ranking: normalização segura de maiúsculas, acentos e pontuação",()=>{
 const r=R.calcular([l("JOAO H C NUNES","PORTO ALEGRE","100","2026-11-20"),
  l("JOAO H. C. NUNES","Porto Alegre","101","2026-11-25")],new Map(),{hoje});
 assert.equal(r.clientes.length,1);
 assert.equal(r.clientes[0].quantidade,2);
});
test("Ranking: sufixos de NF são preservados, sem eliminar E/P/R",()=>{
 const r=R.calcular([l("MOLAS RIO GRANDENSE","PORTO ALEGRE","1200","2026-11-20"),
  l("MOLAS RIO GRANDENSE","PORTO ALEGRE","1200-E","2026-11-21"),
  l("MOLAS RIO GRANDENSE","PORTO ALEGRE","1200-P","2026-11-22")],new Map(),{hoje});
 assert.equal(r.clientes[0].quantidade,3);
});
test("Ranking: período usa data_envio, nunca a data da venda",()=>{
 const r=R.calcular([l("TESTE","MONTENEGRO","1","2026-10-01"),l("TESTE","MONTENEGRO","2","2026-11-29"),
  l("OUTRO","MONTENEGRO","3","2025-02-01")],new Map(),{hoje,periodo:"30"});
 assert.equal(r.clientes.length,1);
 assert.equal(r.clientes[0].quantidade,1);
 assert.equal(r.clientes[0].ultimoEnvio,"2026-11-29");
});
test("Ranking: datas futuras são ignoradas; datas ausentes não viram última venda",()=>{
 const r=R.calcular([l("CLIENTE A","MONTENEGRO","1","2026-12-15"),l("CLIENTE A","MONTENEGRO","2",null),
 l("CLIENTE B","MONTENEGRO","3","2026-11-28")],new Map(),{hoje});
 assert.equal(r.clientes.length,2);
 const a=r.clientes.find(x=>x.cliente==="CLIENTE A");
 assert.equal(a.quantidade,1);
 assert.equal(a.ultimoEnvio,"");
});
test("Ranking: ordena por quantidade, por data e filtra cidade/NF",()=>{
 const rows=[l("A","MONTENEGRO","10","2026-11-28"),l("A","MONTENEGRO","11","2026-11-28"),
 l("B","PORTO ALEGRE","22","2026-11-30")];
 const r=R.calcular(rows,new Map(),{hoje});
 assert.equal(r.clientes[0].cliente,"A");
 assert.equal(R.calcular(rows,new Map(),{hoje,ordem:"recentes"}).clientes[0].cliente,"B");
 assert.equal(R.calcular(rows,new Map(),{hoje,cidade:"PORTO ALEGRE"}).clientes.length,1);
 assert.equal(R.calcular(rows,new Map(),{hoje,busca:"22"}).clientes[0].cliente,"B");
});
test("UI tem as duas abas e assets espelhados para a OTA; não modifica rastreios",()=>{
 const html=read("index.html"),js=read("clientes.js"),ranking=read("clientes-ranking.js");
 for(const file of ["index.html","clientes.js","clientes-ranking.js","clientes-ranking-ui.js","clientes-ranking.css"])
  assert.equal(read(file),read("www/"+file),file);
 assert.match(html,/id="clientesRankingPainel"/);
 assert.match(html,/id="clientesConferencia"/);
 assert.match(html,/id="clientesRankingPeriodo"/);
 assert.match(html,/src="clientes-ranking\.js\?v=/);
 assert.match(js,/pmobile:clientes-dados/);
 assert.doesNotMatch(ranking,/supabase|\.update\(|\.insert\(|\.delete\(/i);
});
