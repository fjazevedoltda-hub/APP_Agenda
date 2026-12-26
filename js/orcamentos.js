'use strict';
/* ======================================================================================================
   V1.7.0 — Orçamentos (Relação de Orçamentos do Painel). Vem dentro do agenda.painel de quem tem acesso ao módulo
   Orçamentos no Painel (bloco orcamentos_mod). Consulta e edição; sem criar nem excluir. Cada edição fica em S.pend
   ('o'+número) e vai no mesmo arquivo de alterações da Agenda; o Painel confere e aplica com as regras da tela.
   ====================================================================================================== */
const OM=()=>S.dados?.orcamentos_mod||null;
const orcEdita=()=>!!OM();
const OCAMPOS=['nome','tipo_obra','cliente','comercial','segmento','publica_privada','shortlist','data_conclusao','status','tipo_contratacao','escopo','valor_estimado','venda_real','cidade','estado','motivo_encerramento'];
const OROT={nome:'Nome',tipo_obra:'Tipo de obra',cliente:'Cliente',comercial:'Comercial',segmento:'Segmento',publica_privada:'Pública / Privada',shortlist:'ShortList',data_conclusao:'Data de conclusão',status:'Status',tipo_contratacao:'Tipo de contratação',escopo:'Escopo de serviço',valor_estimado:'Valor estimado',venda_real:'Venda real',cidade:'Cidade',estado:'Estado (UF)',motivo_encerramento:'Motivo de encerramento'};
const OLISTAS=['status','comercial','tipo_obra','segmento','tipo_contratacao','motivo_encerramento','cliente','publica_privada','shortlist'];
const OCORES={ATIVA:['#dbeafe','#1e40af','#2563eb'],CONTRATO:['#dcfce7','#166534','#16a34a'],DECLINADA:['#e5e7eb','#374151','#9ca3af'],PARALISADA:['#fef3c7','#92400e','#d97706'],CONCLUIDA:['#ede9fe','#5b21b6','#7c3aed'],CAPEX:['#cffafe','#155e75','#0891b2']};
const ocor=s=>OCORES[normTxt(s)]||['#e5e7eb','#374151','#94a3b8'];
let O={busca:'',st:'ATIVA',f:{},lim:150};
try{let x=JSON.parse(ls.get('pa_ofilt')||'{}');if(x.st)O.st=x.st;if(x.f)O.f=x.f;O.meus=!!x.meus;if(x.ord)O.ord=x.ord}catch(e){}
const oSalvaF=()=>ls.set('pa_ofilt',JSON.stringify({st:O.st,f:O.f,meus:!!O.meus,ord:O.ord||'conclusao'}));
const oVazio=v=>v===null||v===undefined||String(v).trim()==='';
const oMesmo=(f,a,b)=>{if(f==='valor_estimado'||f==='venda_real'){let x=oVazio(a)?null:Math.round(+a*100),y=oVazio(b)?null:Math.round(+b*100);return x===y}return String(a??'').trim().toUpperCase()===String(b??'').trim().toUpperCase()};
function oMoeda(v,curto){if(oVazio(v))return '—';v=+v;if(curto){let a=Math.abs(v);if(a>=1e9)return 'R$ '+(v/1e9).toLocaleString('pt-BR',{maximumFractionDigits:1})+' bi';if(a>=1e6)return 'R$ '+(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi';if(a>=1e3)return 'R$ '+(v/1e3).toLocaleString('pt-BR',{maximumFractionDigits:0})+' mil'}return 'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function oNum(t){t=String(t??'').replace(/[^0-9,.\-]/g,'');if(!t)return null;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');let n=+t;return isFinite(n)?Math.round(n*100)/100:NaN}
const oMostra=(f,v)=>oVazio(v)?'—':(f==='valor_estimado'||f==='venda_real')?oMoeda(v):f==='data_conclusao'?br(v):String(v);
/* registro efetivo: cópia do Painel + enviadas (aguardando) + alterações guardadas no iPhone */
function oEnviadas(){let m={};(S.enviadas||[]).forEach(l=>{for(let p of Object.values(l.itens))if(p.tipo==='orcamento')m[p.numero]=Object.assign(m[p.numero]||{},p.depois)});return m}
function oRegs(){let env=oEnviadas();return (OM()?.registros||[]).map(r=>{let p=S.pend['o'+r.numero],e=env[r.numero];let x={...r};if(e){Object.assign(x,e);x._st='env'}if(p){Object.assign(x,p.depois);x._st='mod'}return x})}
const oReg=n=>oRegs().find(r=>r.numero===n);
const oOrig=n=>(OM()?.registros||[]).find(r=>r.numero===n);
function oObrig(d){let ob=OM()?.obrigatorios||[],qd=OM()?.obrigatorios_quando||{},st=normTxt(d.status);return ob.filter(f=>!qd[f]||qd[f].map(normTxt).includes(st))}
const oFaltam=d=>oObrig(d).filter(f=>oVazio(d[f]));
function oStatusChips(){let vs=[...new Set((OM()?.registros||[]).map(r=>String(r.status||'').toUpperCase()).filter(Boolean))];let ord=['ATIVA','CONTRATO','PARALISADA','DECLINADA','CONCLUIDA','CAPEX'];vs.sort((a,b)=>(ord.indexOf(a)+1||99)-(ord.indexOf(b)+1||99)||a.localeCompare(b));return vs}
const oTit=s=>String(s||'').charAt(0)+String(s||'').slice(1).toLowerCase();
const nOF=()=>Object.values(O.f).reduce((a,v)=>a+(v&&v.length?1:0),0);

function renderOrc(){SHELL='orc';let pend=Object.keys(S.pend).length;
 if(!OM()){$('app').innerHTML=`<div class="topo"><div class="l1"><div class="mes">Orçamentos</div><div class="acoes"></div></div><div class="quem"><span>${esc(S.dados.usuario?.nome||'')} · ${copiaHtml(S.dados.gerado_em,'abrirCopia()')}</span></div></div>
 <main><div class="ovazio">${IC.cal}<b>Orçamentos ainda não vieram nesta cópia</b><p>A cópia aberta (${esc(quando(S.dados.gerado_em))}) foi gerada por um Painel anterior à V32.2.61. Peça ao administrador para atualizar o Painel e tocar em <b>Gerar cópia agora</b>.</p><button class="btn pri" onclick="abrirCopia()">Procurar cópia mais nova</button></div><div class="nota" style="text-align:center">Quem não tem acesso ao módulo Orçamentos no Painel continua sem esta aba.</div></main>
 <nav class="abas" id="abas">${barraHtml()}</nav>`;return}
 $('app').innerHTML=`<div class="topo"><div class="l1"><div class="mes">Orçamentos</div><div class="acoes"></div></div><div class="quem"><span>${esc(S.dados.usuario?.nome||'')} · ${copiaHtml(S.dados.gerado_em,'abrirCopia()')}</span></div></div>
 <div class="busca"><label class="campoBusca">${IC.busca}<input id="oBusca" type="search" autocomplete="off" name="filtro_orcamentos" placeholder="Número, nome ou cliente" value="${esc(O.busca)}" oninput="O.busca=this.value;O.lim=150;oLista()"></label><button class="selEtapa${nOF()?' on':''}" type="button" onclick="oFiltros()">Filtros${nOF()?`<span class="n">${nOF()}</span>`:''}</button></div>
 <div class="fchips orc"><button class="${O.meus?'on':''}" onclick="oMeus()">Meus</button>${oStatusChips().map(s=>`<button class="${O.st===s?'on':''}" onclick="O.st='${esc(s)}';O.lim=150;oSalvaF();renderOrc()">${esc(oTit(s))}</button>`).join('')}<button class="${O.st==='todas'?'on':''}" onclick="O.st='todas';O.lim=150;oSalvaF();renderOrc()">Todas</button></div>
 <div class="oord">Ordem:${[['conclusao','Conclusão'],['numero','Número'],['valor','Valor']].map(([k,r])=>`<button class="${(O.ord||'conclusao')===k?'on':''}" onclick="O.ord='${k}';oSalvaF();renderOrc()">${r}</button>`).join('')}</div>
 <main><div id="aviso"></div><div id="lista"></div></main>
 <nav class="abas" id="abas">${barraHtml()}</nav>`;
 topoCompacto();avisoCopia();oLista()}
function oFiltrados(){let q=normTxt(O.busca),qd=String(O.busca||'').replace(/\D/g,''),eu=O.meus?normTxt(oEuComercial()):'';return oOrdena(oRegs().filter(r=>(!eu||normTxt(r.comercial)===eu)&&(q?true:(O.st==='todas'||String(r.status||'').toUpperCase()===O.st))&&Object.entries(O.f).every(([k,v])=>!v||!v.length||v.includes(String(r[k]||'')))&&(!q||(qd.length>=3&&r.numero.includes(qd))||normTxt([r.numero,r.nome,r.cliente,r.cidade].join(' ')).includes(q))))}
function oLista(){mbAtualizar();let l=$('lista');if(!l)return;let rs=oFiltrados(),q=O.busca.trim();
 let fil=Object.entries(O.f).filter(([k,v])=>v&&v.length).map(([k,v])=>`${OROT[k].toLowerCase()}: ${v.length===1?v[0].toLowerCase():v.length+' escolhidos'}`).join(' · ');
 let cab=`<div class="ocab"><span>${q?'Resultados':O.st==='todas'?'Todos':esc(oTit(O.st)+(O.st.endsWith('A')?'s':''))}${O.meus&&!q?' · meus':''}${fil?' · '+esc(fil):''}</span><small>${rs.length}</small></div>`;
 if(!rs.length){l.innerHTML=cab+`<div class="vazio">${IC.cal}<b>${q?'Nada encontrado':'Nenhum orçamento'}</b>${q?'Tente outro termo.':'Troque o status ou os filtros.'}</div>`;return}
 l.innerHTML=cab+rs.slice(0,O.lim).map(oRowHtml).join('')+(rs.length>O.lim?`<button class="omais" onclick="O.lim+=150;oLista()">Mostrar mais (${rs.length-O.lim})</button>`:'')}
function oRowHtml(r){let c=ocor(r.status);let loc=[r.cliente,[r.cidade,r.estado].filter(Boolean).join('/'),r.comercial].filter(Boolean).join(' · ');let mk=r._st==='mod'?'<span class="marca mod">alterado</span>':r._st==='env'?'<span class="marca env">enviado</span>':'';
 let vc=oVencida(r);return `<div class="orow" style="--ob:${vc?'#dc2626':c[2]}" onclick="oFicha('${esc(r.numero)}')"><div class="o1"><span class="n">${esc(r.numero)}</span>${esc(r.nome||'')}</div>${loc?`<div class="o2">${esc(loc)}</div>`:''}<div class="o3">${r.status?`<span class="opill" style="--pf:${c[0]};--pt:${c[1]}">${esc(r.status)}</span>`:''}<span${vc?' class="venc"':''}>${r.data_conclusao?(vc?'⚠ Venceu ':'Conclusão ')+esc(oData(r.data_conclusao)):'sem data'}</span>${mk}<span class="v">${oVazio(r.venda_real)?'':esc(oMoeda(r.venda_real,true))}</span></div></div>`}
function oFiltros(){let regs=OM()?.registros||[];O.sel=JSON.parse(JSON.stringify(O.f));let grp=(k)=>{let vs=[...new Set(regs.map(r=>String(r[k]||'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));if(!vs.length)return '';let on=O.sel[k]||[];return `<div class="fg"><h4>${esc(OROT[k].toUpperCase())}</h4><div class="fl">${vs.map(v=>`<button class="${on.includes(v)?'on':''}" onclick="oMarcaF('${k}',this)" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`};
 folha(`<div class="gr" style="max-height:58vh"><div class="tt"><b>Filtros</b>Escolha um ou mais valores</div>${['comercial','cliente','tipo_obra','segmento'].map(grp).join('')}<div style="height:10px"></div></div><div class="gr"><div class="facoes" style="padding:10px"><button onclick="O.sel={};oAplicaF()">Limpar</button><button class="pri" onclick="oAplicaF()">Aplicar</button></div></div>`)}
function oMarcaF(k,el){let v=el.dataset.v,a=O.sel[k]=O.sel[k]||[];let i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v);el.classList.toggle('on')}
function oAplicaF(){O.f=O.sel||{};O.lim=150;oSalvaF();fechaFolha();renderOrc()}

/* ---------- ficha (consulta) */
function oFicha(n){let r=oReg(n);if(!r)return;let c=ocor(r.status);let pode=orcEdita()&&!r.somente_leitura;let lin=f=>`<div class="olin"><label>${esc(OROT[f])}</label><span class="ov">${esc(oMostra(f,r[f]))}</span></div>`;
 let hj=hoje();let ag=(typeof cartoes==='function'?cartoes():[]).filter(x=>x.numero_orcamento===n&&x.data_atividade>=hj&&x._st!=='ex').sort((a,b)=>a.data_atividade.localeCompare(b.data_atividade)).slice(0,5);
 let esco=String(r.escopo||''),longo=esco.length>220;
 let t=document.createElement('div');t.className='tela';t.id='telaOrc';
 t.innerHTML=`<div class="nav"><button onclick="fecharTela()">${IC.voltar} Orçamentos</button><b>Orçamento</b>${pode?`<button class="dir" onclick="oEditar('${esc(n)}')">Editar</button>`:'<span></span>'}</div><div class="corpo">
 <div class="edCab"><small>${esc(n)} ${r.status?`<span class="opill" style="--pf:${c[0]};--pt:${c[1]};display:inline;margin-left:4px">${esc(r.status)}</span>`:''}${r._st==='mod'?'<span class="marca mod" style="display:inline-block;margin-left:4px">alterado no iPhone</span>':r._st==='env'?'<span class="marca env" style="display:inline-block;margin-left:4px">enviado</span>':''}</small><b>${esc(r.nome||'')}</b>${r.atualizado_em?`<span>Alterado no módulo Orçamentos em ${esc(quando(r.atualizado_em))}${r.atualizado_por?' por '+esc(r.atualizado_por_nome||nomeDeEmail(r.atualizado_por)):''}</span>`:''}</div>
 ${(()=>{let x=oRecusa(n);return x?`<div class="oban"><b>Sua alteração foi recusada (${esc(quando(x.em))}).</b><br>${esc(x.motivo||'Recusada pelo administrador.')}${pode?' Confira e edite de novo, se precisar.':''}</div>`:''})()}
 ${oPendHtml(n)}${ag.length||edita()?`<div class="sec">Na Agenda</div>${ag.map(x=>`<button class="oac" style="--cb:${corEtapa(x.etapa_id).borda}" onclick="editar('${x.id}')"><small>${esc(SEM[dt(x.data_atividade).getDay()].toUpperCase())} ${esc(br(x.data_atividade).slice(0,5))} · ${esc(nome('etapas',x.etapa_id))}</small><b>${esc(nomeAtiv(x))}</b></button>`).join('')}${edita()?`<button class="oac" style="--cb:var(--acc);text-align:center;color:var(--acc);font-weight:600" onclick="editar(null,{numero_orcamento:'${esc(n)}'})">＋ Criar cartão na Agenda</button>`:''}`:''}
 ${r.somente_leitura?'<div class="nota" style="margin:8px 4px 0">Veio do SharePoint: só leitura enquanto a importação estiver ativa (altere no SharePoint).</div>':''}
 <div class="sec">Cliente e comercial</div><div class="grupo">${['cliente','comercial','segmento','publica_privada'].map(lin).join('')}</div>
 <div class="sec">Obra</div><div class="grupo">${['tipo_obra','tipo_contratacao'].map(lin).join('')}<div class="olin"><label>Local</label><span class="ov">${esc([r.cidade,r.estado].filter(Boolean).join(' / ')||'—')}</span></div></div>
 <div class="sec">Situação</div><div class="grupo">${['data_conclusao','shortlist','motivo_encerramento'].map(lin).join('')}</div>
 <div class="sec">Valores</div><div class="grupo">${['valor_estimado','venda_real'].map(lin).join('')}</div>
 <div class="sec">Escopo de serviço</div><div class="grupo"><div class="oesc" id="oEsc">${esco?esc(longo?esco.slice(0,220)+'…':esco)+(longo?` <button onclick="this.parentNode.textContent=oReg('${esc(n)}').escopo">mais</button>`:''):'<span style="color:var(--muted)">—</span>'}</div></div>
 ${r._st==='mod'?`<div class="botoes"><button class="btn" onclick="oDesfazer('${esc(n)}')">Desfazer alteração</button></div>`:''}
 </div>`;document.body.appendChild(t)}

/* ---------- edição */
let OE=null;
function oEditar(n){let r=oReg(n);if(!r||r.somente_leitura)return;OE={n,d:Object.fromEntries(OCAMPOS.map(f=>[f,r[f]??null]))};document.querySelectorAll('#telaOrcEd').forEach(x=>x.remove());let t=document.createElement('div');t.className='tela';t.id='telaOrcEd';document.body.appendChild(t);oDesenhaEd()}
function oDesenhaEd(){let t=$('telaOrcEd');if(!t||!OE)return;let d=OE.d,orig=oOrig(OE.n)||{},falt=oFaltam(d),ob=oObrig(d);let st=t.scrollTop;
 let cls=f=>`olin${falt.includes(f)?' falta':''}${!oMesmo(f,orig[f],d[f])?' mud':''}`;
 let pk=f=>`<div class="${cls(f)}"><label>${esc(OROT[f])}</label><button class="ov" onclick="oEscolher('${f}')">${oVazio(d[f])?(falt.includes(f)?'escolher':'—'):esc(d[f])} ›</button></div>`;
 let tx=(f,extra='')=>`<div class="${cls(f)}"><label>${esc(OROT[f])}</label><input value="${esc(d[f]??'')}" ${extra} oninput="OE.d.${f}=this.value" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"></div>`;
 let mo=f=>`<div class="${cls(f)}"><label>${esc(OROT[f])}</label><input inputmode="decimal" value="${oVazio(d[f])?'':esc((+d[f]).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}))}" placeholder="0,00" onblur="let v=oNum(this.value);OE.d.${f}=v;if(Number.isNaN(v)){msg('Valor inválido.');return}this.value=v===null?'':v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})"></div>`;
 let qd=OM()?.obrigatorios_quando||{},condic=Object.keys(qd).filter(f=>ob.includes(f));
 t.innerHTML=`<div class="nav"><button onclick="oCancelar()">Cancelar</button><b>Editar orçamento</b><button class="dir" onclick="oSalvar()">Salvar</button></div><div class="corpo">
 <div class="edCab"><small>${esc(OE.n)} <span style="font-weight:600">(o número não muda)</span></small><b>${esc(d.nome||'')}</b></div>
 ${falt.length?`<div class="oalerta">${condic.length&&d.status?`<b>Status ${esc(String(d.status).toUpperCase())}</b> pede também: ${esc(condic.map(f=>OROT[f]).join(', '))}. `:''}Falta${falt.length>1?'m':''}: ${esc(falt.map(f=>OROT[f]).join(', '))}.</div>`:''}
 <div class="sec">Situação</div><div class="grupo">${pk('status')}<div class="${cls('data_conclusao')}"><label>${OROT.data_conclusao}</label><input type="date" value="${esc(d.data_conclusao||'')}" onchange="OE.d.data_conclusao=this.value||null"></div>${pk('shortlist')}${pk('motivo_encerramento')}</div>
 <div class="sec">Cliente e comercial</div><div class="grupo">${tx('nome','maxlength="250"')}${pk('cliente')}${pk('comercial')}${pk('segmento')}${pk('publica_privada')}</div>
 <div class="sec">Obra</div><div class="grupo">${pk('tipo_obra')}${pk('tipo_contratacao')}${tx('cidade','maxlength="400"')}${tx('estado','maxlength="2"')}</div>
 <div class="sec">Valores</div><div class="grupo">${mo('valor_estimado')}${mo('venda_real')}</div>
 <div class="sec">Escopo de serviço</div><div class="grupo"><div class="lin area"><textarea id="oEscIn" rows="2" maxlength="4000" oninput="OE.d.escopo=this.value;autoAlt(this)" autocapitalize="characters">${esc(d.escopo||'')}</textarea></div></div>
 <div class="nota">Os campos de lista só aceitam valores já cadastrados no módulo Orçamentos. O texto vai em MAIÚSCULAS, como no módulo Orçamentos. A alteração vale depois que o administrador aplicar o envio.</div>
 <div class="botoes"><button class="btn pri" onclick="oSalvar()">Salvar</button></div></div>`;autoAlt($('oEscIn'));t.scrollTop=st}
function oEscolher(f){let vs=[...(OM()?.listas?.[f]||[])];let cur=OE.d[f];if(!oVazio(cur)&&!vs.some(v=>oMesmo(f,v,cur)))vs.unshift(String(cur));O.pk={f,vs};
 folha(`<div class="gr" style="max-height:72vh"><div class="tt"><b>${esc(OROT[f])}</b>${f==='cliente'?'Cliente novo: cadastre no módulo Orçamentos':'Lista cadastrada no módulo Orçamentos'}</div>${vs.length>8?`<input class="obusca" type="search" placeholder="Buscar" oninput="oPkFiltra(this.value)" autocomplete="off">`:''}<div id="oPk">${oPkHtml('')}</div></div>`)}
function oPkHtml(q){let {f,vs}=O.pk;q=normTxt(q);let cur=OE.d[f];let it=vs.filter(v=>!q||normTxt(v).includes(q)).slice(0,300);return (oVazio(cur)||oObrig(OE.d).includes(f)?'':`<button class="op esq" onclick="oUsar(null)"><span style="color:var(--muted)">(deixar vazio)</span></button>`)+it.map(v=>`<button class="op esq${oMesmo(f,v,cur)?' on':''}" onclick="oUsar(${esc(JSON.stringify(v))})"><span>${esc(v)}</span>${oMesmo(f,v,cur)?'<span>✓</span>':''}</button>`).join('')||'<div class="tt">Nada encontrado</div>'}
function oPkFiltra(q){let el=$('oPk');if(el)el.innerHTML=oPkHtml(q)}
function oUsar(v){OE.d[O.pk.f]=v;fechaFolha();oDesenhaEd()}
function oCancelar(){let orig=oReg(OE.n)||{};let mud=OCAMPOS.some(f=>!oMesmo(f,orig[f],OE.d[f]));if(mud&&!confirm('Descartar o que você mudou neste orçamento?'))return;$('telaOrcEd')?.remove();OE=null}
async function oSalvar(){let a=document.activeElement;if(a&&a.blur)a.blur();let d=OE.d;
 for(let f of ['nome','cidade','estado','escopo'])if(!oVazio(d[f]))d[f]=String(d[f]).replace(/[ \t]+/g,' ').trim().toUpperCase();
 for(let f of ['valor_estimado','venda_real'])if(Number.isNaN(d[f])){msg('Valor inválido em '+OROT[f]+'.');return}
 if(oVazio(d.nome)){msg('Informe o nome do orçamento.');return}
 let falt=oFaltam(d);if(falt.length){oDesenhaEd();msg('Preencha: '+falt.map(f=>OROT[f]).join(', ')+'.',5000);return}
 let orig=oOrig(OE.n);if(!orig){msg('Orçamento não está mais na cópia.');return}
 let mud=OCAMPOS.filter(f=>!oMesmo(f,orig[f],d[f]));let k='o'+OE.n;
 if(!mud.length)delete S.pend[k];else S.pend[k]={tipo:'orcamento',numero:OE.n,base_atualizado_em:orig.atualizado_em||'',antes:Object.fromEntries(mud.map(f=>[f,orig[f]??null])),depois:Object.fromEntries(mud.map(f=>[f,d[f]??null]))};
 await salvarPend();let n=OE.n;OE=null;document.querySelectorAll('.tela').forEach(t=>t.remove());renderOrc();oFicha(n);msg(mud.length?'Guardado no iPhone. Envie quando quiser.':'Nada mudou.')}
async function oDesfazer(n){if(!confirm('Desfazer a alteração deste orçamento guardada no iPhone?'))return;delete S.pend['o'+n];await salvarPend();document.querySelectorAll('.tela').forEach(t=>t.remove());renderOrc();oFicha(n)}
/* linha da tela Enviar */
function oChgHtml(p){let r=oOrig(p.numero)||{};return `<div class="chg"><span class="tp" style="background:#fde68a;color:#78350f">Orçamento</span><div><b>${esc(p.numero)}${r.nome?' · '+esc(r.nome):''}</b><div class="od">${OCAMPOS.filter(f=>f in (p.depois||{})).map(f=>`${esc(OROT[f]||f)}: ${esc(oMostra(f,p.antes?.[f]))} → <span class="ob">${esc(oMostra(f,p.depois[f]))}</span>`).join('<br>')}</div></div></div>`}

/* ---------- V1.7.1: resultado dos envios, aba sem dados, ordem, Meus, pendências do orçamento */
const verMenor=(a,b)=>{let x=String(a||'0').split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)<(y[i]||0)}return false};
const orcAntigo=()=>!!S.dados&&!OM()&&verMenor(S.dados.app_versao,'32.2.61');
const RES=()=>Array.isArray(S.dados?.alteracoes_resultados)?S.dados.alteracoes_resultados:[];
const oData=d=>{let b=br(d);return b?b.slice(0,6)+b.slice(8):''};
const oVencida=r=>String(r.status||'').toUpperCase()==='ATIVA'&&r.data_conclusao&&r.data_conclusao<hoje();
const nomeDeEmail=e=>{e=String(e||'');if(!e.includes('@'))return e;return e.split('@')[0].split(/[._-]+/).filter(Boolean).map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')};
function avisoResultados(){let vis=[];try{vis=JSON.parse(ls.get('pa_res_visto')||'[]')}catch(e){}let novos=RES().filter(r=>!vis.includes(r.arquivo));if(!novos.length)return;
 let it=novos.flatMap(r=>r.itens||[]),ap=it.filter(i=>i.resultado==='aplicada').length,rc=it.length-ap;ls.set('pa_res_visto',JSON.stringify([...new Set([...vis,...RES().map(r=>r.arquivo)])].slice(-60)));
 $('resAviso')?.remove();$('msg')?.classList.remove('on');clearTimeout(msg.t);let d=document.createElement('div');d.id='resAviso';d.className='resAviso';d.innerHTML=`<span>Revisão do administrador: ${ap?`${ap} ${ap===1?'alteração aplicada':'alterações aplicadas'}`:''}${ap&&rc?', ':''}${rc?`${rc} ${rc===1?'recusada':'recusadas'}`:''}.</span><button onclick="$('resAviso')?.remove();telaEnviar()">Ver</button>`;document.body.appendChild(d);setTimeout(()=>d.remove(),9000)}
function resultadosHtml(){let rs=RES();if(!rs.length)return '';let lin=[];for(let r of rs)for(let i of (r.itens||[])){let ok=i.resultado==='aplicada';let tit=i.tipo==='orcamento'?`${i.chave}${(oOrig(i.chave)||{}).nome?' · '+oOrig(i.chave).nome:''}`:(i.titulo?'Cartão '+i.titulo:'Cartão');
 lin.push(`<div class="chg"><span class="tp" style="background:${ok?'#dcfce7':'#fee2e2'};color:${ok?'#166534':'#991b1b'}">${ok?'Aplicada':'Recusada'}</span><div><b>${esc(tit)}</b>${!ok&&i.motivo?`<small style="color:var(--perigo)">${esc(i.motivo)}</small>`:''}<small>${esc(quando(r.revisado_em))}${r.revisado_por?' · '+esc(r.revisado_por):''}${!ok&&i.tipo==='orcamento'&&OM()&&oOrig(i.chave)?` · <a href="#" onclick="event.preventDefault();fecharTela();irModo('orc');oFicha('${esc(i.chave)}')" style="color:var(--acc);font-weight:600">Abrir o orçamento</a>`:''}</small></div></div>`)}
 return `<div class="sec">Resultado dos últimos envios</div><div class="grupo">${lin.join('')}</div><div class="nota">Vem com a cópia do Painel depois da revisão. Fica aqui por 7 dias.</div>`}
function oRecusa(n){if(S.pend['o'+n])return null;for(let r of RES()){let i=(r.itens||[]).find(x=>x.tipo==='orcamento'&&x.chave===n);if(i){if(i.resultado==='aplicada')return null;let env=(S.enviadas||[]).some(l=>new Date(l.em)>new Date(r.revisado_em)&&Object.values(l.itens).some(p=>p.tipo==='orcamento'&&p.numero===n));return env?null:{...i,em:r.revisado_em}}}return null}
/* Meus: qual valor de Comercial é o usuário */
function oComerciais(){return [...new Set([...(OM()?.listas?.comercial||[]),...(OM()?.registros||[]).map(r=>r.comercial).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'pt-BR'))}
function oEuComercial(){let s=ls.get('pa_ocomercial');if(s)return s;let n=normTxt(S.dados?.usuario?.nome).split(' ').filter(w=>w.length>2||!/^(DA|DE|DO|DAS|DOS|E)$/.test(w));if(!n.length)return '';let f=n[0],l=n[n.length-1];
 for(let v of oComerciais()){let w=normTxt(v).split(' ').filter(Boolean);if(!w.length)continue;if(normTxt(v)===n.join(' '))return v;if(w[0]===f&&w.length>1&&(w[w.length-1]===l||(w[w.length-1].length<=2&&l.startsWith(w[w.length-1]))))return v}return ''}
function oMeus(){if(!O.meus&&!oEuComercial()){oQualComercial(true);return}O.meus=!O.meus;O.lim=150;oSalvaF();renderOrc()}
function oQualComercial(ligar){O.ligarMeus=!!ligar;let cur=oEuComercial();folha(`<div class="gr" style="max-height:62vh"><div class="tt"><b>Qual Comercial é você?</b>Usado no filtro Meus dos Orçamentos</div>${oComerciais().map(v=>`<button class="op esq${v===cur?' on':''}" onclick="oDefComercial(${esc(JSON.stringify(v))})"><span>${esc(v)}</span>${v===cur?'<span>✓</span>':''}</button>`).join('')}${ls.get('pa_ocomercial')?`<button class="op esq" onclick="oDefComercial('')"><span style="color:var(--muted)">Detectar pelo meu nome</span></button>`:''}</div>`)}
function oDefComercial(v){if(v)ls.set('pa_ocomercial',v);else ls.del('pa_ocomercial');fechaFolha();if(O.ligarMeus&&oEuComercial())O.meus=true;O.ligarMeus=false;oSalvaF();if($('telaAjustes')){$('telaAjustes').remove();telaAjustes()}else if(MODO==='orc')renderOrc()}
function oOrdena(rs){let k=O.ord||'conclusao';return rs.sort((a,b)=>{if(k==='valor'){let x=oVazio(a.venda_real)?-1:+a.venda_real,y=oVazio(b.venda_real)?-1:+b.venda_real;if(x!==y)return y-x}else if(k==='conclusao'){let x=a.data_conclusao||'9999',y=b.data_conclusao||'9999';if(x!==y)return x.localeCompare(y)}return b.numero.localeCompare(a.numero)})}
function oPendHtml(n){if(typeof P==='undefined'||!P.dados)return '';let ps=pVista().filter(p=>p.vinculo==='projeto'&&p.numero_orcamento===n&&p.status!=='concluida');if(!ps.length)return '';
 return `<div class="sec">Pendências deste orçamento</div>`+ps.map(p=>{let ab=pPassos(p).filter(a=>!a.feita),pr=ab.slice().sort((a,b)=>(a.prazo||'9').localeCompare(b.prazo||'9'))[0];return `<button class="oac" style="--cb:${pAtrasada(p)?'#dc2626':'#64748b'}" onclick="oAbrePend('${esc(p.id)}')"><small>${pPassos(p).length} passo${pPassos(p).length===1?'':'s'} · ${ab.length} aberto${ab.length===1?'':'s'}${pAtrasada(p)?' · <span style="color:#b91c1c">atrasada</span>':''}</small><b>${esc(pr?pr.texto:(p.assunto||p.titulo||'Pendência'))}</b>${pr?`<small style="font-weight:500;margin-top:2px">${pr.responsavel?esc(pNome(pr.responsavel)):''}${pr.prazo?' · prazo '+esc(oData(pr.prazo)):''}</small>`:''}</button>`}).join('')}
function oAbrePend(id){irModo('pend');setTimeout(()=>{try{pDetalhe(id)}catch(e){}},60)}
