'use strict';
/* ---------- nova / editar ---------- */
function pEditar(pid){if(!pEdita()){msg('Seu acesso às Pendências no celular é só de consulta.');return}P.FM=null;P.FN=null;pForm.ja=0;let p=pid?pVista().find(x=>x.id===pid):null;let eu=pEu();
 P.ED=p?{id:pid,novo:String(pid).startsWith('cel-'),base_versao:p.versao,criado_por:p.criado_por,vinculo:p.vinculo,numero_orcamento:p.numero_orcamento||'',projeto_nome:p.projeto_nome||'',etapa:p.etapa||'',categoria:p.categoria||'',titulo:pAssunto(p),
  responsaveis:[...pResps(p)],prazo:p.prazo||'',prioridade:p.prioridade||'media',status:p.status==='solicitada'?'concluida':p.status,descricao:p.descricao||'',passos:pClonar(pPassos(p)),confirmar_concluido:false}
  :{id:null,vinculo:'projeto',numero_orcamento:'',projeto_nome:'',etapa:'',categoria:'',titulo:'',responsaveis:[eu],prazo:'',prioridade:'media',status:'aberta',descricao:'',passos:[],confirmar_concluido:false,criado_por:eu};
 if(!pEditar.silencioso)pForm()}
const pTravaResp=()=>P.ED.id&&!pAdmin()&&P.ED.criado_por!==pEu();
function pProjeto(n){return (P.dados.projetos||[]).find(x=>x.numero===n)}
/* V1.8.9: com uma só etapa em aberto na Agenda, o aviso diz qual é e onde mudar (a pendência segue a Agenda, V33.0.1). */
function pEtapaNota(pr){let ab=pr?[...new Set(pr.etapas.filter(e=>!e.concluida).map(e=>e.etapa))]:[];if(!ab.length)return '';
 return `<div class="nota" style="margin:4px 0 0">${ab.length===1?`Na Agenda este orçamento está em ${esc(ab[0])}. Para mudar a etapa, mude o cartão na Agenda.`:'Etapas em que o projeto está na Agenda.'}</div>`}
function pEtapasOpcoes(){let pr=pProjeto(P.ED.numero_orcamento);let ab=pr?pr.etapas.filter(e=>!e.concluida).map(e=>e.etapa):[];let lst=ab.length?ab:(P.dados.etapas||[]).map(e=>e.nome);if(P.ED.etapa&&!lst.includes(P.ED.etapa))lst=[...lst,P.ED.etapa];return lst}
function pForm(){if(P.ED&&!P.ED.passos.length&&!P.FN&&!pForm.ja){P.FN={txt:'',resp:'',prazo:'',add:0}}pForm.ja=1;let E=P.ED,eu=pEu(),max=P.dados.max_responsaveis||12;let t=$('telaPForm');if(!t){t=document.createElement('div');t.className='tela';t.id='telaPForm';document.body.appendChild(t)}
 let sc=t.scrollTop;let et=pEtapasOpcoes();let pr=pProjeto(E.numero_orcamento);
 t.innerHTML=`<div class="cabT"><button onclick="pFormFechar()">Cancelar</button><b>${E.id?(E.vinculo==='projeto'?'Editar orçamento':'Editar pendência'):'Nova pendência'}</b><button class="dir" onclick="pSalvar()">Salvar</button></div>
 <div class="blk"><span class="fl" style="margin-top:0">1. Vínculo</span><div class="segf">${[['projeto','Projeto / etapa'],['diversa','Diversa']].map(([k,r])=>`<button type="button" class="${E.vinculo===k?'on':''}" onclick="pSet('vinculo','${k}')">${r}</button>`).join('')}</div>
 ${E.vinculo==='projeto'?`<span class="fl">2. Orçamento</span><button type="button" class="sel" onclick="pEscolherProjeto()"><span class="${E.numero_orcamento?'':'ph'}">${E.numero_orcamento?esc(E.numero_orcamento+(E.projeto_nome?' — '+E.projeto_nome:'')):'Escolher orçamento'}</span><span class="seta">${IC.seta}</span></button>${pr&&pr.concluido?'<div class="nota" style="margin:4px 0 0;color:#b42318">Projeto CONCLUÍDO na Agenda.</div>':''}
  <span class="fl">Etapa</span><select class="sel" onchange="pSet('etapa',this.value,1)"><option value="">Escolha a etapa…</option>${et.map(e=>`<option ${e===E.etapa?'selected':''}>${esc(e)}</option>`).join('')}</select>${pEtapaNota(pr)}`
  :`<span class="fl">2. Categoria (opcional)</span><input class="sel inpf" value="${esc(E.categoria)}" placeholder="Ex.: Cadastro de fornecedor" oninput="P.ED.categoria=this.value">`}
 ${E.vinculo==='diversa'?`<span class="fl">3. Assunto</span><textarea class="sel inpf" id="pTitTxt" rows="1" maxlength="200" placeholder="Frase curta: aparece nas listas e no e-mail" oninput="P.ED.titulo=this.value;pAutoAltura(this)">${esc(E.titulo)}</textarea>`:''}
 ${!E.id&&E.vinculo==='projeto'&&E.numero_orcamento&&pAbertaDoOrc(E.numero_orcamento)?`<div class="nota" style="margin:8px 0 0;color:#8a4b00"><b>Este orçamento já tem uma pendência aberta.</b> Os passos daqui serão acrescentados a ela.</div>`:''}</div>
 <div class="blk"><span class="fl" style="margin-top:0">${E.vinculo==='diversa'?4:3}. Responsáveis · ${E.responsaveis.length} de ${max}${pTravaResp()?' · definidos por quem cadastrou':''}</span><div class="av">${E.responsaveis.map(e=>`<span class="${e===eu?'eu':''}"><i>${esc(pIni(pNome(e)))}</i>${esc(pNome(e))}${pTravaResp()?'':`<b role="button" aria-label="Tirar ${esc(pNome(e))} dos responsáveis" onclick="pRemResp('${esc(e)}')">✕</b>`}</span>`).join('')}${pTravaResp()||E.responsaveis.length>=max?'':'<button type="button" class="add" onclick="pEscolherResp()">+ Adicionar</button>'}</div>
 <span class="fl">${E.vinculo==='diversa'?5:4}. Prazo geral, prioridade e situação</span><div class="g3"><label class="g3l"><small>Prazo geral</small><input type="date" class="sel inpf" value="${esc(E.prazo)}" onchange="P.ED.prazo=this.value"></label><label class="g3l"><small>Prioridade</small><select class="sel" onchange="P.ED.prioridade=this.value">${Object.entries(PRP).map(([k,r])=>`<option value="${k}" ${E.prioridade===k?'selected':''}>${r}</option>`).join('')}</select></label></div>
 <small style="display:block;font-size:11.5px;color:var(--muted);margin:8px 0 3px 4px">Situação</small><select class="sel" style="width:100%" onchange="P.ED.status=this.value">${['aberta','andamento','aguardando','concluida'].map(k=>`<option value="${k}" ${E.status===k?'selected':''}>${k==='concluida'&&E.id&&E.criado_por!==eu&&!pAdmin()?'Concluída — pedir confirmação':STP[k]}</option>`).join('')}</select></div>
 <div class="pbox"><div class="hd"><span class="n">${E.vinculo==='diversa'?6:5}</span><b>O que precisa ser feito</b><small id="pPassosCont">${E.passos.length?`${E.passos.length} passo${E.passos.length>1?'s':''}`:(E.vinculo==='projeto'?'pelo menos um passo':'opcional')}</small></div>
 <div id="pPassosF">${pPassosForm()}</div></div>
 <div class="blk"><span class="fl" style="margin-top:0">Detalhes (opcional)</span><textarea class="sel inpf" rows="3" placeholder="Contexto e combinados…" oninput="P.ED.descricao=this.value">${esc(E.descricao)}</textarea></div>
 <div class="nota" style="margin:0 18px 40px">${E.id?'A alteração':'A pendência'} entra nas Pendências no próximo envio. Até lá aparece com “aguardando envio”.</div>`;pAutoAltura($('pTitTxt'));t.querySelectorAll('.pAuto,.nqT').forEach(pAutoAltura);t.scrollTop=sc}
/* V1.7.5: passos na tela Editar — texto em largura total, Responsável/Prazo com rótulo, ✕ com confirmação, + Adicionar passo */
P.FM=null;P.FN=null;
function pPzTxt(v){let hj=pHoje(),am=somaDias(hj,1);return !v?'sem prazo':v===hj?'hoje, '+br(v).slice(0,5):v===am?'amanhã, '+br(v).slice(0,5):br(v).slice(0,5)}
function pRespTxt(e){return !e?'Todos':e===pEu()?'você':pNome(e).split(' ')[0]}
function pChipsHtml(k,resp,prazo){let E=P.ED,m=P.FM&&P.FM.k===String(k)?P.FM.m:'';let hj=pHoje(),am=somaDias(hj,1);
 let h=`<div class="nqOp"><button type="button" class="${resp?'on':''}" onclick="pFMenu('${k}','resp')">Responsável: <b>${esc(pRespTxt(resp))}</b> ${m==='resp'?'▴':'▾'}</button><button type="button" class="${prazo?'on':''}" onclick="pFMenu('${k}','prazo')">Prazo: <b>${esc(pPzTxt(prazo))}</b> ${m==='prazo'?'▴':'▾'}</button></div>`;
 if(m==='resp')h+=`<div class="nqMenu"><button class="${!resp?'on':''}" onclick="pFSet('${k}','resp','')"><span>Todos</span><small>${!resp?'✓':'sem responsável específico'}</small></button>${E.responsaveis.map(e=>`<button class="${resp===e?'on':''}" onclick="pFSet('${k}','resp',${esc(JSON.stringify(e))})"><span>${esc(e===pEu()?pNome(e)+' (você)':pNome(e))}</span><small>${resp===e?'✓':''}</small></button>`).join('')}</div>`;
 if(m==='prazo'){let op=[['','Sem prazo',''],[hj,'Hoje',br(hj).slice(0,5)],[am,'Amanhã',br(am).slice(0,5)]];if(E.prazo&&![hj,am].includes(E.prazo))op.push([E.prazo,'Prazo da pendência',br(E.prazo).slice(0,5)]);
  h+=`<div class="nqMenu">${op.map(([v,r,d])=>`<button class="${prazo===v?'on':''}" onclick="pFSet('${k}','prazo','${v}')"><span>${r}</span><small>${d}${prazo===v?' ✓':''}</small></button>`).join('')}<label class="nqData"><span>Escolher data…</span><small>${prazo&&!op.some(o=>o[0]===prazo)?br(prazo)+' ✓':'›'}</small><input type="date" value="${esc(prazo||'')}" data-ap="${esc(prazo||'')}" onchange="dataPronta(this,'change',v=>pFSet('${k}','prazo',v))" onblur="dataPronta(this,'blur',v=>pFSet('${k}','prazo',v))"></label></div>`}
 return h}
function pPassosForm(){let E=P.ED,n=P.FN;
 let h=E.passos.map((a,i)=>`<div class="pst${a.feita?' feito':''}"><div class="l1"><span class="nn">${i+1}</span><textarea class="lt pAuto" rows="1" oninput="P.ED.passos[${i}].texto=this.value;pAutoAltura(this)">${esc(a.texto)}</textarea><button type="button" class="x" aria-label="Remover passo ${i+1}" onclick="pRemPasso(${i})">✕</button></div>${a.feita?'<div class="feitoTx">feito</div>':pChipsHtml(i,a.responsavel||'',a.prazo||'')}</div>`).join('');
 if(!n)h+=`<button type="button" class="nqAdd" onclick="pFNovo()"><span class="ck">+</span>Adicionar passo</button>`;
 else h+=`<div class="pst novo"><div class="l1"><span class="ck nq" style="margin-top:9px"></span><textarea id="pNovoPasso" class="lt nqT" rows="1" placeholder="${E.passos.length?'Próximo passo…':'O que precisa ser feito?'}" enterkeyhint="done" oninput="P.FN.txt=this.value;pAutoAltura(this);let b=$('pFNok');if(b)b.disabled=!this.value.trim()" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();pAddPasso()}">${esc(n.txt||'')}</textarea></div>${pChipsHtml('n',n.resp,n.prazo)}<div class="nqAc"><button type="button" onclick="pFNFechar()">${E.passos.length&&n.add?'Fechar':'Cancelar'}</button><button type="button" class="p" id="pFNok" ${String(n.txt||'').trim()?'':'disabled'} onclick="pAddPasso()">Adicionar</button></div></div>`;
 return h}
function pFDesenha(foco){let el=$('pPassosF');if(!el)return;el.innerHTML=pPassosForm();el.querySelectorAll('.pAuto,.nqT').forEach(pAutoAltura);let c=$('pPassosCont');if(c){let n=P.ED.passos.length;c.textContent=n?`${n} passo${n>1?'s':''}`:(P.ED.vinculo==='projeto'?'pelo menos um passo':'opcional')}if(foco){let t=$('pNovoPasso');if(t){t.focus();let l=t.value.length;try{t.setSelectionRange(l,l)}catch(e){}}}}
function pFMenu(k,m){P.FM=P.FM&&P.FM.k===String(k)&&P.FM.m===m?null:{k:String(k),m};pFDesenha(false)}
function pFSet(k,campo,v){if(k==='n'){P.FN[campo]=v}else{let a=P.ED.passos[+k];if(!a)return;if(campo==='resp')a.responsavel=v;else a.prazo=v}P.FM=null;pFDesenha(false)}
function pFNovo(){P.FN={txt:'',resp:'',prazo:'',add:0};P.FM=null;pFDesenha(true)}
function pFNFechar(){if(P.FN&&String(P.FN.txt||'').trim()&&!confirm('Descartar o passo que você digitou?'))return;P.FN=null;P.FM=null;pFDesenha(false)}
function pRemPasso(i){let a=P.ED.passos[i];if(!a)return;let t=String(a.texto||'').trim();if(t&&!confirm(`Remover o passo ${i+1}?\n\n${t.slice(0,120)}`))return;P.ED.passos.splice(i,1);P.FM=null;pFDesenha(false)}
function pAddPasso(){let n=P.FN;if(!n)return;let t=String(n.txt||'').trim();if(!t){$('pNovoPasso')?.focus();return}P.ED.passos.push({id:'cp'+pUid(),texto:t,prazo:n.prazo||'',feita:false,responsavel:n.resp||''});P.FN={txt:'',resp:'',prazo:'',add:1};P.FM=null;pFDesenha(true)}
function pAutoAltura(el){if(!el)return;el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'}
function pSet(k,v,sem){P.ED[k]=v;if(!sem)pForm()}
function pFormFechar(){P.FN=null;P.FM=null;pForm.ja=0;$('telaPForm')?.remove();if(!$('telaPDet'))renderPend()}
function pRemResp(e){P.ED.responsaveis=P.ED.responsaveis.filter(x=>x!==e);P.ED.passos.forEach(a=>{if(a.responsavel===e)a.responsavel=''});pForm()}
function pFolha(titulo,itensHtml,busca){let f=document.createElement('div');f.className='folha';f.id='pFolha';f.onclick=ev=>{if(ev.target===f)f.remove()};
 f.innerHTML=`<div class="box"><div class="gr"><div class="tt"><b>${esc(titulo)}</b></div>${busca?`<div style="padding:8px 12px;border-bottom:.5px solid var(--linha)"><input class="inp" id="pFolhaBusca" type="search" placeholder="Buscar" oninput="${busca}(this.value)"></div>`:''}<div id="pFolhaLista">${itensHtml}</div></div><div class="gr"><button class="ck" style="justify-content:center;color:var(--acc);font-weight:600" onclick="$('pFolha').remove()">Fechar</button></div></div>`;document.body.appendChild(f)}
function pProjLista(q){q=normTxt(q||'');return (P.dados.projetos||[]).filter(x=>!q||normTxt(x.numero+' '+x.nome).includes(q)).slice(0,80).map(x=>`<button class="ck" onclick="pUsarProjeto('${esc(x.numero)}')"><span>${esc(x.numero)} — ${esc(x.nome)}${x.concluido?' <small style="color:#b42318">(concluído)</small>':''}</span></button>`).join('')||'<div class="tt">Nenhum orçamento encontrado.</div>'}
function pEscolherProjeto(){pFolha('Orçamento',pProjLista(''),'pFiltrarProj');setTimeout(()=>$('pFolhaBusca')?.focus(),50)}
function pFiltrarProj(v){$('pFolhaLista').innerHTML=pProjLista(v)}
function pUsarProjeto(n){let pr=pProjeto(n);if(pr&&pr.concluido&&!confirm(`O orçamento ${n} — ${pr.nome} está CONCLUÍDO na Agenda. Incluir a pendência mesmo assim?`))return;
 let E=P.ED,ant=E.numero_orcamento;E.numero_orcamento=n;E.projeto_nome=pr?pr.nome:'';E.confirmar_concluido=!!(pr&&pr.concluido);
 let ab=pr?pr.etapas.filter(e=>!e.concluida).map(e=>e.etapa):[];if(ab.length===1)E.etapa=ab[0];else if(ab.length&&!ab.includes(E.etapa))E.etapa='';
 if(!E.id){let ex=pAbertaDoOrc(n);if(ex&&ex.etapa)E.etapa=ex.etapa}
 $('pFolha')?.remove();pForm()}
function pRespLista(q){q=normTxt(q||'');let E=P.ED;return (P.dados.pessoas||[]).filter(x=>!E.responsaveis.includes(x.email)&&(!q||normTxt(x.nome+' '+x.email).includes(q))).map(x=>`<button class="ck" onclick="pUsarResp('${esc(x.email)}')"><span>${esc(x.nome)}${x.email===pEu()?' (você)':''}<br><small style="color:var(--muted);font-size:13px">${esc(x.email)}</small></span></button>`).join('')||'<div class="tt">Todas as pessoas já foram escolhidas.</div>'}
function pEscolherResp(){pFolha('Responsáveis (até '+(P.dados.max_responsaveis||12)+')',pRespLista(''),'pFiltrarResp')}
function pFiltrarResp(v){$('pFolhaLista').innerHTML=pRespLista(v)}
function pUsarResp(e){let max=P.dados.max_responsaveis||12;if(P.ED.responsaveis.length>=max){msg(`No máximo ${max} responsáveis.`);return}P.ED.responsaveis.push(e);$('pFolha')?.remove();pForm()}
async function pSalvar(rapido){let E=P.ED;let pend=(!rapido&&P.FN?String(P.FN.txt||''):'').trim();if(pend)E.passos.push({id:'cp'+pUid(),texto:pend,prazo:P.FN.prazo||'',feita:false,responsavel:P.FN.resp||''});if(!rapido){P.FN=null;P.FM=null}
 E.titulo=pSemPre(E.titulo);if(E.vinculo==='diversa'&&!E.titulo){msg('Preencha o assunto.');return}
 if(E.vinculo==='projeto'&&!E.passos.some(a=>String(a.texto).trim())){msg('Diga o que precisa ser feito: inclua pelo menos um passo.');return}
 if(E.status==='concluida'&&E.passos.some(a=>String(a.texto).trim()&&!a.feita)){msg('Ainda há passos sem marcar. Marque todos antes de concluir.',4500);return}
 if(E.vinculo==='projeto'&&!E.numero_orcamento){msg('Escolha o orçamento ou marque como Diversa.');return}
 if(E.vinculo==='projeto'&&!E.etapa){msg('Escolha a etapa.');return}if(!E.responsaveis.length){msg('Escolha pelo menos um responsável.');return}
 // V1.5.0: uma pendência aberta por orçamento — a nova vira acréscimo de passos na que já existe (o computador faz o mesmo)
 if(!E.id&&E.vinculo==='projeto'){let ex=pAbertaDoOrc(E.numero_orcamento);if(ex){let novos=E.passos.filter(a=>String(a.texto).trim()),rs=E.responsaveis;
  pEditar.silencioso=1;try{pEditar(ex.id)}finally{pEditar.silencioso=0}if(!P.ED)return;rs.forEach(e=>{if(!P.ED.responsaveis.includes(e))P.ED.responsaveis.push(e)});P.ED.passos.push(...novos);
  if(E.descricao&&!P.ED.descricao.includes(E.descricao))P.ED.descricao=(P.ED.descricao+'\n\n'+E.descricao).trim();await pSalvar(true);msg(`Passos acrescentados ao orçamento ${ex.numero_orcamento}. Toque em Enviar para mandar.`,4500);return}}
 let dados={titulo:E.vinculo==='diversa'?E.titulo:'',vinculo:E.vinculo,numero_orcamento:E.vinculo==='projeto'?E.numero_orcamento:'',projeto_nome:E.vinculo==='projeto'?E.projeto_nome:'',etapa:E.vinculo==='projeto'?E.etapa:'',categoria:E.vinculo==='diversa'?E.categoria:'',
  descricao:E.descricao,prazo:E.prazo,prioridade:E.prioridade,status:E.status,responsaveis:E.responsaveis,passos:E.passos.filter(a=>String(a.texto).trim()).map(a=>({id:a.id,texto:a.texto.trim(),prazo:a.prazo||'',feita:!!a.feita,responsavel:E.responsaveis.includes(a.responsavel)?a.responsavel:''})),novas_atualizacoes:[],confirmar_concluido:!!E.confirmar_concluido};
 let nomeTit=E.vinculo==='projeto'?`${E.numero_orcamento}${E.projeto_nome?' — '+E.projeto_nome:''}`:'Diversa: '+E.titulo;
 if(!E.id){let pid='cel-'+pUid();await pAdd({tipo:'nova',pendencia_id:pid,titulo:nomeTit,dados});$('telaPForm')?.remove();msg('Pendência guardada no iPhone. Toque em Enviar para mandar.',4500);renderPend();return}
 await pAdd(E.novo?{tipo:'editar',pendencia_id:E.id,titulo:nomeTit,dados}:{tipo:'editar',pendencia_id:E.id,base_versao:E.base_versao,titulo:nomeTit,dados});
 $('telaPForm')?.remove();if(!rapido)msg('Alteração guardada. Toque em Enviar para mandar.');if($('telaPDet'))pDetalhe(E.id,true);else renderPend()}

/* ---------- enviar ---------- */
const PROT={passo:['✓','a','Passo'],atualizacao:['✎','b','Atualização registrada'],concluir:['✓','a','Concluir'],confirmar:['✓','a','Confirmar conclusão'],devolver:['↩','c','Devolver'],nova:['＋','c','Nova pendência'],editar:['✎','b','Pendência alterada']};
function pDescr(x){if(x.tipo==='passo')return `${x.feita?'Marcado':'Desmarcado'}: ${x.passo_texto||''} · ${x.titulo||''}`;if(x.tipo==='atualizacao')return `“${x.texto}” · ${x.titulo||''}`;if(x.tipo==='nova'){let d=x.dados;return `${d.titulo} · ${d.responsaveis.length} responsáve${d.responsaveis.length>1?'is':'l'} · ${(d.passos||[]).length} passo(s)`}return x.titulo||''}
function pTelaEnviar(){let it=Object.values(P.pend).sort((a,b)=>a.ord-b.ord),nEnv=P.enviadas.reduce((s,l)=>s+Object.keys(l.itens).length,0),od=origem()==='onedrive'&&odLogado()&&odPasta();
 let res=(P.dados.resultados||[]).slice().reverse();if(res[0])ls.set('pa_pres_visto',res[0].arquivo);
 let t=document.createElement('div');t.className='tela';t.id='telaPEnv';
 t.innerHTML=`<div class="cabT"><button onclick="pFechar()" aria-label="Voltar">${PIC.volta}</button><b>Enviar alterações</b><span></span></div><div style="padding:12px 16px">
 ${it.length?`<div class="blk" style="margin:0 0 12px"><h3>Para enviar · ${it.length}</h3>${it.map(x=>{let r=PROT[x.tipo]||['•','b',x.tipo];return `<div class="chg"><span class="ic ${r[1]}">${r[0]}</span><div><b>${esc(x.tipo==='passo'?(x.feita?'Passo marcado':'Passo desmarcado'):r[2])}</b><small>${esc(pDescr(x))}</small></div><button class="xchg" onclick="pDescartar('${esc(Object.keys(P.pend).find(k=>P.pend[k]===x))}')">✕</button></div>`}).join('')}</div>
  <button class="bt n" style="width:100%" onclick="pEnviar()">${od?'Enviar ao OneDrive':'Salvar no OneDrive'} (${it.length})</button>
  <div class="nota" style="margin:8px 4px 16px">${od?`O arquivo vai direto para a pasta <b>${esc(odPasta().nome)}</b>.`:'Toque em <b>Salvar no OneDrive</b> › <b>Salvar em Arquivos</b> › OneDrive › a sua pasta (a mesma da pendencias.painel).'} Entra direto no módulo Pendências quando o Painel ler o arquivo (em geral até 5 min). O resultado aparece aqui na próxima atualização.</div>`
  :`<div class="vazio">${IC.enviar}<b>Nada para enviar</b>Marque passos, registre atualizações ou crie pendências.</div>`}
 ${nEnv?`<div class="blk" style="margin:0 0 12px"><h3>Enviadas, aguardando o Painel · ${nEnv}</h3><div class="nota" style="margin:0">Último envio em ${esc(quando(P.enviadas[P.enviadas.length-1].em))}. Somem daqui quando o Painel ler o arquivo.</div>${od?'':'<button class="bt" style="width:100%;margin-top:10px" onclick="pEsquecer()">Parar de mostrar as enviadas</button>'}</div>`:''}
 ${res.slice(0,3).map(r=>`<div class="blk" style="margin:0 0 12px"><h3>Resultado do envio · ${esc(quando(r.em))}</h3>${r.erro?`<div class="res"><span class="s no">!</span><div>${esc(r.erro)}</div></div>`:(r.itens||[]).map(i=>`<div class="res"><span class="s ${i.ok?'ok':'no'}">${i.ok?'✓':'!'}</span><div>${esc(i.ok?i.texto:'Não aplicada: '+i.texto)}${i.titulo?`<br><small>${esc(i.titulo)}</small>`:''}</div></div>`).join('')}</div>`).join('')}
 </div>`;document.body.appendChild(t)}
async function pDescartar(k){if(!confirm('Descartar esta alteração? Ela não será enviada.'))return;delete P.pend[k];await pSalvarPend();$('telaPEnv')?.remove();pTelaEnviar();renderPend()}
async function pDescartarTudo(){if(!confirm('Descartar as alterações guardadas no iPhone?'))return;P.pend={};await pSalvarPend();renderPend()}
async function pEsquecer(){if(!confirm('Parar de mostrar as enviadas?'))return;P.enviadas=[];await pSalvarPend();$('telaPEnv')?.remove();pTelaEnviar();renderPend()}
/* V1.9.10 (com o Painel V33.0.6): a edição de uma pendência leva as alterações anteriores da mesma pessoa nessa pendência
   (enviadas e não recebidas, ou antes dela neste envio); o Painel aceita a edição se só elas mudaram a pendência. */
function pComApos(){let lst=Object.values(P.pend).sort((a,b)=>a.ord-b.ord),ant=[];(P.enviadas||[]).forEach(l=>Object.values(l.itens||{}).forEach(x=>ant.push(x)));
 return lst.map(ch=>{let r=ch;if(ch.tipo==='editar'&&ch.base_versao!=null){let apos=ant.filter(x=>x.pendencia_id===ch.pendencia_id&&x.cid).map(x=>x.cid);if(apos.length)r={...ch,apos}}ant.push(ch);return r})}
async function pEnviar(){let ag=new Date(),hh=n=>String(n).padStart(2,'0');let nomeArq=`pendencias_alteracoes_${iso(ag)}_${hh(ag.getHours())}${hh(ag.getMinutes())}${hh(ag.getSeconds())}_${Math.random().toString(36).slice(2,6)}.painel`;
 let corpo={formato:'pendencias-celular-alteracoes',versao:1,usuario_email:pEu(),base_gerado_em:P.dados.gerado_em,criado_em:ag.toISOString(),alteracoes:pComApos()};
 let env=await fechar(corpo,P.codigo,{usuario_email:pEu(),modo:'pendencias-alteracoes'});let texto=JSON.stringify(env);
 const mover=async()=>{P.enviadas.push({arq:nomeArq,em:ag.toISOString(),itens:P.pend});P.pend={};await pSalvarPend();pFechar()};
 if(origem()==='onedrive'&&odLogado()&&odPasta()){try{await odGravar(nomeArq,texto);await mover();msg('Enviado ao OneDrive. Entra no módulo Pendências quando o Painel ler o arquivo.',5000);return}catch(e){if(!confirm('Não foi possível gravar no OneDrive ('+e.message+'). Salvar como arquivo?'))return}}
 let file=new File([texto],nomeArq,{type:'application/octet-stream'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:nomeArq});if(confirm('Salvou o arquivo na sua pasta do OneDrive? Toque em OK para marcar como enviado.'))await mover();return}catch(e){if(e.name==='AbortError')return}}
 let a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=nomeArq;document.body.appendChild(a);a.click();a.remove();
 if(confirm('Arquivo gerado. Depois de salvá-lo na sua pasta do OneDrive, toque em OK para marcar como enviado.'))await mover()}


/* ---------- V1.4.3: arrastar a tela para a direita volta (como o gesto "voltar" do iPhone) ----------
   Vale para todas as telas que abrem por cima (Editar cartão, Enviar, Ajustes, pendência, Nova/Editar pendência).
   Faz o mesmo que o botão do canto superior esquerdo (‹ Agenda, Cancelar…). Começando num campo de texto ou numa
   faixa que rola para o lado, só vale a partir da borda esquerda da tela. */
(function(){let G=null;
 const topo=()=>{let ts=document.querySelectorAll('.tela');return ts[ts.length-1]||null};
 const pular=el=>el.closest('input,textarea,select,[contenteditable],.faixa,.per,.visao,.seg,.segf,.ln');
 document.addEventListener('touchstart',e=>{G=null;if(e.touches.length!==1)return;let t=topo();if(!t||!t.contains(e.target)||document.querySelector('.folha,dialog[open]'))return;
  let x=e.touches[0].clientX;if(pular(e.target)&&x>28)return;G={t,x0:x,y0:e.touches[0].clientY,t0:Date.now(),on:false,dx:0}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!G)return;let dx=e.touches[0].clientX-G.x0,dy=e.touches[0].clientY-G.y0;
  if(!G.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){G=null;return}if(dx>14&&dx>Math.abs(dy)*1.5){G.on=true;G.x0+=14;G.t.style.animation='none';G.t.style.transition='none';G.t.classList.add('arrastando')}else return}
  G.dx=Math.max(0,e.touches[0].clientX-G.x0);G.t.style.transform=`translateX(${G.dx}px)`;if(e.cancelable)e.preventDefault()},{passive:false});
 const fim=()=>{if(!G)return;let g=G;G=null;if(!g.on)return;let w=innerWidth,v=g.dx/Math.max(1,Date.now()-g.t0);
  let fecha=g.dx>w*0.33||(v>0.5&&g.dx>60);g.t.style.transition='transform .2s ease-out';
  if(fecha){g.t.style.transform=`translateX(${w}px)`;setTimeout(()=>{let b=g.t.querySelector('.nav button, .cabT button');if(b)b.click();else g.t.remove();
    if(document.body.contains(g.t)){g.t.style.transition='none';g.t.style.transform='';g.t.classList.remove('arrastando')}},190)}
  else{g.t.style.transform='';setTimeout(()=>{g.t.style.transition='';g.t.classList.remove('arrastando')},210)}};
 document.addEventListener('touchend',fim);
 document.addEventListener('touchcancel',()=>{if(G&&G.on){G.t.style.transition='transform .2s ease-out';G.t.style.transform='';G.t.classList.remove('arrastando')}G=null});
})();
