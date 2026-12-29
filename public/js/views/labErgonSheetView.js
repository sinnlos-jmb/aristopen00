import {estudio,papelesE,preguntasE} from '../lab/ergonEstudio.js';
import {loadStructure} from '../lab/bookContext.js';
import {fetchLabJSON} from '../lab/revisionI0727.js';
import {loadArgumentPilot} from './labArgumentView.js';
import {phraseTree} from './labPropositionView.js';
import {buildErgonSheet,projectErgonSheet,revealErgonNode,checkErgonAnswer,describeProposition} from '../lab/ergonComparativeSheet.js';
import {mountSheetNetwork} from '../lab/educationSheetNetworkView.js';
import {mountErgonCypher} from '../lab/ergonCypherView.js';
const styles=[
 {selector:'node[kind = "articulacion"]',style:{'background-color':'#dceee4','border-color':'#477d69'}},
 {selector:'node[kind = "proposicion"]',style:{'background-color':'#f1e9d9','border-color':'#a48a57','font-size':11}},
 {selector:'node[kind = "nucleo"]',style:{'background-color':'#e4e8ec','border-color':'#6a7a87'}},
 {selector:'node[kind = "nexo"]',style:{shape:'round-rectangle',width:145,height:46,'background-color':'#ece1f3','border-color':'#9971c5','text-max-width':130,'font-size':11}},
 {selector:'edge[kind = "estructura"]',style:{'line-style':'dashed','target-arrow-shape':'none','line-color':'#7898c7'}},
 {selector:'edge[kind = "entrada"],edge[kind = "salida"]',style:{'line-color':'#8267a2','target-arrow-color':'#8267a2','line-style':'solid'}}
];
const add=(p,tag,text,cls)=>{const el=p.ownerDocument.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;p.append(el);return el;};
const button=(p,label,fn)=>{const b=add(p,'button',label);b.type='button';b.addEventListener('click',fn);return b;};
const detail=(p,label)=>{const d=add(p,'details');add(d,'summary',label);return d;};
const link=(p,label,href)=>{const a=add(p,'a',label);a.href=href;return a;};
const roleLabels={...papelesE,contexto:'Contexto',determinacion:'Determinación',explanandum:'Lo que se aclara',antecedente:'Antecedente condicional',resultado_textual:'Resultado textual',base_inductiva:'Base inductiva',generalizacion:'Generalización',premisa:'Premisa',conclusion:'Conclusión'};
const kindLabels={reconstruccion_parcial:'Lectura propuesta · apoyo parcial',argumento:'Argumento propuesto',explicacion:'Explicación (no inferencia)',argumento_abierto:'Argumento abierto (sin nexo inferencial)'};
function mount(panel,net){
 const m=net.argument,root=net.sheets.get(net.root),state={expanded:new Set([net.root]),selected:net.root,semantic:true},answers=new Map(),notes=new Map();
 const nav=add(panel,'nav',null,'tools');nav.setAttribute('aria-label','Secciones de la ficha');const body=add(panel,'div');
 let graph=null,playground=null,disposed=false;const tabs=new Map(),querySession={scope:'catalogo',history:[]};
 const source=id=>id==='fuente.en'?'Nuestra reconstrucción de EN I.7':m.sources.get(id)?.autor||'Nuestra comparación';
 function refs(parent,ids){const bar=add(parent,'div',null,'tools');for(const id of ids){const item=net.nodes.get(id);button(bar,'Ver '+(item.kind==='proposicion'?id:item.label),()=>show('red',id));}}
 function sheetBody(parent,f){add(parent,'h3',f.titulo);add(parent,'p',source(f.fuenteId),'small');if(f.fuenteId)add(parent,'p',m.sources.get(f.fuenteId).referencia,'small');add(parent,'p',f.interpretacion);add(parent,'p','Límite: '+f.limite,'pending');if(f.articulaciones.length||f.nucleos.length)refs(parent,[...f.articulaciones,...f.nucleos.map(id=>'nucleo:'+id)]);}
 function reading(){add(body,'p',root.interpretacion);add(body,'p',root.limite,'pending');add(body,'p',`${net.sheets.size} fichas locales · ${m.articulations.size} articulaciones · ${m.props.size} proposiciones · ${m.estudio?4:2} núcleos de referencia.`,'small');
  estudio(body,net,show);
  for(const id of root.subfichas){const s=add(body,'section',null,'panel');sheetBody(s,net.sheets.get(id));button(s,'Explorar subficha en la red',()=>show('red',id));}
  add(body,'h2','Comparación hermenéutica');add(body,'p','Las siguientes observaciones son nuestras. Sus referencias permiten contrastarlas; no crean equivalencias ni aristas filosóficas entre las voces.');
  for(const c of net.comparisons){const p=add(body,'section',null,'panel');add(p,'h3',c.titulo);add(p,'p',c.texto);refs(p,c.referencias);}
  const b=add(body,'p');link(b,'Explorar todas las proposiciones y articulaciones en el instrumento anterior','#/lab/argumentos-ergon');
 }
 function inspect(parent,n){const r=n.record;add(parent,'p',n.id,'small');
  if(n.kind==='ficha'){add(parent,'p',source(r.fuenteId),'small');add(parent,'p',r.interpretacion);add(parent,'p','Límite: '+r.limite,'pending');return;}
  if(n.kind==='articulacion'){add(parent,'p',`${source(r.fuenteId)} · ${kindLabels[r.tipo]}`,'small');add(parent,'p',r.alcance);if(r.pendiente)add(parent,'p',r.pendiente,'pending');add(parent,'p','Límite: '+r.limite);const ul=add(parent,'ul');for(const x of r.miembros)add(ul,'li',`${roleLabels[x.rol]}: ${describeProposition(m.props.get(x.proposicionId).p)}`);return;}
  if(n.kind==='nexo'){const a=m.articulations.get(n.articulationId);add(parent,'p',source(a.fuenteId),'small');add(parent,'p',r.justificacion);add(parent,'h3',r.desde.length>1?'Orígenes conjuntos':'Origen');for(const id of r.desde)add(parent,'p',describeProposition(m.props.get(id).p));add(parent,'h3','Destino');add(parent,'p',describeProposition(m.props.get(r.hacia).p));add(parent,'p','Tipo: '+r.tipo+' · propuesto, no validado como prueba formal.','small');return;}
  if(n.kind==='nucleo'){add(parent,'p','Referencia al catálogo semántico existente · '+r.estado,'small');add(parent,'p',r.formulacion);add(parent,'p',r.limite);for(const e of r.evidencias||[]){const p=detail(parent,`EN I · §${e.parrafo_local} · ${e.subunidad}`),passage=net.base.documentary.passages.get(e.subunidad);if(passage){add(p,'p',passage.es);const gr=add(p,'p',passage.gr);gr.lang='grc';}add(p,'p',e.gr_ancla,'small');}return;}
  const p=r.p;add(parent,'p',source(r.sourceId)+' · '+p.forma.modalidad,'small');add(parent,'p',describeProposition(p));add(parent,'p',p.forma.alcance);add(parent,'p',p.limite);
  const lexInfo=add(parent,'p','Seleccioná una ocurrencia para consultar su identidad léxica.','small');lexInfo.setAttribute('role','status');const choose=id=>{const l=m.grammar.lex.get(id);if(l)lexInfo.textContent=`${l.lema} · ${l.id} · ${l.idioma} · ${l.categoria}`;};
  parent.append(phraseTree(m.grammar,p.forma.sujetoId,'Sujeto',choose),phraseTree(m.grammar,p.forma.predicadoId,'Predicado',choose));
  if(p.forma.paraleloId)parent.append(phraseTree(m.grammar,p.forma.paraleloId,'Segundo miembro',choose));
  const sup=detail(parent,'Fundamento y procedencia');for(const e of r.supports){if(e.bibliografico){const s=m.sources.get(r.sourceId);add(sup,'p',`${s.autor} · ${s.titulo} · ${e.localizador}`);continue;}const d=detail(sup,`EN I.7 · ${e.sub.id} · momento ${e.moment.id}`);add(d,'p',e.passage.es);const gr=add(d,'p',e.passage.gr);gr.lang='grc';add(d,'p','Ancla: '+e.evidence.gr_ancla,'small');}
  const uses=detail(parent,'Usos de esta misma proposición');for(const u of m.uses.get(p.id)||[])add(uses,'p',`${m.articulations.get(u.articulacionId).titulo} · ${roleLabels[u.rol]}`);
 }
 function examination(){add(body,'h2','Mini-enigmas de comprensión');add(body,'p','Preguntas de respuesta unívoca acerca de la ficha y sus reconstrucciones. La devolución es local y no certifica comprensión filosófica.');
  const count=add(body,'p',null,'small');count.setAttribute('role','status');function refreshCount(){const n=net.exams.filter(q=>checkErgonAnswer(net,q.id,answers.get(q.id))?.correct).length;count.textContent=`${answers.size}/${net.exams.length} respondidas · ${n} coincidencias con la guía.`;}refreshCount();
  for(const q of net.exams){const box=add(body,'section',null,'panel');add(box,'h3',q.pregunta);const controls=add(box,'div',null,'tools'),feedback=add(box,'p');feedback.setAttribute('role','status');const btns=new Map();
   function paint(){const id=answers.get(q.id),r=checkErgonAnswer(net,q.id,id);for(const [key,b] of btns)b.setAttribute('aria-pressed',String(id===key));feedback.textContent=r?(r.correct?'Coincide con la guía. ':'Revisá esta distinción. ')+r.explanation:'Elegí una opción.';refreshCount();}
   for(const o of q.opciones)btns.set(o.id,button(controls,o.texto,()=>{answers.set(q.id,o.id);paint();}));paint();refs(box,q.referencias);
  }button(body,'Reiniciar examinación',()=>{answers.clear();show('examen');});
 }
 function horizon(){add(body,'h2','Horizonte de interrogación');add(body,'p','Los interrogantes son propuestas abiertas, no respuestas certificadas. Sus referencias delimitan el suelo de la pregunta, no relaciones inferenciales adicionales.');
  const qs=preguntasE(net);
  if(qs.length)add(body,'h3','Ficha textual · Doce preguntas y un enigma complementario');
  const extra=net.horizons.filter(x=>!qs.some(h=>h.id===x.id));
  for(const q of [...qs,...extra]){const box=add(body,'section',null,'panel');add(box,'p',q.tipo==='enigma_abierto'?'Enigma abierto':'Interrogante abierto','eyebrow');add(box,'h3',q.pregunta);add(box,'p',q.suelo||q.eje);if(q.limite)add(box,'p',q.limite,'pending');
  if(q.suelo)refs(box,q.referencias);else{add(box,'p',q.referencias.join(' · '),'small');if(net.nodes.has('nucleo:'+q.desde))refs(box,['nucleo:'+q.desde])}const label=add(box,'label','Mi elaboración provisional (solo mientras permanezca montada la ficha)');const area=add(label,'textarea');area.value=notes.get(q.id)||'';area.addEventListener('input',()=>notes.set(q.id,area.value));}
 }
 function show(tab,target){if(disposed)return;graph?.destroy();graph=null;playground?.destroy();playground=null;body.replaceChildren();for(const [id,b] of tabs)b.setAttribute('aria-current',String(id===tab));
  if(tab==='ficha')reading();else if(tab==='examen')examination();else if(tab==='horizonte')horizon();else if(tab==='cypher')playground=mountErgonCypher(body,net,state,querySession,{reveal:id=>show('red',id)});else{if(target){revealErgonNode(net,state,target);if(net.branches.has(target))state.expanded.add(target);}button(body,'Cypher · consultar esta red',()=>{querySession.scope='visible';show('cypher');});graph=mountSheetNetwork(body,net,state,{inspect,project:projectErgonSheet,labels:{title:'Red de fichas · érgon humano',description:'Desplegá fichas y articulaciones. Una proposición compartida conserva su identidad. Los nexos se muestran como nodos intermedios; dos entradas conjuntas no son inferencias independientes.',expand:'Expandir subfichas',semantic:'Mostrar nexos dirigidos',canvas:'Grafo de fichas, articulaciones, proposiciones y nexos',legend:'Azul: ficha · verde: articulación · ocre: proposición · gris: núcleo existente · violeta: nexo. Discontinua: pertenencia o uso; continua: entrada y salida de un nexo. No se crean relaciones entre las voces ni inferencias para la reconstrucción abierta.'},extraStyles:styles});const box=body.querySelector('.sheet-network-canvas');if(box)box.style.minHeight='min(52vh, 420px)';}
 }
 for(const [id,label] of [['ficha','Ficha comparativa'],['red','Red de fichas'],['cypher','Cypher'],['examen','Examinación'],['horizonte','Interrogantes']])tabs.set(id,button(nav,label,()=>show(id)));
 show('ficha');return {destroy(){disposed=true;graph?.destroy();graph=null;playground?.destroy();playground=null;notes.clear();answers.clear();querySession.history=[];}};
}
export function createLabErgonSheetView(){
 const el=document.createElement('div');el.className='view-lab scrollable has-scroll education-integrated';const content=add(el,'div',null,'ei-content');add(content,'p','M2.7a.5 · propuesta editorial · solo lectura','eyebrow');add(content,'h1','Ficha comparativa · argumento del érgon');const status=add(content,'p','Comprobando catálogo y revisión…','status');status.setAttribute('role','status');const panel=add(content,'section');panel.hidden=true;
 const controller=new AbortController();const live=()=>!controller.signal.aborted;let mounted=null;
 const ready=Promise.resolve().then(async()=>{if(!live())return;const [{m,base},data]=await Promise.all([loadArgumentPilot(controller.signal),fetchLabJSON('/lab/ficha-ergon-comparativa.json',controller.signal)]);if(!live())return;try{base.structure=await loadStructure(base.corpus.lectura,controller.signal);}
 catch(e){if(!live())return;base.structureError=e.message;}
 if(!live())return;
 const net=buildErgonSheet({data,argument:m,base});mounted=mount(panel,net);panel.hidden=false;status.textContent=`Revisión comprobada: ${m.revision} · sin escrituras`;}).catch(error=>{if(!live())return;mounted?.destroy();mounted=null;panel.replaceChildren();panel.hidden=true;status.textContent='Ficha bloqueada: '+error.message;status.setAttribute('role','alert');});
 return {el,ready,destroy(){if(!live())return;controller.abort();mounted?.destroy();mounted=null;panel.replaceChildren();}};
}
