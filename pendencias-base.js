'use strict';
/* ======================================================================================================
   V1.4.0 — Pendências (aba do Painel Agenda). Abre pendencias.painel (gerado pelas Pendências de Orçamentos na
   estação do administrador, cifrado com o MESMO código) e devolve pendencias_alteracoes_*.painel, que entram direto
   nas Pendências com as regras do app (o resultado volta na próxima cópia).
   ====================================================================================================== */
const KP={env:'pa_penv',pend:'pa_ppend',modo:'pa_modo',vis:'pa_pvis',per:'pa_pper',mod:'pa_pod_mod'};
let P={env:null,dados:null,codigo:'',pend:{},enviadas:[],busca:'',vis:'todas',per:[1,7,15,30].includes(+ls.get(KP.per))?+ls.get(KP.per):7,ini:false,seq:0,ED:null};
let MODO=['pend','orc'].includes(ls.get(KP.modo))?ls.get(KP.modo):'agenda';
const PIC={volta:'<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2 2 10l8 8"/></svg>',
 atu:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/></svg>'};
const pUid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pEu=()=>P.dados?.eu?.email||'';
const pAdmin=()=>P.dados?.eu?.perfil==='administrador';
const pEdita=()=>P.dados?.acesso!=='consulta';  /* V1.4.4: acesso definido no computador (Só consulta / Consulta e edição) */
const pNome=e=>{if(!e)return'';if(e===pEu())return(P.dados.eu.nome||e);return(P.dados.autores||{})[e]||(P.dados.pessoas||[]).find(x=>x.email===e)?.nome||e};
const pIni=n=>String(n||'').trim().split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase()||'?';
const pCorEt=n=>(P.dados?.etapas||[]).find(e=>e.nome===n)?.cor||'#e8ebf0';
const pResps=p=>(p.responsaveis&&p.responsaveis.length)?p.responsaveis:[p.responsavel_email];
const pPassos=p=>p.passos||[];
const pHoje=()=>hoje();
const pAtrasada=p=>p.status!=='concluida'&&p.status!=='solicitada'&&((p.prazo&&p.prazo<pHoje())||pPassos(p).some(a=>!a.feita&&a.prazo&&a.prazo<pHoje()));
const pProx=p=>[p.prazo,...pPassos(p).filter(a=>!a.feita).map(a=>a.prazo)].filter(Boolean).sort()[0]||'';
const pCriadorAtivo=p=>(P.dados.pessoas||[]).some(x=>x.email===p.criado_por);
const pPodeConcluir=p=>p.status!=='concluida'&&(p.criado_por===pEu()||(pAdmin()&&!pCriadorAtivo(p)));
const pAguardaMinha=p=>p.status==='solicitada'&&(p.criado_por===pEu()||(pAdmin()&&!pCriadorAtivo(p)));
const STP={aberta:'Aberta',andamento:'Em andamento',aguardando:'Aguardando terceiros',solicitada:'Conclusão solicitada',concluida:'Concluída'};
const PRP={baixa:'Baixa',media:'Média',alta:'Alta'};
