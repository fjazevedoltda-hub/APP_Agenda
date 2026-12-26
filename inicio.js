'use strict';
/* ---------- atualização do app ---------- */
let swReg=null;
let UPD={st:'idle',versao:'',data:'',novidades:'',em:0};
function observarSw(r){if(!r)return;const vigia=w=>{if(!w||w._vig)return;w._vig=1;const fn=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){UPD.st='pronta';renderSobre()}};fn();w.addEventListener('statechange',fn)};if(r.waiting){UPD.st='pronta';renderSobre()}if(r.installing)vigia(r.installing);r.addEventListener('updatefound',()=>vigia(r.installing))}
async function checarVersao(manual){if(UPD.st==='chk')return;UPD.st='chk';renderSobre();
 if(!navigator.onLine){UPD.st=swReg&&swReg.waiting?'pronta':'off';UPD.em=Date.now();renderSobre();if(manual)msg('Sem internet para verificar agora.');return}
 try{let r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);let v=await r.json();UPD.em=Date.now();UPD.versao=v.versao||APP_VER;UPD.data=v.data||'';UPD.novidades=v.novidades||'';
  if(v.versao&&v.versao!==APP_VER){UPD.st=swReg&&swReg.waiting?'pronta':'disp';$('novaVersaoTxt').textContent=`(${APP_VER} → ${v.versao})${v.novidades?': '+v.novidades:''}`;$('novaVersao').style.display='block';if(swReg)swReg.update().then(()=>{if(swReg.waiting){UPD.st='pronta';renderSobre()}}).catch(()=>{})}
  else{UPD.st=swReg&&swReg.waiting?'pronta':'ok';if(manual&&UPD.st==='ok')msg('Você já está na versão mais recente ('+APP_VER+').')}
 }catch(e){UPD.st=swReg&&swReg.waiting?'pronta':'off';UPD.em=Date.now();if(manual)msg('Sem internet para verificar agora.')}
 renderSobre()}
async function atualizarApp(){$('novaVersaoTxt').textContent='atualizando…';try{if(swReg){await swReg.update();let w=swReg.waiting||swReg.installing;if(w){w.postMessage('atualizar');setTimeout(()=>location.reload(),1500);return}}}catch(e){logErro('atualizar o app',e)}if('caches' in window){for(let k of await caches.keys())await caches.delete(k)}location.reload()}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){checarVersao();if(MODO==='pend'&&P.dados&&origem()==='onedrive'&&odLogado()&&odPasta())pOdVerificar(false)}});
setInterval(checarVersao,30*60*1000);

/* ---------- início ---------- */
(async function(){if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{swReg=r;observarSw(r)}).catch(()=>{});setTimeout(checarVersao,1500);try{let r=await fetch('onedrive.json?t='+Date.now(),{cache:'no-store'});if(r.ok){let j=await r.json();if(j.clientId&&j.tenantId)ODCFG_SITE=j}}catch(e){}await odRetornoLogin();let raw=ls.get(K.env);if(raw){try{let env=JSON.parse(raw);let r=await desbloquear(env,`Cópia de ${quando(env.gerado_em)}. Digite o seu código para abrir.`);if(r&&r.dados.formato==='painel-agenda-celular'){S.env=env;S.dados=r.dados;S.codigo=r.codigo;await carregarPend()}}catch(e){logErro('abrir a Agenda guardada',e)}}render();pGuardaDados();avisoResultados();if(origem()==='onedrive'&&odLogado()){if(!odPasta()){if(S.odPosLogin)odEscolherPasta()}else odVerificar(false)}})();
