'use strict';
/* Painel Agenda (PWA) — abre a cópia cifrada da Agenda gerada pelo Painel da Área Técnica, permite alterar (só
   Administradores) e gera o arquivo de alterações para revisão no Painel. Nada sai do iPhone sem você salvar. */
const APP_NOME='Painel Agenda';
const APP_VER='1.9.10';
const APP_DATA='2026-12-30';
const K={bio:'pa_bio',env:'pa_env',cod:'pa_cod',pend:'pa_pend',dia:'pa_dia'};
let S={env:null,dados:null,codigo:'',pend:{},enviadas:[],dia:hoje(),busca:'',fPessoa:'',fEtapa:''};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hoje(){let d=new Date();return iso(d)}
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function br(s){if(!s)return'';let [y,m,d]=s.slice(0,10).split('-');return `${d}/${m}/${y}`}
function quando(s){if(!s)return'—';let d=new Date(s);return isNaN(d)?s:d.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
function msg(t,ms=3500){let m=$('msg');m.textContent=t;m.classList.add('on');clearTimeout(msg.t);msg.t=setTimeout(()=>m.classList.remove('on'),ms)}
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
/* V1.9.4 (avaliação de 25/12/2026; textos aprovados pelo Flavio na mesma data): os erros ficam registrados neste iPhone (os 30 últimos, sem dados das pendências nem o
   código) e saem em Ajustes › Copiar diagnóstico. */
const ERR_K='pa_erros';
function logErro(onde,e){try{let l=JSON.parse(ls.get(ERR_K)||'[]');l.push({em:new Date().toISOString(),v:typeof APP_VER==='string'?APP_VER:'',onde,m:String((e&&e.message)||e||'').slice(0,300),s:String((e&&e.stack)||'').split('\n').slice(0,3).join(' | ').slice(0,400)});ls.set(ERR_K,JSON.stringify(l.slice(-30)))}catch(x){}}
window.addEventListener('error',ev=>logErro('tela',ev.error||ev.message));
window.addEventListener('unhandledrejection',ev=>logErro('tarefa',ev.reason));

/* ---------- cifra: AES-256-GCM com chave PBKDF2-SHA256 (igual ao Painel) ---------- */
const b64=u=>{let s='';u=new Uint8Array(u);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function chave(codigo,salt,it){let k=await crypto.subtle.importKey('raw',new TextEncoder().encode(codigo.trim().toUpperCase()),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function abrir(env,codigo){let k=await chave(codigo,ub64(env.salt),env.iteracoes||310000);let p=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(env.iv)},k,ub64(env.dados));return JSON.parse(new TextDecoder().decode(p))}
async function fechar(obj,codigo,meta={}){let salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));let k=await chave(codigo,salt,310000);let d=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(obj)));return {formato:'painel-agenda-cifrado',versao:1,...meta,kdf:'PBKDF2-SHA256',iteracoes:310000,salt:b64(salt),iv:b64(iv),dados:b64(d)}}

/* ---------- abrir a cópia ---------- */
function pedirCodigo(texto){return new Promise(res=>{$('dlgCodigoTxt').textContent=texto||'Digite o código pessoal que o administrador do Painel passou para você.';$('codigo').value='';$('codigoErr').textContent='';$('lembrar').checked=!!ls.get(K.cod);let d=$('dlgCodigo');d.showModal();setTimeout(()=>$('codigo').focus(),100);$('codOk').onclick=()=>{let v=$('codigo').value.trim();if(v.length<6){$('codigoErr').textContent='Digite o código completo.';return}d.close();res(v)};$('codCancelar').onclick=()=>{d.close();res(null)}})}
async function desbloquear(env,motivo){let salvo=ls.get(K.cod);if(salvo&&ls.get(K.bio)&&!(await bioVerificar()))salvo=null;if(salvo){try{return {dados:await abrir(env,salvo),codigo:salvo}}catch(e){ls.del(K.cod);ls.del(K.bio)}}for(let i=0;i<5;i++){let c=await pedirCodigo(i?'Código não confere. Confira e digite de novo.':motivo);if(!c)return null;try{let dados=await abrir(env,c);if($('lembrar').checked)ls.set(K.cod,c.toUpperCase());else ls.del(K.cod);return {dados,codigo:c.toUpperCase()}}catch(e){}}return null}
$('arq').onchange=async ev=>{let f=ev.target.files[0];ev.target.value='';if(!f)return;let env;try{env=JSON.parse(await f.text())}catch(e){msg('Arquivo inválido. Escolha o arquivo agenda.painel da sua pasta.');return}await carregarEnvelope(env)};
async function carregarEnvelope(env,opts={}){if(env.modo==='pendencias')return pCarregarEnvelope(env,opts);if(env.formato!=='painel-agenda-cifrado'||!env.dados){msg('Este não é o arquivo agenda.painel gerado pelo Painel.');return}if(Object.keys(S.pend).length&&S.env&&env.gerado_em!==S.env.gerado_em&&!confirm('Você tem alterações que ainda não foram enviadas. Elas continuam guardadas e serão comparadas com a cópia nova. Continuar?'))return;let r=await desbloquear(env,`Cópia de ${quando(env.gerado_em)} para ${env.para||''}. Digite o seu código.`);if(!r)return;if(r.dados.formato!=='painel-agenda-celular'){msg('Arquivo não reconhecido.');return}S.env=env;S.dados=r.dados;S.codigo=r.codigo;if(!ls.set(K.env,JSON.stringify(env)))msg('Sem espaço no iPhone para guardar a cópia; ela vale só até fechar o app.');await carregarPend();if(!opts.semMsgSucesso)msg(`Agenda carregada: ${S.dados.cartoes.length} cartões.`);render();avisoResultados();return true}
/* V1.9.4 (avaliação de 25/12/2026): alterações não enviadas que o código atual não abre (o administrador gerou um código novo)
   não são mais descartadas. Ficam guardadas à parte e o app pede o código anterior para recuperá-las. */
function guardarAntigo(chave,raw){let l=[];try{l=JSON.parse(ls.get(chave+'_antigos')||'[]')}catch(e){}if(!l.includes(raw))l.push(raw);
 if(!ls.set(chave+'_antigos',JSON.stringify(l))){msg('Sem espaço no iPhone para guardar as alterações.',6000);return false}ls.del(chave);return true}
async function recuperarAntigos(chave,usuario,juntar,salvar){let l=[];try{l=JSON.parse(ls.get(chave+'_antigos')||'[]')}catch(e){}if(!l.length)return;
 if($('dlgCodigo')?.open){setTimeout(()=>recuperarAntigos(chave,usuario,juntar,salvar),1500);return}
 if(!confirm('Há alterações não enviadas guardadas com o código anterior. Recuperar agora?'))return;
 let resto=[...l];for(const raw of l){let ok=false;
  for(let i=0;i<5&&!ok;i++){let c=await pedirCodigo(i?'Código não confere. Digite o código anterior.':'Digite o código anterior para recuperar as alterações não enviadas.');
   if(!c){if(confirm('Descartar as alterações guardadas com o código anterior? Elas não poderão ser recuperadas.')){resto=resto.filter(x=>x!==raw);ok=true}else break;continue}
   let p;try{p=await abrir(JSON.parse(raw),c)}catch(e){continue}
   if(p.usuario!==usuario){msg('Essas alterações são de outra pessoa. Elas continuam guardadas.',5000);break}
   juntar(p);await salvar();resto=resto.filter(x=>x!==raw);ok=true;msg('Alterações recuperadas. Toque em Enviar para mandar.',5000)}
  if(!ok)break}
 resto.length?ls.set(chave+'_antigos',JSON.stringify(resto)):ls.del(chave+'_antigos')}
async function carregarPend(){S.pend={};S.enviadas=[];let raw=ls.get(K.pend);if(raw){try{let env=JSON.parse(raw);let p=await abrir(env,S.codigo);if(p.usuario===S.dados.usuario?.id){S.pend=p.itens||{};S.enviadas=p.enviadas||[]}}catch(e){logErro('alterações da Agenda',e);guardarAntigo(K.pend,raw)}}if(podarEnviadas())await salvarPend();
 setTimeout(()=>recuperarAntigos(K.pend,S.dados.usuario?.id,p=>{S.pend={...(p.itens||{}),...S.pend};S.enviadas=[...(p.enviadas||[]),...S.enviadas]},async()=>{await salvarPend();if(MODO!=='pend')render()}),800)}
/* Enviadas: ficam visíveis (marca "enviado") até chegar uma cópia do Painel que já as inclua. */
function podarEnviadas(){let d=S.dados,antes=S.enviadas.length;if(!antes)return false;
 let pend=Array.isArray(d.alteracoes_pendentes)?d.alteracoes_pendentes:[],proc=Array.isArray(d.alteracoes_processadas)?d.alteracoes_processadas:null;
 /* 1) o Painel diz que revisou o arquivo (aplicado ou recusado): some, sem depender do relógio do iPhone;
    2) ainda aguardando revisão: fica; 3) sem informação: some quando a cópia já mostra a alteração, ou após 7 dias. */
 const refletido=l=>Object.values(l.itens).every(p=>{if(p.tipo==='orcamento'){let r=(d.orcamentos_mod?.registros||[]).find(x=>x.numero===p.numero);return !r||r.atualizado_em!==p.base_atualizado_em}if(p.tipo==='novo')return d.cartoes.some(c=>igual(c,p.depois));let c=d.cartoes.find(x=>x.id===p.id);return !c||c.atualizado_em!==p.base_atualizado_em});
 S.enviadas=S.enviadas.filter(l=>{if(proc&&l.arq&&proc.includes(l.arq))return false;if(l.arq&&pend.includes(l.arq))return true;
  let g=new Date(d.gerado_em).getTime(),e=new Date(l.em).getTime();if(g>e-5*60e3&&refletido(l))return false;
  /* Painel novo (informa as listas) e cópia 2 h depois do envio sem o arquivo em nenhuma lista: o arquivo não está na pasta do Painel
     (outra pasta, renomeado ou apagado). Não adianta esperar: tira a marca. */
  if(proc&&g>e+2*36e5)return false;return Date.now()-e<=7*864e5});
 return S.enviadas.length!==antes}
async function salvarPend(){let env=await fechar({usuario:S.dados.usuario?.id,itens:S.pend,enviadas:S.enviadas||[]},S.codigo);if(!ls.set(K.pend,JSON.stringify(env)))msg('Sem espaço no iPhone para guardar as alterações.')}  // V1.9.4: avisa como nas Pendências

/* ---------- dados ---------- */
const L=()=>S.dados.listas;
const nome=(lista,id)=>(L()[lista].find(x=>x.id===id)||{}).nome||'—';
const orc=n=>{let o=L().orcamentos.find(x=>x.numero===n);return o&&o.nome?`${n} · ${o.nome}`:n};
const edita=()=>S.dados?.modo==='edicao';
const CAMPOS=['numero_orcamento','nome_atividade_id','etapa_id','data_atividade','status_id','disciplinas','pessoas','nome_atividade_novo'];
/* nome da atividade: do cadastro ou digitada no iPhone (nova, criada no Painel ao aplicar) */
const nomeAtiv=c=>c&&c.nome_atividade_novo&&!c.nome_atividade_id?c.nome_atividade_novo:nome('atividades',c?.nome_atividade_id);
function limpaQuebra(el){if(/[\r\n]/.test(el.value)){let p=el.selectionStart;let antes=el.value.slice(0,p||0).replace(/[\r\n]+/g,' ');el.value=el.value.replace(/[\r\n]+/g,' ');if(p!=null)el.setSelectionRange(antes.length,antes.length)}}
function autoAlt(el){if(!el)return;let t=el.closest('.tela'),st=t?t.scrollTop:0;el.style.height='auto';el.style.height=el.scrollHeight+'px';if(t)t.scrollTop=st}
function defineAtividade(v){v=String(v||'').replace(/\s+/g,' ').trim();let a=v&&L().atividades.find(x=>normTxt(x.nome)===normTxt(v));if(a){ED.nome_atividade_id=a.id;delete ED.nome_atividade_novo}else{ED.nome_atividade_id=null;ED.nome_atividade_novo=v}let n=$('ativNova');if(n)n.textContent=v&&!a?'Atividade nova: será criada no módulo Agenda quando o administrador confirmar.':''}
const base=c=>Object.fromEntries(CAMPOS.map(k=>[k,Array.isArray(c[k])?[...c[k]].sort((a,b)=>a-b):c[k]]));
const igual=(a,b)=>JSON.stringify(base(a))===JSON.stringify(base(b));
function efetivos(){let env={};let novos=[];(S.enviadas||[]).forEach((l,i)=>{for(let [k,p] of Object.entries(l.itens)){if(p.tipo==='orcamento')continue;if(p.tipo==='novo')novos.push({...p.depois,id:'s'+i+'_'+k,_st:'envnv'});else env[p.id]=p}});
 let out=S.dados.cartoes.map(c=>{let p=env[c.id];if(!p)return c;if(p.tipo==='excluir')return {...c,_st:'envex'};return {...c,...p.depois,_st:'env'}});return out.concat(novos)}
const efetivo=id=>efetivos().find(c=>c.id===id);
function cartoes(){let out=efetivos().map(c=>{let p=S.pend['e'+c.id];if(!p)return c;if(p.tipo==='excluir')return {...c,_st:'ex'};return {...c,...p.depois,_st:'mod'}});for(let [k,p] of Object.entries(S.pend))if(p.tipo==='novo')out.push({...p.depois,id:k,_st:'nv'});return out.filter(c=>c._st||statusVisivel(c))}
/* status concluído (não exibido na Agenda do Painel) não aparece; cartão alterado no iPhone continua visível com a marca */
function statusVisivel(c){let st=L().status.find(x=>x.id===c.status_id);return !st||st.exibir!==false}
/* Cores dos cartões iguais às da Agenda do Painel: pela etapa (cor cadastrada ou padrão da etapa). */
const STAGE_VISUALS=[
 {match:['em elaboracao','proposta em elaboracao'],color:'#fff4b3',accent:'#c9a900'},
 {match:['revisao de proposta','revisao da proposta'],color:'#e2dcf7',accent:'#7f69b5'},
 {match:['aguardando cliente','aguardando'],color:'#f8d5dc',accent:'#c05a74'},
 {match:['definir participacao'],color:'#cee7b8',accent:'#568f32'},
 {match:['reuniao ou visita','reunioes visitas','reuniao visita'],color:'#f6d2ad',accent:'#bd6d25'},
 {match:['feriados','feriado'],color:'#d8f0f1',accent:'#4f9ea2'},
 {match:['outro','outros'],color:'#e8ebf0',accent:'#7c8798'}];
const normStage=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function stageAccent(color,fallback='#7c8798'){let h=String(color||'').trim().replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');if(!/^[0-9a-f]{6}$/i.test(h))return fallback;return '#'+[0,2,4].map(i=>Math.max(0,Math.round(parseInt(h.slice(i,i+2),16)*.68)).toString(16).padStart(2,'0')).join('')}
function corEtapa(id){let e=L().etapas.find(x=>x.id===id)||{},n=normStage(e.nome),v=STAGE_VISUALS.find(s=>s.match.some(m=>n===m||n.includes(m))),cad=/^#?[0-9a-f]{3,6}$/i.test(e.cor||'')?(e.cor.startsWith('#')?e.cor:'#'+e.cor):'';let color=cad||v?.color||'#e8ebf0';return {fundo:color,borda:cad?stageAccent(color,v?.accent):(v?.accent||stageAccent(color))}}

/* ---------- ícones ---------- */
const IC={
 atualizar:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/></svg>',
 busca:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 mais:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>',
 enviar:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>',
 pasta:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
 hoje:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/></svg>',
 seta:'<svg width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1.5 1.5 6 6-6 6"/></svg>',
 voltar:'<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2 2 10l8 8"/></svg>',
 ajustes:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 cal:'<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'};
const SEM=['dom','seg','ter','qua','qui','sex','sáb'];
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const dt=s=>new Date(s+'T12:00');
const diaLongo=s=>{let d=dt(s);return `${['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'][d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`.replace(/^./,c=>c.toUpperCase())};
