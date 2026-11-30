/* Captura geometria da tela inicial com 35 CSS reais e três skins. */
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
const sheets=Array.from(index.matchAll(/<link[^>]+rel="stylesheet"[^>]+>/g),m=>m[0]);
if(sheets.length<35)throw Error("Folhas CSS ausentes da fixture");
const markup="<div id=\"inicio\" class=\"inicio-modelo9 inicio-com-foto\">\n  <div class=\"inicio-fundo-foto\" aria-hidden=\"true\"></div>\n  <div class=\"inicio-marca-modelo9\" id=\"inicioMarcaModelo9\">\n    <span class=\"inicio-marca-logo\" aria-hidden=\"true\">CBA</span>\n    <div class=\"inicio-marca-titulo\">PMOBILE</div>\n    <div class=\"inicio-marca-subtitulo\">ESTOQUE</div>\n    <div class=\"inicio-marca-descricao\">Relação de estoque e contagem</div>\n  </div>\n  <section class=\"inicio-identidade\" aria-label=\"Usuário atual\">\n    <button id=\"inicioPerfilAvatar\" hidden>Avatar</button>\n    <span id=\"inicioBoasVindas\">Bem-vindo de volta!</span>\n    <strong id=\"inicioUsuarioNome\">Nome De Teste Com Sobrenomes Compridos Silva</strong>\n    <small id=\"inicioUsuarioStatus\">Sessão autenticada</small>\n  </section>\n  <button id=\"inicioBotaoIniciar\" type=\"button\">Iniciar</button>\n  <span id=\"inicioSessaoMantida\">Manter login</span>\n  <button id=\"inicioTrocarUsuario\" type=\"button\">Trocar usuário</button>\n</div>\n<pre id=\"qa-status\" data-qa-fail=\"pending\"></pre>";
const checks="(function(){\nconst root=document.getElementById(\"inicio\");\nconst ids=[\"inicioMarcaModelo9\",\"inicioBoasVindas\",\"inicioUsuarioNome\",\"inicioUsuarioStatus\",\"inicioBotaoIniciar\",\"inicioSessaoMantida\",\"inicioTrocarUsuario\"];\nconst items=ids.map(id=>({id,rect:document.getElementById(id).getBoundingClientRect()}));\nconst failures=[];\nconst pos=id=>items.find(x=>x.id===id).rect;\nconst seq=[\"inicioMarcaModelo9\",\"inicioBoasVindas\",\"inicioUsuarioNome\",\"inicioUsuarioStatus\",\"inicioBotaoIniciar\",\"inicioSessaoMantida\",\"inicioTrocarUsuario\"];\nfor(let i=0;i<seq.length-1;i++){\n const a=pos(seq[i]),b=pos(seq[i+1]);\n if(a.bottom>b.top+1.2)failures.push(seq[i]+\" invade \"+seq[i+1]+\": \"+a.bottom+\" > \"+b.top);\n}\nfor(const item of items){const r=item.rect;\n if(r.width<=0||r.height<=0)failures.push(item.id+\" invisível\");\n if(r.left<0||r.right>document.documentElement.clientWidth+1)failures.push(item.id+\" extrapola largura\");\n}\nconst ident=document.querySelector(\"#inicio .inicio-identidade\");\nconst st=getComputedStyle(ident);\nif(st.display!==\"flex\"||st.flexDirection!==\"column\")failures.push(\"identidade sem flex vertical: \"+st.display+\"/\"+st.flexDirection);\nif(pos(\"inicioUsuarioStatus\").top<pos(\"inicioUsuarioNome\").bottom-1)failures.push(\"status aparece junto ao nome\");\nconst badge=getComputedStyle(document.getElementById(\"inicioUsuarioStatus\"));\nif(badge.display===\"none\")failures.push(\"badge ocultado\");\nconst qa=document.querySelector(\"#qa-status\");\nqa.dataset.qaFail=String(failures.length);\nqa.textContent=JSON.stringify({skin:document.documentElement.dataset.pmTema,\n viewport:{width:innerWidth,height:innerHeight},display:st.display,flow:st.flexDirection,\n sections:items.map(x=>({id:x.id,top:Math.round(x.rect.top),bottom:Math.round(x.rect.bottom)})),failures},null,2);\n})();";
for(const theme of ["mono","cyan","cba"]){
 const links=sheets.map(tag=>{
  let t=tag.replace('href="','href="../../').replace(/ disabled(?=[ >])/g,"");
  if((theme==="mono"&&t.includes('id="pmobileSkinCyan"'))||
    (theme!=="cba"&&t.includes('id="pmobileSkinCba"')))t=t.replace(/>$/," disabled>");
  return t;
 }).join("\n");
 const html='<!doctype html><html data-pm-tema="'+theme+'" lang="pt-BR"><head>'+
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  links+'<style>body{margin:0}#inicio .inicio-marca-logo{background:transparent}</style>'+
  '</head><body>'+markup+'<script>'+checks+'</script></body></html>';
 const output=path.join(root,"tests","fixtures","inicio-skin-"+theme+".html");
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,html);
 console.log(output);
}