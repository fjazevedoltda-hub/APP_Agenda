'use strict';
/* ---------- tela principal ---------- */
let SHELL='';try{S.fEtapas=JSON.parse(ls.get('pa_etapas')||'[]').map(Number).filter(Boolean)}catch(e){S.fEtapas=[]}try{S.fStatus=JSON.parse(ls.get('pa_fstatus')||'[]').map(Number).filter(Boolean)}catch(e){S.fStatus=[]}S.fMeus=!!ls.get('pa_fmeus');S.visao=['dia','semana','15','30','56'].includes(ls.get('pa_visao'))?ls.get('pa_visao'):'dia';S.lp=0;S.avisoFechado='';
function render(){mbAtualizar();if(MODO!=='pend'&&!S.dados&&!ls.get(K.env)&&ls.get(KP.env)){MODO='pend';ls.set(KP.modo,'pend')}if(MODO==='pend'){renderPend();pIniciar();return}if(MODO==='orc'&&S.dados){if(OM()||orcAntigo()){renderOrc();return}MODO='agenda';ls.set(KP.modo,'agenda')}if(!S.dados){SHELL='';$('app').innerHTML=`<div class="inicio"><div class="logo">PA</div><h2>Painel Agenda</h2><p>A Agenda da Área Técnica no seu iPhone.</p><ol class="passos"><li>No computador, o administrador autoriza você e passa o seu <b>código</b>.</li><li>Toque em <b>Abrir Agenda</b> e escolha <b>agenda.painel</b> em Arquivos › OneDrive › a sua pasta.</li><li>Digite o código. Pronto.</li></ol>${origem()==='onedrive'?`<button class="btn pri" onclick="abrirCopia()">${odLogado()?'Buscar no OneDrive':'Entrar com a conta Microsoft'}</button><button class="btn" style="margin-top:10px" onclick="$('arq').click()">Abrir arquivo (como antes)</button>`:`<button class="btn pri" onclick="$('arq').click()">Abrir Agenda</button>`}<button class="btn" style="margin-top:10px" onclick="irModo('pend')">Abrir as Pendências</button><button class="btn" style="margin-top:10px" onclick="telaAjustes()">Ajustes e aparência</button><p style="font-size:12px;color:var(--muted);margin-top:18px">Versão ${APP_VER} · Para instalar: Safari › Compartilhar › Adicionar à Tela de Início</p></div>`;return}
let chave=S.dados.modo+'|'+(S.dados.usuario?.id||'')+'|'+S.dados.gerado_em;
if(SHELL!==chave){SHELL=chave;$('app').innerHTML=`<div class="topo"><div class="l1"><div class="mes" id="mes"></div><div class="acoes"><button class="chip" type="button" onclick="agPdfAbrir()">Gerar PDF</button>${edita()?'':'<span class="chip">Leitura</span>'}</div></div><div class="quem"><span>${esc(S.dados.usuario?.nome||'')} · ${copiaHtml(S.dados.gerado_em,'abrirCopia()')}</span></div><div class="faixa" id="faixa"></div></div>
<div class="ptr" id="ptr" aria-live="polite"><span class="ptr-ic" id="ptrIc">↓</span><span class="ptr-txt" id="ptrTxt">Puxe para atualizar</span></div>
<div class="busca"><label class="campoBusca">${IC.busca}<input id="buscaIn" type="search" autocomplete="off" name="filtro_agenda" placeholder="Buscar orçamento ou projeto" value="${esc(S.busca)}" oninput="S.busca=this.value;atualizar()"></label><button class="selEtapa" id="selEtapa" type="button" onclick="escolherEtapas()"></button></div><div class="fchips" id="fchips"></div>
<main><div id="aviso"></div><div id="lista"></div></main>
<button class="hojeFab" id="hojeFab" onclick="irHoje()" style="display:none">◷ Hoje</button><div id="fabBox"></div><nav class="abas" id="abas"></nav>`;
 $('faixa').addEventListener('scroll',()=>{clearTimeout(render.t);render.t=setTimeout(mesVisivel,60)},{passive:true});rotuloEtapas()}
 topoCompacto()
atualizar({centralizar:'auto'})}
function contagem(){let c={};for(let x of cartoes())if(x._st!=='ex'||true)c[x.data_atividade]=(c[x.data_atividade]||0)+1;return c}
function diasDaFaixa(){let p=S.dados.periodo||{};let a=dt(p.de||hoje()),b=dt(p.ate||hoje());let ini=new Date(Math.min(a,dt(S.dia),dt(hoje())-0));let fim=new Date(Math.max(b,dt(S.dia)));ini.setDate(ini.getDate()-3);fim.setDate(fim.getDate()+3);let out=[];for(let d=new Date(ini);d<=fim;d.setDate(d.getDate()+1))out.push(iso(d));return out}
/* V1.7.3: sem a linha de chips; o filtro começa (uma vez, ao instalar a 1.7.3) com Todos + status Ativa. Depois vale a escolha guardada. */
function filtroPadrao(){if(ls.get('pa_fpadrao'))return;let at=L().status.find(x=>normTxt(x.nome)==='ATIVA');if(!at)return;ls.set('pa_fpadrao','1');S.fMeus=false;S.fStatus=[at.id];salvaFiltros()}
function atualizar(o={}){mbAtualizar();if(!S.dados||!$('faixa'))return;filtroPadrao();let cont=contagem(),hj=hoje();
 let f=$('faixa'),sl=f.scrollLeft;
 f.innerHTML=diasDaFaixa().map(s=>{let d=dt(s),n=cont[s]||0,fds=d.getDay()===0||d.getDay()===6;let rng=S.visao!=='dia'&&!S.busca.trim()&&s>=PER().de&&s<=PER().ate;return `<button class="dia${s===S.dia?' on':''}${s===hj?' hoje':''}${fds?' fds':''}${rng?' rng':''}" data-d="${s}" onclick="selDia('${s}')"><span class="sem">${SEM[d.getDay()]}</span><span class="num">${d.getDate()}</span><span class="pts">${'<i></i>'.repeat(Math.min(n,3))}</span></button>`}).join('');
 f.scrollLeft=sl;if(o.centralizar)centralizar(o.centralizar);
 $('mes').textContent=document.querySelector('.topo.comp')?diaCurtoTopo(S.dia):mesDe(S.dia);
 let n=Object.keys(S.pend).length;
 $('abas').innerHTML=barraHtml();$('fabBox').innerHTML=fabHtml();$('hojeFab').style.display=S.dia!==hj||S.busca.trim()?'':'none';
 let q=S.busca.trim().toLowerCase();
 let {de:ini,ate:fim}=PER();let eu=euPessoa();let lista=cartoes().filter(c=>(q?true:(c.data_atividade>=ini&&c.data_atividade<=fim))&&(!S.fEtapas.length||S.fEtapas.includes(c.etapa_id))&&(!S.fStatus.length||S.fStatus.includes(c.status_id))&&(!S.fMeus||!eu||(c.pessoas||[]).includes(eu))&&(!q||[orc(c.numero_orcamento),nomeAtiv(c),nome('etapas',c.etapa_id)].join(' ').toLowerCase().includes(q)));
 S.totalSemFiltro=cartoes().filter(c=>q?true:(c.data_atividade>=S.dia&&c.data_atividade<=fim)).length;desenhaChips();rotuloEtapas();
 lista.sort((a,b)=>(a.data_atividade||'').localeCompare(b.data_atividade||'')||ordemEtapa(a.etapa_id)-ordemEtapa(b.etapa_id));
 avisoCopia();let l=$('lista');l.innerHTML=listaHtml(lista,q);
 if(o.anim){l.style.transition='none';l.style.transform=`translateX(${o.anim>0?48:-48}px)`;l.style.opacity='.2';requestAnimationFrame(()=>requestAnimationFrame(()=>{l.style.transition='';l.style.transform='';l.style.opacity=''}))}}
/* 2ª linha do cartão: não repete o nome do orçamento que já está no título */
const normTxt=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();

/* título: número · nome do orçamento; sem orçamento cadastrado (ex.: 2026XXX), número · atividade */
/* V1.8.1: título do cartão igual ao do Painel: número - descrição do cartão // disciplinas (abreviação; sem ela, o nome) */
function descCartao(c){let t=String(nomeAtiv(c)||'').trim(),n=String(c.numero_orcamento||'').trim();if(t==='—')t='';if(n&&t.toLowerCase().startsWith(n.toLowerCase()))t=t.slice(n.length).replace(/^\s*(?:\/\/|[-–—:|])?\s*/,'');return t.trim()}
function discCartao(c){return (c.disciplinas||[]).map(id=>{let d=(L().disciplinas||[]).find(x=>x.id===id);return d?(d.abreviacao||d.nome):''}).filter(Boolean).join(' / ')}
function tituloCard(c){let n=String(c.numero_orcamento||'').trim(),d=descCartao(c),t=n&&d?n+' - '+d:(n||d);let di=discCartao(c);return di?(t?t+' // '+di:di):t}
function linha2(c){return nome('etapas',c.etapa_id)}
function cardHtml(c,q,semana){let cor=corEtapa(c.etapa_id);let mk=c._st==='mod'?'<span class="marca mod">alterado</span>':c._st==='nv'?'<span class="marca nv">novo</span>':c._st==='ex'?'<span class="marca ex">excluir</span>':c._st==='env'||c._st==='envnv'?'<span class="marca env">enviado</span>':c._st==='envex'?'<span class="marca env">exclusão enviada</span>':c.feriado?'<span class="marca fer">feriado</span>':'';let st=L().status.find(x=>x.id===c.status_id),stc=st?corStatus(st):null;let ps=(c.pessoas||[]),eu=euPessoa();let ord=[...ps.filter(x=>x===eu),...ps.filter(x=>x!==eu)];
 let avs=ord.slice(0,3).map(id=>`<span class="${id===eu?'eu':''}" title="${esc(nome('pessoas',id))}">${esc(iniciais(nome('pessoas',id)))}</span>`).join('')+(ord.length>3?`<span class="mais">+${ord.length-3}</span>`:'');
 return `<div class="card${c._st==='ex'||c._st==='envex'?' excl':''}" data-id="${c.id}" style="--cf:${cor.fundo};--cb:${cor.borda}" onclick="abrirCartao('${c.id}')"><div class="txt"><div class="t2">${esc(tituloCard(c))}</div><div class="r2">${st&&!statusNeutro(st)?`<span class="stp" style="background:${stc.f};color:${stc.t}">${esc(st.nome)}</span>`:''}<span class="etn">${esc(linha2(c))}</span>${mk}${avs?`<span class="avs">${avs}</span>`:''}</div></div></div>`}
/* V1.6.0: quem sou eu na lista de pessoas da Agenda (pelo nome do usuário da cópia) */
function euPessoa(){let n=normTxt(S.dados?.usuario?.nome);if(!n)return null;if(euPessoa.k===n)return euPessoa.v;let p=L().pessoas.find(x=>normTxt(x.nome)===n)||L().pessoas.find(x=>{let a=normTxt(x.nome).split(' '),b=n.split(' ');return a.length>1&&a[0]===b[0]&&a[a.length-1]===b[b.length-1]});euPessoa.k=n;euPessoa.v=p?p.id:null;return euPessoa.v}
function iniciais(nm){let w=String(nm||'').trim().split(/\s+/).filter(x=>!/^(da|de|do|das|dos|e)$/i.test(x));return ((w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase()}
/* V1.6.1: a situação normal (“Ativa”) não aparece no cartão — só as que pedem atenção ou informam algo */
function statusNeutro(st){return /^(ATIVA|ATIVO|ATIVAS|ATIVOS)$/.test(normTxt(st.nome))}
/* cor do status: usa a cor cadastrada no Painel; sem cor, tons por nome (confirmado verde, remarcar vermelho, concluído cinza) */
function corStatus(st){let n=normTxt(st.nome),c=String(st.cor||'').trim();let pal=/CONCLU|FEITO|REALIZ/.test(n)?['#e5e7eb','#374151']:/REMARC|CANCEL|ADIAD|ATRAS/.test(n)?['#fee2e2','#991b1b']:/CONFIRM|OK/.test(n)?['#dcfce7','#166534']:['#dbeafe','#1e40af'];if(/^#[0-9a-f]{6}$/i.test(c)){let r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);let lum=(r*299+g*587+b*114)/1000;return lum>150?{f:c,t:pal[1]}:{f:pal[0],t:pal[1]}}return {f:pal[0],t:pal[1]}}
function listaHtml(lista,q){let semana=S.visao!=='dia'&&!q;let seletor=q?'':`<div class="visao">${VISOES.map(([k,r])=>`<button class="${S.visao===k?'on':''}" onclick="mudaVisao('${k}')">${r}</button>`).join('')}</div>`;
 let tit=q?'Resultados':semana?`${esc(curto(PER().de))} a ${esc(curto(PER().ate))}`:esc(diaLongo(S.dia));
 let eu=euPessoa(),meus=eu?lista.filter(c=>(c.pessoas||[]).includes(eu)).length:0,filt=S.totalSemFiltro!=null&&S.totalSemFiltro!==lista.length&&!q;
 let cont=lista.length?(filt?`${lista.length} de ${S.totalSemFiltro} cartões`:lista.length+(lista.length===1?' cartão':' cartões'))+(eu&&!S.fMeus&&meus?` · ${meus} ${meus===1?'seu':'seus'}`:''):'nenhum cartão';
 let topo=`<div class="titDia">${q?`<div class="info"><b>${tit}</b><span>${cont}</span></div>`:semana?'':`<div class="info"><b>${tit}</b></div>`}${seletor}</div>`;  // V1.6.5: períodos sem intervalo/contagem; Dia só com a data; busca com quantidade
 if(!lista.length)return topo+`<div class="vazio">${IC.cal}<b>${q?'Nada encontrado':semana?`Sem cartões nestes ${PER().n} dias`:'Sem cartões neste dia'}</b>${q?'Tente outro termo.':'Arraste para o lado ou role a barra de datas.'}</div>`;
 if(semana){let out='';for(let i=0;i<PER().n;i++){let d=somaDias(PER().de,i),cs=lista.filter(c=>c.data_atividade===d);

 if(!cs.length&&nDias()>7&&d!==hoje())continue;out+=`<div class="diaSem${d===hoje()?' hj':''}">${esc(diaLongo(d))}${d===hoje()?' · hoje':''}<small>${cs.length||''}</small></div>`+(cs.length?cs.map(c=>cardHtml(c,q,true)).join(''):'<div class="semCart">Sem cartões</div>')}return topo+out}
 if(!q)return topo+lista.map(c=>cardHtml(c,q,false)).join('');  // V1.6.0: no Dia, sem grupos por etapa (a cor do cartão já mostra)
 let grupos=[];for(let c of lista){let g=q?br(c.data_atividade):nome('etapas',c.etapa_id);let x=grupos.find(z=>z.g===g);if(!x)grupos.push(x={g,et:c.etapa_id,itens:[]});x.itens.push(c)}
 return topo+grupos.map(G=>`<div class="grp">${q?'':`<i style="background:${corEtapa(G.et).borda}"></i>`}${esc(G.g)} <small>${G.itens.length}</small></div>`+G.itens.map(c=>cardHtml(c,q,false)).join('')).join('')}
const somaDias=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const curto=s=>{let d=dt(s);return `${SEM[d.getDay()]} ${d.getDate()}/${String(d.getMonth()+1).padStart(2,'0')}`};
function mudaVisao(v){S.visao=v;ls.set('pa_visao',v);atualizar()}
/* V1.4.2: Dia, 7, 15 ou 30 dias */
const nDias=()=>({dia:1,semana:7,'15':15,'30':30,'56':56})[S.visao]||1;  // V1.6.4: + 8 semanas
/* V1.9.8 (pedido de 26/12/2026): fora da visão Dia, a Agenda começa no domingo da semana do dia escolhido e vai até o sábado,
   em semanas completas (7 dias = 1 semana; 15 dias = 3 semanas; 30 dias = 5 semanas; 8 semanas = 8). */
const domingoDe=s=>{let d=dt(s);d.setDate(d.getDate()-d.getDay());return iso(d)};
function PER(){if(S.visao==='dia')return {de:S.dia,ate:S.dia,n:1};let de=domingoDe(S.dia),n=Math.ceil(nDias()/7)*7;return {de,ate:somaDias(de,n-1),n}}
const VISOES=[['dia','Dia'],['semana','1 semana'],['15','3 semanas'],['30','5 semanas'],['56','8 semanas']];  // V1.9.8: semanas completas, de domingo a sábado (aprovado em 26/12/2026)
function abrirCartao(id){if(Date.now()-S.lp<800||Date.now()-PTR.lastEnd<350)return;editar(id)}
/* ---- aviso de cópia antiga (mais de 24 h) */
/* V1.8.7 (aprovado em 19/12/2026): arrastar para atualizar sem cópia nova — com a cópia aberta há mais de 24 h, a tarja explica
   que as estações podem estar desligadas (fica 6 s); abaixo disso, a tarja de sempre */
function semCopiaNova(g,pend){let h=g?(Date.now()-new Date(g))/36e5:0;if(h>24)msg(`Não há cópia mais nova ${pend?'das pendências ':''}no OneDrive. A última foi gerada em ${quando(g)}; as estações que geram as cópias podem estar desligadas.`,6000);else msg(pend?'Pendências atualizadas. Nenhuma alteração encontrada.':'Agenda atualizada. Nenhuma alteração encontrada.',4000)}
function copiaHtml(g,acao){let h=(Date.now()-new Date(g))/36e5;return h>24?`<em class="velha" onclick="${acao}">⚠ cópia de ${esc(quando(g))}</em>`:`cópia de ${esc(quando(g))}`}
function avisoCopia(){let el=$('aviso');if(!el)return;if(S.odNova&&origem()==='onedrive'){el.innerHTML=`<div class="aviso nova"><span>Há uma cópia mais nova no OneDrive (${esc(quando(S.odNova.mod))}).</span><button onclick="odCarregar()">Carregar</button><button class="x" aria-label="Fechar aviso" onclick="S.odNova=null;avisoCopia()">×</button></div>`;return}el.innerHTML=''}  // V1.7.2: cópia antiga é indicada na linha do topo (copiaHtml)
function mesDe(s){let d=dt(s);let m=MESES[d.getMonth()];return `${m[0].toUpperCase()+m.slice(1)} de ${d.getFullYear()}`}
function centralizar(modo){let f=$('faixa'),el=f&&f.querySelector(`[data-d="${S.dia}"]`);if(!el)return;let x=el.offsetLeft-f.clientWidth/2+el.offsetWidth/2;f.scrollTo({left:x,behavior:modo==='auto'?'auto':'smooth'})}
function mesVisivel(){let f=$('faixa');if(!f)return;let meio=f.scrollLeft+f.clientWidth/2;let el=[...f.children].find(e=>e.offsetLeft+e.offsetWidth>=meio);if(el)$('mes').textContent=mesDe(el.dataset.d)}
function selDia(s){let dir=s>S.dia?1:-1;if(s===S.dia)return;S.dia=s;atualizar({centralizar:'smooth',anim:dir})}
function irHoje(){S.busca='';if($('buscaIn'))$('buscaIn').value='';let h=hoje();let dir=h>S.dia?1:-1;S.dia=h;atualizar({centralizar:'smooth',anim:h===S.dia?0:dir})}
function ordemEtapa(id){let e=L().etapas.find(x=>x.id===id);return e?e.ordem:999}
function mudaDia(n){let passo=PER().n;let d=dt(S.dia);d.setDate(d.getDate()+n*passo);S.dia=iso(d);atualizar({centralizar:'smooth',anim:n})}
(function(){let x0=null,y0=null,t0=0;document.addEventListener('touchstart',e=>{if(!S.dados||MODO!=='agenda'||document.querySelector('.tela,.folha,dialog[open]')||S.busca.trim()||e.touches.length!==1||e.target.closest('input,select,.faixa,.abas,dialog,.topo'))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now()},{passive:true});document.addEventListener('touchend',e=>{if(x0===null)return;let t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(PTR.pulling||Date.now()-PTR.lastEnd<100)return;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&Date.now()-t0<800)mudaDia(dx<0?1:-1)},{passive:true})})();

/* ---------- puxar para atualizar a agenda (Safari/PWA no iPhone) ---------- */
const PTR={tracking:false,pulling:false,ready:false,busy:false,x0:0,y0:0,lastEnd:0,LIM:54};
function ptrScrollTopo(){let se=document.scrollingElement;return (se?se.scrollTop:(window.scrollY||window.pageYOffset||0))<=1}
function ptrUi(estado,p){
 let el=$('ptr'),ic=$('ptrIc'),tx=$('ptrTxt');if(!el)return;
 if(estado==='drag'){
  let ready=p>=PTR.LIM;
  el.classList.remove('on','load');el.classList.add('drag');el.classList.toggle('ready',ready);
  el.style.height=p+'px';el.style.opacity=String(Math.min(1,p/36));
  if(ic)ic.textContent='↓';
  if(tx)tx.textContent=ready?'Solte para atualizar':'Puxe para atualizar';
 }else if(estado==='load'){
  el.classList.remove('drag','ready');el.style.height='';el.style.opacity='';el.classList.add('on','load');
  if(ic)ic.textContent='';
  if(tx)tx.textContent=MODO==='pend'?'Verificando pendências…':'Verificando agenda…';
 }else{
  el.classList.remove('drag','ready','on','load');el.style.height='';el.style.opacity='';
  if(ic)ic.textContent='↓';
  if(tx)tx.textContent='Puxe para atualizar';
 }
}
function ptrReset(){PTR.tracking=false;PTR.pulling=false;PTR.ready=false;if(!PTR.busy)ptrUi('idle')}
async function puxarAtualizarAgenda(){
 if(PTR.busy)return;
 PTR.busy=true;
 try{if(MODO==='pend')await pOdVerificar(true,{ptr:true});else await odVerificar(true,{ptr:true})}finally{PTR.busy=false;ptrReset()}
}
(function(){
 document.addEventListener('touchstart',e=>{
  if(PTR.busy||!(MODO==='pend'?P.dados:S.dados)||!$('ptr'))return;
  if(document.querySelector('.tela,.folha,dialog[open]'))return;
  if(e.touches.length!==1)return;
  let t=e.touches[0];
  if(t.clientX<20||t.clientX>window.innerWidth-20)return;
  if(e.target.closest('input,select,textarea,button,a,.topo,.faixa,.abas,.tela,.folha,dialog'))return;
  if(!ptrScrollTopo())return;
  PTR.tracking=true;PTR.pulling=false;PTR.ready=false;PTR.x0=t.clientX;PTR.y0=t.clientY;
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!PTR.tracking||PTR.busy)return;
  if(e.touches.length!==1||document.querySelector('.tela,.folha,dialog[open]')){ptrReset();return}
  if(!ptrScrollTopo()&&!PTR.pulling){PTR.tracking=false;return}
  let t=e.touches[0],dx=t.clientX-PTR.x0,dy=t.clientY-PTR.y0;
  if(!PTR.pulling){
   if(dy<0||Math.abs(dx)>Math.abs(dy)){PTR.tracking=false;return}
   if(dy<8)return;
   if(dy<=Math.abs(dx)*1.2){PTR.tracking=false;return}
   PTR.pulling=true;
   if(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))document.activeElement.blur();
  }
  if(e.cancelable)e.preventDefault();
  let p=Math.max(0,Math.min(84,Math.round((dy-8)*0.55)));
  PTR.ready=p>=PTR.LIM;
  ptrUi('drag',p);
 },{passive:false});
 document.addEventListener('touchend',()=>{
  if(!PTR.tracking)return;
  let deve=PTR.pulling&&PTR.ready&&!PTR.busy;
  if(PTR.pulling)PTR.lastEnd=Date.now();
  PTR.tracking=false;PTR.pulling=false;PTR.ready=false;
  if(deve)puxarAtualizarAgenda();else ptrReset();
 },{passive:true});
 document.addEventListener('touchcancel',()=>ptrReset(),{passive:true});
})();

/* ---------- filtro de etapas (várias) ---------- */
function nFiltros(){return (S.fMeus&&euPessoa()?1:0)+(S.fStatus.length?1:0)+(S.fEtapas.length?1:0)}
function rotuloEtapas(){let b=$('selEtapa');if(!b)return;let k=nFiltros();b.innerHTML='Filtros'+(k?`<span class="n">${k}</span>`:'');b.classList.toggle('on',!!k);return;}
function escolherEtapas(){S.selEt=[...S.fEtapas];S.selSt=[...S.fStatus];S.selMeus=S.fMeus;folhaFiltros()}
/* V1.6.0: filtros num lugar só — pessoas (só os meus), status e etapas; guardados neste iPhone */
function folhaFiltros(){let eu=euPessoa(),et=L().etapas.filter(p=>p.ativo||S.selEt.includes(p.id)),st=L().status.filter(p=>p.ativo||S.selSt.includes(p.id));
 let {de:ini,ate:fim}=PER(),q=S.busca.trim().toLowerCase();let n=cartoes().filter(c=>(q?true:(c.data_atividade>=ini&&c.data_atividade<=fim))&&(!S.selEt.length||S.selEt.includes(c.etapa_id))&&(!S.selSt.length||S.selSt.includes(c.status_id))&&(!S.selMeus||!eu||(c.pessoas||[]).includes(eu))).length;
 folha(`<div class="gr"><div class="tt"><b>Filtros</b>Ficam guardados neste iPhone</div>
 ${eu?`<div class="fg"><h4>PESSOAS</h4><div class="fl"><button class="${S.selMeus?'on':''}" onclick="S.selMeus=true;folhaFiltros()">Só os meus</button><button class="${S.selMeus?'':'on'}" onclick="S.selMeus=false;folhaFiltros()">Todos</button></div></div>`:''}
 <div class="fg"><h4>STATUS</h4><div class="fl">${st.map(x=>`<button class="${S.selSt.includes(x.id)?'on':''}" onclick="marcaF('selSt',${x.id})">${esc(x.nome)}</button>`).join('')}</div></div>
 <div class="fg"><h4>ETAPAS</h4><div class="fl">${et.map(x=>`<button class="${S.selEt.includes(x.id)?'on':''}" onclick="marcaF('selEt',${x.id})">${esc(x.nome)}</button>`).join('')}</div></div>
 <div class="facoes"><button onclick="S.selEt=[];S.selSt=[];S.selMeus=false;folhaFiltros()">Limpar</button><button class="pri" onclick="aplicaFiltros()">Mostrar ${n} ${n===1?'cartão':'cartões'}</button></div></div>`)}
function marcaF(k,id){let a=S[k],i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);folhaFiltros()}
function aplicaFiltros(){S.fEtapas=[...S.selEt];S.fStatus=[...S.selSt];S.fMeus=!!S.selMeus;salvaFiltros();fechaFolha();atualizar()}
function salvaFiltros(){ls.set('pa_etapas',JSON.stringify(S.fEtapas));ls.set('pa_fstatus',JSON.stringify(S.fStatus));ls.set('pa_fmeus',S.fMeus?'1':'')}
/* chips rápidos: Meus + status (um toque liga/desliga) + etapas escolhidas na folha */
function desenhaChips(){let el=$('fchips');if(!el)return;el.innerHTML='';el.style.display='none';return;  // V1.7.3: filtros só no botão Filtros
}

/* topo compacto ao rolar (com folga para não piscar) */
function topoCompacto(){if(topoCompacto.ok)return;topoCompacto.ok=1;document.addEventListener('scroll',()=>{let t=document.querySelector('.topo');if(!t||MODO==='pend'||document.querySelector('.tela'))return;let y=Math.max(window.scrollY||0,document.body.scrollTop||0,document.scrollingElement?.scrollTop||0);if(y>90&&!t.classList.contains('comp')){t.classList.add('comp');let m=$('mes');if(m)m.textContent=diaCurtoTopo(S.dia)}else if(y<20&&t.classList.contains('comp')){t.classList.remove('comp');let m=$('mes');if(m)m.textContent=mesDe(S.dia)}},{passive:true,capture:true})}
function diaCurtoTopo(s){let d=dt(s);let w=SEM[d.getDay()];return `${w[0].toUpperCase()+w.slice(1).toLowerCase()}, ${d.getDate()} de ${MESES[d.getMonth()]}`}
function folhaEtapas(){let et=L().etapas.filter(p=>p.ativo||S.selEt.includes(p.id));let n=S.selEt.length;
 folha(`<div class="gr"><div class="tt"><b>Etapas</b>${n?n+(n===1?' marcada':' marcadas'):'Todas as etapas'}</div><div class="acoesEt"><button onclick="S.selEt=[];folhaEtapas()">Limpar</button><button onclick="S.selEt=${JSON.stringify(et.map(p=>p.id))};folhaEtapas()">Marcar todas</button></div>${et.map(p=>`<button class="ck" onclick="marcaEtapa(${p.id})"><i style="background:${corEtapa(p.id).borda}"></i><span>${esc(p.nome)}</span><b>${S.selEt.includes(p.id)?'✓':''}</b></button>`).join('')}<button class="op" style="font-weight:700" onclick="aplicaEtapas()">Mostrar${n?` ${n} etapa${n===1?'':'s'}`:' todas'}</button></div>`);
 let g=document.querySelector('#folha .gr');if(g&&folhaEtapas.sc)g.scrollTop=folhaEtapas.sc;if(g)g.onscroll=()=>{folhaEtapas.sc=g.scrollTop}}
function marcaEtapa(id){let i=S.selEt.indexOf(id);i<0?S.selEt.push(id):S.selEt.splice(i,1);folhaEtapas()}
function aplicaEtapas(){let todas=L().etapas.filter(p=>p.ativo).length;S.fEtapas=S.selEt.length>=todas?[]:[...S.selEt];ls.set('pa_etapas',JSON.stringify(S.fEtapas));folhaEtapas.sc=0;fechaFolha();rotuloEtapas();atualizar()}

/* ---------- ações rápidas: segurar o dedo no cartão ---------- */
(function(){let tm=null,x0=0,y0=0,el=null;const limpa=()=>{clearTimeout(tm);tm=null;if(el)el.classList.remove('press');el=null};
 document.addEventListener('touchstart',e=>{let c=e.target.closest&&e.target.closest('#lista .card');if(!c||e.touches.length!==1)return;el=c;x0=e.touches[0].clientX;y0=e.touches[0].clientY;c.classList.add('press');tm=setTimeout(()=>{S.lp=Date.now();let id=c.dataset.id;limpa();if(navigator.vibrate)navigator.vibrate(10);acoesRapidas(id)},480)},{passive:true});
 document.addEventListener('touchmove',e=>{if(!tm)return;let t=e.touches[0];if(Math.abs(t.clientX-x0)>10||Math.abs(t.clientY-y0)>10)limpa()},{passive:true});
 document.addEventListener('touchend',limpa,{passive:true});document.addEventListener('touchcancel',limpa,{passive:true});
 document.addEventListener('contextmenu',e=>{let c=e.target.closest&&e.target.closest('#lista .card');if(!c)return;e.preventDefault();S.lp=Date.now();acoesRapidas(c.dataset.id)})})();
function folha(html){fechaFolha();$('msg')?.classList.remove('on');let f=document.createElement('div');f.className='folha';f.id='folha';f.innerHTML=`<div class="box">${html}<div class="gr"><button class="op can" onclick="fechaFolha()">Cancelar</button></div></div>`;f.addEventListener('click',e=>{if(e.target===f)fechaFolha()});document.body.appendChild(f)}
function fechaFolha(){$('folha')?.remove()}
const achaCartao=id=>cartoes().find(x=>String(x.id)===String(id));
const chaveDe=c=>String(c.id).startsWith('n')?String(c.id):'e'+c.id;
function cabecalho(c){return `<div class="tt"><b>${esc(tituloCard(c))}</b>${esc(diaLongo(c.data_atividade))}</div>`}
function acoesRapidas(id){let c=achaCartao(id);if(!c)return;if(String(c.id).startsWith('s')){opcoesEnviado(id);return}
 if(!edita()||c.feriado){folha(`<div class="gr">${cabecalho(c)}<button class="op" onclick="fechaFolha();editar('${c.id}')">Abrir cartão</button></div>`);return}
 if(c._st==='ex'){folha(`<div class="gr">${cabecalho(c)}<button class="op" onclick="fechaFolha();desfazerRapido('${c.id}')">Desfazer exclusão</button><button class="op" onclick="fechaFolha();editar('${c.id}')">Abrir cartão</button></div>`);return}
 folha(`<div class="gr">${cabecalho(c)}<button class="op" onclick="menuStatus('${c.id}')">Mudar status…</button><button class="op" onclick="moverRapido('${c.id}',1)">Mover para o dia seguinte</button><button class="op" onclick="escolherData('${c.id}','mover')">Mover para outra data…</button><button class="op" onclick="escolherData('${c.id}','duplicar')">Duplicar para outra data…</button><button class="op" onclick="fechaFolha();editar('${c.id}')">Abrir cartão</button><button class="op dan" onclick="excluirRapido('${c.id}')">Excluir</button></div>`)}
function menuStatus(id){let c=achaCartao(id);folha(`<div class="gr">${cabecalho(c)}${L().status.filter(x=>x.ativo||x.id===c.status_id).map(x=>`<button class="op${x.id===c.status_id?' on':''}" onclick="aplicarRapido('${id}',{status_id:${x.id}},'Status: ${esc(x.nome).replace(/'/g,'')}')">${x.id===c.status_id?'✓ ':''}${esc(x.nome)}</button>`).join('')}</div>`)}
function escolherData(id,modo){let c=achaCartao(id);folha(`<div class="gr">${cabecalho(c)}<div class="tt" style="border:0;padding-bottom:0">${modo==='mover'?'Mover para':'Duplicar para'}</div><input type="date" id="fData" value="${esc(somaDias(c.data_atividade,1))}"><button class="op" style="font-weight:700" onclick="confirmaData('${id}','${modo}')">${modo==='mover'?'Mover':'Duplicar'}</button></div>`)}
function confirmaData(id,modo){let d=$('fData').value;if(!d){msg('Escolha a data.');return}if(modo==='mover')aplicarRapido(id,{data_atividade:d},'Movido para '+br(d),true);else duplicarRapido(id,d)}
function moverRapido(id,n){let c=achaCartao(id);let d=somaDias(c.data_atividade,n);aplicarRapido(id,{data_atividade:d},'Movido para '+br(d),true)}
async function aplicarRapido(id,patch,texto,segue){let c=achaCartao(id);let key=chaveDe(c);let novo={...base(c),...patch};
 if(key.startsWith('n'))S.pend[key].depois=base(novo);
 else{let orig=S.dados.cartoes.find(x=>x.id===+key.slice(1));if(igual(efetivo(orig.id),novo))delete S.pend[key];else S.pend[key]={tipo:'alterado',id:orig.id,base_atualizado_em:orig.atualizado_em,antes:base(orig),depois:base(novo)}}
 await salvarPend();fechaFolha();if(segue&&patch.data_atividade){S.dia=S.visao!=='dia'&&patch.data_atividade>=PER().de&&patch.data_atividade<=PER().ate?S.dia:patch.data_atividade;atualizar({centralizar:'smooth'})}else atualizar();msg(texto+'. Guardado no iPhone.')}
async function duplicarRapido(id,d){let c=achaCartao(id);S.pend['n'+Date.now()]={tipo:'novo',id:null,depois:{...base(c),data_atividade:d}};await salvarPend();fechaFolha();atualizar();msg('Cópia criada em '+br(d)+'. Guardado no iPhone.')}
async function excluirRapido(id){let c=achaCartao(id);let key=chaveDe(c);fechaFolha();if(key.startsWith('n')){if(!confirm('Descartar este cartão novo?'))return;delete S.pend[key]}else{if(!confirm('Marcar este cartão para excluir? Só será excluído depois que o administrador confirmar no módulo Agenda.'))return;let orig=S.dados.cartoes.find(x=>x.id===+key.slice(1));S.pend[key]={tipo:'excluir',id:orig.id,base_atualizado_em:orig.atualizado_em,antes:base(orig)}}await salvarPend();atualizar()}
async function desfazerRapido(id){let c=achaCartao(id);delete S.pend[chaveDe(c)];await salvarPend();atualizar();msg('Exclusão desfeita.')}

/* ---------- cartão novo já enviado: reabrir o envio (só OneDrive direto e antes da revisão) ---------- */
function loteDoCartao(id){let m=String(id).match(/^s(\d+)_/);return m?+m[1]:-1}
function opcoesEnviado(id){let c=achaCartao(id),i=loteDoCartao(id),l=S.enviadas[i];if(!c||!l)return;let n=Object.keys(l.itens).length;
 let pode=origem()==='onedrive'&&odLogado()&&odPasta()&&l.arq;
 folha(`<div class="gr">${cabecalho(c)}<div class="tt" style="border:0">Enviado em ${esc(quando(l.em))}. Aguardando o administrador confirmar no módulo Agenda.</div>${pode?`<button class="op" onclick="reabrirEnvio(${i})">Reabrir envio para editar</button>`:''}</div>${pode?`<div class="tt" style="background:none;border:0;padding:0 10px 8px">O arquivo sai do OneDrive e ${n===1?'a alteração volta':'as '+n+' alterações desse envio voltam'} para a lista de pendentes. Depois de editar, envie de novo.</div>`:`<div class="tt" style="background:none;border:0;padding:0 10px 8px">${origem()==='onedrive'?'Entre na conta Microsoft para poder reabrir o envio.':'No modo Arquivo não dá para reabrir: o arquivo já foi salvo por você. Peça ao administrador para recusar e crie de novo.'}</div>`}`)}
async function reabrirEnvio(i){let l=S.enviadas[i];if(!l)return;fechaFolha();if(!navigator.onLine){msg('Sem internet agora.');return}
 let pa=odPasta();msg('Reabrindo o envio…',15000);let r;
 try{r=await odGraph(`/drives/${pa.d}/items/${pa.id}:/${encodeURIComponent(l.arq)}`,{method:'DELETE'},true)}catch(e){msg('OneDrive: '+e.message,6000);return}
 if(r.status===404){msg('O administrador já revisou esse envio (ou o arquivo não está mais na pasta). Toque em Atualizar para ver o resultado.',7000);return}
 if(!r.ok&&r.status!==204){msg('Não foi possível reabrir (HTTP '+r.status+'). Tente de novo.',6000);return}
 for(let [k,p] of Object.entries(l.itens)){if(!S.pend[k])S.pend[k]=p}
 S.enviadas.splice(i,1);await salvarPend();atualizar();msg('Envio reaberto: edite e envie de novo.',5000)}

/* ---------- cartão ---------- */
let ED=null;
/* valores comerciais: só vêm na cópia de quem altera (modo edição); somente leitura no app */
const brl=v=>v==null||v===''?'—':Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function valoresDe(num){let n=String(num||'').trim();if(!n)return null;let c=S.dados.cartoes.find(x=>String(x.numero_orcamento)===n&&('valor_estimado' in x));return c?{e:c.valor_estimado,p:c.valor_proposta}:null}
function valoresHtml(num){if(!edita())return'';let v=valoresDe(num);if(!v)return'';return `<div class="sec">Valores do orçamento</div><div class="grupo"><div class="lin"><label>Estimado</label><span class="val">${esc(brl(v.e))}</span></div><div class="lin"><label>Proposta</label><span class="val">${esc(brl(v.p))}</span></div></div><div class="nota">Somente leitura: os valores são alterados no módulo Orçamentos do Painel.</div>`}
function mostraValores(){let el=$('valoresCard');if(el)el.innerHTML=valoresHtml(ED.numero_orcamento)}
function editar(id,pre){if(id!==null&&String(id).startsWith('s')){opcoesEnviado(id);return}let c=id===null?null:cartoes().find(x=>String(x.id)===String(id));let novo=!c;let pode=edita()&&!(c&&c.feriado);ED=novo?{numero_orcamento:'',nome_atividade_id:null,etapa_id:L().etapas.find(a=>a.ativo)?.id,data_atividade:S.dia,status_id:L().status.find(a=>a.ativo)?.id,disciplinas:[],pessoas:euPessoa()?[euPessoa()]:[],...(pre||{})}:{...base(c)};let key=novo?null:(String(c.id).startsWith('n')?c.id:'e'+c.id);
 let sel=(lista,campo)=>`<select ${pode?'':'disabled'} onchange="ED.${campo}=+this.value;${campo==='etapa_id'?'pintaCor()':''}">${L()[lista].filter(x=>x.ativo||x.id===ED[campo]).map(x=>`<option value="${x.id}" ${x.id===ED[campo]?'selected':''}>${esc(x.nome)}</option>`).join('')}</select>`;
 let eu=euPessoa();let chips=(lista,campo)=>`<div class="chips">${L()[lista].filter(x=>x.ativo||ED[campo].includes(x.id)).slice().sort((a,b)=>campo==='pessoas'?String(a.nome).localeCompare(String(b.nome),'pt-BR',{sensitivity:'base'}):0).map(x=>`<span class="${ED[campo].includes(x.id)?'on':''}" ${pode?`onclick="togg('${campo}',${x.id},this)"`:''}>${esc(x.nome)}${campo==='pessoas'&&x.id===eu?' (você)':''}</span>`).join('')||'<span style="background:none;color:var(--muted)">Nenhuma cadastrada</span>'}</div>`;
 let orcLin=`<div class="lin"><label>${novo?'Orçamento':'Trocar orçamento'}</label><input list="orcs" value="${esc(ED.numero_orcamento)}" ${pode?'':'disabled'} oninput="ED.numero_orcamento=this.value.split(' ')[0].trim();mostraValores()" placeholder="Número"><datalist id="orcs">${L().orcamentos.slice(0,800).map(o=>`<option value="${esc(o.numero)}${o.nome?' · '+esc(o.nome):''}">`).join('')}</datalist></div>`;
 let t=document.createElement('div');t.className='tela'+(pode?'':' ro');t.id='telaCard';
 t.innerHTML=`<div class="nav"><button onclick="fecharTela()">${IC.voltar} Agenda</button><b>${novo?'Novo cartão':pode?'Editar cartão':'Cartão'}</b>${pode?`<button class="dir" onclick="salvarCartao(${novo?'null':`'${key}'`})">Salvar</button>`:'<span></span>'}</div><div class="corpo">
 <div class="faixaCor" id="faixaCor"></div>
 ${novo?'':`<div class="edCab"><small>${esc(ED.numero_orcamento)}</small><b>${esc([descCartao(ED),discCartao(ED)].filter(Boolean).join(' // ')||ED.numero_orcamento)}</b>${c&&c.atualizado_em?`<span>Última alteração no módulo Agenda: ${esc(quando(c.atualizado_em))}</span>`:''}</div>`}
 <div class="sec">${novo?'Orçamento e atividade':'O que acontece'}</div><div class="grupo">
 ${novo?orcLin:''}
 <div class="lin area"><label for="ativIn">Atividade</label><textarea id="ativIn" rows="1" ${pode?'':'disabled'} oninput="limpaQuebra(this);autoAlt(this);defineAtividade(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}" enterkeyhint="done" placeholder="Digite a atividade" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false">${esc(nomeAtiv(ED)==='—'?'':nomeAtiv(ED))}</textarea></div></div>
 <div class="nota" id="ativNova">${ED.nome_atividade_novo&&!ED.nome_atividade_id?'Atividade nova: será criada no módulo Agenda quando o administrador confirmar.':''}</div>
 ${novo&&ED.numero_orcamento&&orc(ED.numero_orcamento)!==ED.numero_orcamento?`<div class="nota">${esc(orc(ED.numero_orcamento))}</div>`:''}
 ${novo?'<div class="sec">Agenda</div>':''}<div class="grupo"${novo?'':' style="margin-top:8px"'}>
 <div class="lin"><label>Data</label><input type="date" value="${esc(ED.data_atividade)}" ${pode?'':'disabled'} onchange="ED.data_atividade=this.value"></div>
 <div class="lin"><label>Etapa</label>${sel('etapas','etapa_id')}</div>
 <div class="lin"><label>Status</label>${sel('status','status_id')}</div></div>
 <div class="sec">Pessoas</div><div class="grupo">${chips('pessoas','pessoas')}</div>
 <div class="sec">Disciplinas</div><div class="grupo">${chips('disciplinas','disciplinas')}</div>
 ${novo?'':`<div class="sec">Orçamento</div><div class="grupo">${orcLin}</div>${ED.numero_orcamento&&orc(ED.numero_orcamento)!==ED.numero_orcamento?`<div class="nota">${esc(orc(ED.numero_orcamento))}</div>`:''}`}
 ${edita()?`<div id="valoresCard">${valoresHtml(ED.numero_orcamento)}</div>`:''}
 ${c&&c.feriado?'<div class="nota">Cartão automático de feriado: não é alterado pelo celular.</div>':''}
 ${pode?`<div class="botoes"><button class="btn pri" onclick="salvarCartao(${novo?'null':`'${key}'`})">Salvar</button>${c&&c._st&&c._st!=='nv'?`<button class="btn" onclick="desfazer('${key}')">Desfazer alteração</button>`:''}${novo?'':`<button class="btn dan" onclick="excluir('${key}')">${c._st==='ex'?'Desfazer exclusão':'Excluir cartão'}</button>`}</div>`:''}
 </div>`;document.body.appendChild(t);pintaCor();autoAlt($('ativIn'))}
function pintaCor(){let f=$('faixaCor');if(f&&ED)f.style.background=corEtapa(ED.etapa_id).borda}
function togg(campo,id,el){let a=ED[campo];let i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);el.classList.toggle('on')}
function fecharTela(){document.querySelectorAll('.tela').forEach(t=>t.remove());render()}
async function salvarCartao(key){let n=String(ED.numero_orcamento||'').trim();if(!n){msg('Informe o orçamento.');return}if(!ED.nome_atividade_id&&!String(ED.nome_atividade_novo||'').trim()){msg('Informe a atividade.');return}if(ED.nome_atividade_id)delete ED.nome_atividade_novo;if(!ED.data_atividade){msg('Informe a data.');return}ED.numero_orcamento=n;
 if(key===null){S.pend['n'+Date.now()]={tipo:'novo',id:null,depois:base(ED)}}
 else if(key.startsWith('n')){S.pend[key].depois=base(ED)}
 else{let id=+key.slice(1);let orig=S.dados.cartoes.find(c=>c.id===id);if(igual(efetivo(id),ED))delete S.pend[key];else S.pend[key]={tipo:'alterado',id,base_atualizado_em:orig.atualizado_em,antes:base(orig),depois:base(ED)}}
 await salvarPend();S.dia=ED.data_atividade;msg('Guardado no iPhone. Envie quando quiser.');fecharTela()}
async function excluir(key){if(key.startsWith('n')){if(!confirm('Descartar este cartão novo?'))return;delete S.pend[key]}else{let id=+key.slice(1);if(S.pend[key]?.tipo==='excluir'){delete S.pend[key]}else{if(!confirm('Marcar este cartão para excluir? Só será excluído depois que o administrador confirmar no módulo Agenda.'))return;let orig=S.dados.cartoes.find(c=>c.id===id);S.pend[key]={tipo:'excluir',id,base_atualizado_em:orig.atualizado_em,antes:base(orig)}}}await salvarPend();fecharTela()}
async function desfazer(key){delete S.pend[key];await salvarPend();fecharTela()}
