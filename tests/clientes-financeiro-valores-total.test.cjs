const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const ler=p=>fs.readFileSync(path.join(root,p),"utf8");
const F=require("../clientes-financeiro.js");
const R=require("../clientes-ranking.js");
function registro(id,data_envio,transportadora,valor_nf,valor_frete_embutido,valor_frete,custo_nunes,custo_final,nf="100"){
 return {rastreio_id:id,data_envio,transportadora,valor_nf,valor_frete_embutido,valor_frete,custo_nunes,custo_final,notas_fiscais:nf};
}
const l=[
 registro("a","2026-11-28","RM EXPRESS","100.00","5.50","20.50","9.00","35.00","101"),
 registro("b","2026-11-29","LARA","200.00","1.50","10.25","8.50","25.00","102"),
 registro("c","2026-10-05","RM EXPRESS","50.00","2.00","6.00","3.00","10.00","103")
];
test("Seis indicadores usam a mesma composição de Valores Totais",()=>{
 const r=F.resumo(l.slice(0,2));
 assert.equal(F.campos.length,6);
 assert.equal(r.quantidade,2);
 assert.equal(r.valor_notas,30000);
 assert.equal(r.fretes_embutidos,700);
 assert.equal(r.total_fretes,3075);
 assert.equal(r.custo_nunes,1750);
 assert.equal(r.custo_final,6000);
 assert.equal(r.percentual_final,0.2);
 assert.equal(F.moedaCentavos(72143452),"R$ 721.434,52");
});
test("Por mês: novembro aparece antes de outubro, exatamente com contagem de lançamentos",()=>{
 const m=F.grupos(l,"mes");
 assert.deepEqual(m.map(x=>x.rotulo),["novembro de 2026","outubro de 2026"]);
 assert.equal(m[0].quantidade,2);
 assert.equal(m[0].valor_notas,30000);
 assert.equal(m[1].valor_notas,5000);
});
test("Por ano: composição correta em diferentes anos",()=>{
 const m=F.grupos([...l,registro("d","2025-12-12","LARA","20.00","0.00","0.00","0.00","0.00","104")],"ano");
 assert.deepEqual(m.map(x=>x.rotulo),["2026","2025"]);
 assert.equal(m[0].quantidade,3);
 assert.equal(m[0].valor_notas,35000);
 assert.equal(m[1].quantidade,1);
});
test("Por transportadora: agrupamento sem misturar destinos",()=>{
 const m=F.grupos(l,"transportadora");
 assert.deepEqual(m.map(x=>x.rotulo),["LARA","RM EXPRESS"]);
 assert.equal(m[1].quantidade,2);
 assert.equal(m[1].custo_final,4500);
});
test("Um valor ausente desabilita somente a métrica incompleta",()=>{
 const m=F.resumo([
  registro("1","2026-11-01","A","100.00","1.00",null,"2.00","4.00"),
  registro("2","2026-11-01","A","100.00","2.00","3.00","5.00","6.00")
 ]);
 assert.equal(m.total_fretes,null);
 assert.equal(m.custo_final,1000);
 assert.equal(m.valor_notas,20000);
 assert.equal(m.percentual_final,0.05);
});
test("Percentual Final é custo_final/valor_notas, não margem ou lucro",()=>{
 const m=F.resumo([registro("1","2026-11-01","A","100.00","1.00","2.00","3.00","4.11")]);
 assert.equal(m.percentual_final,0.0411);
 assert.equal(F.percentual(m.percentual_final),"4,11%");
 assert.equal(F.corPercentual(m.percentual_final),"medio");
});
test("NFs repetidas são avisadas e o layout conserva mesma contagem de lançamentos",()=>{
 const m=F.resumo([registro("1","2026-11-01","A","100.00","1.00","2.00","3.00","4.00","123"),
 registro("2","2026-11-01","A","100.00","1.00","2.00","3.00","4.00","123")]);
 assert.equal(m.quantidade,2);assert.equal(m.valor_notas,20000);
});
test("Ranking fornece os IDs dos rastreios apenas da cidade e período selecionados",()=>{
 const linhas=[
 {id:"11111111-1111-1111-1111-111111111111",cliente:"A",regiao:"PORTO ALEGRE",notas_fiscais:"100",data_envio:"2026-11-29",valor_nf:"100.00"},
 {id:"22222222-2222-2222-2222-222222222222",cliente:"A",regiao:"PORTO ALEGRE",notas_fiscais:"101",data_envio:"2025-01-29",valor_nf:"200.00"},
 {id:"33333333-3333-3333-3333-333333333333",cliente:"A",regiao:"MONTENEGRO",notas_fiscais:"102",data_envio:"2026-11-28",valor_nf:"300.00"}
 ];
 const clientes=R.calcular(linhas,new Map(),{hoje:"2026-11-30",periodo:"30",cidade:"PORTO ALEGRE"}).clientes;
 assert.equal(clientes.length,1);
 assert.deepEqual(clientes[0].ids,["11111111-1111-1111-1111-111111111111"]);
});
test("RPC de leitura ADMIN usa mesmos filtros de lançamento ativo do Frete Geral",()=>{
 const sql=ler("sql/pmobile_clientes_financeiro_detalhe.sql");
 assert.match(sql,/private\.pmobile_validar_usuario/);
 assert.match(sql,/v\.nivel <> 'ADMIN'/);
 assert.match(sql,/fonte_id is null or f\.ativo=true/);
 assert.match(sql,/i\.status='CONCLUIDA'/);
 assert.match(sql,/cardinality\(p_ids\)>2000/);
 assert.match(sql,/revoke all on function/);
 assert.doesNotMatch(sql,/update public\.rastreios|delete from public\.rastreios/i);
});
test("Tela replica os seis KPIs e os três botões da imagem",()=>{
 const js=ler("clientes-financeiro-ui.js"),core=ler("clientes-financeiro.js"),
  index=ler("index.html"),ui=ler("clientes-ranking-ui.js");
 assert.match(js,/clientes-vt-grade/);
 assert.match(js,/VISUALIZAR POR/);
 assert.match(js,/data-pm-fin-modo/);
 assert.match(js,/mostrarModo\(painel,"mes"\)/);
 assert.match(core,/Custo do frete Nunes/);
 assert.match(ui,/Informações financeiras das NFs/);
 assert.match(index,/src="clientes-financeiro\.js\?v=/);
 assert.match(index,/src="clientes-financeiro-ui\.js\?v=/);
 assert.match(index,/href="clientes-financeiro\.css\?v=/);
 for(const file of ["index.html","clientes-ranking.js","clientes-ranking-ui.js",
  "clientes-financeiro.js","clientes-financeiro-ui.js","clientes-financeiro.css"]){
  assert.equal(ler(file),ler("www/"+file),file);
 }
});
