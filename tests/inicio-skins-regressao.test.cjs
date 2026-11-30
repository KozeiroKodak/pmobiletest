const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),ler=p=>fs.readFileSync(path.join(root,p),"utf8");
test("Boas-vindas independem da presença do arquivo CBA",()=>{
 const css=ler("inicio-modelo9.css");
 assert.match(css,/#inicio \.inicio-identidade \{\s*display:flex;\s*flex-direction:column;/);
 assert.match(css,/#inicio \.inicio-identidade > #inicioUsuarioNome \{\s*display:block;\s*width:100%/);
 assert.match(css,/#inicio \.inicio-identidade > #inicioUsuarioStatus \{\s*align-self:center/);
 assert.match(css,/overflow-wrap:anywhere/);
 assert.match(css,/white-space:normal/);
 const cba=ler("cba-theme.css");
 assert.match(cba,/#inicio \.inicio-identidade/);
});
test("Fonte do layout original e foto/logo aprovados mantidos, paridade OTA",()=>{
 for(const f of ["inicio-modelo9.css","index.html"])assert.equal(ler(f),ler("www/"+f),f);
 assert.match(ler("index.html"),/inicio-modelo9\.css\?v=0\.0\.445/);
 assert.ok(fs.readFileSync(path.join(root,"cba-identidade.webp")).equals(
  fs.readFileSync(path.join(root,"www/cba-identidade.webp"))));
 assert.ok(fs.readFileSync(path.join(root,"cba-identidade.webp")).equals(
  fs.readFileSync(path.join(root,"android/app/src/main/res/drawable-nodpi/pmobile_identity.webp"))));
});
test("O teste cobre três skins sem foto pessoal e sem usar dados do usuário",()=>{
 const src=ler("tests/build-inicio-skins.cjs");
 for(const t of ["mono","cyan","cba"])assert.ok(src.includes('"'+t+'"'));
 assert.match(src,/getBoundingClientRect/);
 assert.match(src,/flexDirection/);
 assert.match(src,/data-qa-fail/);
 const flow=ler(".github/workflows/test-dados-locais.yml");
 assert.match(flow,/node tests\/build-inicio-skins\.cjs/);
});
