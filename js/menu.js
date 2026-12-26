'use strict';
/* V1.8.5: modo busca enquanto há texto na busca da aba aberta; a barra de abas some só com o teclado aberto */
function mbAtualizar(){let q=MODO==='pend'?P.busca:MODO==='orc'?O.busca:S.busca;document.body.classList.toggle('mb',!!String(q||'').trim())}
document.addEventListener('focusin',e=>{if(e.target.matches?.('.campoBusca input'))document.body.classList.add('mbf')});
document.addEventListener('focusout',e=>{if(e.target.matches?.('.campoBusca input'))document.body.classList.remove('mbf')});
function irModo(m){MODO=m;ls.set(KP.modo,m);document.querySelectorAll('.tela').forEach(t=>t.remove());SHELL='';window.scrollTo(0,0);render();if(m==='pend')pIniciar()}
/* ---------- V1.8.0: barra de baixo com os módulos (Agenda · Pendências · Orçamentos · Enviar · Mais), botão + flutuante e "Hoje" embaixo */
const IC2={
 agenda:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 pend:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/></svg>',
 orc:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
 plus:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 mais:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>'};
function nPendHoje(){return P.dados?pVista().filter(p=>pResps(p).includes(pEu())&&p.status!=='concluida'&&(pAtrasada(p)||pProx(p)===pHoje())).length:0}
function temAgenda(){return !!(S.dados||ls.get(K.env))}
function barraHtml(){let np=nPendHoje();let pe=MODO==='pend';let n=pe?Object.keys(P.pend).length:Object.keys(S.pend).length;
 let podeEnv=pe?(P.dados&&pEdita()):(edita()||orcEdita()||n);
 let b=(on,ac,ic,r,bd)=>`<button class="aba${on?' on':''}"${on?' aria-current="page"':''} onclick="${ac}">${ic}${r}${bd?`<span class="bdg">${bd}</span>`:''}</button>`;
 return (temAgenda()?b(MODO==='agenda',MODO==='agenda'?'irHoje()':"irModo('agenda')",IC2.agenda,'Agenda'):'')
  +b(pe,"irModo('pend')",IC2.pend,'Pendências',np)
  +(OM()||orcAntigo()?b(MODO==='orc',"irModo('orc')",IC2.orc,'Orçamentos'):'')
  +(podeEnv?b(false,pe?'pTelaEnviar()':'telaEnviar()',IC.enviar,'Enviar',n):'')
  +b(false,'maisMenu()',IC2.mais,'Mais')}
function maisMenu(){let pe=MODO==='pend';let atu=pe?'pAtualizar()':'abrirCopia()';let rot=pe&&origem()!=='onedrive'?'Abrir cópia':'Atualizar cópia';
 folha(`<div class="gr"><button class="op esq" onclick="fechaFolha();${atu}"><span>↻ ${rot}</span></button><button class="op esq" onclick="fechaFolha();telaAjustes()"><span>⚙ Ajustes</span></button><button class="op esq" onclick="fechaFolha();telaSobre()"><span style="color:var(--sub)">Sobre o app</span><small style="color:var(--muted)">v${APP_VER}</small></button></div>`)}
function fabHtml(){if(MODO==='agenda'&&S.dados&&edita())return `<button class="fab" aria-label="Novo cartão" onclick="editar(null)">${IC2.plus}</button>`;if(MODO==='pend'&&P.dados&&pEdita())return `<button class="fab" aria-label="Nova pendência" onclick="pEditar(null)">${IC2.plus}</button>`;return ''}
