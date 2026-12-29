import {nexosE,papelesE} from '../lab/ergonEstudio.js';
import {fetchLabJSON} from '../lab/revisionI0727.js';
import {containsAnchor} from '../lab/semanticNuclei.js';
import {buildArgumentPilot} from '../lab/argumentPilot.js';
import {propositionsByLexeme} from '../lab/propositionGrammar.js';
import {load as loadPropositionPilot,phraseTree} from './labPropositionView.js';
const roleLabels={...papelesE,contexto:'Contexto',determinacion:'Determinación',explanandum:'Lo que se aclara',antecedente:'Antecedente condicional',resultado_textual:'Resultado textual',base_inductiva:'Base inductiva',generalizacion:'Generalización',premisa:'Premisa',conclusion:'Conclusión'};
const kinds={reconstruccion_parcial:'Lectura propuesta · apoyo parcial',argumento:'Argumento · reconstrucción propuesta',explicacion:'Explicación · no inferencia',argumento_abierto:'Reconstrucción argumentativa abierta'};
const edgeLabels={...nexosE,contextualiza:'Contextualiza',precisa:'Precisa',apoyo_inductivo:'Apoyo inductivo',inferencia_propuesta:'Inferencia propuesta · apoyo conjunto'};
const n=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;};
function detail(parent,title){const d=n('details');d.append(n('summary',title));parent.append(d);return d;}
function describe(p){return p.forma.modalidad==='antecedente_condicional'?'Si '+p.formulacion[0].toLowerCase()+p.formulacion.slice(1).replace(/\.$/,'')+'…':p.formulacion;}
function render(panel,m){
 panel.append(n('p','Piloto de solo lectura. Las proposiciones de los intérpretes son paráfrasis editoriales en castellano de secciones efectivamente consultadas. Los nexos no constituyen una prueba de validez lógica. El catálogo conserva como propuestas las dos lecturas de §27. La fuerza de sus nexos queda abierta.'));
 const intro=n('p',`${m.props.size} proposiciones · ${m.articulations.size} articulaciones · ${m.grammar.lex.size} lemas compartidos.`,'hint');panel.append(intro);
 const controls=n('section',null,'lab-card');controls.append(n('h2','Explorar articulaciones'));
 const source=n('select'),lex=n('select');const option=(el,id,label)=>{const o=n('option',label);o.value=id;el.append(o);};option(source,'','Todas las procedencias');for(const s of m.sources.values())option(source,s.id,s.autor);option(lex,'','Todos los lemas');for(const l of [...m.grammar.lex.values()].sort((a,b)=>a.lema.localeCompare(b.lema,'es')))option(lex,l.id,`${l.lema} · ${l.id}`);
 const l1=n('label','Procedencia '),l2=n('label','Identidad léxica ');l1.append(source);l2.append(lex);controls.append(l1,l2,n('p','El filtro recupera articulaciones completas; no oculta premisas individuales de un nexo.','hint'));
 const count=n('p',null,'hint');count.setAttribute('role','status');controls.append(count);panel.append(controls);
 const cards=new Map();function filter(){const ids=lex.value?new Set(propositionsByLexeme(m.grammar,lex.value)):null;let visible=0;for(const [id,card] of cards){const a=m.articulations.get(id);card.hidden=!!((source.value&&a.fuenteId!==source.value)||(ids&&!a.miembros.some(x=>ids.has(x.proposicionId))));if(!card.hidden)visible++;}count.textContent=`${visible}/${cards.size} articulaciones recuperadas`;}
 function choose(id){lex.value=id;filter();}
 source.addEventListener('change',filter);lex.addEventListener('change',filter);
 for(const a of m.articulations.values()){
  const card=n('article',null,'lab-card'),s=m.sources.get(a.fuenteId);cards.set(a.id,card);panel.append(card);
  card.append(n('p',`${kinds[a.tipo]} · ${s.autor} · ${a.id}`,'hint'),n('h2',a.titulo),n('p',a.alcance),n('p',s.referencia,'hint'));
  const members=n('section');members.append(n('h3','Proposiciones y funciones locales'));
  for(const member of a.miembros){const rec=m.props.get(member.proposicionId),p=rec.p;const d=detail(members,`${roleLabels[member.rol]} · ${describe(p)}`);d.append(n('p',`${p.id} · ${p.forma.modalidad} · ${rec.revision||(rec.original?'reutilizada de 3a-r2':'propuesta de 3b')}`,'hint'),n('p',p.forma.alcance),n('p',p.limite),phraseTree(m.grammar,p.forma.sujetoId,'Sujeto',choose),phraseTree(m.grammar,p.forma.predicadoId,'Predicado',choose));
   if(p.forma.paraleloId)d.append(phraseTree(m.grammar,p.forma.paraleloId,'Segundo miembro',choose));
   const support=detail(d,'Fundamento y procedencia');for(const e of rec.supports){if(e.bibliografico){support.append(n('p',`${s.autor} · ${s.titulo} · ${e.localizador}`));continue;}const q=detail(support,`EN I.7 · ${e.sub.id} · momento ${e.moment.id}`);q.append(n('p',e.passage.es));const gr=n('p',e.passage.gr);gr.lang='grc';q.append(gr,n('p','Ancla: '+e.evidence.gr_ancla,'hint'));}
   const other=m.uses.get(p.id).filter(x=>x.articulacionId!==a.id);if(other.length){const reused=detail(d,'Otros usos de esta proposición');for(const u of other)reused.append(n('p',`${m.articulations.get(u.articulacionId).titulo} — ${roleLabels[u.rol]}`));}
  }card.append(members);
  const edges=n('section');edges.append(n('h3','Nexos'));if(a.pendiente)edges.append(n('p',a.pendiente));for(const e of a.nexos){const item=n('div',null,'lab-card');item.append(n('strong',edgeLabels[e.tipo]));const ul=n('ul');for(const id of e.desde)ul.append(n('li',describe(m.props.get(id).p)));item.append(ul,n('p',e.desde.length>1?'↓ Las premisas anteriores se toman conjuntamente':'↓ '+edgeLabels[e.tipo]),n('p',describe(m.props.get(e.hacia).p)),n('p',e.justificacion,'hint'));edges.append(item);}card.append(edges,n('p','Límite: '+a.limite,'hint'));
 }
 filter();
 const q=n('section',null,'lab-card');q.append(n('h2','Preguntas abiertas para la comparación'),n('p','¿La determinación de la actividad característica proporciona por sí misma su criterio de excelencia? ¿En qué sentido se distingue la potencia definitoria de su primera y segunda consumación? ¿Qué diferencia hay entre las lecturas A y B del §27?'),n('p','Son preguntas de investigación, no conclusiones del sistema. La ficha comparativa integra las lecturas y abre un horizonte de interrogación.'));const next=n('a','Continuar: Ficha comparativa · argumento del érgon');next.href='#/lab/ficha-ergon';q.append(next);panel.append(q);
}
export async function loadArgumentPilot(signal){
 const [base,extension]=await Promise.all([loadPropositionPilot(signal),fetchLabJSON('/lab/articulaciones-ergon-piloto.json',signal)]);
 signal?.throwIfAborted();
 const m=buildArgumentPilot({base,extension,documentary:base.documentary,anchorMatches:containsAnchor});
 return {m,base};
}
export function createLabArgumentView(){
 const el=n('div',null,'view-lab scrollable has-scroll'),panel=n('section'),status=n('p','Comprobando catálogo, proposiciones y revisión…','hint');status.setAttribute('role','status');el.append(n('h1','Argumentos y explicaciones · érgon humano'),status,panel);panel.hidden=true;
 const controller=new AbortController();const live=()=>!controller.signal.aborted;
 const ready=Promise.resolve().then(async()=>{if(!live())return;const {m}=await loadArgumentPilot(controller.signal);if(!live())return;render(panel,m);if(!live())return;panel.hidden=false;status.textContent=`Revisión comprobada: ${m.revision} · propuestas locales · solo lectura`;}).catch(e=>{if(!live())return;panel.replaceChildren();panel.hidden=true;status.textContent='Piloto bloqueado: '+e.message;status.setAttribute('role','alert');});
 return {el,ready,destroy(){controller.abort();panel.replaceChildren();}};
}
