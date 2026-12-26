'use strict';
/* V1.9.3 (pedido de 25/12/2026; textos aprovados pelo Flavio na mesma data): aviso de alterações não enviadas no topo, “Uso interno · Construcap” no rodapé e nome do arquivo com a hora.
   V1.9.0 (pedido de 25/12/2026; desenho e textos aprovados pelo Flavio na mesma data): PDF das Pendências, como o “Gerar PDF” do módulo no Painel: o que está na lista (busca,
   Minhas/Todas e ordem), em tabela com os passos, gerado no próprio iPhone (jsPDF guardado no app, funciona sem internet)
   e aberto no Compartilhar (Salvar em Arquivos, Mail, WhatsApp, Imprimir). */
const PDF_LIBS=['jspdf.umd.min.js','jspdf.plugin.autotable.min.js','pendencias-pdf.js'],PDF_ST={aberta:'Aberta',andamento:'Em andamento',aguardando:'Aguardando terceiros',solicitada:'Conclusão solicitada',concluida:'Concluída'},PDF_PR={baixa:'Baixa',media:'Média',alta:'Alta'};
function pJs(src){return new Promise((ok,er)=>{let s=document.createElement('script');s.src=src;s.onload=()=>ok();s.onerror=()=>er(new Error(src));document.head.appendChild(s)})}
function pPdfPreparar(){if(!pPdfPreparar.p)pPdfPreparar.p=(async()=>{for(const f of PDF_LIBS)if(!(f==='pendencias-pdf.js'?window.pendenciasPdf:window.jspdf&&(f!=='jspdf.plugin.autotable.min.js'||window.jspdf.jsPDF.API.autoTable)))await pJs(f);
  try{let b=await (await fetch('logo-construcap.jpg')).blob();pPdfPreparar.logo=await new Promise(ok=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ok('');r.readAsDataURL(b)})}catch(e){pPdfPreparar.logo=''}})().catch(e=>{pPdfPreparar.p=null;throw e});
 return pPdfPreparar.p}
/* V1.9.1 (pedido de 25/12/2026; textos aprovados pelo Flavio na mesma data, botões com nome curto a pedido dele): no PDF, organizar por responsável (a pendência de vários responsáveis aparece em cada um,
   como no Painel) e escolher os responsáveis que entram. Vale só para o PDF; a lista da tela não muda. */
P.pdfOrg='lista';P.pdfResp=[];
function pPdfPessoas(){let u=P.ultimaLista,s=new Set();for(const g of u.G)for(const p of g[2])pResps(p).forEach(e=>e&&s.add(e));return [...s].sort((a,b)=>pNome(a).localeCompare(pNome(b),'pt-BR'))}
/* nome curto nos botões da janela: primeiro nome; dois com o mesmo primeiro nome levam a inicial do sobrenome (Ana S.) */
function pPdfCurto(e,ps){let n=String(pNome(e)||e).trim().split(/\s+/),pr=n[0];if(ps.filter(x=>String(pNome(x)||x).trim().split(/\s+/)[0]===pr).length>1&&n.length>1)return `${pr} ${n[n.length-1][0]}.`;return pr}
function pPdfRespTroca(e){if(e===''){P.pdfResp=[]}else{let i=P.pdfResp.indexOf(e);i<0?P.pdfResp.push(e):P.pdfResp.splice(i,1)}pPdfAbrir()}
const pPdfUrg=(a,b)=>(pAtrasada(a)?0:1)-(pAtrasada(b)?0:1)||({alta:0,media:1,baixa:2}[a.prioridade]??1)-({alta:0,media:1,baixa:2}[b.prioridade]??1)||(pProx(a)||'9').localeCompare(pProx(b)||'9');
function pPdfGrupos(){let u=P.ultimaLista,sel=P.pdfResp.filter(e=>pPdfPessoas().includes(e)),entra=p=>!sel.length||pResps(p).some(e=>sel.includes(e));
 let todas=[],vistos=new Set();for(const g of u.G)for(const p of g[2])if(entra(p)&&!vistos.has(p.id)){vistos.add(p.id);todas.push(p)}
 let G=P.pdfOrg==='resp'?(sel.length?sel:pPdfPessoas()).sort((a,b)=>pNome(a).localeCompare(pNome(b),'pt-BR')).map(e=>[pNome(e),'',todas.filter(p=>pResps(p).includes(e)).sort(pPdfUrg)]).filter(g=>g[2].length)
  :u.G.map(([t,c,l])=>[t,c,l.filter(entra)]).filter(g=>g[2].length);
 return {G,tot:todas.length,sel}}
function pPdfAbrir(){let u=P.ultimaLista;if(!u||!u.tot){msg('Nenhuma pendência na lista para gerar o PDF.');return}
 pPdfPreparar().catch(()=>{});let pa=ls.get('pa_pdf_papel')==='A3'?'A3':'A4',ori=ls.get('pa_pdf_ori')==='portrait'?'portrait':'landscape';
 let ps=pPdfPessoas(),g=pPdfGrupos(),sc=document.querySelector('#folha .gr')?.scrollTop||0;
 folha(`<div class="gr"><div class="tt"><b>Gerar PDF</b>${g.tot} pendência(s) no PDF</div>
 <div class="fg"><h4>ORGANIZAR</h4><div class="fl">${[['lista','Como na lista'],['resp','Por responsável']].map(([k,r])=>`<button class="${P.pdfOrg===k?'on':''}" onclick="P.pdfOrg='${k}';pPdfAbrir()">${r}</button>`).join('')}</div></div>
 <div class="fg"><h4>RESPONSÁVEIS</h4><div class="fl pdfPs"><button class="${g.sel.length?'':'on'}" onclick="pPdfRespTroca('')">Todos</button>${ps.map(e=>`<button class="${g.sel.includes(e)?'on':''}" onclick="pPdfRespTroca(${esc(JSON.stringify(e))})">${esc(pPdfCurto(e,ps))}</button>`).join('')}</div></div>
 <div class="fg"><h4>PAPEL</h4><div class="fl">${['A4','A3'].map(x=>`<button class="${pa===x?'on':''}" onclick="ls.set('pa_pdf_papel','${x}');pPdfAbrir()">${x}</button>`).join('')}</div></div>
 <div class="fg"><h4>ORIENTAÇÃO</h4><div class="fl">${[['landscape','Deitada (paisagem)'],['portrait','Em pé (retrato)']].map(([k,r])=>`<button class="${ori===k?'on':''}" onclick="ls.set('pa_pdf_ori','${k}');pPdfAbrir()">${r}</button>`).join('')}</div></div>
 <div class="fg"><p class="pdfDica">O PDF abre no Compartilhar: escolha Salvar em Arquivos, Mail, WhatsApp ou Imprimir.</p></div>
 </div><div class="gr pdfAc"><div class="facoes"><button class="pri" id="pPdfOk" onclick="pPdfGerar()">Gerar PDF</button></div></div>`);let gr=document.querySelector('#folha .gr');if(gr)gr.scrollTop=sc}
async function pPdfGerar(){let b=$('pPdfOk');if(b){b.disabled=true;b.textContent='Gerando…'}
 try{await pPdfPreparar()}catch(e){fechaFolha();msg('Não foi possível preparar o PDF. Abra o app com internet uma vez e tente de novo.',5000);return}
 let f;try{f=pPdfMontar()}catch(e){console.error(e);fechaFolha();msg('Não foi possível gerar o PDF.',4000);return}
 fechaFolha();pPdfEntregar(f)}
async function pPdfEntregar(f){pPdfEntregar.f=f;
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:f.name})}catch(e){if(!e||e.name!=='AbortError')
   folha(`<div class="gr"><div class="tt"><b>PDF pronto</b>${esc(f.name)}</div><div class="facoes"><button class="pri" onclick="fechaFolha();pPdfEntregar(pPdfEntregar.f)">Compartilhar PDF</button></div></div>`)}return}
 let u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
function pDataAgenda(p){if(p.vinculo!=='projeto'||!p.numero_orcamento)return '';let pr=pProjeto(p.numero_orcamento);if(!pr)return '';
 let e=pr.etapas.find(x=>normTxt(x.etapa)===normTxt(p.etapa))||pr.etapas.filter(x=>!x.concluida&&x.proxima_data).sort((a,b)=>a.proxima_data.localeCompare(b.proxima_data))[0];return e?.proxima_data||''}
const pPdfData=s=>s==='2050-12-31'?'Aguardando':s==='2099-12-31'?'sem data':br(s);
const pPdfReal=s=>s&&s!=='2050-12-31'&&s!=='2099-12-31';
/* V1.9.7: o desenho do PDF está em pendencias-pdf.js, o mesmo arquivo do Painel V33.0.4 (regra única para os dois PDFs);
   aqui só se montam os grupos e as linhas com os dados do iPhone. */
function pPdfLinha(p,hj){let ag=pDataAgenda(p),conc=p.status==='concluida';return {projeto:p.vinculo==='projeto',numero:p.numero_orcamento,nome:p.projeto_nome,selo:'',etapa:p.etapa,corEtapa:pCorEt(p.etapa),categoria:p.categoria,
 responsaveis:pResps(p).map(pNome),assunto:pAssunto(p),passos:pPassos(p).map(a=>({texto:a.texto,resp:a.responsavel?pNome(a.responsavel).split(' ')[0]:'',prazo:a.prazo,feita:!!a.feita})),
 prazo:p.prazo,prazoVermelho:!!(p.prazo&&p.prazo<hj&&!conc),agenda:ag,agendaVermelha:!!(pPdfReal(ag)&&((ag<hj&&!conc)||(p.prazo&&p.prazo>ag))),situacao:PDF_ST[p.status]||p.status,
 atrasada:pAtrasada(p),marca:p._m==='pend'?'não enviada':p._m==='env'?'enviada':'',prioridade:PDF_PR[p.prioridade]||'Média'}}
function pPdfMontar(){let u=pPdfGrupos(),hj=pHoje(),porResp=P.pdfOrg==='resp',todas=P.vis==='todas';
 let fil=[todas?'todas as pendências em aberto':'as suas pendências em aberto e as que aguardam a sua confirmação'];if(String(P.busca||'').trim())fil.push(`pesquisa “${P.busca.trim()}”`);if(u.sel.length)fil.push(`responsáveis: ${u.sel.map(pNome).join(', ')}`);
 let org=porResp?'Por responsável · dentro do responsável: urgência · a pendência com mais de um responsável aparece em cada um':P.ord==='numero'?'Nº do orçamento (Diversas no fim)':`Prazo · ${P.per===1?'hoje':`próximos ${P.per} dias`} · dentro do grupo: urgência`;
 let r=window.pendenciasPdf.gerar({jsPDF:window.jspdf.jsPDF,logo:pPdfPreparar.logo,papel:ls.get('pa_pdf_papel')==='A3'?'A3':'A4',orientacao:ls.get('pa_pdf_ori')==='portrait'?'portrait':'landscape',
  titulo:todas?'Pendências':'Minhas pendências',origem:'App do iPhone',autor:P.dados.eu.nome,quando:new Date(),copia:P.dados.gerado_em,filtros:fil.join(' · '),organizacao:org,total:u.tot,
  alteracoes:new Set(u.G.flatMap(g=>g[2]).filter(p=>p._m).map(p=>p.id)).size,mostraResp:todas||porResp,
  grupos:u.G.map(([t,c,l])=>({titulo:t,cor:c==='late'?'#b42318':'',itens:l.map(p=>pPdfLinha(p,hj))})),tipo:porResp?'por-responsavel':''});
 return new File([r.blob],r.nome,{type:'application/pdf'})}

/* V1.9.5 (pedido de 25/12/2026; textos aprovados pelo Flavio na mesma data): PDF da Agenda igual ao do Painel. O desenho está em agenda-pdf.js, copiado do Painel sem
   mudança (pdf-lib, a mesma biblioteca do Painel); aqui só se monta a lista com o período e os filtros da tela do iPhone. */
function agPdfPreparar(){if(!agPdfPreparar.p)agPdfPreparar.p=(async()=>{if(!window.PDFLib)await pJs('pdf-lib.min.js');if(!window.agendaPdfIphone)await pJs('agenda-pdf.js')})().catch(e=>{agPdfPreparar.p=null;throw e});return agPdfPreparar.p}
/* V1.9.8: o PDF começa no domingo desta semana ou no domingo da semana da data escolhida, e termina no sábado, com as semanas da tela. */
S.apdfIni='';
function agPdfPeriodo(){let de=domingoDe(S.apdfIni||hoje()),n=S.visao==='dia'?7:PER().n;return {de,ate:somaDias(de,n-1)}}
function agPdfDados(){let eu=euPessoa(),q=normTxt(S.busca||''),{de,ate}=agPdfPeriodo();
 let atvs=cartoes().filter(c=>c._st!=='ex'&&c._st!=='envex').map(c=>({id:c.id,numero_orcamento:String(c.numero_orcamento||''),nome_atividade:nomeAtiv(c),etapa:nome('etapas',c.etapa_id),etapa_id:c.etapa_id,status_id:c.status_id,disciplinas:c.disciplinas||[],pessoas:c.pessoas||[],data_atividade:c.data_atividade,exibir_agenda:true}));
 let filtro=(x,semEtapa)=>(!q||normTxt([x.numero_orcamento,x.nome_atividade,...x.pessoas.map(id=>nome('pessoas',id))].join(' ')).includes(q))&&(semEtapa||!S.fEtapas.length||S.fEtapas.includes(x.etapa_id))&&(!S.fStatus.length||S.fStatus.includes(x.status_id))&&(!S.fMeus||!eu||x.pessoas.includes(eu));
 return {cats:{etapas:L().etapas,disciplinas:L().disciplinas,pessoas:L().pessoas},atvs,de,ate,filtro}}
function agPdfAbrir(){if(!S.dados){msg('Abra a Agenda antes de gerar o PDF.');return}agPdfPreparar().catch(()=>{});let dom=domingoDe(hoje()),esc0=S.apdfIni&&domingoDe(S.apdfIni)!==dom?domingoDe(S.apdfIni):'';
 let f=ls.get('pa_apdf_papel')==='A4'?'A4':'A3',d=agPdfDados(),n=d.atvs.filter(x=>x.data_atividade>=d.de&&x.data_atividade<=d.ate&&d.filtro(x)).length,fil=nFiltros()||String(S.busca||'').trim();
 folha(`<div class="gr"><div class="tt"><b>Gerar PDF da Agenda</b>${br(d.de)} a ${br(d.ate)} · ${n} ${n===1?'cartão':'cartões'}${fil?' · com os filtros da tela':''}</div>
 <div class="fg"><h4>INÍCIO</h4><div class="fl"><button class="${esc0?'':'on'}" onclick="S.apdfIni='';agPdfAbrir()">Domingo desta semana · ${br(dom).slice(0,5)}</button><label class="pdfData${esc0?' on':''}">${esc0?`Semana de ${br(esc0).slice(0,5)}`:'Escolher data…'}<input type="date" value="${esc(S.apdfIni||'')}" data-ap="${esc(S.apdfIni||'')}" onchange="dataPronta(this,'change',v=>{S.apdfIni=v;agPdfAbrir()})" onblur="dataPronta(this,'blur',v=>{S.apdfIni=v;agPdfAbrir()})"></label></div></div>
 <div class="fg"><h4>PAPEL</h4><div class="fl">${['A3','A4'].map(x=>`<button class="${f===x?'on':''}" onclick="ls.set('pa_apdf_papel','${x}');agPdfAbrir()">${x} deitada</button>`).join('')}</div></div>
 <div class="fg"><p class="pdfDica">Uma página, igual ao PDF da Agenda do Painel. O PDF abre no Compartilhar: escolha Salvar em Arquivos, Mail, WhatsApp ou Imprimir.</p></div></div>
 <div class="gr pdfAc"><div class="facoes"><button class="pri" id="aPdfOk" onclick="agPdfGerar()">Gerar PDF</button></div></div>`)}
async function agPdfGerar(){let b=$('aPdfOk');if(b){b.disabled=true;b.textContent='Gerando…'}
 try{await agPdfPreparar()}catch(e){logErro('preparar o PDF da Agenda',e);fechaFolha();msg('Não foi possível preparar o PDF. Abra o app com internet uma vez e tente de novo.',5000);return}
 let r;try{r=await window.agendaPdfIphone({...agPdfDados(),formato:ls.get('pa_apdf_papel')==='A4'?'A4':'A3',logo:'logo-construcap.jpg'})}catch(e){logErro('gerar o PDF da Agenda',e);fechaFolha();msg('Não foi possível gerar o PDF.',4000);return}
 let blob=r.blob,nAlt=Object.keys(S.pend||{}).length+(S.enviadas||[]).reduce((t,l)=>t+Object.values(l.itens||{}).filter(x=>x.tipo!=='orcamento').length,0);
 if(nAlt){try{blob=new Blob([await agPdfAviso(r.bytes,nAlt,r.formato)],{type:'application/pdf'})}catch(e){logErro('aviso no PDF da Agenda',e)}}
 fechaFolha();let ag=new Date(),hm=String(ag.getHours()).padStart(2,'0')+String(ag.getMinutes()).padStart(2,'0');
 if(r.nota)msg(r.nota.trim(),9000);
 pPdfEntregar(new File([blob],`Agenda_orcamentos_CCPS_${hoje()}_${hm}.pdf`,{type:'application/pdf'}))}
/* V1.9.7 (pedido de 26/12/2026, texto aprovado na mesma data): o PDF da Agenda do iPhone avisa quando há alterações deste iPhone que o
   Painel ainda não tem. O desenho (agenda-pdf.js) continua idêntico ao do Painel; a linha vermelha é escrita depois, no cabeçalho,
   abaixo de “Impresso em” (no A4 a folha A3 é reduzida, por isso as medidas vão na mesma proporção). */
async function agPdfAviso(bytes,n,formato){const {PDFDocument,StandardFonts,rgb}=window.PDFLib;let d=await PDFDocument.load(bytes),pg=d.getPage(0),f=await d.embedFont(StandardFonts.HelveticaBold);
 let k=formato==='A4'?841.89/1190.55:1,W=pg.getWidth(),H=pg.getHeight(),mg=14.17*k,hb=H-mg-42.52*k,t=`Atenção: este PDF tem ${n} ${n===1?'alteração':'alterações'} deste iPhone que ainda não chegaram ao Painel.`,sz=6.2*k,w=f.widthOfTextAtSize(t,sz);
 pg.drawText(t,{x:W-mg-w-3*k,y:hb+7*k,size:sz,font:f,color:rgb(180/255,35/255,24/255)});return d.save({useObjectStreams:false})}
