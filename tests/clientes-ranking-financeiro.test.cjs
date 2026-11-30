const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const ler=p=>fs.readFileSync(path.join(root,p),"utf8");
const R=require("../clientes-ranking.js");
const A=require("../clientes-analise.js");
const linha=(nome,nf,valor,data="2026-11-28",extra={})=>({
 cliente:nome,regiao:"PORTO ALEGRE",notas_fiscais:nf,data_envio:data,
 valor_nf:valor,valor_frete:"10.00",valor_frete_embutido:"5.00",
 percentual_final:"0.125",...extra
});
const rank=(linhas,decisoes=new Map(),opcoes={})=>
 R.calcular(linhas,decisoes,{hoje:"2026-11-30",...opcoes});

test("Centavos monetários precisos, sem erro de ponto flutuante",()=>{
 assert.equal(R.centavos("0.10"),10);
 assert.equal(R.centavos("0.20"),20);
 assert.equal(R.centavos("1000.09"),100009);
 assert.equal(R.centavos(null),null);
 assert.equal(R.centavos("1.234,56"),null);
 const r=rank([linha("ALFA","100","0.10"),linha("ALFA","101","0.20")]);
 assert.equal(r.clientes[0].financeiro.subtotalCentavos,30);
 assert.equal(r.clientes[0].financeiro.notasIncluidas,2);
});

test("Mesmo cliente, mesma NF, mesmo valor: não duplica e preserva data recente",()=>{
 const x=rank([linha("ALFA","123","100.00","2026-11-20"),
   linha("ALFA","123","100.00","2026-11-29")]).clientes[0];
 assert.equal(x.quantidade,1);
 assert.equal(x.financeiro.subtotalCentavos,10000);
 assert.equal(x.notas[0].ocorrencias,2);
 assert.equal(x.ultimoEnvio,"2026-11-29");
 assert.equal(x.notas[0].freteCentavos,1000);
 assert.equal(x.notas[0].embutidoCentavos,500);
 assert.equal(x.notas[0].indiceCusto,0.125);
});

test("Mesmo cliente, mesma NF e valores divergentes: excluir da soma e alertar",()=>{
 const x=rank([linha("BESSEGA E MARSON","15032","280.80"),
  linha("BESSEGA E MARSON","15032","313.20"),
  linha("BESSEGA E MARSON","15033","500.00")]).clientes[0];
 assert.equal(x.quantidade,2);
 assert.equal(x.financeiro.subtotalCentavos,50000);
 assert.equal(x.financeiro.notasComConflito,1);
 const n=x.notas.find(v=>v.nota==="15032");
 assert.equal(n.valorCentavos,null);
 assert.equal(n.conflitoValor,true);
 assert.deepEqual(n.valoresOriginais,[28080,31320]);
});

test("Frete ou índice divergente nunca altera o valor de venda da NF",()=>{
 const x=rank([linha("ALFA","100","900.00"),
   linha("ALFA","100","900.00","2026-11-29",{
     valor_frete:"12.00",valor_frete_embutido:"6.00",percentual_final:"0.15"
   })]).clientes[0];
 assert.equal(x.financeiro.subtotalCentavos,90000);
 assert.equal(x.notas[0].conflitoFrete,true);
 assert.equal(x.notas[0].conflitoEmbutido,true);
 assert.equal(x.notas[0].conflitoIndice,true);
 assert.equal(x.notas[0].freteCentavos,null);
 assert.equal(x.notas[0].indiceCusto,null);
});

test("Registros E/P/R aparecem nas notas mas não entram no subtotal financeiro",()=>{
 const x=rank([linha("ALFA","20400","100.00"),
   linha("ALFA","20400E","100.00"),linha("ALFA","20400-P","100.00"),
   linha("ALFA","20400 R","100.00")]).clientes[0];
 assert.equal(x.quantidade,4);
 assert.equal(x.financeiro.notasOperacionais,3);
 assert.equal(x.financeiro.notasIncluidas,1);
 assert.equal(x.financeiro.subtotalCentavos,10000);
 assert.equal(R.operacao("20400E"),true);
 assert.equal(R.operacao("20400-P"),true);
 assert.equal(R.operacao("20400 R"),true);
});

test("Identificador zero, valor ausente e negativo não entram no subtotal",()=>{
 const x=rank([linha("ALFA","0","100.00"),linha("ALFA","101",null),
   linha("ALFA","102","-50.00"),linha("ALFA","103","16.00")]).clientes[0];
 assert.equal(x.quantidade,4);
 assert.equal(x.financeiro.notasNumeroInvalido,1);
 assert.equal(x.financeiro.notasSemValor,2);
 assert.equal(x.financeiro.subtotalCentavos,1600);
});

test("Aprovação de equivalência deduplica a mesma NF entre duas grafias",()=>{
 const dados=[linha("STUMPF TRANSP.","20233","600.00"),
   linha("TRANSP.STUMPF","20233","600.00"),
   linha("TRANSP.STUMPF","20234","450.00")];
 const sem=rank(dados);assert.equal(sem.clientes.length,2);
 const d=new Map([[A.chave("PORTO ALEGRE","STUMPF TRANSP.","TRANSP.STUMPF"),"MESMO"]]);
 const unido=rank(dados,d);
 assert.equal(unido.clientes.length,1);
 assert.equal(unido.clientes[0].financeiro.subtotalCentavos,105000);
 assert.equal(unido.clientes[0].quantidade,2);
});

test("Data de envio filtra também os totais financeiros; evita lucro inventado",()=>{
 const x=rank([linha("ALFA","100","300.00","2026-09-20"),
   linha("ALFA","101","80.00","2026-11-30")],new Map(),{periodo:"30"}).clientes[0];
 assert.equal(x.financeiro.subtotalCentavos,8000);
 assert.equal(x.quantidade,1);
});

test("Interface financeira agora espelha os seis indicadores de Valores Totais",()=>{
 const ui=ler("clientes-ranking-ui.js"),financeiro=ler("clientes-financeiro.js"),
   visao=ler("clientes-financeiro-ui.js"),sql=ler("sql/pmobile_clientes_financeiro_detalhe.sql");
 assert.match(ui,/Informações financeiras das NFs/);
 assert.doesNotMatch(ui,/Ver notas deste cliente/);
 for(const titulo of [
  "Total das notas fiscais","Fretes embutidos (cliente paga)","Total dos fretes",
  "Custo do frete Nunes","Custo final","% Final"
 ])assert.ok(financeiro.includes(titulo),titulo);
 for(const titulo of ["Ano","Mês","Transportadora"])assert.ok(visao.includes(titulo),titulo);
 assert.match(visao,/Não equivale ao faturamento fiscal conciliado/);
 assert.match(sql,/private\.pmobile_validar_usuario/);
 assert.match(sql,/v\.nivel <> 'ADMIN'/);
 assert.doesNotMatch(financeiro,/\.insert\(|\.update\(|\.delete\(|\.rpc\(/);
 for(const file of [
  "clientes-ranking.js","clientes-ranking-ui.js","clientes-ranking.css",
  "clientes-financeiro.js","clientes-financeiro-ui.js","clientes-financeiro.css",
  "clientes.js","index.html"
 ])assert.equal(ler(file),ler("www/"+file),file);
});
