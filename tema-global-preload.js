/* PMobile skin inicial: última skin GLOBAL confirmada pelo servidor, mono se ausente.
 * Só restaura aparência visual; não há preferência individual nem permissão de escrita.
 */
(function(){
 "use strict";
 const CACHE="pmobile.skin-global-confirmada.v1",validas=new Set(["mono","cyan","cba"]);
 let tema="mono";
 try{const salvo=localStorage.getItem(CACHE);if(validas.has(salvo))tema=salvo;}catch(_){}
 const raiz=document.documentElement;
 raiz.dataset.pmTema=tema;
 const cyan=document.getElementById("pmobileSkinCyan"),cba=document.getElementById("pmobileSkinCba");
 if(cyan)cyan.disabled=tema==="mono";
 if(cba)cba.disabled=tema!=="cba";
})();
