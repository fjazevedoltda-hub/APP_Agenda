'use strict';
/* ---------- ajustes ---------- */
function temaAtual(){return ls.get('pa_tema')||'auto'}
function aplicarTema(t){if(t==='claro'||t==='escuro'){ls.set('pa_tema',t);document.documentElement.setAttribute('data-tema',t)}else{ls.del('pa_tema');document.documentElement.removeAttribute('data-tema')}document.querySelectorAll('#segTema button').forEach(b=>b.classList.toggle('on',b.dataset.t===temaAtual()))}
function telaAjustes(){let d=S.dados,t=document.createElement('div');t.className='tela';t.id='telaAjustes';
 t.innerHTML=`<div class="nav"><button onclick="fecharTela()">${IC.voltar} ${MODO==='orc'?'Orçamentos':MODO==='pend'?'Pendências':'Agenda'}</button><b>Ajustes</b><span></span></div><div class="corpo">
 <div class="sec">Aparência</div><div class="grupo"><div class="seg" id="segTema">${[['auto','Automático'],['claro','Claro'],['escuro','Escuro']].map(([k,r])=>`<button type="button" data-t="${k}" class="${temaAtual()===k?'on':''}" onclick="aplicarTema('${k}')">${r}</button>`).join('')}</div></div>
 <div class="nota">Automático segue o modo claro/escuro do iPhone.</div>
 ${d?`<div class="sec">Cópia da Agenda</div><div class="grupo"><div class="lin"><label>Usuário</label><span class="val">${esc(d.usuario?.nome||'')}</span></div><div class="lin"><label>Acesso</label><span class="val">${edita()?'Alterar':'Somente leitura'}</span></div><div class="lin"><label>Cópia de</label><span class="val">${esc(quando(d.gerado_em))}</span></div><div class="lin"><label>Cartões</label><span class="val">${d.cartoes.length}</span></div></div>`:''}
 ${OM()?`<div class="sec">Orçamentos</div><div class="grupo"><div class="lin"><button class="acao" type="button" onclick="oQualComercial(false)" style="display:flex;align-items:center;justify-content:space-between"><span>Meu nome em Comercial</span><span class="val" style="flex:0 1 auto">${esc(oEuComercial()||'escolher')}</span></button></div></div><div class="nota">Usado no filtro “Meus” da aba Orçamentos.</div>`:''}
 ${ajustesOrigem()}
 <div class="sec">Segurança</div><div class="grupo"><div class="lin" id="linBio" style="display:none"><label style="flex:1">Desbloquear com Face ID</label><button class="tog${ls.get(K.bio)?' on':''}" type="button" aria-label="Desbloquear com Face ID" onclick="${ls.get(K.bio)?'bioDesativar()':'bioAtivar()'}"></button></div><div class="lin"><button class="acao" type="button" onclick="esquecerCodigo()">Esquecer o código neste iPhone</button></div></div><div class="nota" id="notaBio" style="display:none">Com o Face ID (ou Touch ID) ativado, o app abre sem digitar o código. O código fica guardado neste iPhone e só é usado depois que o Face ID confirmar que é você.</div>
 <div class="sec">App</div><div class="grupo"><div class="lin"><label>Versão</label><span class="val">${APP_VER}</span></div><div class="lin"><button class="acao" type="button" onclick="telaSobre()" style="display:flex;align-items:center;justify-content:space-between"><span>Sobre o aplicativo</span><span class="seta">${IC.seta}</span></button></div><div class="lin"><button class="acao" type="button" onclick="copiarDiagnostico()">Copiar diagnóstico</button></div></div>
 <div class="nota">O diagnóstico traz a versão, o aparelho e os últimos erros do app, para enviar ao suporte. Não leva o código nem o conteúdo das pendências.</div>
 </div>`;document.body.appendChild(t);bioDisponivel().then(ok=>{if(ok&&(S.codigo||ls.get(K.bio))){$('linBio').style.display='';$('notaBio').style.display=''}})}
function fmtDataVer(s){if(!s)return'';return /^\d{4}-\d{2}-\d{2}$/.test(s)?br(s):s}
function sobreStatus(){if(UPD.st==='chk')return'Verificando…';if(UPD.st==='ok')return'Versão atualizada';if(UPD.st==='disp')return`Nova versão disponível (${UPD.versao})`;if(UPD.st==='pronta')return'Atualização pronta para instalar';if(UPD.st==='off')return'Offline — sem conexão para verificar';return'Ainda não verificado'}
function sobreCorpoHtml(){let dtVer=APP_DATA||(UPD.versao===APP_VER?UPD.data:'');
 let temDisp=(UPD.st==='disp'||UPD.st==='pronta')&&UPD.versao&&UPD.versao!==APP_VER;
 let nota=temDisp&&UPD.novidades?`<div class="nota">${esc(UPD.novidades)}</div>`:UPD.st==='disp'?'<div class="nota">Baixando os arquivos da nova versão em segundo plano…</div>':UPD.st==='off'?'<div class="nota">Sem internet no momento. O aplicativo continua funcionando offline com a versão instalada.</div>':'';
 return `<div class="sec">Aplicativo</div><div class="grupo"><div class="lin"><label>Nome</label><span class="val">${esc(APP_NOME)}</span></div><div class="lin"><label>Versão</label><span class="val">${esc(APP_VER)}</span></div>${dtVer?`<div class="lin"><label style="flex:0 0 auto">Data da versão</label><span class="val">${esc(fmtDataVer(dtVer))}</span></div>`:''}</div>
 <div class="sec">Atualizações</div><div class="grupo"><div class="lin"><label style="flex:0 0 auto">Situação</label><span class="val">${esc(sobreStatus())}</span></div>${temDisp?`<div class="lin"><label>Disponível</label><span class="val">${esc(UPD.versao)}${UPD.data?' · '+esc(fmtDataVer(UPD.data)):''}</span></div>`:''}${UPD.em?`<div class="lin"><label style="flex:0 0 auto">Última checagem</label><span class="val">${esc(quando(new Date(UPD.em).toISOString()))}</span></div>`:''}</div>${nota}
 <div class="botoes"><button class="btn pri" type="button" onclick="verificarAtualizacao()"${UPD.st==='chk'?' disabled':''}>${UPD.st==='chk'?'Verificando…':'Verificar atualizações'}</button>${UPD.st==='pronta'&&swReg&&swReg.waiting?'<button class="btn" type="button" onclick="atualizarApp()">Atualizar aplicativo</button>':''}</div>`}
function renderSobre(){let c=$('sobreCorpo');if(c)c.innerHTML=sobreCorpoHtml()}
function voltarSobre(){if($('telaAjustes'))$('telaSobre')?.remove();else fecharTela()}
function telaSobre(){$('telaSobre')?.remove();let t=document.createElement('div');t.className='tela';t.id='telaSobre';
 t.innerHTML=`<div class="nav"><button onclick="voltarSobre()">${IC.voltar} Ajustes</button><b>Sobre o aplicativo</b><span></span></div><div class="corpo" id="sobreCorpo">${sobreCorpoHtml()}</div>`;
 document.body.appendChild(t)}
/* V1.9.4: pede ao iPhone para manter os dados guardados e avisa quem usa pelo Safari (sem instalar na Tela de Início),
   onde o iPhone pode apagar os dados após 7 dias sem uso. */
const INSTALADO=()=>!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));
function pGuardaDados(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>p||navigator.storage.persist()).catch(()=>{})}catch(e){}
 if(!INSTALADO()&&/iP(hone|ad|od)/.test(navigator.userAgent)&&(ls.get(K.env)||ls.get(KP.env))&&!sessionStorage.getItem('pa_aviso_inst')){try{sessionStorage.setItem('pa_aviso_inst','1')}catch(e){}
  setTimeout(()=>msg('Abra o app pela Tela de Início. Pelo Safari, o iPhone pode apagar a cópia e as alterações não enviadas após 7 dias sem uso.',8000),4000)}}
function diagnostico(){let e=[];try{e=JSON.parse(ls.get(ERR_K)||'[]')}catch(x){}let tam=0;try{for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);tam+=(k.length+(localStorage.getItem(k)||'').length)*2}}catch(x){}
 return [`Painel Agenda no iPhone — diagnóstico`,`Versão ${APP_VER} (${APP_DATA}) · ${new Date().toLocaleString('pt-BR')}`,`Aparelho: ${navigator.userAgent}`,`Aberto pela Tela de Início: ${INSTALADO()?'sim':'não'}`,
  `Agenda: ${S.dados?'cópia de '+quando(S.dados.gerado_em)+' · não enviadas: '+Object.keys(S.pend||{}).length:'não aberta'}`,`Pendências: ${P.dados?'cópia de '+quando(P.dados.gerado_em)+' · não enviadas: '+Object.keys(P.pend||{}).length:'não aberta'}`,
  `Guardadas com código anterior: Agenda ${(JSON.parse(ls.get(K.pend+'_antigos')||'[]')).length} · Pendências ${(JSON.parse(ls.get(KP.pend+'_antigos')||'[]')).length}`,`Espaço usado: ${Math.round(tam/1024)} KB`,
  `Erros registrados: ${e.length}`,...e.slice().reverse().map(x=>`- ${quando(x.em)} · v${x.v} · ${x.onde}: ${x.m}${x.s?' ['+x.s+']':''}`)].join('\n')}
async function copiarDiagnostico(){let t;try{t=diagnostico()}catch(e){t='diagnóstico indisponível: '+e.message}
 try{await navigator.clipboard.writeText(t);msg('Diagnóstico copiado. Cole na mensagem para o suporte.',5000)}catch(e){
  let a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();
  msg(ok?'Diagnóstico copiado. Cole na mensagem para o suporte.':'Não foi possível copiar o diagnóstico.',5000)}}
function esquecerCodigo(){ls.del(K.cod);ls.del(K.bio);msg('Código esquecido: o app vai pedir o código na próxima abertura.');if($('telaAjustes')){fecharTela();telaAjustes()}}
/* ---- Face ID / Touch ID: o código fica guardado neste iPhone e só é usado depois da biometria */
async function bioDisponivel(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
async function bioAtivar(){if(!S.codigo){msg('Abra a Agenda com o código antes.');return}try{let uid=crypto.getRandomValues(new Uint8Array(16));let cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Painel Agenda'},user:{id:uid,name:'painel-agenda',displayName:S.dados?.usuario?.nome||'Painel Agenda'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});ls.set(K.bio,b64(cred.rawId));ls.set(K.cod,S.codigo);msg('Face ID ativado: o app vai abrir com o seu rosto ou digital.')}catch(e){msg(e.name==='NotAllowedError'?'Face ID não foi ativado.':'Este aparelho não permitiu ativar o Face ID.')}fecharTela();telaAjustes()}
function bioDesativar(){ls.del(K.bio);msg('Face ID desativado. O código continua lembrado; use “Esquecer o código” para apagá-lo.');fecharTela();telaAjustes()}
async function bioVerificar(){try{let id=ls.get(K.bio);if(!id)return false;await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:ub64(id)}],userVerification:'required',timeout:60000}});return true}catch(e){return false}}
async function verificarAtualizacao(){await checarVersao(true)}

/* ---------- OneDrive direto (Microsoft Graph, login com a conta Microsoft da empresa) ----------
   Login OAuth 2.0 com PKCE, sem servidor e sem segredo. Os IDs vêm de onedrive.json (publicado junto com o app)
   ou são digitados em Ajustes. Sem os IDs, o app funciona só no modo Arquivo. */
const OD={cfg:'pa_od_cfg',tok:'pa_od_tok',pasta:'pa_od_pasta',mod:'pa_od_mod',pkce:'pa_od_pkce',conta:'pa_od_conta'};
const ESCOPO='openid profile offline_access User.Read Files.ReadWrite.All';
let ODCFG_SITE=null;
const origem=()=>ls.get('pa_origem')==='onedrive'?'onedrive':'arquivo';
const jget=k=>{try{return JSON.parse(ls.get(k)||'null')}catch(e){return null}};
function odCfg(){let c=jget(OD.cfg)||ODCFG_SITE||{};return c.clientId&&c.tenantId?c:null}
const odLogado=()=>!!jget(OD.tok)?.refresh;
const odPasta=()=>jget(OD.pasta);
const odRetorno=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const b64url=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function mudaOrigem(o){ls.set('pa_origem',o);S.odNova=null;fecharTela();telaAjustes();if(o==='onedrive'&&odLogado())odVerificar(false)}
function abrirCopia(){if(origem()!=='onedrive'){$('arq').click();return}if(!odCfg()){msg('Informe os IDs da Microsoft em Ajustes › Origem da agenda.');telaAjustes();return}if(!odLogado()){odEntrar();return}if(!odPasta()){odEscolherPasta();return}odVerificar(true)}
function odSalvarCfg(){let pes=S.odTipo==='pessoal';let c={clientId:$('odCli').value.trim(),tenantId:pes?'consumers':$('odTen').value.trim(),tipo:pes?'pessoal':'empresa'};let re=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;if(!re.test(c.clientId)||!(pes||re.test(c.tenantId)||/\./.test(c.tenantId))){msg(pes?'Confira o ID do aplicativo: formato 8-4-4-4-12 (letras e números).':'Confira os IDs: cada um tem o formato 8-4-4-4-12 (letras e números).');return}ls.set(OD.cfg,JSON.stringify(c));msg('IDs salvos.');fecharTela();telaAjustes()}
function odLimparCfg(){if(!confirm('Apagar os IDs da Microsoft e sair da conta neste iPhone?'))return;ls.del(OD.cfg);odSair(true)}
async function odEntrar(){let c=odCfg();if(!c){msg('Faltam os IDs da Microsoft.');return}if(!navigator.onLine){msg('Sem internet agora.');return}
 let v=b64url(crypto.getRandomValues(new Uint8Array(48))),st=b64url(crypto.getRandomValues(new Uint8Array(16)));
 let ch=b64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));ls.set(OD.pkce,JSON.stringify({v,st}));
 let q=new URLSearchParams({client_id:c.clientId,response_type:'code',redirect_uri:odRetorno(),response_mode:'query',scope:ESCOPO,code_challenge:ch,code_challenge_method:'S256',state:st,prompt:'select_account'});
 location.href=`https://login.microsoftonline.com/${encodeURIComponent(c.tenantId)}/oauth2/v2.0/authorize?${q}`}
async function odToken(form){let c=odCfg();let r=await fetch(`https://login.microsoftonline.com/${encodeURIComponent(c.tenantId)}/oauth2/v2.0/token`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:c.clientId,scope:ESCOPO,...form})});let j=await r.json();if(!r.ok)throw new Error(j.error_description?.split('\r')[0]||j.error||('HTTP '+r.status));ls.set(OD.tok,JSON.stringify({access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in-120)*1000}));return j.access_token}
async function odRetornoLogin(){let q=new URLSearchParams(location.search);if(!q.has('code')&&!q.has('error'))return;history.replaceState(null,'',odRetorno());
 if(q.has('error')){let d=(q.get('error_description')||q.get('error')).split('\n')[0];msg(/AADSTS65001|consent|admin/i.test(d)?'A Microsoft pediu aprovação do administrador (TI) para este app.':'Login não concluído: '+d,7000);return}
 let p=jget(OD.pkce);ls.del(OD.pkce);if(!p||p.st!==q.get('state')){msg('Login não confirmado. Tente de novo.');return}
 try{ls.set('pa_origem','onedrive');await odToken({grant_type:'authorization_code',code:q.get('code'),redirect_uri:odRetorno(),code_verifier:p.v});let me=await odGraph('/me?$select=displayName,mail,userPrincipalName');ls.set(OD.conta,JSON.stringify({nome:me.displayName,email:me.mail||me.userPrincipalName}));msg('Conectado à Microsoft como '+(me.mail||me.userPrincipalName)+'.');S.odPosLogin=true}catch(e){msg('Login não concluído: '+e.message,7000)}}
async function odAcesso(){let t=jget(OD.tok);if(!t)throw new Error('Entre com a conta Microsoft.');if(t.access&&Date.now()<t.exp)return t.access;
 try{return await odToken({grant_type:'refresh_token',refresh_token:t.refresh})}catch(e){ls.del(OD.tok);throw new Error('A sessão Microsoft expirou. Entre de novo em Ajustes.')}}
async function odGraph(path,opt={},bruto){let tk=await odAcesso();let r=await fetch('https://graph.microsoft.com/v1.0'+path,{...opt,headers:{Authorization:'Bearer '+tk,...(opt.headers||{})}});if(bruto)return r;if(r.status===404){let e=new Error('não encontrado');e.st=404;throw e}if(!r.ok){let j={};try{j=await r.json()}catch(e){}throw new Error(j.error?.message||('HTTP '+r.status))}return r.status===204?null:r.json()}
function odSair(semPergunta){if(!semPergunta&&!confirm('Sair da conta Microsoft neste iPhone? A Agenda já aberta continua no iPhone.'))return;[OD.tok,OD.conta,OD.mod].forEach(k=>ls.del(k));S.odNova=null;msg('Saiu da conta Microsoft.');fecharTela();telaAjustes()}
/* verifica se há agenda.painel mais nova na pasta escolhida */
async function odVerificar(manual,opts={}){
 let ptr=!!opts.ptr;
 if(odVerificar._emCurso){if(!ptr&&manual)msg('Verificação da agenda já em andamento.');return odVerificar._emCurso}
 const run=(async()=>{
  if(ptr&&origem()!=='onedrive'){msg('Modo arquivo local: não há acesso automático ao arquivo. Selecione novamente o arquivo em Abrir cópia.',5000);return}
  if(!odCfg()){if(ptr)msg('OneDrive não configurado. Informe os IDs em Ajustes › Origem da agenda.',5000);else if(manual)abrirCopia();return}
  if(!odLogado()||!odPasta()){if(ptr)msg(!odLogado()?'Entre com a conta Microsoft em Ajustes › Origem da agenda.':'Escolha a pasta do OneDrive em Ajustes › Origem da agenda.',5000);else if(manual)abrirCopia();return}
  if(!navigator.onLine){if(ptr)msg('Sem conexão com a internet. Os dados atuais foram mantidos.',4500);else if(manual)msg('Sem internet agora.');return}
  let pa=odPasta();
  try{
   if(ptr)ptrUi('load');else if(manual)msg('Procurando no OneDrive…',15000);
   let it=await odGraph(`/drives/${pa.d}/items/${pa.id}:/agenda.painel`);
   let novo=!S.dados||it.lastModifiedDateTime!==ls.get(OD.mod);
   S.odNova=novo?{mod:it.lastModifiedDateTime,url:it['@microsoft.graph.downloadUrl']}:null;
   if(ptr){
    if(novo)await odCarregar({ptr:true});
    else{avisoCopia();semCopiaNova(S.dados?.gerado_em,false)}
   }else if(manual){
    if(novo)await odCarregar();else msg('Você já está com a cópia mais recente ('+quando(it.lastModifiedDateTime)+').');
   }else if(novo&&!S.dados)await odCarregar();
   else if(S.dados)avisoCopia();
  }catch(e){
   if(ptr){
    if(!navigator.onLine)msg('Sem conexão com a internet. Os dados atuais foram mantidos.',4500);
    else msg(e.st===404?'Não achei agenda.painel na pasta '+pa.nome+'. Os dados atuais foram mantidos.':'Não foi possível verificar a agenda: '+e.message+'. Os dados atuais foram mantidos.',6000);
   }else if((manual||!S.dados)&&!(e.st===404&&MODO==='pend')){
    msg(e.st===404?'Não achei agenda.painel na pasta '+pa.nome+'. Escolha outra pasta em Ajustes.':'OneDrive: '+e.message,6000);
   }
  }
 })();
 odVerificar._emCurso=run;
 try{return await run}finally{odVerificar._emCurso=null}
}
async function odCarregar(opts={}){
 let ptr=!!opts.ptr,n=S.odNova;
 if(!n)return odVerificar(true,opts);
 try{
  if(!ptr)msg('Baixando do OneDrive…',15000);
  let r=await fetch(n.url);if(!r.ok)throw new Error('HTTP '+r.status);
  let env=JSON.parse(await r.text());
  if(ptr&&S.env&&env.formato==='painel-agenda-cifrado'&&env.dados&&env.gerado_em===S.env.gerado_em&&env.dados===S.env.dados){
   ls.set(OD.mod,n.mod);S.odNova=null;avisoCopia();semCopiaNova(S.dados?.gerado_em,false);return true;
  }
  S.odNova=null;
  let ok=await carregarEnvelope(env,ptr?{semMsgSucesso:true}:{});
  if(ok){ls.set(OD.mod,n.mod);if(ptr)msg('Agenda atualizada com sucesso.',4000);return true}
  avisoCopia();return false;
 }catch(e){
  if(ptr){
   if(!navigator.onLine)msg('Sem conexão com a internet. Os dados atuais foram mantidos.',4500);
   else msg('Não foi possível baixar a agenda: '+e.message+'. Os dados atuais foram mantidos.',6000);
  }else msg('Não foi possível baixar: '+e.message,6000);
  return false;
 }
}
async function odGravar(nome,texto){let pa=odPasta();return odGraph(`/drives/${pa.d}/items/${pa.id}:/${encodeURIComponent(nome)}:/content`,{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:texto})}
/* escolher a pasta: Meus arquivos ou Compartilhados comigo */
function odEscolherPasta(){fecharTela();let t=document.createElement('div');t.className='tela';t.id='telaPasta';t.innerHTML=`<div class="nav"><button onclick="odPilhaVolta()">${IC.voltar} <span id="pVolta">Ajustes</span></button><b id="pTit">Escolher pasta</b><span></span></div><div class="corpo"><div class="nota" style="margin-top:4px">Escolha a pasta onde o Painel grava <b>agenda.painel</b> para você.</div><div class="grupo" id="pLista"><div class="carr">Carregando…</div></div><div class="botoes" id="pBot"></div></div>`;document.body.appendChild(t);S.pilha=[];odPastaRaiz()}
function odPastaRaiz(){$('pTit').textContent='Escolher pasta';$('pVolta').textContent='Ajustes';$('pBot').innerHTML='';$('pLista').innerHTML=`<button class="pit" onclick="odAbrirPasta(null,'root','Meus arquivos')"><span class="ic">🗂️</span><span class="nm">Meus arquivos</span><span class="seta">${IC.seta}</span></button><button class="pit" onclick="odCompart()"><span class="ic">👥</span><span class="nm">Compartilhados comigo</span><span class="seta">${IC.seta}</span></button>`}
function odPilhaVolta(){if(!S.pilha.length){fecharTela();telaAjustes();return}S.pilha.pop();let a=S.pilha.pop();if(!a){odPastaRaiz();return}a.comp?odCompart():odAbrirPasta(a.d,a.id,a.nome)}
async function odCompart(){S.pilha.push({comp:1});$('pTit').textContent='Compartilhados';$('pVolta').textContent='Voltar';$('pBot').innerHTML='';$('pLista').innerHTML='<div class="carr">Carregando…</div>';
 try{let j=await odGraph('/me/drive/sharedWithMe');let it=(j.value||[]).filter(x=>x.remoteItem?.folder);$('pLista').innerHTML=it.length?it.map(x=>`<button class="pit" onclick="odAbrirPasta('${x.remoteItem.parentReference.driveId}','${x.remoteItem.id}',${esc(JSON.stringify(x.name))})"><span class="ic">📁</span><span class="nm">${esc(x.name)}</span><span class="seta">${IC.seta}</span></button>`).join(''):'<div class="carr">Nenhuma pasta compartilhada com você.</div>'}catch(e){$('pLista').innerHTML=`<div class="carr">${esc(e.message)}</div>`}}
async function odAbrirPasta(d,id,nomeP){S.pilha.push({d,id,nome:nomeP});$('pTit').textContent=nomeP;$('pVolta').textContent='Voltar';$('pLista').innerHTML='<div class="carr">Carregando…</div>';$('pBot').innerHTML='';
 try{if(!d){let r=await odGraph('/me/drive/root?$select=id,parentReference');d=r.parentReference.driveId;id=r.id;S.pilha[S.pilha.length-1]={d,id,nome:nomeP}}
  let j=await odGraph(`/drives/${d}/items/${id}/children?$top=200&$select=id,name,folder,file,lastModifiedDateTime`);let v=(j.value||[]);let pastas=v.filter(x=>x.folder).sort((a,b)=>a.name.localeCompare(b.name));let ag=v.find(x=>x.name==='agenda.painel'),pe=v.find(x=>x.name==='pendencias.painel');
  $('pLista').innerHTML=(ag?`<div class="pit ok"><span class="ic">✅</span><span class="nm">agenda.painel<br><small>cópia de ${esc(quando(ag.lastModifiedDateTime))}</small></span></div>`:'')+(pastas.map(x=>`<button class="pit" onclick="odAbrirPasta('${d}','${x.id}',${esc(JSON.stringify(x.name))})"><span class="ic">📁</span><span class="nm">${esc(x.name)}</span><span class="seta">${IC.seta}</span></button>`).join('')||(ag?'':'<div class="carr">Pasta vazia.</div>'));
  $('pBot').innerHTML=(ag||pe)?`${pe?`<div class="nota" style="margin:0 0 8px">✅ pendencias.painel (Pendências) — cópia de ${esc(quando(pe.lastModifiedDateTime))}</div>`:''}<button class="btn pri" onclick="odUsarPasta('${d}','${id}',${esc(JSON.stringify(nomeP))},${ag?'true':'false'})">Usar esta pasta</button>`:`<div class="nota">Esta pasta não tem agenda.painel nem pendencias.painel. Entre na sua subpasta.</div>`}
 catch(e){$('pLista').innerHTML=`<div class="carr">${esc(e.message)}</div>`}}
function odUsarPasta(d,id,nomeP,temAgenda=true){ls.set(OD.pasta,JSON.stringify({d,id,nome:nomeP}));ls.del(OD.mod);ls.del(KP.mod);S.odNova=null;P.odNova=null;fecharTela();msg('Pasta escolhida: '+nomeP+'.');
 if(!temAgenda){P.ini=true;irModo('pend');pOdVerificar(true);return}odVerificar(true);if(MODO==='pend')pOdVerificar(true)}
function ajustesOrigem(){let o=origem(),c=odCfg(),pa=odPasta(),ct=jget(OD.conta);
 let h=`<div class="sec">Origem da agenda</div><div class="grupo"><div class="seg">${[['arquivo','Arquivo (como hoje)'],['onedrive','OneDrive direto']].map(([k,r])=>`<button type="button" class="${o===k?'on':''}" onclick="mudaOrigem('${k}')">${r}</button>`).join('')}</div>`;
 if(o==='arquivo')return h+`</div><div class="nota">Abre o arquivo pelo app Arquivos e envia as alterações salvando um arquivo na sua pasta.</div>`;
 if(!c){let pes=S.odTipo==='pessoal';return h+`<div class="seg">${[['empresa','Conta da empresa'],['pessoal','Conta pessoal']].map(([v,r])=>`<button type="button" class="${(pes?'pessoal':'empresa')===v?'on':''}" onclick="S.odTipo='${v}';fecharTela();telaAjustes()">${r}</button>`).join('')}</div><div class="lin"><div class="col"><small>ID do aplicativo (cliente)</small><input class="campo" id="odCli" data-livre="" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="cole aqui"></div></div>${pes?'':`<div class="lin"><div class="col"><small>ID do diretório (locatário)</small><input class="campo" id="odTen" data-livre="" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="cole aqui"></div></div>`}<div class="lin"><button class="acao" type="button" onclick="odSalvarCfg()">Salvar ${pes?'ID':'IDs'}</button></div></div><div class="nota">${pes?'OneDrive pessoal (Outlook/Hotmail): cole o ID do aplicativo cadastrado com a opção “contas pessoais da Microsoft”.':'OneDrive da empresa: cole os dois IDs que a TI informar após cadastrar o app.'} Endereço de retorno para o cadastro:<br><span class="uri">${esc(odRetorno())}</span><br>Enquanto isso, use “Arquivo (como hoje)”, que funciona com qualquer OneDrive.</div>`}
 if(!odLogado())return h+`<div class="lin"><button class="acao" type="button" onclick="odEntrar()">Entrar com a conta Microsoft</button></div>${jget(OD.cfg)?`<div class="lin"><button class="acao" type="button" style="color:var(--perigo)" onclick="odLimparCfg()">Apagar os IDs</button></div>`:''}</div><div class="nota">Use o login da empresa. Na primeira vez a Microsoft pode pedir para você aceitar as permissões.</div>`;
 return h+`<div class="lin"><label>Conta</label><span class="val">${esc(ct?.email||'conectada')}${c.tenantId==='consumers'?' (pessoal)':''}</span></div><div class="lin"><label>Pasta</label><span class="val">${pa?esc(pa.nome):'—'}</span></div><div class="lin"><button class="acao" type="button" onclick="odEscolherPasta()">${pa?'Trocar pasta':'Escolher pasta'}</button></div>${pa?`<div class="lin"><button class="acao" type="button" onclick="fecharTela();if(MODO==='pend')pOdVerificar(true);else odVerificar(true)">Procurar cópia mais nova</button></div>`:''}<div class="lin"><button class="acao" type="button" style="color:var(--perigo)" onclick="odSair()">Sair da conta Microsoft</button></div></div><div class="nota">O app procura uma cópia mais nova sempre que é aberto. “Enviar” grava as alterações direto na pasta.</div>`}
