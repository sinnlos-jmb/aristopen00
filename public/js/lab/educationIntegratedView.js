import {montarNotas} from './notasLaterales.js';
import {mostrarFicha,lecturas} from './formacionDeseo.js';
import {loadStructure} from './bookContext.js';
import {EDUCATION_PILOT} from '../bot/educationPilotData.js';
import {fetchLabJSON,loadLabCorpus} from './labCorpus.js';
import {buildTagTrees} from './tagTreesGraph.js';
import {inspectNuclei} from './semanticNuclei.js';
import {inspectSemanticContract,inspectProposedSenses} from './semanticContract.js';
import {inspectHorizons} from './semanticHorizon.js';
import {semanticHashStatus} from './semanticDialogueReadiness.js';
import {buildLibrary,passageText} from '../reader/text.js';
import {LABELS} from './thematicRoutes.js';
import {buildIntegratedEducation,SUMMARY} from './educationIntegrated.js';
import {buildSheetNetwork,ROOT} from './educationSheetNetwork.js';
import {mountEducationCypher} from './educationCypher.js';
import {mountSheetNetwork} from './educationSheetNetworkView.js';
import {createEducationView} from './educationIntegratedLifecycle.js';
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;};
const add=(p,tag,text,cls)=>{const x=el(tag,text,cls);p.append(x);return x;};
const detail=(p,title,cls)=>{const d=add(p,'details',null,cls);add(d,'summary',title);return d;};
const button=(p,label,fn)=>{const b=add(p,'button',label);b.type='button';b.addEventListener('click',fn);return b;};
const label=(m,id)=>m.check.concepts.get(id)?.label||id;
function note(p,n){const d=detail(p,n.titulo);add(d,'p',n.ref,'small');add(d,'p',n.texto);add(d,'p','Nota editorial preliminar; las fuentes externas no han sido cotejadas en este experimento.','small');}
function support(p,s,book,library){const d=detail(p,`${s.sub.id} · ${s.sub.titulo||s.unit}`);add(d,'p',`Unidad: ${s.unit}`,'small');const passage=library.passages[s.sub.id];for(const lang of ['es','gr']){const t=passage&&passageText(book,passage,lang);const q=add(d,'p',t||'Ancla exacta no localizada; no se sustituye por otro texto.');q.lang=lang==='gr'?'grc':'es';}}
function nucleus(p,m,n){const d=detail(p,`${n.id} · ${LABELS[n.id]||n.id}`);add(d,'p',`${n.voz} · ${n.estado}`,'small');add(d,'p',n.formulacion);add(d,'h3','Manifestaciones y sentidos');
 for(const v of n.manifestaciones){const c=m.check.concepts.get(v.concepto);const sub=detail(d,`${c.label} · ${v.id}`,'manifest');add(sub,'p',v.determinacion);add(sub,'p',`${v.concepto} · ${v.papel_local} · ${v.expreso?'expreso':'implícito'}`,'small');const sense=c.source?.sentidos?.find(s=>s.id===v.sentido);add(sub,'p',v.sentido?`Sentido registrado: ${sense?.label||v.sentido}${sense?.def?' — '+sense.def:''}`:v.sentido_candidato?`Sentido candidato, no confirmado: ${v.sentido_candidato}`:'Sin sentido individualizado');if(v.justificacion_implicito)add(sub,'p',v.justificacion_implicito);const a=add(sub,'p',v.ancla);a.lang='grc';const e=n.evidencias[v.evidencia];add(sub,'p',`Fundamento: ${e.subunidad} · §${e.parrafo_local}`,'small');}
 add(d,'h3','Aristas dirigidas registradas');for(const r of n.relaciones){const from=n.manifestaciones.find(v=>v.id===r.de),to=n.manifestaciones.find(v=>v.id===r.a);const edge=add(d,'div',null,'edge');add(edge,'strong',`${label(m,from.concepto)} (${from.id})`);add(edge,'span',`— ${lecturas[r.rel]?.[0]||r.rel} →`);add(edge,'strong',`${label(m,to.concepto)} (${to.id})`);add(d,'p',`${r.justificacion} · ${r.voz} / ${r.estado}`,'small');}
 add(d,'h3','Fundamentos documentales');for(const e of n.evidencias){const q=detail(d,`EN I · ${e.subunidad} · §${e.parrafo_local}`);const a=add(q,'p',`Ancla: ${e.gr_ancla}`);a.lang='grc';const para=m.check.paragraphs.get(e.parrafo_local);add(q,'p',para.es);add(q,'p',para.gr).lang='grc';add(q,'p','Párrafo completo de contexto, no una cita limitada al ancla.','small');}add(d,'p',`Límite: ${n.limite}`,'pending');return d;}
function mount(app,{m,book,library}){const shell=add(app,'div',null,'grid');const nav=add(shell,'nav',null,'nav');nav.setAttribute('aria-label','Secciones de la ficha');const panel=add(shell,'article',null,'panel');let active='intro';const tabs=new Map();const drafts=new Map();const revealed=new Set();const network=buildSheetNetwork(m,LABELS),networkState={expanded:new Set([ROOT]),selected:ROOT,semantic:true};let networkView=null;const querySession={};
 function go(id){active=id;render();panel.focus();}panel.tabIndex=-1;
 tabs.set('intro',button(nav,'Ficha condensada',()=>go('intro')));for(const [i,s] of m.steps.entries())tabs.set(s.step.id,button(nav,`${i+1}. ${s.step.titulo}`,()=>go(s.step.id)));tabs.set('network',button(nav,'Red de fichas',()=>go('network')));tabs.set('cypher',button(nav,'Cypher',()=>go('cypher')));tabs.set('axis',button(nav,'Eje · Formación humana',()=>go('axis')));tabs.set('horizon',button(nav,'Horizonte de interrogación',()=>go('horizon')));
 function question(p,h){add(p,'p',h.pregunta);add(p,'p',`${h.id} · ${h.desde} · ${h.referencias.join('; ')} · pendiente`,'small');}
 function render(){networkView?.destroy();networkView=null;panel.replaceChildren();for(const [id,b] of tabs)b.setAttribute('aria-current',String(active===id));
 if(active==='cypher'){
  networkView=mountEducationCypher(panel,network,m,networkState,querySession,()=>go('network'));
  return;
 }
 if(active==='network'){
  button(panel,'Cypher · consultar esta red',()=>{querySession.scope='visible';go('cypher');});
  networkView=mountSheetNetwork(panel,network,networkState,{inspect(parent,n){
 if(n.kind==='ficha'){add(parent,'p',n.root?'Ficha integrada · propuesta editorial':n.id===m.deseo?.id?'Subficha reutilizable · catálogo editorial':'Subficha reutilizable · propuesta editorial local','small');if(n.id===m.deseo?.id)mostrarFicha(parent,m.deseo,m);else add(parent,'p',n.interpretation);add(parent,'p',n.id,'small');for(const id of n.steps){const s=network.steps.get(id);button(add(parent,'p'),`Leer paso · ${s.step.titulo}`,()=>go(id));}}
 else if(n.kind==='nucleo'){nucleus(parent,m,n.record).open=true;}
 else{const v=n.record,c=n.concept;add(parent,'p',v.determinacion);add(parent,'p',`${v.concepto} · ${v.papel_local} · ${v.expreso?'expreso':'implícito'}`,'small');const sense=c.source?.sentidos?.find(s=>s.id===v.sentido);add(parent,'p',v.sentido?`Sentido registrado: ${sense?.label||v.sentido}${sense?.def?' — '+sense.def:''}`:v.sentido_candidato?`Sentido candidato: ${v.sentido_candidato}`:'Sin sentido individualizado');if(v.justificacion_implicito)add(parent,'p',v.justificacion_implicito);const e=n.nucleus.evidencias[v.evidencia];add(parent,'p',`Ancla: ${v.ancla} · ${e.subunidad} · §${e.parrafo_local}`);nucleus(parent,m,n.nucleus);}
 }});return;}
 if(active==='intro'){add(panel,'h2','Interpretación preliminar');add(panel,'p',SUMMARY);add(panel,'p','La ficha moviliza cinco pasos del recorrido local de educación. No sustituye una FAQ publicada ni convierte sus interpretaciones en aristas filosóficas.');add(panel,'p',`FAQ existente: ${m.faq.id}`,'small');if(m.faq.trayecto_curado)add(panel,'p','Existe un trayecto publicado: esta ficha sigue siendo una proyección experimental independiente.','pending');button(panel,'Explorar red de fichas y subfichas',()=>go('network'));for(const s of m.steps)button(add(panel,'p'),s.step.titulo,()=>go(s.step.id));return;}
 if(active==='axis'){add(panel,'h2','Formación humana');add(panel,'p','Vista transversal propuesta, no concepto nuevo ni arista filosófica.');const docs=detail(panel,'Familia documental');for(const s of m.steps){add(docs,'h3',s.step.titulo);for(const x of s.supports)support(docs,x,book,library);}const c=detail(panel,'Familia conceptual');const concepts=new Set();for(const id of m.usedNuclei)for(const v of m.check.nodes.get(id).manifestaciones)concepts.add(v.concepto);for(const id of concepts)add(c,'p',`${label(m,id)} · ${id}`);const r=detail(panel,'Familia relacional');for(const id of m.usedNuclei)nucleus(r,m,m.check.nodes.get(id));const f=detail(panel,'Familia explicativa');button(f,m.faq.pregunta,()=>go('intro'));add(f,'p','Cinco pasos, diez notas laterales y una examinación voluntaria.');button(f,'Explorar subfichas en la red',()=>go('network'));return;}
 if(active==='horizon'){add(panel,'h2','Horizonte de interrogación');add(panel,'p','Aperturas registradas, no respuestas ni aristas nuevas.');for(const h of m.horizons)question(panel,h);add(panel,'h3','Continuaciones de los núcleos');for(const id of m.usedNuclei)add(panel,'p',`${id} · ${m.check.nodes.get(id).pregunta_continuacion}`);add(panel,'h3','Transiciones entre núcleos de esta ficha');for(const t of m.transitions){add(panel,'p',`${t.de} — ${t.tipo} → ${t.a} · ${t.estado}`);add(panel,'p',t.pregunta+' '+t.justificacion,'small');}add(panel,'h3','Esfinge · enigma de la obediencia');add(panel,'p','Apertura editorial voluntaria a partir de los pasos 4 y 5; no se presume que el lector ya los haya comprendido.');note(panel,m.notes[m.enigmaId]);const b=add(panel,'div',null,'tools');button(b,'Volver a Educar el deseo',()=>go('p4'));button(b,'Volver a La tarea del legislador',()=>go('p5'));return;}
 const i=m.steps.findIndex(s=>s.step.id===active),s=m.steps[i],p=s.step;add(panel,'p',`Paso ${i+1} de ${m.steps.length}`,'small');add(panel,'h2',p.titulo);if(p.transicion_entrante)add(panel,'p',p.transicion_entrante,'small');if(p.id==='p4'&&m.deseo){
  for(const t of p.exposicion.split('\n\n'))add(panel,'p',t);
  mostrarFicha(detail(panel,'Formación del deseo · Ficha de estudio'),m.deseo,m);
 }else add(panel,'p',p.exposicion);const docs=detail(panel,'Apoyos textuales · griego y castellano');for(const x of s.supports)support(docs,x,book,library);const sem=detail(panel,s.antecedent?'Articulación semántica · núcleo antecedente':'Articulación semántica · núcleos de referencia');for(const n of s.nuclei)nucleus(sem,m,n);add(sem,'p',`Pendiente de articulación: ${p.pendiente}`,'pending');const notes=detail(panel,'Notas laterales');for(const id of p.notas_laterales)note(notes,m.notes[id]);montarNotas(panel,'paso:'+p.id,{reemplazar:notes});const exam=detail(panel,'Examinar mi comprensión');add(exam,'p',s.exam.question);const ta=add(exam,'textarea');ta.setAttribute('aria-label','Mi reflexión (temporal)');ta.placeholder='Escribí si querés, o reflexioná sin escribir…';ta.value=drafts.get(active)||'';const key=active;ta.addEventListener('input',()=>drafts.set(key,ta.value));add(exam,'p','La respuesta permanece solo en memoria de esta página. No se envía, guarda ni califica.','small');const g=add(exam,'p',s.exam.guide,'guide');g.hidden=!revealed.has(key);const gb=button(exam,g.hidden?'Ver orientación':'Ocultar orientación',()=>{g.hidden=!g.hidden;gb.textContent=g.hidden?'Ver orientación':'Ocultar orientación';if(g.hidden)revealed.delete(key);else revealed.add(key)});const h=detail(panel,'Abrir una nueva pregunta');if(p.id==='p4'&&m.deseo){for(const q of m.preguntasDeseo)question(h,q);}else for(const n of s.nuclei){add(h,'p',`${n.id} · ${n.pregunta_continuacion}`);for(const x of m.horizons.filter(x=>x.desde===n.id))question(h,x);}button(h,'Ver horizonte de interrogación',()=>go('horizon'));const tools=add(panel,'div',null,'tools');if(i>0)button(tools,'← Anterior',()=>go(m.steps[i-1].step.id));if(i<m.steps.length-1)button(tools,'Siguiente →',()=>go(m.steps[i+1].step.id));else button(tools,'Horizonte de interrogación →',()=>go('horizon'));
 }render();return {destroy(){networkView?.destroy();networkView=null;app.replaceChildren();drafts.clear();revealed.clear();}};}
async function loadEducation(signal){
 const [catalog,{lectura,book}]=await Promise.all([fetchLabJSON('/lab/n1u1935e-nucleos-semanticos.json',signal),loadLabCorpus(signal)]);
 const graph=buildTagTrees(lectura);const subs=new Set(lectura.tags.unidades.flatMap(u=>u.subunidades.map(s=>`${u.id}/${s.id}`)));
 const check=inspectNuclei(catalog,graph,book,subs);
 const contractIssues=[...inspectSemanticContract(catalog),...inspectHorizons(catalog),...inspectProposedSenses(catalog,graph).filter(s=>s.estado!=='propuesto')];
 const hashError=semanticHashStatus({pilot:catalog,options:{textHash:lectura.sha256_texto}});
 const m=buildIntegratedEducation({data:EDUCATION_PILOT,catalog,lectura,check,contractIssues,hashError});
 const library=buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB:Object.fromEntries(m.steps.flatMap(s=>s.supports.map(x=>[x.sub.id,x.sub])))});
 try{m.structure=await loadStructure(lectura,signal);}
 catch(e){signal?.throwIfAborted();m.structureError=e.message;}
 return {m,book,library};
}
export function createEducationIntegratedView(){return createEducationView({load:loadEducation,render:mount});}
