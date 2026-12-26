"""Gera agenda-pdf.js a partir do Painel. Uso: python3 scripts/agpdf_build.py <Painel_Area_Tecnica.html> <saída agenda-pdf.js>
Copia sem mudança o desenho do “Gerar PDF” da Agenda do Painel; troca só o logo pelo do app."""
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
def fn(name):
    for pat in [f'async function {name}(',f'function {name}(']:
        i=s.find(pat)
        if i>=0:
            k=s.find('{',i); d=0
            for j in range(k,len(s)):
                if s[j]=='{': d+=1
                elif s[j]=='}':
                    d-=1
                    if d==0: return s[i:j+1]
    raise SystemExit('faltou '+name)
def const(name):
    i=s.find(f'const {name}=');d=0
    for j in range(i,len(s)):
        c=s[j]
        if c in '([{': d+=1
        elif c in ')]}': d-=1
        elif c==';' and d==0: return s[i:j+1]
iguais=['createAgendaPdfBlob','calFiltered','waitingFiltered','calLegendBase','pdfStageLegendData','stageCategory','stageVisual','normStage','stageAccent',
 'isHolidayStage','active','stageOrderOf','activityDescription','stripBudgetFromActivity','cardTitle','byid','activityCompare','budgetCompare','pdfCardText',
 'pdfHex','pdfSafeText','pdfTruncate','pdfWrapTwoLines','agendaFileStamp','brDateAgenda','sunday','addDays','parseIso','normText','pdfScaleNote']
corpo='\n'.join([const('STAGE_VISUALS')]+[fn(n) for n in iguais])
# únicas adaptações: logo do app do iPhone (JPEG) no lugar do logo da tela do Painel
a="let logoSrc=document.querySelector('.official-logo')?.src||'';"; assert corpo.count(a)==1; corpo=corpo.replace(a,"let logoSrc=ctx.logo||'';")
a="img=logoSrc.includes('jpeg')?"; assert corpo.count(a)==1; corpo=corpo.replace(a,"img=/jpe?g/i.test(logoSrc)?")
cab='''/* Agenda de propostas em PDF no iPhone (V1.9.5, pedido de 25/12/2026): o MESMO desenho do “Gerar PDF” da Agenda do Painel.
   As funções abaixo de “copiadas do Painel” vêm do Painel_Area_Tecnica.html do Painel (V33.0.4) sem mudança, exceto o logo
   (o do app, em JPEG). O que muda é só de onde vêm os dados: a cópia da Agenda neste iPhone, no período e com os filtros da tela.
   Gerado por scripts/agpdf_build.py; para mudar o desenho, mude no Painel e gere de novo. */
window.agendaPdfIphone=async function(ctx){
const PDFLib=window.PDFLib,cats=ctx.cats,atvs=ctx.atvs,calStart={value:ctx.de},calEnd={value:ctx.ate};
const initPeriod=()=>{},calMatchesOther=ctx.filtro,accessState={prefs:{pdf_formato:ctx.formato}};
function carregarPdfLib(){return PDFLib?Promise.resolve(PDFLib):Promise.reject(new Error('Módulo de PDF indisponível.'))}
function pdfFormatPreference(){let v=accessState.prefs?.pdf_formato;return v==='A4'?'A4':'A3'}
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
/* ---------- copiadas do Painel ---------- */
'''
rod='''
/* ---------- fim das copiadas ---------- */
let r=await createAgendaPdfBlob(ctx.quando||new Date(),ctx.formato);r.nota=pdfScaleNote(r);return r};
'''
open(sys.argv[2],'w',encoding='utf-8').write(cab+corpo+rod)
print(len(cab+corpo+rod))
