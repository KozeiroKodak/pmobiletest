const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
test("Todas as CSS carregadas usam uma camada global final anterior ao CBA",()=>{
 const html=read("index.html"),links=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(links.length,35);
 assert.equal(links.at(-1).split("?")[0],"cba-theme.css");
 assert.equal(links.at(-2).split("?")[0],"tema-cobertura-global.css");
 assert.ok(links.indexOf("monochrome.css?v=0.0.444")>=0);
 assert.ok(links.includes("implementacoes/configuracoes.css?v=0.0.444"));
 assert.ok(links.includes("implementacoes/dados-locais.css?v=0.0.444"));
 assert.ok(links.includes("implementacoes/locais.css?v=0.0.444"));
 assert.match(html,/id="pmobileSkinCyan" disabled/);
 assert.match(html,/id="pmobileSkinCba" disabled/);
 assert.equal(html,read("www/index.html"));
});
test("Código de cobertura restringe decoração a mono e ciano",()=>{
 const css=read("tema-cobertura-global.css");
 assert.match(css,/html:is\(\[data-pm-tema="mono"\],\[data-pm-tema="cyan"\]\)/);
 assert.match(css,/--cba-ouro:var\(--pm-acento\)/);
 assert.match(css,/#configuracoes/);
 assert.match(css,/#dadosLocais/);
 assert.match(css,/#contagemManual/);
 assert.match(css,/#locais/);
 assert.match(css,/#valoresTotal/);
 assert.match(css,/#clientes/);
 assert.match(css,/#pmPerfilFotoDialog/);
 assert.match(css,/#inicio.inicio-modelo9/);
 assert.match(css,/#cotacoesImportadas/);
 assert.doesNotMatch(css,/html\[data-pm-tema="cba"\][^{]*\{\s*--cba-/);
 assert.match(css,/NÃO recolorir status ERP/);
});
test("Skin monocromática define também fundos de cartões e RGB do acento",()=>{
 const mono=read("monochrome.css");
 assert.match(mono,/--fundo-card:#1b1b1b/);
 assert.match(mono,/--pm-acento-rgb:215,215,215/);
});
test("Módulos afetados e cobertura visual estão idênticos em /www para OTA",()=>{
 const files=["tema-cobertura-global.css","monochrome.css",
  "implementacoes/configuracoes.css","implementacoes/dados-locais.css",
  "implementacoes/locais.css","implementacoes/contagemmanual.css"];
 for(const file of files)assert.equal(read(file),read("www/"+file),file);
});
test("Variáveis reutilizadas nos módulos sem transformar alertas de estado",()=>{
 const css=read("implementacoes/configuracoes.css");
 assert.match(css,/#configuracoes \.configuracoes-card/);
 assert.match(css,/background: var\(--fundo-painel/);
 const locais=read("implementacoes/locais.css");
 assert.match(locais,/\.local-alterado-status\.pendente/);
 assert.match(locais,/\.local-alterado-status\.confirmado/);
 const dados=read("implementacoes/dados-locais.css");
 assert.match(dados,/#dadosLocais \.configuracoes-icone/);
 assert.match(dados,/var\(--pm-acento/);
 assert.doesNotMatch(dados,/var\(--([\w-]+),\s*var\(--\1,/);
});
test("Workflow valida computed styles no navegador real em 3 temas",()=>{
 const work=read(".github/workflows/test-dados-locais.yml");
 const build=read("tests/build-skin-coverage.cjs");
 for(const name of ["mono","cyan","cba"])assert.ok(build.includes('"'+name+'"'));
 assert.match(work,/node tests\/build-skin-coverage\.cjs/);
 assert.match(work,/data-qa-fail="0"/);
 assert.match(build,/getComputedStyle/);
});
