"""Testes do app do iPhone (Painel Agenda). Uso, na pasta do app:  python3 testes/rodar.py
Precisa de Python 3 com Playwright (pip install playwright) e de um Chrome (CHROME=caminho, ou o Chromium do Playwright).
Os dados são fictícios (amostra_*.js). Sai com código 0 quando tudo passa."""
import asyncio, functools, http.server, json, os, re, socketserver, sys, threading, time
from pathlib import Path
from playwright.async_api import async_playwright

APP = Path(__file__).resolve().parent.parent
AM_P = (APP / 'testes' / 'amostra_pendencias.js').read_text(encoding='utf-8')
AM_A = (APP / 'testes' / 'amostra_agenda.js').read_text(encoding='utf-8')
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile/15E148 Safari/604.1"
RES = []

def ok(nome, cond, det=''):
    RES.append((nome, bool(cond), det)); print(('PASSOU ' if cond else 'FALHOU ') + nome + (f' — {det}' if det else ''), flush=True)

def servidor():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(H, directory=str(APP)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'

def estrutura():
    """Arquivos e versão: o que o app precisa para instalar (se faltar um arquivo, a atualização não instala)."""
    sw = (APP / 'sw.js').read_text(encoding='utf-8'); base = (APP / 'js' / 'base.js').read_text(encoding='utf-8')
    files = re.findall(r"'([^']+)'", re.search(r"const FILES = \[(.*?)\];", sw).group(1))
    falta = [f for f in files if f != './' and not (APP / f).exists()]
    ok('todos os arquivos da lista do app existem', not falta, ', '.join(falta))
    v = json.loads((APP / 'version.json').read_text(encoding='utf-8'))['versao']
    ver = re.search(r"const APP_VER='([^']+)'", base).group(1); cache = re.search(r"const CACHE = 'painel-agenda-([^']+)'", sw).group(1)
    ok('versão igual em base.js, sw.js e version.json', v == ver == cache, f'{ver} / {cache} / {v}')
    html = (APP / 'index.html').read_text(encoding='utf-8')
    scripts = re.findall(r'<script src="([^"]+)"', html)
    ok('todos os scripts da página estão na lista do app', all(s in files for s in scripts), str([s for s in scripts if s not in files]))

async def nova(b, url, **kw):
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, locale="pt-BR", user_agent=UA, accept_downloads=True, **kw)
    pg = await ctx.new_page(); pg.erros = []
    pg.on("pageerror", lambda e: pg.erros.append(str(e)))
    pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await pg.goto(url); await pg.wait_for_timeout(900)
    return ctx, pg

async def baixar(pg, botao):
    async with pg.expect_download() as dl: await pg.click(botao)
    d = await dl.value; p = await d.path(); return d.suggested_filename, Path(p).read_bytes()

async def t_abre(b, url):
    ctx, pg = await nova(b, url)
    ok('abre sem erros', not pg.erros and await pg.evaluate("!!document.querySelector('#app')"), '; '.join(pg.erros)); await ctx.close()

async def t_pdf_pendencias(b, url):
    ctx, pg = await nova(b, url); await pg.evaluate(AM_P)
    await pg.evaluate("()=>{MODO='pend';P.dados=window.__snap;P.vis='todas';P.per=7;P.ord='prazo';renderPend()}")
    for pa, ori in [('A4', 'landscape'), ('A4', 'portrait'), ('A3', 'landscape')]:
        await pg.evaluate(f"()=>{{ls.set('pa_pdf_papel','{pa}');ls.set('pa_pdf_ori','{ori}');pPdfAbrir()}}"); await pg.wait_for_timeout(300)
        nome, by = await baixar(pg, '#pPdfOk')
        ok(f'PDF das Pendências {pa} {ori}', by[:5] == b'%PDF-' and nome.startswith('Pendencias_') and len(by) < 200_000, f'{nome}, {len(by)} bytes')
    await pg.evaluate("()=>{P.pdfOrg='resp';P.pdfResp=['bruno@exemplo.test'];pPdfAbrir()}"); await pg.wait_for_timeout(300)
    nome, by = await baixar(pg, '#pPdfOk'); ok('PDF das Pendências por responsável', nome.endswith('_por-responsavel.pdf'), nome)
    ok('sem erros no PDF das Pendências', not pg.erros, '; '.join(pg.erros)); await ctx.close()

async def t_compartilhar(b, url):
    ctx, pg = await nova(b, url); await pg.evaluate(AM_P)
    await pg.evaluate("()=>{MODO='pend';P.dados=window.__snap;P.vis='todas';renderPend();window.__n=0;navigator.canShare=()=>true;navigator.share=async o=>{if(++window.__n===1){let e=new Error('x');e.name='NotAllowedError';throw e}window.__arq=o.files[0].name}}")
    await pg.click('button.pdfBt'); await pg.wait_for_timeout(500); await pg.click('#pPdfOk'); await pg.wait_for_timeout(1500)
    tt = await pg.evaluate("document.querySelector('#folha .tt')?.innerText||''")
    await pg.click('#folha .facoes .pri'); await pg.wait_for_timeout(500)
    ok('Compartilhar: botão de nova tentativa funciona', 'PDF pronto' in tt and await pg.evaluate("window.__n") == 2, tt.replace('\n', ' ')); await ctx.close()

async def t_nao_enviadas(b, url):
    ctx, pg = await nova(b, url); await pg.evaluate(AM_P)
    await pg.evaluate("""()=>{MODO='pend';P.dados=window.__snap;P.vis='todas';P.per=7;
      P.pend={c1:{tipo:'passo',pendencia_id:'p3',passo_id:'s6',feita:true,ord:1},c2:{tipo:'nova',pendencia_id:'cel-1',ord:2,dados:{vinculo:'diversa',titulo:'Nova no iPhone',categoria:'',responsaveis:['ana@exemplo.test'],prazo:'',prioridade:'media',status:'aberta',passos:[]}},c3:{tipo:'concluir',pendencia_id:'p2',ord:3}};
      P.enviadas=[];renderPend();ls.set('pa_pdf_papel','A4');ls.set('pa_pdf_ori','landscape');pPdfAbrir()}"""); await pg.wait_for_timeout(300)
    nome, by = await baixar(pg, '#pPdfOk')
    ids = await pg.evaluate("P.ultimaLista.G.flatMap(g=>g[2]).map(p=>p.id)")
    ok('não enviadas entram no PDF e a concluída sai', 'cel-1' in ids and 'p2' not in ids, str(ids)); await ctx.close()

async def t_pdf_agenda(b, url):
    ctx, pg = await nova(b, url); await pg.evaluate(AM_A)
    await pg.evaluate("()=>{MODO='agenda';S.dados=window.__ag;S.pend={};S.enviadas=[];S.codigo='X';S.visao='30';S.dia=hoje();S.fStatus=[];S.fEtapas=[];S.fMeus=false;SHELL='';render()}"); await pg.wait_for_timeout(400)
    for pa in ['A3', 'A4']:
        await pg.evaluate(f"()=>{{ls.set('pa_apdf_papel','{pa}');agPdfAbrir()}}"); await pg.wait_for_timeout(400)
        nome, by = await baixar(pg, '#aPdfOk')
        ok(f'PDF da Agenda {pa}', by[:5] == b'%PDF-' and nome.startswith('Agenda_orcamentos_CCPS_') and by.count(b'/Type /Page\n') + by.count(b'/Type /Page ') + by.count(b'/Type /Page>') >= 1, f'{nome}, {len(by)} bytes')
    # com alterações não enviadas: a linha de aviso entra (o arquivo fica maior) e nada vai para o registro de erros
    await pg.evaluate("()=>{let c=window.__ag.cartoes[5];S.pend={['e'+c.id]:{tipo:'alterado',id:c.id,base_atualizado_em:'',antes:base(c),depois:{...base(c),data_atividade:hoje()}}};ls.set('pa_apdf_papel','A3');agPdfAbrir()}"); await pg.wait_for_timeout(400)
    nome2, by2 = await baixar(pg, '#aPdfOk')
    await pg.evaluate("()=>{S.pend={};agPdfAbrir()}"); await pg.wait_for_timeout(400)
    nome3, by3 = await baixar(pg, '#aPdfOk')
    erros = await pg.evaluate("ls.get('pa_erros')||''")
    ok('PDF da Agenda avisa as alterações não enviadas', len(by2) > len(by3) and 'aviso no PDF da Agenda' not in erros, f'{len(by2)} x {len(by3)} bytes')
    ok('sem erros no PDF da Agenda', not pg.erros, '; '.join(pg.erros)); await ctx.close()

async def t_domingo(b, url):
    """V1.9.8: fora da visão Dia, a Agenda e o PDF começam no domingo e terminam no sábado (semanas completas)."""
    ctx, pg = await nova(b, url); await pg.evaluate(AM_A)
    r = await pg.evaluate("""()=>{MODO='agenda';S.dados=window.__ag;S.pend={};S.enviadas=[];S.codigo='X';S.dia='2027-01-07';S.fStatus=[];S.fEtapas=[];SHELL='';
      return ['semana','15','30','56'].map(v=>{S.visao=v;render();let p=PER();return [new Date(p.de+'T12:00').getDay(),new Date(p.ate+'T12:00').getDay(),p.n]}).concat([(S.apdfIni='2027-01-07',agPdfPeriodo().de)])}""")
    ok('Agenda e PDF começam no domingo e terminam no sábado', all(x[0] == 0 and x[1] == 6 and x[2] % 7 == 0 for x in r[:4]) and r[4] == '2027-01-03', str(r)); await ctx.close()

async def t_maiusculas(b, url):
    """V1.9.9: o que é digitado ou colado vai em MAIÚSCULAS; busca, código, e-mail e campos data-livre ficam como digitados."""
    ctx, pg = await nova(b, url)
    await pg.evaluate("""()=>{let d=document.createElement('div');d.id='tm';d.innerHTML='<textarea id="tA"></textarea><input id="tB"><input id="tC" type="search">'+
      '<input id="tD" type="email"><input id="tE" data-livre=""><div data-livre=""><input id="tF"></div>';document.body.appendChild(d)}""")
    for i in 'ABCDEF':
        await pg.fill('#t' + i, 'ação técnica ç')
    await pg.focus('#tA'); await pg.keyboard.insert_text(' colado')
    await pg.focus('#tB'); await pg.keyboard.type(' é')
    r = await pg.evaluate("['A','B','C','D','E','F'].map(i=>$('t'+i).value)")
    livres = await pg.evaluate("['codigo'].map(i=>$(i).hasAttribute('data-livre'))")
    ok('texto digitado ou colado vai em MAIÚSCULAS; busca, e-mail e código ficam como digitados',
       r[0] == 'AÇÃO TÉCNICA Ç COLADO' and r[1] == 'AÇÃO TÉCNICA Ç É' and r[2:] == ['ação técnica ç'] * 4 and all(livres), str(r)); await ctx.close()

async def t_apos(b, url):
    """V1.9.10: cada alteração leva os envios anteriores da mesma pessoa no mesmo cartão, orçamento ou pendência."""
    ctx, pg = await nova(b, url)
    r = await pg.evaluate("""()=>{
      S.enviadas=[{arq:'A.painel',itens:{c5:{tipo:'alterado',id:5},o9:{tipo:'orcamento',numero:'9'}}},{arq:'B.painel',itens:{c5:{tipo:'alterado',id:5}}},{arq:'',itens:{c5:{}}}];
      S.pend={c5:{tipo:'alterado',id:5},n1:{tipo:'novo'},c7:{tipo:'alterado',id:7},o9:{tipo:'orcamento',numero:'9'}};
      let a=comApos();
      P.enviadas=[{arq:'x',itens:{a:{cid:'k1',tipo:'atualizacao',pendencia_id:'p1'}}}];
      P.pend={e:{cid:'k3',tipo:'editar',pendencia_id:'p1',base_versao:3,ord:2},t:{cid:'k2',tipo:'atualizacao',pendencia_id:'p1',ord:1},
              o:{cid:'k4',tipo:'editar',pendencia_id:'p2',base_versao:1,ord:3},n:{cid:'k5',tipo:'editar',pendencia_id:'cel-1',ord:4}};
      let p=pComApos();
      return {a:a.map(x=>x.apos||null),p:p.map(x=>[x.cid,x.apos||null]),intacto:!S.pend.c5.apos&&!P.pend.e.apos}}""")
    ok('envio leva os envios anteriores no mesmo registro (cartão, orçamento e pendência)',
       r["a"] == [["A.painel", "B.painel"], None, None, ["A.painel"]]
       and r["p"] == [["k2", None], ["k3", ["k1", "k2"]], ["k4", None], ["k5", None]] and r["intacto"], str(r)); await ctx.close()

async def t_codigo_anterior(b, url):
    ctx, pg = await nova(b, url); await pg.evaluate(AM_P)
    await pg.evaluate("""async()=>{MODO='pend';P.dados=window.__snap;renderPend();
      let env=await fechar({usuario:pEu(),itens:{a1:{cid:'a1',ord:7,tipo:'passo',pendencia_id:'p3',passo_id:'s6',feita:true}},enviadas:[],seq:7},'ANTIGO11');
      ls.set(KP.pend,JSON.stringify(env));P.codigo='NOVO2222';await pCarregarPend()}""")
    guard = await pg.evaluate("JSON.parse(ls.get(KP.pend+'_antigos')||'[]').length")
    await pg.wait_for_selector('#dlgCodigo[open]', timeout=5000); await pg.fill('#codigo', 'ANTIGO11'); await pg.click('#codOk'); await pg.wait_for_timeout(1500)
    r = await pg.evaluate("({n:Object.keys(P.pend).length,antigos:ls.get(KP.pend+'_antigos')})")
    ok('alterações com o código anterior são guardadas e recuperadas', guard == 1 and r['n'] == 1 and not r['antigos'], str(r)); await ctx.close()

async def t_sem_espaco(b, url):
    ctx, pg = await nova(b, url)
    m = await pg.evaluate("""async()=>{S.dados={usuario:{id:5}};S.codigo='NOVO2222';S.pend={x:{tipo:'novo'}};S.enviadas=[];
      let o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='pa_pend')throw new Error('cheio');return o.call(this,k,v)};
      await salvarPend();Storage.prototype.setItem=o;S.dados=null;return $('msg').textContent}""")
    ok('Agenda avisa quando falta espaço', 'Sem espaço' in m, m); await ctx.close()

async def t_diagnostico(b, url):
    ctx, pg = await nova(b, url)
    await pg.evaluate("()=>{setTimeout(()=>{throw new Error('erro de teste')},0)}"); await pg.wait_for_timeout(300)
    d = await pg.evaluate("diagnostico()")
    ok('diagnóstico traz versão e erros', 'Versão ' in d and 'erro de teste' in d, d.split('\n')[1] if '\n' in d else d); await ctx.close()

PAYLOAD = '"\'><img src=x onerror="window.__xss=(window.__xss||0)+1"><b class="xss">x</b>'
async def t_seguranca(b, url):
    """Dados com HTML (como alguém digitando <img ...> num título) não podem virar HTML em nenhuma tela."""
    ctx, pg = await nova(b, url); await pg.evaluate(AM_P); await pg.evaluate(AM_A)
    await pg.evaluate("""(X)=>{const sujo=o=>{for(const k in o){if(typeof o[k]==='string'&&!/^(id|email|criado_por|responsavel|responsavel_email|data_atividade|prazo|status|prioridade|vinculo|gerado_em|hoje|formato|modo|cor|perfil|pendencia_id|passo_id|numero)$/.test(k)&&!/^\\d{4}-\\d\\d-\\d\\d/.test(o[k]))o[k]=o[k]+X;else if(o[k]&&typeof o[k]==='object')sujo(o[k])}return o};
      sujo(window.__snap);sujo(window.__ag.listas);window.__ag.cartoes.forEach(c=>c.numero_orcamento+=X)}""", PAYLOAD)
    telas = [
      "()=>{MODO='agenda';S.dados=window.__ag;S.pend={};S.enviadas=[];S.codigo='X';S.visao='30';S.dia=hoje();S.fStatus=[];S.fEtapas=[];SHELL='';render()}",
      "()=>{S.busca='a';atualizar()}", "()=>{S.busca='';atualizar();abrirCartao(window.__ag.cartoes[3].id)}", "()=>{fecharTela();escolherEtapas()}",
      "()=>{fechaFolha();telaAjustes()}", "()=>{fecharTela();agPdfAbrir()}",
      "()=>{fechaFolha();MODO='pend';P.dados=window.__snap;P.vis='todas';P.pend={};P.enviadas=[];renderPend()}",
      "()=>{pDetalhe('p1')}", "()=>{pNqAbrir('p1');pNqMenu('resp')}", "()=>{pFechar();pEditar('p4')}", "()=>{pFechar();pPdfAbrir()}",
      "()=>{fechaFolha();P.pend={c1:{tipo:'atualizacao',pendencia_id:'p1',texto:'"+PAYLOAD.replace("'","\\'")+"',titulo:pNomeP(P.dados.pendencias[0]),ord:1}};pTelaEnviar()}",
    ]
    falhas = []
    for t in telas:
        try: await pg.evaluate(t); await pg.wait_for_timeout(250)
        except Exception as e: falhas.append(f'{t[:40]}: {str(e)[:120]}')
        n = await pg.evaluate("document.querySelectorAll('img[src=\"x\"], b.xss').length + (window.__xss||0)")
        if n: falhas.append(f'HTML injetado apareceu em: {t[:60]}')
    ok('dados com HTML não viram HTML em nenhuma tela (12 telas)', not falhas, ' | '.join(falhas)); await ctx.close()

async def t_carga(b, url):
    ctx, pg = await nova(b, url); await pg.evaluate(AM_P)
    r = await pg.evaluate("""()=>{let s=window.__snap,base=s.pendencias,pend=[];for(let i=0;i<400;i++){let x=JSON.parse(JSON.stringify(base[i%base.length]));x.id='q'+i;x.passos.forEach((a,j)=>a.id='q'+i+'s'+j);pend.push(x)}s.pendencias=pend;
      MODO='pend';P.dados=s;P.vis='todas';P.per=7;let t=performance.now();renderPend();return {ms:Math.round(performance.now()-t),n:document.querySelectorAll('.pc').length}}""")
    ok('400 pendências na lista em menos de 1,5 s', r['n'] == 400 and r['ms'] < 1500, f"{r['ms']} ms"); await ctx.close()

async def main():
    estrutura()
    srv, url = servidor()
    async with async_playwright() as p:
        chrome = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None)
        b = await p.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else await p.chromium.launch()
        for t in [t_abre, t_pdf_pendencias, t_compartilhar, t_nao_enviadas, t_pdf_agenda, t_domingo, t_maiusculas, t_apos, t_codigo_anterior, t_sem_espaco, t_diagnostico, t_seguranca, t_carga]:
            try: await t(b, url)
            except Exception as e: ok(t.__name__, False, str(e)[:300])
        await b.close()
    srv.shutdown()
    f = [r for r in RES if not r[1]]
    print(f'\n{len(RES) - len(f)} de {len(RES)} testes passaram.')
    sys.exit(1 if f else 0)

asyncio.run(main())
