/* Skin global do PMobile — mono padrão; Ciano e CBA sob seleção ADMIN no Supabase.
 * Uma única configuração para todos; sem preferência por login ou alteração no branding.
 */
(function(){
 "use strict";
 const CHAVE="pmobile.skin-global-confirmada.v1",VALIDOS=new Set(["mono","cyan","cba"]);
 const nomes={mono:"Monocromático",cyan:"Ciano Industrial",cba:"CBA Original"};
 const $=id=>document.getElementById(id);
 let atual=VALIDOS.has(document.documentElement.dataset.pmTema)?
   document.documentElement.dataset.pmTema:"mono";
 let consultando=false,salvando=false,versao=0,ultimaConsulta=0;
 const admin=()=>window.usuarioPmobileAtual?.nivel==="ADMIN"&&
   !!window.usuarioPmobileAtual?.usuario&&!!window.credencialPmobileAtual;
 const cliente=()=>window.clienteSupabase;
 function status(mensagem,erro=false){
   const el=$("pmTemaGlobalStatus");
   if(el){el.textContent=mensagem;el.classList.toggle("erro",erro);}
 }
 function atualizarControles(){
   const autorizado=admin();
   document.querySelectorAll('input[name="pmTemaGlobal"]').forEach(el=>{
     el.checked=el.value===atual;el.disabled=!autorizado||salvando;
   });
   const botao=$("pmTemaGlobalSalvar");
   if(botao)botao.disabled=!autorizado||salvando;
   const selecionado=$("pmTemaGlobalAtual");
   if(selecionado)selecionado.textContent=nomes[atual]||nomes.mono;
 }
 function aplicar(tema,confirmado=false){
   if(!VALIDOS.has(tema))return false;
   const cyan=$("pmobileSkinCyan"),cba=$("pmobileSkinCba");
   // Manter o CSS monocromático como base do legado.
   // Ciano = mono + cyan; CBA = mono + cyan + cba (a composição original aprovada).
   if(cyan)cyan.disabled=tema==="mono";
   if(cba)cba.disabled=tema!=="cba";
   document.documentElement.dataset.pmTema=tema;
   atual=tema;
   if(confirmado){try{localStorage.setItem(CHAVE,tema);}catch(_){}}
   atualizarControles();
   window.dispatchEvent(new CustomEvent("pmobile:tema-global-alterado",{detail:{tema}}));
   return true;
 }
 async function consultar(forcar=false){
   if(salvando||consultando||!cliente())return false;
   if(!forcar&&Date.now()-ultimaConsulta<20000)return true;
   const numero=++versao;
   consultando=true;
   try{
     const r=await cliente().rpc("pmobile_tema_global_obter");
     if(r.error)throw r.error;
     const tema=typeof r.data==="string"?r.data:Array.isArray(r.data)?r.data[0]:null;
     if(!VALIDOS.has(tema))throw Error("O servidor retornou uma skin inválida.");
     if(numero===versao&&!salvando){
       aplicar(tema,true);
       ultimaConsulta=Date.now();
       status("Skin global ativa: "+nomes[tema]+". Válida para todos os usuários.");
     }
     return true;
   }catch(e){
     if(numero===versao)status("Sem sincronização do tema: usando a última skin global conhecida. "+(e.message||e),true);
     return false;
   }finally{consultando=false;}
 }
 async function salvar(){
   if(salvando)return false;
   if(!admin()){status("Somente administradores podem alterar a skin global.",true);return false;}
   const escolha=document.querySelector('input[name="pmTemaGlobal"]:checked');
   const tema=escolha?.value;
   if(!VALIDOS.has(tema)){status("Selecione uma das três skins disponíveis.",true);return false;}
   const sessao=window.usuarioPmobileAtual,credencial=window.credencialPmobileAtual;
   if(!cliente()){status("Sem conexão com o Supabase. A skin não foi alterada.",true);return false;}
   versao++;
   salvando=true;atualizarControles();
   status("Salvando skin global no Supabase...");
   try{
     const r=await cliente().rpc("pmobile_tema_global_definir",{
       p_usuario:sessao.usuario,p_credencial:credencial,p_tema:tema
     });
     if(r.error)throw r.error;
     if(r.data!==tema)throw Error("O servidor não confirmou a seleção solicitada.");
     aplicar(tema,true);
     ultimaConsulta=Date.now();
     status("Skin global alterada para "+nomes[tema]+". Todos os usuários a receberão na próxima sincronização.");
     return true;
   }catch(e){
     status("Não foi possível salvar a skin global: "+(e.message||e),true);
     // Nunca aplicar alteração local se o servidor não confirmar.
     atualizarControles();return false;
   }finally{salvando=false;atualizarControles();}
 }
 function iniciar(){
   const botao=$("pmTemaGlobalSalvar");
   botao?.addEventListener("click",()=>void salvar());
   window.addEventListener("pmobile:sessao-alterada",()=>{
     atualizarControles();void consultar();
   });
   document.addEventListener("visibilitychange",()=>{
     if(!document.hidden)void consultar(true);
   });
   window.addEventListener("online",()=>void consultar(true));
   window.setInterval(()=>{
     if(!document.hidden)void consultar(true);
   },45000);
   atualizarControles();
   void consultar(true);
 }
 window.PMobileTemaGlobal=Object.freeze({aplicar,consultar,salvar,obter:()=>atual,nomes});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);
 else iniciar();
})();
