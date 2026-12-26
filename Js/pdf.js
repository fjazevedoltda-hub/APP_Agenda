'use strict';
/* V1.9.3 (pedido de 25/12/2026; textos aprovados pelo Flavio na mesma data): aviso de alterações não enviadas no topo, “Uso interno · Construcap” no rodapé e nome do arquivo com a hora.
   V1.9.0 (pedido de 25/12/2026; desenho e textos aprovados pelo Flavio na mesma data): PDF das Pendências, como o “Gerar PDF” do módulo no Painel: o que está na lista (busca,
   Minhas/Todas e ordem), em tabela com os passos, gerado no próprio iPhone (jsPDF guardado no app, funciona sem internet)
   e aberto no Compartilhar (Salvar em Arquivos, Mail, WhatsApp, Imprimir). */
const PDF_LIBS=['jspdf.umd.min.js','jspdf.plugin.autotable.min.js'],PDF_ST={aberta:'Aberta',andamento:'Em andamento',aguardando:'Aguardando terceiros',solicitada:'Conclusão solicitada',concluida:'Concluída'},PDF_PR={baixa:'Baixa',media:'Média',alta:'Alta'};
function pJs(src){return new Promise((ok,er)=>{let s=document.createElement('script');s.src=src;s.onload=()=>ok();s.onerror=()=>er(new Error(src));document.head.appendChild(s)})}
function pPdfPreparar(){if(!pPdfPreparar.p)pPdfPreparar.p=(async()=>{if(!window.jspdf)for(const f of PDF_LIBS)await pJs(f);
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
function pPdfMontar(){const {jsPDF}=window.jspdf;let u=pPdfGrupos(),hj=pHoje(),porResp=P.pdfOrg==='resp';
 let pa=ls.get('pa_pdf_papel')==='A3'?'A3':'A4',ori=ls.get('pa_pdf_ori')==='portrait'?'portrait':'landscape';
 let doc=new jsPDF({orientation:ori,unit:'mm',format:pa.toLowerCase(),compress:true}),  // V1.9.4: comprimido, cerca de 7 vezes menor
 k=pa==='A3'?Math.SQRT2:1;
 let W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),M=10*k,CW=W-2*M;
 const NAVY=[23,35,63],LAR=[251,79,20],RED=[180,35,24],CZ=[85,85,85],TX=[28,30,28];
 const rgb=h=>{let m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return [232,235,240];let n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255]};
 const mm=pt=>pt*25.4/72,FS=9*k,LH=mm(FS)*1.15,PAD=1.4*k;
 // cabeçalho
 let y=M,lx=M;if(pPdfPreparar.logo){let lh=9*k,lw=lh*420/233;doc.addImage(pPdfPreparar.logo,'JPEG',M,y,lw,lh);lx+=lw+4*k}
 let todas=P.vis==='todas';
 doc.setFont('helvetica','bold');doc.setFontSize(15*k);doc.setTextColor(...NAVY);doc.text(todas?'Pendências':'Minhas pendências',lx,y+4.6*k);
 doc.setFont('helvetica','normal');doc.setFontSize(8.5*k);doc.setTextColor(...CZ);
 let agora=new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
 let meta=doc.splitTextToSize(`Módulo Pendências · App do iPhone · gerado por ${P.dados.eu.nome} em ${agora} · ${pa} ${ori==='landscape'?'deitada':'em pé'} · cópia do Painel de ${quando(P.dados.gerado_em)}`,W-M-lx);
 doc.text(meta,lx,y+8.6*k);y+=Math.max(11*k,8.6*k+meta.length*mm(8.5*k)*1.15+.6*k);doc.setDrawColor(...LAR);doc.setLineWidth(.8*k);doc.line(M,y,W-M,y);y+=3*k;
 // filtros e organização
 let fil=[todas?'todas as pendências em aberto':'as suas pendências em aberto e as que aguardam a sua confirmação'];if(String(P.busca||'').trim())fil.push(`pesquisa “${P.busca.trim()}”`);if(u.sel.length)fil.push(`responsáveis: ${u.sel.map(pNome).join(', ')}`);
 let org=porResp?'Por responsável · dentro do responsável: urgência · a pendência com mais de um responsável aparece em cada um':P.ord==='numero'?'Nº do orçamento (Diversas no fim)':`Prazo · ${P.per===1?'hoje':`próximos ${P.per} dias`} · dentro do grupo: urgência`;
 let lin=[['Filtros: ',fil.join(' · ')],['Organização: ',org],['Total: ',`${u.tot} pendência(s)`]].map(([r,v])=>{doc.setFont('helvetica','bold');doc.setFontSize(8.5*k);let rw=doc.getTextWidth(r);doc.setFont('helvetica','normal');return {r,rw,v:doc.splitTextToSize(v,CW-4*k-rw)}});
 let lh2=mm(8.5*k)*1.2,bh=lin.reduce((s,l)=>s+l.v.length,0)*lh2+3*k;
 doc.setFillColor(242,245,248);doc.setDrawColor(215,221,228);doc.setLineWidth(.2);doc.roundedRect(M,y,CW,bh,1,1,'FD');
 let yy=y+1.5*k+mm(8.5*k)*.85;doc.setTextColor(...TX);for(const l of lin){doc.setFont('helvetica','bold');doc.text(l.r,M+2*k,yy);doc.setFont('helvetica','normal');l.v.forEach((t,i)=>doc.text(t,M+2*k+l.rw,yy+i*lh2));yy+=l.v.length*lh2}
 y+=bh+3*k;
 // V1.9.3: aviso das alterações deste iPhone que o Painel ainda não tem (quem recebe o PDF impresso ou por mensagem vê logo)
 let nAlt=new Set(u.G.flatMap(g=>g[2]).filter(p=>p._m).map(p=>p.id)).size;
 if(nAlt){doc.setFont('helvetica','bold');doc.setFontSize(8.5*k);let av=doc.splitTextToSize(`Atenção: ${nAlt} pendência(s) deste PDF têm alterações feitas neste iPhone que ainda não chegaram ao Painel (marcadas “não enviada” ou “enviada” na coluna Situação).`,CW-4*k),ah=av.length*lh2+3*k;
  doc.setFillColor(253,236,234);doc.setDrawColor(...RED);doc.setLineWidth(.3);doc.roundedRect(M,y,CW,ah,1,1,'FD');doc.setTextColor(...RED);av.forEach((t,i)=>doc.text(t,M+2*k,y+1.5*k+mm(8.5*k)*.85+i*lh2));y+=ah+3*k}
 // colunas (as mesmas do Painel)
 let cols=[['orc','Orçamento / etapa',.19]];if(todas||porResp)cols.push(['resp','Responsáveis',.12]);
 cols.push(['oq','O que precisa ser feito — passo a passo',0],['pz','Prazo /\nAgenda',.11],['st','Situação',.10],['pr','Prioridade',.09]);  // V1.9.2 (pedido de 25/12/2026): sem a coluna Passos; o espaço vai para o passo a passo
 const palavra=(t,fs,b)=>{doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(fs);return Math.max(0,...String(t).split(/\s+/).map(x=>doc.getTextWidth(x)))};
 const curtas={st:Object.values(PDF_ST),pr:Object.values(PDF_PR),pz:['00/00/0000','Aguardando'],np:['00/00']};
 cols.forEach(c=>{if(!c[2])return;let min=Math.max(palavra(c[1],8.5*k,1),...(curtas[c[0]]||[]).map(t=>palavra(t,FS,c[0]==='pz')))+2*PAD+.5;c.w=Math.max(c[2]*CW,min)});
 let oq=cols.find(c=>c[0]==='oq');oq.w=CW-cols.reduce((s,c)=>s+(c===oq?0:c.w),0);
 const larg=id=>cols.find(c=>c[0]===id).w-2*PAD;
 const quebra=(t,w,b)=>{doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(FS);return doc.splitTextToSize(String(t||''),w)};
 const cel=L=>({content:L.map(()=>' ').join('\n'),_L:L});
 function linha(p){let ps=pPassos(p),late=pAtrasada(p),ag=pDataAgenda(p),r={};
  let wo=larg('orc');
  if(p.vinculo==='projeto'){r.orc=[...quebra(p.numero_orcamento,wo,1).map(t=>({t,b:1})),...quebra(p.projeto_nome,wo).map(t=>({t})),...(p.etapa?[{tag:p.etapa}]:[])]}
  else r.orc=[{t:'Diversa',b:1},...quebra(p.categoria,wo).map(t=>({t}))];
  if(todas||porResp)r.resp=pResps(p).map(pNome).join(', ');
  let wq=larg('oq'),ind=3.6*k,L=[],as=pAssunto(p);if(as)quebra(as,wq,1).forEach(t=>L.push({t,b:1}));
  for(const a of [...ps].sort((x,y)=>(x.prazo||'9').localeCompare(y.prazo||'9'))){let tx=a.texto+(a.responsavel?` · ${pNome(a.responsavel)}`:'')+(a.prazo?` · ${br(a.prazo)}`:'');
   quebra(tx,wq-ind).forEach((t,i)=>L.push({t,x:ind,box:i===0?(a.feita?2:1):0,cinza:a.feita}))}
  r.oq=L.length?L:[{t:'—'}];
  r.pz=[{t:p.prazo?br(p.prazo):'—',red:p.prazo&&p.prazo<hj},{t:'Agenda',pq:1},{t:ag?pPdfData(ag):'—',red:pPdfReal(ag)&&ag<hj}];
  let st=[...quebra(PDF_ST[p.status]||p.status,larg('st')).map(t=>({t}))];if(late)st.push({t:'atrasada',red:1});if(p._m==='pend')st.push({t:'não enviada',pq:1});else if(p._m==='env')st.push({t:'enviada',pq:1});
  r.st=st;r.pr=PDF_PR[p.prioridade]||'Média';r.np=ps.length?`${ps.filter(a=>a.feita).length}/${ps.length}`:'—';
  return {late,cels:cols.map(c=>Array.isArray(r[c[0]])?cel(r[c[0]]):r[c[0]])}}
 function desenha(d){let L=d.cell.raw&&d.cell.raw._L;if(!L)return;let x0=d.cell.x+PAD,y0=d.cell.y+PAD;
  L.forEach((l,i)=>{let by=y0+i*LH+mm(FS)*.82;
   if(l.tag){doc.setFont('helvetica','bold');doc.setFontSize(8.5*k);let t=doc.splitTextToSize(l.tag,d.cell.width-2*PAD-2*k)[0],w=doc.getTextWidth(t)+2*k;doc.setFillColor(...rgb(pCorEt(l.tag)));doc.roundedRect(x0,y0+i*LH+.25*k,w,LH-.3*k,.8,.8,'F');doc.setTextColor(...TX);doc.text(t,x0+k,by);return}
   doc.setFont('helvetica',l.b||l.red?'bold':'normal');doc.setFontSize(l.pq?7.5*k:FS);doc.setTextColor(...(l.red?RED:l.pq||l.cinza?[107,114,128]:TX));
   if(l.box){let s=2.4*k,bx=x0+.2*k,bt=by-s+.35*k;doc.setDrawColor(...(l.box===2?[107,114,128]:TX));doc.setLineWidth(.25*k);doc.rect(bx,bt,s,s);if(l.box===2){doc.setLineWidth(.4*k);doc.line(bx+.5*k,bt+s*.55,bx+s*.42,bt+s-.5*k);doc.line(bx+s*.42,bt+s-.5*k,bx+s-.4*k,bt+.45*k)}}
   doc.text(l.t,x0+(l.x||0),by)})}
  const altura=r=>PAD*2+LH*Math.max(1,...r.cels.map(c=>c&&c._L?c._L.length:typeof c==='string'?quebra(c,larg(cols[r.cels.indexOf(c)][0])).length:1));
 for(const [titulo,cls,lst] of u.G){let rows0=lst.map(linha);if(y+7.5*k+12*k+altura(rows0[0])>H-M-5*k){doc.addPage();y=M}
  doc.setFillColor(242,245,248);doc.rect(M,y,CW,6.5*k,'F');doc.setFillColor(...(cls==='late'?RED:NAVY));doc.rect(M,y,1.6*k,6.5*k,'F');
  doc.setFont('helvetica','bold');doc.setFontSize(11*k);doc.setTextColor(...NAVY);doc.text(`${titulo} · ${lst.length}`,M+3.5*k,y+4.6*k);y+=7.5*k;
  let rows=rows0;
  doc.autoTable({startY:y,margin:{left:M,right:M,top:M,bottom:M+5*k},tableWidth:CW,head:[cols.map(c=>c[1])],body:rows.map(r=>r.cels),rowPageBreak:'avoid',
   styles:{font:'helvetica',fontSize:FS,fillColor:255,cellPadding:PAD,lineColor:[201,209,218],lineWidth:.2,textColor:TX,valign:'top',overflow:'linebreak',minCellHeight:0},
   alternateRowStyles:{fillColor:255},headStyles:{fillColor:NAVY,textColor:255,fontSize:8.5*k,fontStyle:'bold',valign:'bottom',lineColor:NAVY},
   columnStyles:Object.fromEntries(cols.map((c,i)=>[i,{cellWidth:c.w,halign:c[0]==='np'?'center':'left'}])),
   didParseCell:d=>{if(d.section==='body'&&rows[d.row.index]?.late)d.cell.styles.fillColor=[253,236,234]},
   didDrawCell:d=>{if(d.section==='body')desenha(d)}});
  y=doc.lastAutoTable.finalY+5*k}
 let n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8*k);doc.setTextColor(102,102,102);
  /* V1.9.3: sem a nota “Agenda é a data…” (pedido de 25/12/2026) */doc.text(`Uso interno · Construcap · Página ${i} de ${n}`,W-M,H-M/2-1*k,{align:'right'})}
 let ag=new Date(),hm=String(ag.getHours()).padStart(2,'0')+String(ag.getMinutes()).padStart(2,'0');  // V1.9.3: com a hora e o tipo, para um PDF não substituir outro do mesmo dia
 let nome=`Pendencias_${(P.dados.eu.nome||'').split(' ')[0].normalize('NFD').replace(/[^A-Za-z0-9]/g,'')}_${hj}_${hm}${porResp?'_por-responsavel':''}.pdf`;
 return new File([doc.output('blob')],nome,{type:'application/pdf'})}

/* V1.9.5 (pedido de 25/12/2026; textos aprovados pelo Flavio na mesma data): PDF da Agenda igual ao do Painel. O desenho está em agenda-pdf.js, copiado do Painel sem
   mudança (pdf-lib, a mesma biblioteca do Painel); aqui só se monta a lista com o período e os filtros da tela do iPhone. */
function agPdfPreparar(){if(!agPdfPreparar.p)agPdfPreparar.p=(async()=>{if(!window.PDFLib)await pJs('pdf-lib.min.js');if(!window.agendaPdfIphone)await pJs('agenda-pdf.js')})().catch(e=>{agPdfPreparar.p=null;throw e});return agPdfPreparar.p}
function agPdfDados(){let eu=euPessoa(),q=normTxt(S.busca||''),de=S.dia,ate=somaDias(S.dia,nDias()-1);
 let atvs=cartoes().filter(c=>c._st!=='ex'&&c._st!=='envex').map(c=>({id:c.id,numero_orcamento:String(c.numero_orcamento||''),nome_atividade:nomeAtiv(c),etapa:nome('etapas',c.etapa_id),etapa_id:c.etapa_id,status_id:c.status_id,disciplinas:c.disciplinas||[],pessoas:c.pessoas||[],data_atividade:c.data_atividade,exibir_agenda:true}));
 let filtro=(x,semEtapa)=>(!q||normTxt([x.numero_orcamento,x.nome_atividade,...x.pessoas.map(id=>nome('pessoas',id))].join(' ')).includes(q))&&(semEtapa||!S.fEtapas.length||S.fEtapas.includes(x.etapa_id))&&(!S.fStatus.length||S.fStatus.includes(x.status_id))&&(!S.fMeus||!eu||x.pessoas.includes(eu));
 return {cats:{etapas:L().etapas,disciplinas:L().disciplinas,pessoas:L().pessoas},atvs,de,ate,filtro}}
function agPdfAbrir(){if(!S.dados){msg('Abra a Agenda antes de gerar o PDF.');return}agPdfPreparar().catch(()=>{});
 let f=ls.get('pa_apdf_papel')==='A4'?'A4':'A3',d=agPdfDados(),n=d.atvs.filter(x=>x.data_atividade>=d.de&&x.data_atividade<=d.ate&&d.filtro(x)).length,fil=nFiltros()||String(S.busca||'').trim();
 folha(`<div class="gr"><div class="tt"><b>Gerar PDF da Agenda</b>${br(d.de)} a ${br(d.ate)} · ${n} ${n===1?'cartão':'cartões'}${fil?' · com os filtros da tela':''}</div>
 <div class="fg"><h4>PAPEL</h4><div class="fl">${['A3','A4'].map(x=>`<button class="${f===x?'on':''}" onclick="ls.set('pa_apdf_papel','${x}');agPdfAbrir()">${x} deitada</button>`).join('')}</div></div>
 <div class="fg"><p class="pdfDica">Uma página, igual ao PDF da Agenda do Painel. O PDF abre no Compartilhar: escolha Salvar em Arquivos, Mail, WhatsApp ou Imprimir.</p></div></div>
 <div class="gr pdfAc"><div class="facoes"><button class="pri" id="aPdfOk" onclick="agPdfGerar()">Gerar PDF</button></div></div>`)}
async function agPdfGerar(){let b=$('aPdfOk');if(b){b.disabled=true;b.textContent='Gerando…'}
 try{await agPdfPreparar()}catch(e){logErro('preparar o PDF da Agenda',e);fechaFolha();msg('Não foi possível preparar o PDF. Abra o app com internet uma vez e tente de novo.',5000);return}
 let r;try{r=await window.agendaPdfIphone({...agPdfDados(),formato:ls.get('pa_apdf_papel')==='A4'?'A4':'A3',logo:'logo-construcap.jpg'})}catch(e){logErro('gerar o PDF da Agenda',e);fechaFolha();msg('Não foi possível gerar o PDF.',4000);return}
 fechaFolha();let ag=new Date(),hm=String(ag.getHours()).padStart(2,'0')+String(ag.getMinutes()).padStart(2,'0');
 if(r.nota)msg(r.nota.trim(),9000);
 pPdfEntregar(new File([r.blob],`Agenda_orcamentos_CCPS_${hoje()}_${hm}.pdf`,{type:'application/pdf'}))}
