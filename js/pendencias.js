'use strict';
/* ---------- abrir a cópia das Pendências ---------- */
async function pCarregarEnvelope(env,opts={}){
 if(env.formato!=='painel-agenda-cifrado'||!env.dados){msg('Este não é o arquivo pendencias.painel.');return false}
 if(env.modo!=='pendencias'){msg('Este é o arquivo da Agenda. Em Pendências, escolha pendencias.painel.');return false}
 let dados=null,codigo='';
 for(let c of [P.codigo,S.codigo].filter(Boolean)){try{dados=await abrir(env,c);codigo=c;break}catch(e){}}
 if(!dados){let r=await desbloquear(env,`Pendências de ${quando(env.gerado_em)} para ${env.para||''}. Digite o seu código.`);if(!r)return false;dados=r.dados;codigo=r.codigo}
 if(dados.formato!=='pendencias-celular'){msg('Arquivo não reconhecido.');return false}
 P.env=env;P.dados=dados;P.codigo=codigo;P.odNova=null;if(!ls.set(KP.env,JSON.stringify(env)))msg('Sem espaço no iPhone para guardar a cópia; ela vale só até fechar o app.');
 await pCarregarPend();if(!opts.quieto)msg(`Pendências carregadas: ${dados.pendencias.length}.`);if(MODO==='pend')renderPend();return true}
async function pIniciar(){if(P.ini)return;P.ini=true;
 let raw=ls.get(KP.env);if(raw&&!P.dados){try{await pCarregarEnvelope(JSON.parse(raw),{quieto:true})}catch(e){}}
 if(origem()==='onedrive'&&odLogado()&&odPasta())pOdVerificar(false)}
async function pCarregarPend(){P.pend={};P.enviadas=[];let raw=ls.get(KP.pend);if(raw){try{let p=await abrir(JSON.parse(raw),P.codigo);if(p.usuario===pEu()){P.pend=p.itens||{};P.enviadas=p.enviadas||[];P.seq=p.seq||0}}catch(e){logErro('alterações das Pendências',e);guardarAntigo(KP.pend,raw)}}if(pPodar())await pSalvarPend();
 // recuperadas entram antes das atuais, na ordem em que foram feitas
 setTimeout(()=>recuperarAntigos(KP.pend,pEu(),p=>{let n=0,ve=Object.values(p.itens||{}).sort((a,b)=>a.ord-b.ord),at=Object.values(P.pend).sort((a,b)=>a.ord-b.ord);
   ve.forEach(x=>x.ord=++n);at.forEach(x=>x.ord=++n);P.pend={...(p.itens||{}),...P.pend};P.enviadas=[...(p.enviadas||[]),...P.enviadas];P.seq=n},async()=>{await pSalvarPend();if(MODO==='pend')renderPend()}),800)}
async function pSalvarPend(){let env=await fechar({usuario:pEu(),itens:P.pend,enviadas:P.enviadas,seq:P.seq},P.codigo);if(!ls.set(KP.pend,JSON.stringify(env)))msg('Sem espaço no iPhone para guardar as alterações.')}
/* enviadas somem quando o computador avisa que leu o arquivo; continuam enquanto ele estiver na pasta aguardando */
function pPodar(){let d=P.dados,antes=P.enviadas.length;if(!antes)return false;let proc=d.envios_processados||[],pend=d.envios_pendentes||[],g=new Date(d.gerado_em).getTime();
 P.enviadas=P.enviadas.filter(l=>{if(proc.includes(l.arq))return false;if(pend.includes(l.arq))return true;return !(g>new Date(l.em).getTime()+2*36e5)});return P.enviadas.length!==antes}
$('arqPend').onchange=async ev=>{let f=ev.target.files[0];ev.target.value='';if(!f)return;let env;try{env=JSON.parse(await f.text())}catch(e){msg('Arquivo inválido. Escolha pendencias.painel da sua pasta.');return}if(env.formato==='painel-agenda-cifrado'&&env.modo!=='pendencias'){await carregarEnvelope(env);return}await pCarregarEnvelope(env)};
function pAtualizar(){if(origem()==='onedrive'){if(!odCfg()||!odLogado()||!odPasta()){abrirCopia();return}if(P.odNova){pOdCarregar();return}pOdVerificar(true);return}$('arqPend').click()}
async function pOdVerificar(manual,opts={}){let ptr=!!opts.ptr;
 if(ptr&&origem()!=='onedrive'){msg('Modo arquivo local: não há acesso automático ao arquivo. Selecione novamente o arquivo em Abrir cópia.',5000);return}
 if(!odCfg()||!odLogado()||!odPasta()){if(ptr)msg(!odCfg()?'OneDrive não configurado. Informe os IDs em Ajustes › Origem da agenda.':!odLogado()?'Entre com a conta Microsoft em Ajustes › Origem da agenda.':'Escolha a pasta do OneDrive em Ajustes › Origem da agenda.',5000);else if(manual)abrirCopia();return}
 if(pOdVerificar._em)return pOdVerificar._em;let pa=odPasta();
 const run=(async()=>{try{
  if(!navigator.onLine){if(ptr)msg('Sem conexão com a internet. Os dados atuais foram mantidos.',4500);else if(manual)msg('Sem internet agora.');return}
  if(ptr)ptrUi('load');else if(manual)msg('Procurando no OneDrive…',15000);
  let it=await odGraph(`/drives/${pa.d}/items/${pa.id}:/pendencias.painel`);
  let novo=!P.dados||it.lastModifiedDateTime!==ls.get(KP.mod);
  P.odNova=novo?{mod:it.lastModifiedDateTime,url:it['@microsoft.graph.downloadUrl']}:null;
  if(!novo){if(ptr)semCopiaNova(P.dados?.gerado_em,true);else if(manual)msg('Você já está com a cópia mais recente ('+quando(it.lastModifiedDateTime)+').');pAvisoCopia();return}
  if(manual||ptr||!P.dados)await pOdCarregar({ptr,quieto:!manual&&!ptr});else pAvisoCopia();
 }catch(e){if(ptr)msg(!navigator.onLine?'Sem conexão com a internet. Os dados atuais foram mantidos.':(e.st===404?'Não achei pendencias.painel na pasta '+pa.nome+'. Os dados atuais foram mantidos.':'Não foi possível verificar as pendências: '+e.message+'. Os dados atuais foram mantidos.'),6000);
  else if(manual||!P.dados)msg(e.st===404?'Ainda não há pendencias.painel na pasta '+pa.nome+'. Peça ao administrador para ligar as Pendências no celular.':'OneDrive: '+e.message,6000)}})();
 pOdVerificar._em=run;try{return await run}finally{pOdVerificar._em=null}}
async function pOdCarregar(opts={}){let n=P.odNova;if(!n)return pOdVerificar(true,opts);
 try{if(!opts.ptr&&!opts.quieto)msg('Baixando do OneDrive…',15000);let r=await fetch(n.url);if(!r.ok)throw new Error('HTTP '+r.status);let env=JSON.parse(await r.text());
  if(P.env&&env.gerado_em===P.env.gerado_em&&env.dados===P.env.dados){ls.set(KP.mod,n.mod);P.odNova=null;pAvisoCopia();if(opts.ptr)semCopiaNova(P.dados?.gerado_em,true);return true}
  P.odNova=null;let ok=await pCarregarEnvelope(env,{quieto:true});
  if(ok){ls.set(KP.mod,n.mod);if(!opts.quieto)msg(opts.ptr?'Pendências atualizadas com sucesso.':`Pendências carregadas: ${P.dados.pendencias.length}.`,4000);return true}pAvisoCopia();return false}
 catch(e){msg((opts.ptr?'Não foi possível baixar as pendências: ':'Não foi possível baixar: ')+e.message+(opts.ptr?'. Os dados atuais foram mantidos.':''),6000);return false}}
/* avisos no topo da lista: cópia mais nova no OneDrive (Carregar) e cópia antiga (mais de 24 h) — iguais aos da Agenda */
function pAvisoCopia(){let el=$('pAviso');if(!el||!P.dados)return;let h='';
 let res=(P.dados.resultados||[]).slice(-1)[0],falhas=res?(res.itens||[]).filter(i=>!i.ok):[];
 if((falhas.length||res?.erro)&&ls.get('pa_pres_visto')!==res.arquivo)h+=`<div class="aviso pav" onclick="pTelaEnviar()"><span><b>⚠ ${res.erro?'Envio recusado':falhas.length+' alteração(ões) não entraram'}</b> no último envio. Toque para ver o motivo.</span></div>`;
 let np=Object.keys(P.pend).length;if(!pEdita()&&np)h+=`<div class="aviso"><span>Seu acesso agora é só de consulta: ${np} alteração(ões) guardada(s) no iPhone não poderão ser enviadas.</span><button onclick="pDescartarTudo()">Descartar</button></div>`;
 if(P.odNova&&origem()==='onedrive')h+=`<div class="aviso nova"><span>Há uma cópia mais nova das pendências no OneDrive (${esc(quando(P.odNova.mod))}).</span><button onclick="pOdCarregar()">Carregar</button><button class="x" aria-label="Fechar aviso" onclick="P.odNova=null;pAvisoCopia()">×</button></div>`;

 // V1.7.2: cópia antiga é indicada na linha do topo (copiaHtml)
 el.innerHTML=h}

/* ---------- alterações guardadas no iPhone (aplicadas na tela até o computador confirmar) ---------- */
function pClonar(o){return JSON.parse(JSON.stringify(o))}
function pAplicarLocal(lst,ch,marca){let p=lst.find(x=>x.id===ch.pendencia_id);
 if(ch.tipo==='nova'){let d=ch.dados;lst.push({...pClonar(d),id:ch.pendencia_id,criado_por:pEu(),responsavel_email:d.responsaveis[0],versao:0,status:d.status||'aberta',
  passos:(d.passos||[]).map(a=>({...a})),atualizacoes:(d.novas_atualizacoes||[]).map(t=>({autor:pEu(),texto:t,em:'',local:1})),_m:marca});return}
 if(!p)return;p._m=marca;
 if(ch.tipo==='passo'){let a=pPassos(p).find(x=>x.id===ch.passo_id);if(a)a.feita=ch.feita;if(ch.feita&&p.status==='aberta')p.status='andamento'}
 else if(ch.tipo==='atualizacao')p.atualizacoes=[...(p.atualizacoes||[]),{autor:pEu(),texto:ch.texto,em:'',local:1}];
 else if(ch.tipo==='concluir')p.status=pPodeConcluir(p)?'concluida':'solicitada';
 else if(ch.tipo==='confirmar')p.status='concluida';
 else if(ch.tipo==='devolver')p.status=p.status_antes_pedido||'andamento';
 else if(ch.tipo==='editar'){let d=ch.dados;Object.assign(p,{titulo:d.titulo,vinculo:d.vinculo,numero_orcamento:d.numero_orcamento,projeto_nome:d.projeto_nome,etapa:d.etapa,categoria:d.categoria,descricao:d.descricao,prazo:d.prazo,prioridade:d.prioridade,responsaveis:d.responsaveis,passos:(d.passos||[]).map(a=>({...a}))});
  if(d.status==='concluida'&&p.status!=='concluida')p.status=pPodeConcluir(p)?'concluida':'solicitada';else if(d.status!=='concluida')p.status=d.status;
  p.atualizacoes=[...(p.atualizacoes||[]),...(d.novas_atualizacoes||[]).map(t=>({autor:pEu(),texto:t,em:'',local:1}))]}}
function pVista(){if(!P.dados)return[];let lst=pClonar(P.dados.pendencias);
 for(let l of P.enviadas)for(let ch of Object.values(l.itens).sort((a,b)=>a.ord-b.ord))pAplicarLocal(lst,ch,'env');
 for(let ch of Object.values(P.pend).sort((a,b)=>a.ord-b.ord))pAplicarLocal(lst,ch,'pend');return lst}
function pOriginal(pid){return P.dados.pendencias.find(x=>x.id===pid)}
/* registra uma alteração; dobra na pendência nova ou na edição pendente da mesma pendência */
async function pAdd(ch){ch.cid=ch.cid||pUid();ch.ord=++P.seq;let pid=ch.pendencia_id;
 let alvo=Object.values(P.pend).find(x=>(x.tipo==='nova'||x.tipo==='editar')&&x.pendencia_id===pid);
 if(alvo&&ch.tipo!=='editar'){let d=alvo.dados;
  if(ch.tipo==='passo'){let a=(d.passos||[]).find(x=>x.id===ch.passo_id);if(a)a.feita=ch.feita}
  else if(ch.tipo==='atualizacao')d.novas_atualizacoes=[...(d.novas_atualizacoes||[]),ch.texto];
  else if(ch.tipo==='concluir')d.status='concluida';
  else{P.pend[ch.tipo+':'+pid]=ch}
 }else if(ch.tipo==='passo'){let k='passo:'+pid+':'+ch.passo_id;let o=pOriginal(pid);let a=o&&pPassos(o).find(x=>x.id===ch.passo_id);
  if(a&&!!a.feita===!!ch.feita&&!P.enviadas.some(l=>Object.values(l.itens).some(x=>x.tipo==='passo'&&x.passo_id===ch.passo_id)))delete P.pend[k];else P.pend[k]=ch}
 else if(ch.tipo==='editar'){
  for(let [k,x] of Object.entries(P.pend))if(x.pendencia_id===pid&&x.tipo!=='nova'&&x.tipo!=='editar'){if(x.tipo==='atualizacao')ch.dados.novas_atualizacoes=[...(ch.dados.novas_atualizacoes||[]),x.texto];delete P.pend[k]}
  if(alvo&&alvo.tipo==='nova'){alvo.dados={...ch.dados,novas_atualizacoes:[...(alvo.dados.novas_atualizacoes||[]),...(ch.dados.novas_atualizacoes||[])]};alvo.titulo=ch.dados.titulo}
  else P.pend['editar:'+pid]=ch}
 else if(ch.tipo==='nova')P.pend['nova:'+pid]=ch;
 else P.pend[(ch.tipo==='atualizacao'?'at:'+ch.cid:ch.tipo+':'+pid)]=ch;
 await pSalvarPend();renderPend()}

/* ---------- tela principal ---------- */
function renderPend(){let topo=`<div class="topo"><div class="l1"><div class="mes">Pendências</div><div class="acoes">${P.dados&&!pEdita()?'<span class="chip">Só consulta</span>':P.dados&&pAdmin()?'<span class="chip">Administrador</span>':''}</div></div>
 <div class="quem"><span>${P.dados?`${esc(P.dados.eu.nome)} · ${copiaHtml(P.dados.gerado_em,'pAtualizar()')}`:'Pendências de Orçamentos'}</span></div>
 </div>`;
 SHELL='';let n=Object.keys(P.pend).length;
 let abas=`${fabHtml()}<nav class="abas">${barraHtml()}</nav>`;
 if(!P.dados){$('app').innerHTML=topo+`<main><div class="inicio" style="padding-top:28px"><h2>Pendências no iPhone</h2><p>As suas pendências de orçamentos, com os passos para marcar.</p><ol class="passos"><li>O administrador liga as <b>Pendências no celular</b> no Painel (Configurações › Celular). O arquivo <b>pendencias.painel</b> aparece na mesma pasta da agenda.painel.</li><li>${origem()==='onedrive'?'Toque em <b>Atualizar</b>.':'Toque em <b>Abrir cópia</b> e escolha <b>pendencias.painel</b> em Arquivos › OneDrive › a sua pasta.'}</li><li>Use o mesmo código da Agenda.</li></ol><button class="btn pri" onclick="pAtualizar()">${origem()==='onedrive'?'Buscar no OneDrive':'Abrir pendencias.painel'}</button></div></main>`+abas;return}
 $('app').innerHTML=topo+`<div class="busca"><label class="campoBusca">${IC.busca}<input type="search" autocomplete="off" name="filtro_pendencias" placeholder="Buscar pendência ou orçamento" value="${esc(P.busca)}" oninput="P.busca=this.value;pLista()"></label></div><div class="ptr" id="ptr" aria-live="polite"><span class="ptr-ic" id="ptrIc">↓</span><span class="ptr-txt" id="ptrTxt">Puxe para atualizar</span></div><main><div id="pAviso"></div><div id="plista"></div></main>`+abas;pLista()}

function pPer(n){P.per=n;ls.set(KP.per,String(n));renderPend()}
/* V1.7.6: ordem das pendências por Prazo (grupos) ou por Nº do orçamento */
P.ord=ls.get('pa_pord')==='numero'?'numero':'prazo';
function pOrd(v){P.ord=v;ls.set('pa_pord',v);pLista()}
function pLista(){mbAtualizar();let eu=pEu(),q=normTxt(P.busca),hj=pHoje(),fim=somaDias(hj,P.per-1);
 let base=pVista().filter(p=>(P.vis==='todas'||pResps(p).includes(eu)||pAguardaMinha(p))&&(!q||normTxt([pNomeP(p),p.numero_orcamento,p.projeto_nome,p.etapa,p.categoria,...pPassos(p).map(a=>a.texto),...pResps(p).map(pNome)].join(' ')).includes(q)));
 let ab=base.filter(p=>p.status!=='concluida'&&!(p.status==='solicitada'&&pAguardaMinha(p)));
 ab.sort((a,b)=>(pAtrasada(a)?0:1)-(pAtrasada(b)?0:1)||({alta:0,media:1,baixa:2}[a.prioridade]??1)-({alta:0,media:1,baixa:2}[b.prioridade]??1)||(pProx(a)||'9').localeCompare(pProx(b)||'9'));
 let G=[['Aguardando sua confirmação','conf',base.filter(pAguardaMinha)],['Atrasadas','late',ab.filter(pAtrasada)],['Para hoje','',ab.filter(p=>!pAtrasada(p)&&pProx(p)===hj)],
  [`Próximos ${P.per} dias`,'',P.per>1?ab.filter(p=>!pAtrasada(p)&&pProx(p)>hj&&pProx(p)<=fim):[]],[P.per>1?'Mais adiante ou sem prazo':'Depois de hoje ou sem prazo','',ab.filter(p=>!pAtrasada(p)&&(!pProx(p)||pProx(p)>fim))]];
 if(P.ord==='numero'){let sem=ab.filter(p=>!(p.status==='solicitada'&&pAguardaMinha(p)));let orc=sem.filter(p=>p.vinculo==='projeto').sort((a,b)=>String(b.numero_orcamento||'').localeCompare(String(a.numero_orcamento||''))||(pProx(a)||'9').localeCompare(pProx(b)||'9'));let dv=sem.filter(p=>p.vinculo!=='projeto').sort((a,b)=>normTxt(pNomeP(a)).localeCompare(normTxt(pNomeP(b))));
  G=[G[0],['Por nº do orçamento','',orc],['Diversas','',dv]]}
 let tot=G.reduce((s,g)=>s+g[2].length,0);P.ultimaLista={G:G.filter(g=>g[2].length),tot};
 pAvisoCopia();
 let seletor=(P.ord==='numero'?'':`<div class="visao">${[[1,'Dia'],[7,'7 dias'],[15,'15 dias'],[30,'30 dias']].map(([n,r])=>`<button class="${P.per===n?'on':''}" onclick="pPer(${n})">${r}</button>`).join('')}</div>`)+`<div class="oord" style="padding:8px 4px 0">Ordem:${[['prazo','Prazo'],['numero','Nº do orçamento']].map(([k,r])=>`<button class="${P.ord===k?'on':''}" onclick="pOrd('${k}')">${r}</button>`).join('')}${tot?'<button class="pdfBt" onclick="pPdfAbrir()"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>Gerar PDF</button>':''}</div>`;
 let tit=P.per===1?esc(diaLongo(hj)):`${esc(curto(hj))} a ${esc(curto(fim))}`;
 $('plista').innerHTML=`<div class="titDia">${P.per===1&&P.ord!=='numero'?`<div class="info"><b>${tit}</b></div>`:''}${seletor}</div>`+
  (tot?G.filter(g=>g[2].length).map(([t,c,l])=>`<div class="gt ${c}">${esc(t)}<i>${l.length}</i></div>${l.map(pCard).join('')}`).join(''):`<div class="vazio">${IC.cal}<b>Nenhuma pendência em aberto</b>${q?'Nada encontrado com essa busca.':'Toque em Nova para cadastrar uma.'}</div>`)}
function pCard(p){let ps=pPassos(p),hj=pHoje(),eu=pEu();let mostra=[...ps.filter(a=>!a.feita),...ps.filter(a=>a.feita)].slice(0,5);
 let outros=pResps(p).filter(e=>e!==eu);
 return `<div class="pc" style="--et:${esc(p.vinculo==='projeto'?pCorEt(p.etapa):'#d7dce3')}" onclick="pDetalhe('${esc(p.id)}')"><div class="h"><div class="tx"><div class="tt">${pCab(p)}</div>
 <div class="mm">${p.vinculo==='projeto'?`<span class="et">${esc(p.etapa)}</span>`:`${p.categoria?`<span>${esc(p.categoria)}</span>`:''}`}${ps.length?`<span>${ps.filter(a=>a.feita).length}/${ps.length} passos</span>`:''}
 ${p.prazo?`<span class="pz${p.prazo<hj&&p.status!=='concluida'?' late':''}">Prazo ${br(p.prazo).slice(0,5)}</span>`:''}${P.ord==='numero'&&pAtrasada(p)?'<span class="atr">atrasada</span>':''}${p.prioridade==='alta'?'<span class="pr">● Alta</span>':''}${p.status==='solicitada'?'<span class="sol">aguardando confirmação</span>':''}${outros.length?`<span>com ${esc(pNome(outros[0]).split(' ')[0])}${outros.length>1?` +${outros.length-1}`:''}</span>`:''}</div></div><span class="seta">${IC.seta}</span></div>
 ${mostra.length?`<div class="ps">${mostra.map(a=>pPassoHtml(p,a)).join('')}${ps.length>5?`<div class="mais">+ ${ps.length-5} passo(s)</div>`:''}</div>`:''}
 ${p._m==='pend'?'<span class="pend">⏳ aguardando envio</span>':p._m==='env'?'<span class="pend env">↑ enviado, aguardando o Painel</span>':''}</div>`}
/* V1.5.0: pendência de orçamento sem título próprio: o que fazer está nos passos */
const pSemPre=t=>String(t||'').replace(/^\s*(DIVERSO|\d{7})\s*-\s*/i,'').trim();
const pTitAuto=p=>{if(p.vinculo!=='projeto')return false;if(!p.titulo)return true;let t=(p.projeto_nome?`${p.numero_orcamento} - ${p.projeto_nome}`.replace(/^[\s-]+|[\s-]+$/g,''):String(p.numero_orcamento)).slice(0,200);return p.titulo===t};
const pAssunto=p=>pTitAuto(p)?'':pSemPre(p.titulo);
const pNomeP=p=>p.vinculo==='projeto'?`${p.numero_orcamento}${p.projeto_nome?' — '+p.projeto_nome:''}${pAssunto(p)?': '+pAssunto(p):''}`:`Diversa: ${pAssunto(p)}`;
function pCab(p){return p.vinculo==='projeto'?`<span class="on">${esc(p.numero_orcamento)}</span> <span class="onm">${esc(p.projeto_nome||'')}</span>${pAssunto(p)?`<div class="oas">${esc(pAssunto(p))}</div>`:''}`:`<span class="on">Diversa</span> <span class="onm">${esc(pAssunto(p))}</span>`}
function pChipResp(a){if(!a.responsavel)return '';let eu=pEu();return `<span class="pchip${a.responsavel===eu?' eu':''}">${a.responsavel===eu?'você':esc(pNome(a.responsavel).split(' ')[0])}</span>`}

function pAbertaDoOrc(n,exceto){return pVista().find(x=>x.vinculo==='projeto'&&x.numero_orcamento===n&&x.status!=='concluida'&&x.id!==exceto)}
/* V1.8.4 (aprovado pelo Flavio em 15/12/2026): só o círculo marca ou desmarca o passo (área de toque maior); tocar no texto ou
   na data abre a pendência (na lista, o toque segue para o cartão). */
function pPassoHtml(p,a,det){let hj=pHoje(),meu=!a.feita&&a.responsavel===pEu(),ed=q=>det?` onclick="event.stopPropagation();pEditarPasso('${esc(p.id)}','${esc(a.id)}','${q}')"`:'';return `<div data-passo="${esc(a.id)}" class="pst ${pEdita()?'':'ro '}${meu?'meu':''}"><span class="ckz"${pEdita()?` onclick="event.stopPropagation();pMarcar('${esc(p.id)}','${esc(a.id)}')" role="checkbox" aria-checked="${a.feita?'true':'false'}" aria-label="${a.feita?'Desmarcar':'Marcar'} passo"`:''}><span class="ck${a.feita?' on':''}">${a.feita?'✓':''}</span></span><span class="tx2 ${a.feita?'done':''}"${ed('texto')}>${esc(a.texto)}${pChipResp(a)}</span>${a.prazo?`<span class="d${!a.feita&&a.prazo<hj?' late':''}"${ed('prazo')}>${br(a.prazo).slice(0,5)}</span>`:''}</div>`}
/* V1.8.6: na pendência aberta, tocar no texto do passo abre Editar nesse passo, pronto para digitar; tocar na data abre
   Editar com o prazo do passo aberto. Na lista, o toque continua abrindo a pendência. Consulta: o aviso de sempre. */
function pEditarPasso(pid,passoId,qual){if(!pEdita()){msg('Seu acesso às Pendências no celular é só de consulta.');return}
 pEditar(pid);if(!P.ED||P.ED.id!==pid)return;let i=P.ED.passos.findIndex(a=>a.id===passoId);if(i<0)return;let a=P.ED.passos[i];
 if(qual==='prazo'&&!a.feita){P.FM={k:String(i),m:'prazo'};pFDesenha(false)}
 let row=$('pPassosF')?.querySelectorAll(':scope > .pst')[i];if(!row)return;
 row.classList.add('alvo');setTimeout(()=>row.classList.remove('alvo'),2500);
 let ta=row.querySelector('textarea');
 if(qual!=='prazo'&&ta){ta.focus();let l=ta.value.length;try{ta.setSelectionRange(l,l)}catch(e){}}
 row.scrollIntoView({block:'center'})}
function pMarcar(pid,sid){if(!pEdita()){msg('Seu acesso às Pendências no celular é só de consulta.');return}let p=pVista().find(x=>x.id===pid);if(!p)return;if(p.status==='concluida'){msg('Pendência concluída.');return}let a=pPassos(p).find(x=>x.id===sid);if(!a)return;
 /* V1.8.4: desmarcar um passo já feito pede confirmação; depois de marcar ou desmarcar, “Desfazer” por 5 segundos */
 if(a.feita&&!confirm(`Desmarcar o passo “${a.texto}”? Ele volta a ficar pendente.`))return;
 let feita=!a.feita,base={tipo:'passo',pendencia_id:pid,passo_id:sid,passo_texto:a.texto,titulo:pNomeP(p)};
 if(navigator.vibrate)navigator.vibrate(8);pAdd({...base,feita}).then(()=>{if($('telaPDet'))pDetalhe(pid,true);
  pDesfazerBarra(`${feita?'Passo marcado':'Passo desmarcado'}: “${a.texto.length>48?a.texto.slice(0,47)+'…':a.texto}”`,()=>pAdd({...base,feita:!feita}).then(()=>{if($('telaPDet'))pDetalhe(pid,true)}))})}
function pDesfazerBarra(texto,desfazer){let b=$('desfazerBar');if(!b){b=document.createElement('div');b.id='desfazerBar';b.setAttribute('role','status');document.body.appendChild(b)}
 b.innerHTML=`<span>${esc(texto)}</span><button type="button">Desfazer</button>`;b.classList.add('on');clearTimeout(pDesfazerBarra.t);
 b.querySelector('button').onclick=()=>{clearTimeout(pDesfazerBarra.t);b.classList.remove('on');desfazer()};pDesfazerBarra.t=setTimeout(()=>b.classList.remove('on'),5000)}

/* ---------- detalhe ---------- */
function pDetalhe(pid,refaz){let p=pVista().find(x=>x.id===pid);if(!p){msg('Pendência não encontrada.');return}let eu=pEu(),hj=pHoje();
 let t=$('telaPDet');if(!t){t=document.createElement('div');t.className='tela';t.id='telaPDet';document.body.appendChild(t)}
 let ps=pPassos(p),f=ps.filter(a=>a.feita).length,cor=p.vinculo==='projeto'?pCorEt(p.etapa):'#d7dce3';
 let bot='';if(!pEdita()){}else if(p.status==='solicitada'&&pAguardaMinha(p))bot=`<button class="bt p" onclick="pAcao('confirmar','${esc(pid)}')">✓ Confirmar conclusão</button><button class="bt" onclick="pAcao('devolver','${esc(pid)}')">↩ Devolver</button>`;
 else if(p.status!=='concluida'&&p.status!=='solicitada')bot=`<button class="bt p" onclick="pAcao('concluir','${esc(pid)}')">✓ ${pPodeConcluir(p)?'Concluir':'Pedir conclusão'}</button>`;
 t.innerHTML=`<div class="cabT"><button onclick="pFechar()" aria-label="Voltar">${PIC.volta}</button><b>${p.vinculo==='projeto'?'Orçamento':'Pendência'}</b>${p.status!=='concluida'&&pEdita()?`<button class="dir" onclick="pEditar('${esc(pid)}')">Editar</button>`:'<span></span>'}</div>
 <div class="blk" style="border-left:5px solid ${esc(cor)}"><div class="big">${pCab(p)}</div><div class="tags">${p.vinculo==='projeto'?`<span class="tg" style="background:${esc(cor)}">${esc(p.etapa)}</span>`:''}<span class="tg st-${esc(p.status)}">${esc(STP[p.status]||p.status)}</span>${p.prioridade==='alta'?'<span class="tg alta">Prioridade alta</span>':`<span class="tg">Prioridade ${esc((PRP[p.prioridade]||'Média').toLowerCase())}</span>`}${p.prazo?`<span class="tg${p.prazo<hj&&p.status!=='concluida'?' late':''}">Prazo ${br(p.prazo)}${pAtrasada(p)?' · atrasada':''}</span>`:''}</div>
 <div class="nota" style="margin:8px 0 0">${p.vinculo==='diversa'&&p.categoria?esc(p.categoria)+' · ':''}${p.criado_por===eu?'cadastrada por você':'cadastrada por '+esc(pNome(p.criado_por))}</div>
 ${p._m?`<div class="nota" style="margin:6px 0 0;color:#8a4b00">${p._m==='pend'?'⏳ Há alterações guardadas no iPhone, aguardando envio.':'↑ Alterações enviadas, aguardando o Painel.'}</div>`:''}</div>
 <div class="blk"><h3>Responsáveis · ${pResps(p).length}</h3><div class="av">${pResps(p).map(e=>`<span class="${e===eu?'eu':''}"><i>${esc(pIni(pNome(e)))}</i>${esc(pNome(e))}</span>`).join('')}</div></div>
 ${(()=>{let pode=pEdita()&&p.status!=='concluida';if(!ps.length&&!pode)return '';
  return `<div class="blk"><h3>O que precisa ser feito${ps.length?` · ${f} de ${ps.length}`:''}</h3>${ps.length?`<div class="ps" style="border:0;padding:0">${ps.map(a=>pPassoHtml(p,a,1)).join('')}</div>`:'<div class="nota" style="margin:0">Nenhum passo ainda. Divida a pendência em passos para acompanhar.</div>'}
  ${pode?`<div id="pNq" data-pid="${esc(pid)}">${pNqHtml(p)}</div>`:''}
  <div class="nota" style="margin:6px 0 0">${pEdita()?(ps.length?'Toque no círculo para marcar. ':'')+'Tudo segue no próximo envio.':'Acesso só de consulta: os passos são marcados no módulo Pendências do Painel.'}</div></div>`})()}
 <div class="blk"><h3>Atualizações</h3><ul class="log">${(p.atualizacoes||[]).slice().reverse().map(a=>`<li>${esc(a.texto)}<small>${a.autor===eu?'Você':esc(pNome(a.autor))} · ${a.local?'será enviada':esc(quando(a.em))}</small></li>`).join('')||'<li class="nada">Nenhuma atualização ainda.</li>'}</ul>
 ${p.status!=='concluida'&&pEdita()?`<div class="linhaAt"><input class="inp" id="pAtTxt" placeholder="Registrar atualização…" enterkeyhint="send" onkeydown="if(event.key==='Enter'){event.preventDefault();pRegistrar('${esc(pid)}')}"><button class="okAt" onclick="pRegistrar('${esc(pid)}')">OK</button></div>`:''}</div>
 ${p.descricao?`<div class="blk"><h3>Detalhes</h3><div style="font-size:15px;white-space:pre-wrap">${esc(p.descricao)}</div></div>`:''}
 ${bot?`<div class="btns">${bot}</div>`:''}<div style="height:40px"></div>`;
 if(!refaz)t.scrollTop=0}

/* V1.7.4: adicionar passo — linha "+ Adicionar passo" que abre texto largo, responsável e prazo com rótulo */
/* V1.8.8: no iPhone o campo de data muda de valor já ao girar a roda do mês/ano; aplicar no “change” redesenhava o quadro
   do passo e fechava o calendário antes de a pessoa escolher o dia. No iPhone a data é aplicada ao fechar o calendário (blur);
   nos outros aparelhos, no “change”, como antes. data-ap guarda o valor já aplicado (sem mudança, não redesenha). */
const IOS_DATA=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function dataPronta(el,ev,aplicar){if(IOS_DATA?ev!=='blur':ev!=='change')return;let v=el.value||'';if(el.dataset.ap===v)return;el.dataset.ap=v;aplicar(v)}
P.nq=null;
function pNqHtml(p){let q=P.nq&&P.nq.pid===p.id?P.nq:null;
 if(!q)return `<button type="button" class="nqAdd" onclick="pNqAbrir('${esc(p.id)}')"><span class="ck">+</span>Adicionar passo</button>`;
 let rs=pResps(p),hj=pHoje(),am=somaDias(hj,1);
 let rNome=q.resp?(q.resp===pEu()?'você':pNome(q.resp).split(' ')[0]):'Todos';
 let pz=!q.prazo?'sem prazo':q.prazo===hj?'hoje, '+br(q.prazo).slice(0,5):q.prazo===am?'amanhã, '+br(q.prazo).slice(0,5):br(q.prazo);
 let menu='';
 if(q.menu==='resp')menu=`<div class="nqMenu"><button class="${!q.resp?'on':''}" onclick="pNqSet('resp','')"><span>Todos</span><small>${!q.resp?'✓':'sem responsável específico'}</small></button>${rs.map(e=>`<button class="${q.resp===e?'on':''}" onclick="pNqSet('resp',${esc(JSON.stringify(e))})"><span>${esc(e===pEu()?'Você':pNome(e))}</span><small>${q.resp===e?'✓':''}</small></button>`).join('')}</div>`;
 if(q.menu==='prazo'){let op=[['','Sem prazo',''],[hj,'Hoje',br(hj).slice(0,5)],[am,'Amanhã',br(am).slice(0,5)]];if(p.prazo&&![hj,am].includes(p.prazo))op.push([p.prazo,'Prazo da pendência',br(p.prazo).slice(0,5)]);
  menu=`<div class="nqMenu">${op.map(([v,r,d])=>`<button class="${q.prazo===v?'on':''}" onclick="pNqSet('prazo','${v}')"><span>${r}</span><small>${d}${q.prazo===v?' ✓':''}</small></button>`).join('')}<label class="nqData"><span>Escolher data…</span><small>${q.prazo&&!op.some(o=>o[0]===q.prazo)?br(q.prazo)+' ✓':'›'}</small><input type="date" value="${esc(q.prazo||'')}" data-ap="${esc(q.prazo||'')}" onchange="dataPronta(this,'change',v=>pNqSet('prazo',v))" onblur="dataPronta(this,'blur',v=>pNqSet('prazo',v))"></label></div>`}
 return `<div class="nqBox"><div class="nqTxt"><span class="ck nq"></span><textarea id="pNqTxt" rows="1" placeholder="${q.ultimo?'Próximo passo…':'O que precisa ser feito?'}" enterkeyhint="done" oninput="P.nq.txt=this.value;autoAlt(this);pNqBotao()" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();pNqAdd()}">${esc(q.txt||'')}</textarea></div>
 <div class="nqOp"><button type="button" class="${q.resp?'on':''}" onclick="pNqMenu('resp')">Responsável: <b>${esc(rNome)}</b> ${q.menu==='resp'?'▴':'▾'}</button><button type="button" class="${q.prazo?'on':''}" onclick="pNqMenu('prazo')">Prazo: <b>${esc(pz)}</b> ${q.menu==='prazo'?'▴':'▾'}</button></div>${menu}
 <div class="nqAc"><button type="button" onclick="pNqFechar()">${q.ultimo?'Fechar':'Cancelar'}</button><button type="button" class="p" id="pNqOk" ${String(q.txt||'').trim()?'':'disabled'} onclick="pNqAdd()">Adicionar</button></div></div>`}
function pNqDesenha(foco){let el=$('pNq');if(!el)return;let p=pVista().find(x=>x.id===el.dataset.pid);if(!p)return;el.innerHTML=pNqHtml(p);let t=$('pNqTxt');if(t){autoAlt(t);if(foco){t.focus();let n=t.value.length;try{t.setSelectionRange(n,n)}catch(e){}}}}
function pNqBotao(){let b=$('pNqOk');if(b)b.disabled=!String(P.nq?.txt||'').trim()}
function pNqAbrir(pid){P.nq={pid,txt:'',resp:'',prazo:'',menu:''};pNqDesenha(true)}
function pNqMenu(m){if(!P.nq)return;P.nq.menu=P.nq.menu===m?'':m;pNqDesenha(false)}
function pNqSet(k,v){if(!P.nq)return;P.nq[k]=v;P.nq.menu='';pNqDesenha(false)}
function pNqFechar(){if(P.nq&&String(P.nq.txt||'').trim()&&!confirm('Descartar o passo que você digitou?'))return;P.nq=null;pNqDesenha(false)}
async function pNqAdd(){let q=P.nq;if(!q)return;let t=String(q.txt||'').trim();if(!t){$('pNqTxt')?.focus();return}
 pEditar.silencioso=1;try{pEditar(q.pid)}finally{pEditar.silencioso=0}if(!P.ED)return;let id='cp'+pUid();P.ED.passos.push({id,texto:t,prazo:q.prazo||'',feita:false,responsavel:q.resp||''});
 P.nq={pid:q.pid,txt:'',resp:'',prazo:'',menu:'',ultimo:id};await pSalvar(true);pNqDesenha(true);
 let l=document.querySelector(`#telaPDet [data-passo="${id}"]`);if(l){l.classList.add('nqNovo');setTimeout(()=>l.classList.remove('nqNovo'),2200)}
 msg('Passo guardado. Toque em Enviar para mandar.')}
function pFechar(){P.nq=null;document.querySelectorAll('.tela').forEach(t=>t.remove());renderPend()}
async function pRegistrar(pid){let v=($('pAtTxt')?.value||'').trim();if(!v)return;let p=pVista().find(x=>x.id===pid);await pAdd({tipo:'atualizacao',pendencia_id:pid,texto:v,titulo:p?pNomeP(p):''});pDetalhe(pid,true);msg('Atualização guardada. Toque em Enviar para mandar.')}
async function pAcao(tipo,pid){let p=pVista().find(x=>x.id===pid);if(!p)return;let ch={tipo,pendencia_id:pid,titulo:pNomeP(p)};
 if(tipo==='concluir'){let ab=pPassos(p).filter(a=>!a.feita).length;if(ab){msg(`Ainda há ${ab} passo(s) sem marcar. Marque todos antes de concluir.`,4500);return}}
 if(tipo==='devolver'){let m=prompt('Motivo da devolução (opcional):','');if(m===null)return;ch.motivo=m}
 else if(tipo==='concluir'&&!confirm(pPodeConcluir(p)?'Concluir esta pendência?':`Pedir a conclusão? Ela vai para a confirmação de ${pNome(p.criado_por)}, que cadastrou.`))return;
 await pAdd(ch);pDetalhe(pid,true);msg('Guardado no iPhone. Toque em Enviar para mandar.')}
