(function(){
"use strict";
const $=id=>document.getElementById(id);
function autorizado(){try{return parent!==window&&parent.location.origin===location.origin&&parent.usuarioPmobileAtual?.nivel==="ADMIN"&&!!parent.credencialPmobileAtual;}catch(_){return false;}}
if(!autorizado()){document.body.replaceChildren(document.createTextNode("Acesso restrito. Abra pelo PMobile autenticado."));return;}
document.querySelector("header a").addEventListener("click",e=>{e.preventDefault();parent.postMessage("pmobile:pecas-fechar",location.origin);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.defaultPrevented){e.preventDefault();e.stopPropagation();if(fecharSeletorFornecedor())return;parent.postMessage("pmobile:pecas-fechar",location.origin);}});
const guard=setInterval(()=>{if(!autorizado()){clearInterval(guard);document.body.replaceChildren(document.createTextNode("Sessão encerrada."));}},500);
function aplicarSkin(){if(!autorizado())return;const skin=parent.PMobileTemaGlobal?.obter()||parent.document.documentElement.dataset.pmTema||"mono";const tema=["mono","cyan","cba"].includes(skin)?skin:"mono";document.documentElement.dataset.pmTema=tema;$("pmobileSkinCyan").disabled=tema==="mono";$("pmobileSkinCba").disabled=tema!=="cba";}
aplicarSkin();parent.addEventListener("pmobile:tema-global-alterado",aplicarSkin);window.addEventListener("pagehide",()=>parent.removeEventListener("pmobile:tema-global-alterado",aplicarSkin));
let rows=[],view="stock",limit=100,sequence=0;
const db=new Promise((resolve,reject)=>{const req=indexedDB.open("pmobile-pecas-obsoletas",1);req.onupgradeneeded=()=>req.result.createObjectStore("snapshot");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
async function snapshot(value){const d=await db;if(!autorizado())throw Error("Sessão encerrada");return new Promise((resolve,reject)=>{const t=d.transaction("snapshot",value?"readwrite":"readonly");const s=t.objectStore("snapshot");const q=value?s.put(value,"current"):s.get("current");t.oncomplete=()=>resolve(q.result);t.onabort=t.onerror=()=>reject(t.error||q.error);});}
function normalizarFornecedor(value){return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();}
function fecharSeletorFornecedor(){if($("supplierPanel").hidden)return false;$("supplierPanel").hidden=true;$("supplierToggle").setAttribute("aria-expanded","false");$("supplierToggle").focus();return true;}
window.PMobileFecharSeletorFornecedor=fecharSeletorFornecedor;
function atualizarFornecedor(){const select=$("supplier");$("supplierToggle").textContent=(select.selectedOptions[0]?.textContent||"Todos os fornecedores")+" ▾";const query=normalizarFornecedor($("supplierSearch").value);const options=Array.from(select.options).filter(o=>!o.value||normalizarFornecedor(o.textContent).includes(query));$("supplierCount").textContent=(options.length-1)+" fornecedores encontrados";$("supplierList").replaceChildren(...options.map(o=>{const b=document.createElement("button");b.type="button";b.textContent=o.textContent;b.setAttribute("aria-pressed",String(o.value===select.value));b.addEventListener("click",()=>{select.value=o.value;atualizarFornecedor();fecharSeletorFornecedor();limit=100;render();});return b;}));}
$("supplierToggle").addEventListener("click",()=>{if(fecharSeletorFornecedor())return;$("supplierPanel").hidden=false;$("supplierToggle").setAttribute("aria-expanded","true");$("supplierSearch").value="";atualizarFornecedor();$("supplierSearch").focus();});
$("supplierSearch").addEventListener("input",atualizarFornecedor);
document.addEventListener("pointerdown",e=>{if(!e.target.closest(".po-supplier")&&!$("supplierPanel").hidden)fecharSeletorFornecedor();});
function transferOptions(){
 const branches=Array.from(new Set(rows.map(r=>r.branch))).sort();
 const origin=$("transferOrigin"),dest=$("transferDestination"),oldOrigin=origin.value,oldDest=dest.value;
 origin.replaceChildren(new Option("Todas as origens",""),...branches.map(b=>new Option("Filial "+b,b)));
 origin.value=branches.includes(oldOrigin)?oldOrigin:"";
 const available=branches.filter(b=>b!==origin.value);
 dest.replaceChildren(new Option("Todos os destinos",""),...available.map(b=>new Option("Filial "+b,b)));
 dest.value=available.includes(oldDest)?oldDest:"";
}
function install(next,name){const options=Array.from(new Set(next.map(r=>r.branch))).sort().map(b=>new Option(b,b));rows=next;const suppliers=Array.from(new Set(rows.map(r=>r.supplier).filter(Boolean))).sort((a,b)=>a.localeCompare(b,"pt-BR"));const previous=$("supplier").value;$("supplier").replaceChildren(new Option("Todos os fornecedores",""),...suppliers.map(v=>new Option(v,v)));$("supplier").value=suppliers.includes(previous)?previous:"";atualizarFornecedor();$("supplierNotice").hidden=!rows.some(r=>r.supplier===undefined);transferOptions();$("branch").replaceChildren(new Option("Todas as filiais",""),...options);$("source").textContent=name;limit=100;render();}
const names={stock:"Estoque obsoleto",transfer:"Oportunidades de transferência",turnover:"Análise de giro",report:"Relatórios"};
for(let m=1;m<=120;m++){if(m>12&&m%12!==0)continue;const o=document.createElement("option");o.value=String(m);o.textContent=m%12===0?(m/12)+(m===12?" ano":" anos"):m+(m===1?" mês":" meses");$("period").append(o);}
$("period").append(new Option("Data inválida","invalid"));
function render(){
 $("transferFilters").hidden=view!=="transfer";$("branchLabel").hidden=view==="transfer";
 const selected=PMobilePecasObsoletas.filter(rows,{months:$("period").value==="invalid"?0:Number($("period").value),invalidOnly:$("period").value==="invalid",branch:view==="transfer"?$("transferOrigin").value:$("branch").value,supplier:$("supplier").value,query:$("query").value,referenceDate:($("source").textContent.match(/Referência: (\d{2}\/\d{2}\/\d{4})/)||[])[1]||""});
 $("count").textContent=selected.length.toLocaleString("pt-BR");$("unique").textContent=new Set(selected.map(r=>r.code)).size+" códigos distintos";
 $("heading").textContent=names[view];$("results").replaceChildren();
 let items=selected.map(r=>[r.code+" — "+r.description,"Filial "+r.branch+" | Ref. "+r.reference+" | Estoque "+r.stock+" | "+r.days+" dias parados | Consumo anual "+r.annual+(PMobilePecasObsoletas.invalidDate(r)?" | Data inválida — aproximadamente "+Math.round(r.days/365.2425)+" anos":"")]);
 if(view==="transfer"){
  items=PMobilePecasObsoletas.transfers(selected,rows,$("transferDestination").value).map(({origin:r,dest:d,coverage})=>[r.code+" — "+r.description,"De "+r.branch+" → Para "+d.branch+" | Estoque origem: "+r.stock+" | Estoque destino: "+d.stock+" | Consumo anual destino: "+d.annual+" | Cobertura estimada: "+coverage.toLocaleString("pt-BR",{maximumFractionDigits:1})+" meses. Verificar necessidade antes de transferir."]);
 }else if(view==="turnover"){items=selected.slice().sort((a,b)=>a.annual-b.annual).map(r=>[r.code+" — "+r.description,"Filial "+r.branch+" | Consumo anual "+r.annual+" | Estoque "+r.stock]);}
 else if(view==="report"){const groups=new Map();for(const r of selected){const k=r.branch+" / "+r.brand;const g=groups.get(k)||[0,0];g[0]++;g[1]+=r.stock;groups.set(k,g);}items=Array.from(groups,([k,g])=>[k,g[0]+" registros | "+g[1]+" unidades em estoque"]);}
 $("summary").textContent=items.length+" resultados";
 for(const [title,detail] of items.slice(0,limit)){const a=document.createElement("article"),b=document.createElement("strong"),p=document.createElement("p");b.textContent=title;p.textContent=detail;a.append(b,p);$("results").append(a);}
 $("more").hidden=items.length<=limit;
}
$("file").addEventListener("change",async()=>{const f=$("file").files[0];if(!f)return;const id=++sequence;$("status").textContent="Validando planilha…";try{const data=await f.arrayBuffer();const workbook=XLSX.read(data,{type:"array"});const next=PMobilePecasObsoletas.parse(workbook,XLSX);const resumo=workbook.Sheets["ESTOQUE RESUMO"];const cells=resumo?XLSX.utils.sheet_to_json(resumo,{header:1,raw:false}).slice(0,5).flat():[];const match=cells.map(String).join(" ").match(/ATUALIZADO\s+EM\s+(\d{2}\/\d{2}\/\d{4})/i);const source=f.name+" | Referência: "+(match?match[1]:"não informada");if(id!==sequence||!autorizado())return;await snapshot({rows:next,name:source});if(id!==sequence||!autorizado())return;install(next,source);$("status").textContent="Importação concluída: "+rows.length+" registros.";}catch(e){if(id===sequence&&autorizado())$("status").textContent="Importação rejeitada; base anterior preservada. "+e.message;}});
for(const id of ["query","branch","period","supplier"])$(id).addEventListener("input",()=>{limit=100;render();});
$("transferOrigin").addEventListener("change",()=>{transferOptions();limit=100;render();});
$("transferDestination").addEventListener("change",()=>{limit=100;render();});
$("views").addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(!b)return;if(b.dataset.view==="transfer"&&view!=="transfer"&&!$("transferOrigin").value){$("transferOrigin").value=$("branch").value;transferOptions();}view=b.dataset.view;for(const x of $("views").querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));limit=100;render();});
$("more").addEventListener("click",()=>{limit+=100;render();});render();
snapshot().then(saved=>{if(saved&&sequence===0&&autorizado())install(saved.rows,saved.name);}).catch(()=>{if(autorizado())$("status").textContent="Armazenamento local indisponível.";});
})();
