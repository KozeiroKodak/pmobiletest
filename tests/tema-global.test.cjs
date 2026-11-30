const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const file=p=>fs.readFileSync(path.join(root,p),"utf8");
const PRELOAD=file("tema-global-preload.js");
const CONTROL=file("tema-global.js");
function boot(cached){
 const links={pmobileSkinCyan:{disabled:true},pmobileSkinCba:{disabled:true}};
 const document={documentElement:{dataset:{}},getElementById:id=>links[id]||null};
 const localStorage={getItem:()=>cached,setItem:()=>{}};
 vm.runInNewContext(PRELOAD,{document,localStorage});
 return {links,document};
}
function montar(nivel,temaServidor="mono"){
 const els={
  pmobileSkinCyan:{disabled:true},pmobileSkinCba:{disabled:true},
  pmTemaGlobalStatus:{textContent:"",classList:{toggle(){}}},
  pmTemaGlobalAtual:{textContent:""},
  pmTemaGlobalSalvar:{disabled:true,addEventListener(){}}
 };
 const radio=["mono","cyan","cba"].map(value=>({value,checked:value==="mono",disabled:false}));
 const events={},stored=[],calls=[];
 const doc={
  readyState:"loading",hidden:false,documentElement:{dataset:{pmTema:"mono"}},
  getElementById:id=>els[id]||null,
  querySelectorAll:q=>q==='input[name="pmTemaGlobal"]'?radio:[],
  querySelector:q=>q==='input[name="pmTemaGlobal"]:checked'?radio.find(r=>r.checked)||null:null,
  addEventListener:(type,fn)=>{events[type]=fn;}
 };
 const window={
  usuarioPmobileAtual:{nivel,usuario:"usuario-de-teste"},
  credencialPmobileAtual:"nao-real",
  clienteSupabase:{rpc:async (nome,args)=>{
   calls.push({nome,args});
   if(nome==="pmobile_tema_global_obter")return{data:temaServidor,error:null};
   if(nome==="pmobile_tema_global_definir")return{
    data:args.p_tema,error:nivel==="ADMIN"?null:{message:"Acesso negado"}
   };
   throw Error("RPC desconhecida");
  }},
  addEventListener:(type,fn)=>{events[type]=fn;},
  dispatchEvent(){},setInterval(){}
 };
 vm.runInNewContext(CONTROL,{window,document:doc,localStorage:{
  setItem:(k,v)=>stored.push([k,v])
 },CustomEvent:class{constructor(type,data){this.type=type;this.detail=data?.detail}},console});
 return {window,doc,radio,calls,stored,els,events};
}
test("Monocromático é sempre o padrão da primeira instalação",()=>{
 const x=boot(null);
 assert.equal(x.document.documentElement.dataset.pmTema,"mono");
 assert.equal(x.links.pmobileSkinCyan.disabled,true);
 assert.equal(x.links.pmobileSkinCba.disabled,true);
});
test("Cache recupera apenas uma configuração global válida, nunca um tema individual",()=>{
 for(const [cache,cyan,cba] of [["cyan",false,true],["cba",false,false],["unknown",true,true]]){
  const x=boot(cache);
  assert.equal(x.links.pmobileSkinCyan.disabled,cyan);
  assert.equal(x.links.pmobileSkinCba.disabled,cba);
 }
});
test("RPC pública define a skin igual para usuários ADMIN e NIVEL2",async()=>{
 for(const nivel of ["ADMIN","NIVEL2"]){
  const x=montar(nivel,"cba");
  x.events.DOMContentLoaded();
  for(let i=0;i<5;i++)await Promise.resolve();
  assert.equal(x.window.PMobileTemaGlobal.obter(),"cba");
  assert.equal(x.els.pmobileSkinCyan.disabled,false);
  assert.equal(x.els.pmobileSkinCba.disabled,false);
  assert.ok(x.calls.some(c=>c.nome==="pmobile_tema_global_obter"));
 }
});
test("Somente ADMIN pode salvar a skin; o backend recebe usuário e credencial",async()=>{
 const x=montar("ADMIN","mono");
 x.events.DOMContentLoaded();
 for(let i=0;i<5;i++)await Promise.resolve();
 x.radio.forEach(r=>r.checked=r.value==="cyan");
 assert.equal(await x.window.PMobileTemaGlobal.salvar(),true);
 assert.equal(x.window.PMobileTemaGlobal.obter(),"cyan");
 const chamada=x.calls.find(c=>c.nome==="pmobile_tema_global_definir");
 assert.equal(chamada.args.p_tema,"cyan");
 assert.equal(chamada.args.p_usuario,"usuario-de-teste");
 assert.equal(chamada.args.p_credencial,"nao-real");
 assert.ok(x.stored.some(([,tema])=>tema==="cyan"));
});
test("NIVEL2 não salva tema nem localmente, mesmo chamando a função diretamente",async()=>{
 const x=montar("NIVEL2","mono");
 x.events.DOMContentLoaded();
 for(let i=0;i<5;i++)await Promise.resolve();
 x.radio.forEach(r=>r.checked=r.value==="cba");
 assert.equal(await x.window.PMobileTemaGlobal.salvar(),false);
 assert.ok(!x.calls.some(c=>c.nome==="pmobile_tema_global_definir"));
 assert.equal(x.window.PMobileTemaGlobal.obter(),"mono");
});
test("Código só aplica troca depois de confirmação do Supabase",()=>{
 assert.match(CONTROL,/if\(r\.data!==tema\)throw Error/);
 assert.match(CONTROL,/aplicar\(tema,true\)/);
 assert.match(CONTROL,/status\("Não foi possível salvar/);
});
test("RLS protege a tabela e a RPC de escrita valida ADMIN",()=>{
 const sql=file("sql/pmobile_tema_global.sql");
 assert.match(sql,/default 'mono'/);
 assert.match(sql,/enable row level security/);
 assert.match(sql,/revoke all on table public\.pmobile_tema_global from public,anon,authenticated/);
 assert.match(sql,/private\.pmobile_validar_usuario/);
 assert.match(sql,/v\.nivel <> 'ADMIN'/);
 assert.match(sql,/p_tema not in \('mono','cyan','cba'\)/);
 assert.doesNotMatch(sql,/update public\.rastreios|delete from public\.rastreios/i);
});
test("Todos os CSS mantêm o CBA como último para a opção Original",()=>{
 const html=file("index.html"),head=html.split("</head>")[0];
 const paths=[...head.matchAll(/href="([^"]+\.css)(?:\?[^"]*)?"/g)].map(m=>m[1]);
 assert.equal(paths.at(-1),"cba-theme.css");
 assert.match(head,/id="pmobileSkinCyan" disabled/);
 assert.match(head,/id="pmobileSkinCba" disabled/);
 assert.match(head,/tema-global-preload\.js/);
 assert.match(head,/href="tema-global\.css/);
 assert.ok(paths.indexOf("monochrome.css")<paths.indexOf("cyan-theme.css"));
 assert.match(html,/id="pmTemaGlobalPainel"/);
 assert.match(html,/id="pmTemaGlobalSalvar"/);
 assert.match(html,/name="pmTemaGlobal" value="mono" checked/);
 assert.ok(html.indexOf('id="pmTemaGlobalPainel"')>html.indexOf('id="painelConfiguracoesAdmin"'));
});
test("Skins e HTML espelhados no Android via OTA; arte CBA intacta",()=>{
 for(const name of ["index.html","tema-global.js","tema-global-preload.js","tema-global.css"])
  assert.equal(file(name),file("www/"+name),name);
 assert.match(file("cba-theme.css"),/CBA DIESEL LOGÍSTICA/);
 assert.match(file("tema-global.css"),/data-pm-tema="mono"/);
 assert.match(file("tema-global.css"),/data-pm-tema="cyan"/);
 assert.ok(fs.statSync(path.join(root,"android/app/src/main/res/drawable-nodpi/pmobile_identity.webp")).size>0);
});
