/* PDF das Pendências — gerador único do Painel da Área Técnica (V33.0.4) e do app do iPhone (1.9.7).
   Desenho: o do PDF de sempre da estação (a impressão do módulo Pendências até a V33.0.3), sem a coluna Passos
   (pedido de 26/12/2026: o layout não muda, só sai a coluna Passos). Mudanças de conteúdo aprovadas em 25-26/12/2026:
   rodapé “Uso interno · Construcap · Página x de y”, sem a nota “Agenda é a data…”, nome do arquivo com data e hora.
   Quem chama monta os grupos e as linhas; o desenho, os textos e o nome do arquivo são sempre estes.
   Usa jsPDF + jsPDF-AutoTable (licença MIT). O app do iPhone usa uma cópia idêntica deste arquivo. */
(function (G) {
  'use strict';
  /* Textos (os mesmos do dicionário do Painel, chaves pendencias.pdfu_*; o teste confere). */
  const TEXTOS = {
    meta: 'Módulo Pendências · {origem} · gerado por {nome} em {data} · {papel} {orientacao}',
    copia: ' · cópia do Painel de {data}',
    deitada: 'deitada', em_pe: 'em pé',
    filtros: 'Filtros:', organizacao: 'Organização:', total: 'Total:', total_n: '{n} pendência(s)', nenhum: 'nenhum',
    aviso: 'Atenção: {n} pendência(s) deste PDF têm alterações feitas neste iPhone que ainda não chegaram ao Painel (marcadas “não enviada” ou “enviada” na coluna Situação).',
    col_orc: 'Orçamento / etapa', col_resp: 'Responsáveis', col_oq: 'O que precisa ser feito — passo a passo',
    col_pz: 'Prazo /\nAgenda', col_st: 'Situação', col_pr: 'Prioridade',
    agenda: 'Agenda', diversa: 'Diversa', atrasada: '· atrasada',
    rodape: 'Uso interno · Construcap · Página {i} de {n}'
  };
  const fmt = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? v[k] : m);
  const br = s => { if (!s) return ''; if (s === '2050-12-31') return 'Aguardando'; if (s === '2099-12-31') return 'sem data'; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${d}/${m}/${y}`; };
  const p2 = n => String(n).padStart(2, '0');
  const PX = 25.4 / 96;           // 1 px de CSS em mm (o PDF de sempre era a impressão de uma página HTML)
  const PT = 25.4 / 72;           // 1 pt em mm

  /* Nome do arquivo: Pendencias_<primeiro nome>_<AAAA-MM-DD>_<HHMM>[_<tipo>].pdf (o mesmo no Painel e no iPhone). */
  function nomeArquivo(autor, quando, tipo) {
    const d = quando || new Date(), pn = String(autor || '').trim().split(/\s+/)[0].normalize('NFD').replace(/[^A-Za-z0-9]/g, '');
    return `Pendencias_${pn || 'Painel'}_${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}${tipo ? '_' + tipo : ''}.pdf`;
  }

  /* o = {jsPDF, logo (dataURL JPEG), papel 'A4'|'A3', orientacao, titulo, origem, autor, quando (Date), copia (ISO, só no iPhone),
          caixa: linhas do quadro de filtros, cada uma [[texto, negrito], ...] (ou filtros/organizacao/total, que montam o quadro de sempre),
          alteracoes (número, só no iPhone), mostraResp, grupos: [{titulo ('' = sem título), cor ('#rrggbb'), itens: [linha]}],
          extras: [{titulo, cabecalho, linhas}] (célula {tag, cor} = etiqueta da etapa), tipo (sufixo do nome), textos (opcional)}
     linha = {projeto, numero, nome, selo, etapa, corEtapa, categoria, responsaveis [nomes], assunto,
              passos [{texto, resp (primeiro nome), prazo (ISO), feita}], prazo (ISO), prazoVermelho, agenda (ISO), agendaVermelha,
              situacao (texto), atrasada, marca ('não enviada' | 'enviada' | ''), prioridade (texto)} */
  function gerar(o) {
    const T = Object.assign({}, TEXTOS, o.textos || {});
    const papel = o.papel === 'A3' ? 'A3' : 'A4', ori = o.orientacao === 'portrait' ? 'portrait' : 'landscape';
    const doc = new o.jsPDF({ orientation: ori, unit: 'mm', format: papel.toLowerCase(), compress: true });
    const k = papel === 'A3' ? 1.4142 : 1, M = papel === 'A3' ? 15 : 11;       // o mesmo @page e a mesma ampliação de antes
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), CW = W - 2 * M;
    const px = v => v * PX * k, fs = v => v * k, lh = v => v * k * PT * 1.2;   // medidas de CSS → mm; fonte em pt; altura de linha “normal”
    const NAVY = [23, 35, 63], LAR = [251, 79, 20], RED = [180, 35, 24], TX = [28, 30, 28], CZ55 = [85, 85, 85], CINZA = [107, 114, 128];
    const rgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return [232, 235, 240]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const quando = o.quando || new Date();
    const fonte = (b, t) => { doc.setFont('helvetica', b ? 'bold' : 'normal'); doc.setFontSize(t); };
    const larg = (s, b, t) => { fonte(b, t); return doc.getTextWidth(s); };
    /* texto com trechos em negrito/cor, quebrado na largura (como o HTML: palavra inteira; palavra longa quebra no meio) */
    function quebra(runs, w, t) {
      const linhas = [[]]; let x = 0;
      const pecas = [];
      for (const r of runs) { if (r.w) { pecas.push({ ...r, t: '' }); continue; } for (const p of String(r.t ?? '').split(/(\s+)/)) if (p) pecas.push({ ...r, t: p }); }
      for (const p of pecas) {
        if (p.w) { linhas[linhas.length - 1].push(p); x += p.w; continue; }
        const esp = /^\s+$/.test(p.t); let wp = larg(p.t, p.b, p.t2 || t);
        if (esp) { if (x > 0) { linhas[linhas.length - 1].push({ ...p, t: ' ' }); x += larg(' ', p.b, p.t2 || t); } continue; }
        if (x + wp > w && x > 0) { const l = linhas[linhas.length - 1]; while (l.length && /^\s+$/.test(l[l.length - 1].t)) l.pop(); linhas.push([]); x = 0; }
        let s = p.t;
        while (wp > w && s.length > 1) { let n = s.length; while (n > 1 && larg(s.slice(0, n), p.b, p.t2 || t) > w - x) n--; linhas[linhas.length - 1].push({ ...p, t: s.slice(0, n) }); linhas.push([]); x = 0; s = s.slice(n); wp = larg(s, p.b, p.t2 || t); }
        linhas[linhas.length - 1].push({ ...p, t: s }); x += wp;
      }
      return linhas.filter((l, i) => l.length || i === 0);
    }
    const desenhaLinha = (l, x, y, t) => { for (const r of l) { if (r.w) { x += r.w; continue; } fonte(r.b, r.t2 || t); doc.setTextColor(...(r.c || TX)); doc.text(r.t, x, y); x += doc.getTextWidth(r.t); } };

    // ---------- cabeçalho: logo (34 px de altura), título 15 pt, linha 8,5 pt; borda laranja de 3 px
    let y = M;
    const logoH = px(34), logoW = o.logo ? logoH * 2048 / 1448 : 0, gap = o.logo ? px(14) : 0;
    const tx = M + logoW + gap, wMeta = W - M - tx;
    fonte(false, fs(8.5));
    const copia = o.copia ? fmt(T.copia, { data: new Date(o.copia).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }) : '';
    const meta = doc.splitTextToSize(fmt(T.meta, { origem: o.origem, nome: o.autor, data: quando.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), papel, orientacao: ori === 'landscape' ? T.deitada : T.em_pe }) + copia, wMeta);
    const blocoH = lh(15) + px(2) + meta.length * lh(8.5) + px(8);       // h1 + margem + meta + margem de baixo da meta
    const altCab = Math.max(logoH, blocoH);
    if (o.logo) { try { doc.addImage(o.logo, 'JPEG', M, y + (altCab - logoH) / 2, logoW, logoH); } catch (e) { /* sem logo */ } }
    let yt = y + (altCab - blocoH) / 2;
    fonte(true, fs(15)); doc.setTextColor(...NAVY); doc.text(String(o.titulo || ''), tx, yt + lh(15) * .8);
    yt += lh(15) + px(2); fonte(false, fs(8.5)); doc.setTextColor(...CZ55);
    meta.forEach((m, i) => doc.text(m, tx, yt + lh(8.5) * (i + .8)));
    y += altCab + px(6); doc.setDrawColor(...LAR); doc.setLineWidth(px(3)); doc.line(M, y + px(1.5), W - M, y + px(1.5)); y += px(3) + px(8);

    // ---------- quadro de filtros (8,5 pt; fundo #f2f5f8; borda #d7dde4)
    const caixa = o.caixa || [[[T.filtros, true], [' ' + (o.filtros || T.nenhum), false]], [[T.organizacao, true], [' ' + (o.organizacao || ''), false]], [[T.total, true], [' ' + fmt(T.total_n, { n: o.total }), false]]];
    const wCx = CW - 2 * px(8) - 2 * px(1);
    const lCx = caixa.flatMap(l => quebra(l.map(([t, b]) => ({ t, b })), wCx, fs(8.5)));
    const hCx = lCx.length * lh(8.5) + 2 * px(5) + 2 * px(1);
    doc.setFillColor(242, 245, 248); doc.setDrawColor(215, 221, 228); doc.setLineWidth(px(1)); doc.roundedRect(M, y, CW, hCx, px(4), px(4), 'FD');
    lCx.forEach((l, i) => desenhaLinha(l, M + px(1) + px(8), y + px(1) + px(5) + lh(8.5) * (i + .8), fs(8.5)));
    y += hCx + px(8);
    // aviso do iPhone (alterações que o Painel ainda não tem): mesmo quadro, em vermelho
    if (o.alteracoes) {
      const la = quebra([{ t: fmt(T.aviso, { n: o.alteracoes }), b: true, c: RED }], wCx, fs(8.5)), ha = la.length * lh(8.5) + 2 * px(5) + 2 * px(1);
      doc.setFillColor(253, 236, 234); doc.setDrawColor(...RED); doc.setLineWidth(px(1)); doc.roundedRect(M, y, CW, ha, px(4), px(4), 'FD');
      la.forEach((l, i) => desenhaLinha(l, M + px(1) + px(8), y + px(1) + px(5) + lh(8.5) * (i + .8), fs(8.5)));
      y += ha + px(8);
    }

    // ---------- colunas: as de sempre, sem Passos (a largura dela vai para “O que precisa ser feito”)
    const cols = [['orc', T.col_orc, .19]]; if (o.mostraResp) cols.push(['resp', T.col_resp, .12]);
    cols.push(['oq', T.col_oq, 0], ['pz', T.col_pz, .11], ['st', T.col_st, .10], ['pr', T.col_pr, .09]);
    cols.forEach(c => { c.w = c[2] * CW; }); const oqc = cols.find(c => c[0] === 'oq'); oqc.w = CW - cols.reduce((s, c) => s + (c === oqc ? 0 : c.w), 0);
    const PADV = px(3), PADH = px(6), PADVH = px(4);
    const interna = c => c.w - 2 * PADH;
    /* cada célula vira uma lista de linhas {runs, t (tamanho), h (altura), tag, cor, caixa (☐/☑), dy (espaço antes)} */
    const blocos = (runs, w, t, extra) => quebra(runs, w, t).map(l => Object.assign({ runs: l, t, h: lh(t) }, extra || {}));
    function linha(p) {
      const c = {}, wOrc = interna(cols[0]);
      if (p.projeto) {
        c.orc = blocos([{ t: p.numero, b: true }, { t: (p.nome ? ' — ' + p.nome : '') + (p.selo ? ` (${p.selo})` : '') }], wOrc, fs(9));
        if (p.etapa) c.orc.push({ tag: p.etapa, cor: p.corEtapa, t: fs(8.5), h: lh(8.5) });
      } else c.orc = blocos([{ t: T.diversa, b: true }, { t: p.categoria ? ': ' + p.categoria : '' }], wOrc, fs(9));
      if (o.mostraResp) c.resp = blocos([{ t: (p.responsaveis || []).join(', ') }], interna(cols.find(x => x[0] === 'resp')), fs(9));
      const wOq = interna(oqc), oq = [];
      if (p.assunto) oq.push(...blocos([{ t: p.assunto, b: true }], wOq, fs(9)));
      (p.passos || []).forEach((a, i) => {
        const cx = fs(8.5) * PT * .72 + larg(' ', false, fs(8.5)) * 1.3;
        const r = [{ w: cx }, { t: a.texto }]; if (a.resp) r.push({ t: ' · ' }, { t: a.resp, b: true }); if (a.prazo) r.push({ t: ' · ' + br(a.prazo) });
        oq.push(...blocos(r, wOq - px(4), fs(8.5), { x: px(4) }).map((l, j) => Object.assign(l, j === 0 ? { caixa: a.feita ? 2 : 1, dy: i === 0 ? px(2) : 0 } : {})));
      });
      c.oq = oq.length ? oq : blocos([{ t: '—' }], wOq, fs(9));
      c.pz = [{ runs: [{ t: p.prazo ? br(p.prazo) : '—', b: !!p.prazoVermelho, c: p.prazoVermelho ? RED : TX }], t: fs(9), h: lh(9) },
              { runs: [{ t: T.agenda, c: CINZA }], t: fs(7.5), h: lh(7.5), dy: px(2) },
              { runs: [{ t: p.agenda ? br(p.agenda) : '—', b: !!p.agendaVermelha, c: p.agendaVermelha ? RED : TX }], t: fs(9), h: lh(9) }];
      const st = [{ t: p.situacao }]; if (p.atrasada) st.push({ t: ' ' }, { t: T.atrasada, b: true, c: RED });
      c.st = blocos(st, interna(cols.find(x => x[0] === 'st')), fs(9));
      if (p.marca) c.st.push(...blocos([{ t: p.marca, c: CINZA }], interna(cols.find(x => x[0] === 'st')), fs(7.5)));
      c.pr = blocos([{ t: p.prioridade || '' }], interna(cols.find(x => x[0] === 'pr')), fs(9));
      return { late: !!p.atrasada, cels: cols.map(cc => c[cc[0]]) };
    }
    const altura = L => L.reduce((s, l) => s + l.h + (l.dy || 0), 0);
    function desenha(cell, L) {
      let yy = cell.y + PADV; const x0 = cell.x + PADH;
      for (const l of L) {
        yy += l.dy || 0; const base = yy + l.h * .8;
        if (l.tag) {
          fonte(true, l.t); const max = cell.width - 2 * PADH - 2 * px(5); let tt = l.tag;
          if (doc.getTextWidth(tt) > max) { while (tt.length > 1 && doc.getTextWidth(tt + '…') > max) tt = tt.slice(0, -1); tt += '…'; }
          const w = doc.getTextWidth(tt) + 2 * px(5);
          doc.setFillColor(...rgb(l.cor)); doc.roundedRect(x0, yy + l.h * .08, w, l.h * .92, px(3), px(3), 'F'); doc.setTextColor(...TX);
          doc.text(tt, x0 + px(5), base);
        } else {
          if (l.caixa) {   // ☐ / ☑ do PDF de sempre (desenhados: a fonte do PDF não tem esses símbolos)
            const s = l.t * PT * .72, bx = x0 + (l.x || 0), bt = base - s * .9;
            doc.setDrawColor(...TX); doc.setLineWidth(px(.8)); doc.rect(bx, bt, s, s);
            if (l.caixa === 2) { doc.setLineWidth(px(1.2)); doc.line(bx + s * .2, bt + s * .55, bx + s * .42, bt + s * .78); doc.line(bx + s * .42, bt + s * .78, bx + s * .82, bt + s * .22); }
          }
          desenhaLinha(l.runs, x0 + (l.x || 0), base, l.t);
        }
        yy += l.h;
      }
    }
    const estilo = { margin: { left: M, right: M, top: M, bottom: M }, tableWidth: CW, rowPageBreak: 'avoid', showHead: 'everyPage', theme: 'plain',
      styles: { font: 'helvetica', fontSize: fs(9), cellPadding: { top: PADV, bottom: PADV, left: PADH, right: PADH }, lineColor: [201, 209, 218], lineWidth: px(1), textColor: TX, valign: 'top', overflow: 'linebreak', minCellHeight: 0 },
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: fs(8.5), fontStyle: 'bold', valign: 'bottom', cellPadding: { top: PADVH, bottom: PADVH, left: PADH, right: PADH }, lineWidth: 0 } };
    /* título do grupo (h2): 11 pt, fundo #f2f5f8, borda esquerda de 6 px na cor do grupo; margem 10 px antes e 4 px depois */
    const hH2 = lh(11) + 2 * px(4);
    const titulo = (t, cor) => {
      y += px(10); doc.setFillColor(242, 245, 248); doc.rect(M, y, CW, hH2, 'F');
      doc.setFillColor(...(cor ? rgb(cor) : NAVY)); doc.rect(M, y, px(6), hH2, 'F');
      fonte(true, fs(11)); doc.setTextColor(...TX); doc.text(t, M + px(6) + px(8), y + px(4) + lh(11) * .8); y += hH2 + px(4);
    };
    const cabH = 2 * lh(8.5) + 2 * PADVH;
    const cabe = h => y + (h || 0) <= H - M;
    for (const g of o.grupos || []) {
      const rows = (g.itens || []).map(linha); if (!rows.length) continue;
      const h1 = Math.max(...rows[0].cels.map(altura)) + 2 * PADV;
      if (!cabe((g.titulo ? px(10) + hH2 + px(4) : 0) + cabH + h1)) { doc.addPage(); y = M - (g.titulo ? px(10) : 0); }
      if (g.titulo) titulo(`${g.titulo} · ${rows.length}`, g.cor && g.cor.toLowerCase() !== '#ffffff' ? g.cor : '');
      doc.autoTable(Object.assign({}, estilo, { startY: y, head: [cols.map(c => c[1])], body: rows.map(r => r.cels.map(() => '')),
        columnStyles: Object.fromEntries(cols.map((c, i) => [i, { cellWidth: c.w }])),
        didParseCell: d => { if (d.section !== 'body') return; d.cell.styles.minCellHeight = altura(rows[d.row.index].cels[d.column.index]) + 2 * PADV; if (rows[d.row.index].late) d.cell.styles.fillColor = [253, 236, 234]; },
        didDrawCell: d => { if (d.section !== 'body') return; if (d.column.index === 0 && rows[d.row.index].late) { doc.setFillColor(...LAR); doc.rect(d.cell.x, d.cell.y, px(4), d.cell.height, 'F'); } desenha(d.cell, rows[d.row.index].cels[d.column.index]); } }));
      y = doc.lastAutoTable.finalY + px(6);
    }
    for (const ex of o.extras || []) {   // no Painel: “Na Agenda · próximos N dias” do Meu dia
      if (!(ex.linhas || []).length) continue;
      if (!cabe(px(10) + hH2 + px(4) + cabH + lh(9) + 2 * PADV)) { doc.addPage(); y = M - px(10); }
      titulo(ex.titulo, '');
      const wc = CW / ex.cabecalho.length;   // a tabela de sempre tinha largura fixa: colunas iguais
      const rows = ex.linhas.map(l => l.map(c => c && c.tag ? [{ tag: c.tag, cor: c.cor, t: fs(8.5), h: lh(8.5) }] : blocos([{ t: String(c ?? '') }], wc - 2 * PADH, fs(9))));
      doc.autoTable(Object.assign({}, estilo, { startY: y, head: [ex.cabecalho], body: rows.map(r => r.map(() => '')),
        columnStyles: Object.fromEntries(ex.cabecalho.map((c, i) => [i, { cellWidth: wc }])),
        didParseCell: d => { if (d.section === 'body') d.cell.styles.minCellHeight = altura(rows[d.row.index][d.column.index]) + 2 * PADV; },
        didDrawCell: d => { if (d.section === 'body') desenha(d.cell, rows[d.row.index][d.column.index]); } }));
      y = doc.lastAutoTable.finalY + px(6);
    }
    // rodapé de cada página (aprovado em 25/12/2026)
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); fonte(false, fs(8)); doc.setTextColor(102, 102, 102); doc.text(fmt(T.rodape, { i, n }), W - M, H - M / 2 + fs(8) * PT * .35, { align: 'right' }); }
    const nome = nomeArquivo(o.autor, quando, o.tipo);
    doc.setProperties({ title: nome.replace(/\.pdf$/, ''), creator: 'Painel da Área Técnica' });  // o visualizador mostra o nome, não um código
    return { blob: doc.output('blob'), nome };
  }
  G.pendenciasPdf = { gerar, nomeArquivo, TEXTOS };
})(typeof window !== 'undefined' ? window : globalThis);
