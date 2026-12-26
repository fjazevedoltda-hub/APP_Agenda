(()=>{const h=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const ET=[['Em Elaboração','#fff4b3'],['Revisão de Proposta','#e2dcf7'],['Aguardando Cliente','#f8d5dc'],['Definir Participação','#cee7b8'],['Reunião ou Visita','#f6d2ad']].map(([nome,cor],i)=>({id:i+1,nome,cor,ativo:1}));
const A='ana@exemplo.test',B='bruno@exemplo.test',C='carla@exemplo.test';
let n=0;const ps=(...l)=>l.map(([texto,feita,responsavel,prazo])=>({id:'s'+(++n),texto,feita:!!feita,responsavel:responsavel||'',prazo:prazo||''}));
const pj=(numero,nome,etapa,dt)=>({numero,nome,concluido:false,etapas:[{etapa,proxima_data:dt,concluida:false}]});
const pend=[
 {id:'p1',vinculo:'projeto',numero_orcamento:'2026118',projeto_nome:'INDÚSTRIA EXEMPLO - AMPLIAÇÃO DO GALPÃO 3',etapa:'Em Elaboração',titulo:'',responsaveis:[A,B],prazo:h(-2),prioridade:'alta',status:'andamento',criado_por:A,
  passos:ps(['Revisar quantitativos de estrutura metálica',1,B,h(-4)],['Cotar telhas termoacústicas com 3 fornecedores',0,B,h(-2)],['Fechar planilha de custos e BDI',0,A,h(1)])},
 {id:'p2',vinculo:'projeto',numero_orcamento:'2026112',projeto_nome:'HOSPITAL MODELO - BLOCO CIRÚRGICO',etapa:'Revisão de Proposta',titulo:'',responsaveis:[C],prazo:h(0),prioridade:'media',status:'aberta',criado_por:A,
  passos:ps(['Ajustar cronograma físico-financeiro',0,C,h(0)],['Conferir exigências do edital (item 7.2)',0,'',h(0)])},
 {id:'p3',vinculo:'projeto',numero_orcamento:'2026105',projeto_nome:'CONDOMÍNIO LOGÍSTICO SUL - PAVIMENTAÇÃO',etapa:'Aguardando Cliente',titulo:'',responsaveis:[A],prazo:h(5),prioridade:'media',status:'aguardando',criado_por:A,
  passos:ps(['Cobrar retorno do cliente sobre o escopo de drenagem',0,A,h(3)],['Atualizar proposta com a nova área',0,A,h(5)])},
 {id:'p4',vinculo:'projeto',numero_orcamento:'2026099',projeto_nome:'ESCOLA PADRÃO - REFORMA E ACESSIBILIDADE',etapa:'Reunião ou Visita',titulo:'Visita técnica',responsaveis:[B,C],prazo:h(2),prioridade:'baixa',status:'aberta',criado_por:A,
  passos:ps(['Agendar visita com a diretoria',1,B,h(-1)],['Levantar fotos e medidas',0,C,h(2)])},
 {id:'p5',vinculo:'diversa',numero_orcamento:'',projeto_nome:'',etapa:'',categoria:'Melhoria interna',titulo:'Atualizar a base de composições de 2027',responsaveis:[A,B,C],prazo:h(20),prioridade:'media',status:'aberta',criado_por:A,
  passos:ps(['Separar as composições mais usadas',0,B,h(10)],['Atualizar preços de insumos',0,C,h(15)],['Revisão final',0,A,h(20)])},
 {id:'p6',vinculo:'projeto',numero_orcamento:'2026120',projeto_nome:'USINA SOLAR EXEMPLO - SUBESTAÇÃO',etapa:'Definir Participação',titulo:'',responsaveis:[B],prazo:'',prioridade:'media',status:'solicitada',criado_por:A,
  passos:ps(['Analisar riscos do contrato',1,B,h(-3)],['Montar a matriz de participação',1,B,h(-1)])},
 {id:'p7',vinculo:'projeto',numero_orcamento:'2026087',projeto_nome:'SHOPPING CENTRO - RETROFIT DE FACHADA',etapa:'Em Elaboração',titulo:'',responsaveis:[C],prazo:h(9),prioridade:'alta',status:'andamento',criado_por:A,
  passos:ps(['Levantar área de fachada por pavimento',1,C,h(-6)],['Cotar ACM e vidro laminado',0,C,h(4)],['Compor andaimes e balancins',0,C,h(6)],['Revisar com a engenharia',0,A,h(9)])}];
window.__snap={formato:'pendencias-celular',versao:1,app_versao:'33.0.3',gerado_em:new Date(Date.now()-3600e3).toISOString(),hoje:h(0),
 eu:{email:A,nome:'Ana Souza',perfil:'administrador'},pessoas:[{email:A,nome:'Ana Souza'},{email:B,nome:'Bruno Lima'},{email:C,nome:'Carla Mendes'}],autores:[],
 etapas:ET,projetos:[pj('2026118','INDÚSTRIA EXEMPLO - AMPLIAÇÃO DO GALPÃO 3','Em Elaboração',h(6)),pj('2026112','HOSPITAL MODELO - BLOCO CIRÚRGICO','Revisão de Proposta',h(-1)),pj('2026105','CONDOMÍNIO LOGÍSTICO SUL - PAVIMENTAÇÃO','Aguardando Cliente','2050-12-31'),pj('2026099','ESCOLA PADRÃO - REFORMA E ACESSIBILIDADE','Reunião ou Visita',h(2)),pj('2026120','USINA SOLAR EXEMPLO - SUBESTAÇÃO','Definir Participação',h(12)),pj('2026087','SHOPPING CENTRO - RETROFIT DE FACHADA','Em Elaboração',h(15))],
 pendencias:pend,max_responsaveis:10};})()
