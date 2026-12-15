const test=require("node:test");
const assert=require("node:assert/strict");
const {parse,filter}=require("../pecas-obsoletas.js");
const headers=["Filial","Codigo","Ref.","Descricao","Marca","Estoque","Dias Parados","CONSUMO ANUAL"];
const xlsx={utils:{sheet_to_json:s=>s.map(r=>r.slice())}};
const book=rows=>({Sheets:{"ESTOQUE DETALHADO":[headers,...rows]}});
test("importa e filtra sem alterar registros",()=>{
 const rows=parse(book([[171,123,"ABC","Filtro","Marca",5,365,0],[101,123,"ABC","Filtro","Marca",2,20,10]]),xlsx);
 assert.equal(rows.length,2);
 assert.equal(filter(rows,{months:12,branch:"171",query:"filtro"}).length,1);
 assert.equal(filter(rows,{months:0}).length,2);
 assert.equal(rows.length,2);
});
test("rejeita planilha e linhas inválidas",()=>{
 assert.throws(()=>parse({Sheets:{}},xlsx),/Aba/);
 assert.throws(()=>parse(book([[171,123,"","","",5,-1,0]]),xlsx),/Linha 2/);
 assert.throws(()=>parse(book([]),xlsx),/sem registros/);
 assert.throws(()=>filter([],{months:-1}),/Período/);
});
test("paridade web e fallback Android",()=>{
 const fs=require("node:fs"),path=require("node:path");
 assert.equal(fs.readFileSync(path.join(__dirname,"../pecas-obsoletas.js"),"utf8"),fs.readFileSync(path.join(__dirname,"../www/pecas-obsoletas.js"),"utf8"));
});

test("todos os arquivos do módulo possuem espelho idêntico",()=>{
 const fs=require("node:fs"),path=require("node:path");
 for(const name of ["pecas-obsoletas.js","pecas-obsoletas-ui.js","pecas-obsoletas.html","pecas-obsoletas.css","reorganizacao-pmobile.js"]){
 assert.equal(fs.readFileSync(path.join(__dirname,"../"+name),"utf8"),fs.readFileSync(path.join(__dirname,"../www/"+name),"utf8"),name);
 }
});
test("limites temporais e pesquisa por referência",()=>{
 const rows=parse(book([[171,123,"ABC","Filtro","Marca",5,29,0],[171,124,"DEF","Filtro","Marca",5,30,0],[101,125,"ABC","Filtro","Marca",5,3653,0]]),xlsx);
 assert.deepEqual(filter(rows,{months:1}).map(r=>r.code),["124","125"]);
 assert.deepEqual(filter(rows,{months:120,query:"abc"}).map(r=>r.code),["125"]);
 assert.equal(filter(rows,{branch:"999"}).length,0);
});

test("ano civil e fevereiro bissexto",()=>{const rows=[364,365,366].map(days=>({days,code:String(days)}));assert.deepEqual(filter(rows,{months:12,referenceDate:"28/10/2026"}).map(r=>r.days),[365,366]);assert.deepEqual(filter(rows,{months:12,referenceDate:"01/03/2024"}).map(r=>r.days),[366]);});

test("datas anômalas ficam separadas sem modificar o registro",()=>{const rows=[3653,46320].map(days=>({days,code:String(days)}));assert.deepEqual(filter(rows,{months:120}).map(r=>r.days),[3653]);assert.deepEqual(filter(rows,{invalidOnly:true}).map(r=>r.days),[46320]);});
