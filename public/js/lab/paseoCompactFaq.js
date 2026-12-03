// N1-U.22.2 · Rótulos editoriales de presentación; no son nuevas tesis ni aristas del corpus.
import {projectProemioPaths} from './paseoProemioPaths.js';
const labels={
 proemio:['Proemio',{'1094a1-3':'Orientación al bien','1094a18-22':'Fin por sí mismo','1094a26-b3':'Saber rector','1094b7-10':'Bien común'}],
 'faq.etica.intro':['Ética',{'1094a3-6':'Actividad y obra','1095a2-6':'Experiencia práctica','1098b31-1099a3':'Ejercicio efectivo','1095b4-8':'Punto de partida','1094b7-10':'Dimensión política','1099a29-31':'Mejores actividades'}],
 'faq.agathon.pros_hen':['Sentidos del bien',{'1096a11-13':'Crítica del universal','1096a23-29':'Categorías del bien','1096b26-31':'Alternativas abiertas','1099a29-31':'Mejores actividades'}],
 'faq.lab.felicidad':['Felicidad',{'1095a17-20':'Acuerdo nominal','1095a20-26':'Opiniones diversas','1097a34-b6':'Fin por sí mismo','1097b20-21':'Completitud y autosuficiencia','1098a16-18':'Actividad y virtud','1100a3-5':'Vida entera'}],
 'faq.lab.ergon':['Función propia',{'1097b22-25':'Precisar el bien','1097b25-28':'Oficios','1097b33-1098a3':'Nutrición y sensación','1098a3-5':'Vida según lógos','1098a8-12':'Buen citarista','1098a16-18':'Bien humano'}],
 'faq.lab.alma':['Partes del alma',{'1102a5-7':'Estudiar el alma','1102a26-28':'Racional e irracional','1102a32-1102b2':'Nutrición','1102b14-18':'Conflicto del deseo','1102b28-31':'Escuchar la razón','1103a1-3':'Participación en lógos'}],
 'faq.lab.virtudes':['Virtudes',{'1102a13-18':'Virtud del alma','1102b13-14':'Dimensión desiderativa','1102b33-1103a1':'Persuasión','1103a1-3':'Dos modos de lógos','1103a3-7':'Clases de virtudes','1103a7-10':'Carácter y elogio'}],
};
const transitionLabels={
 'faq.etica.intro':['Del fin al agente','Posesión y ejercicio','Principios del aprendizaje','Dimensión política','Hacia la felicidad'],
 'faq.agathon.pros_hen':['Pluralidad de sentidos','Pregunta por la unidad','Hacia el bien humano'],
 'faq.lab.felicidad':['Del nombre al sentido','Precisar el fin','Añade autosuficiencia','Determina la actividad','Exige vida entera'],
 'faq.lab.ergon':['Busca función propia','Abre la investigación','Busca lo específico','Pregunta por excelencia','Determina el bien'],
 'faq.lab.alma':['Delimita el examen','Distingue funciones','Examina el deseo','Distingue participación','Dos modos de lógos'],
 'faq.lab.virtudes':['Del cuerpo al alma','Examina los deseos','Distingue modos','Clasifica virtudes','Abre la investigación'],
};
const arr=x=>Array.isArray(x)?x:[];
const clean=x=>typeof x==='string'&&!!x.trim();
// Solo se toman comentarios de pasos/apoyos existentes, sin cortar frases ni generar resúmenes.
export function compactFaq(f,bridge,supports,{proemioRelations=null,revision=null}={}){
 if(!Object.hasOwn(labels,f.id))return null;
 const [label,bySub]=labels[f.id],parts=[];
 for(const {sub,unit} of supports){
  if(!Object.hasOwn(bySub,sub))continue;
  const step=arr(f.pasos).find(p=>p.sub_id===sub);
  const support=[...arr(f.apoyos),...arr(bridge?.apoyos)].find(p=>p.sub_id===sub);
  const text=clean(step?.comentario)?step.comentario: support?.explicacion;
  if(!clean(text))continue;
  parts.push({label:bySub[sub],sub,unit,stepId:step?.id??null,text,role:support?.rol??'',origin:step?.id?'comentario del paso editorial':'explicación del apoyo editorial'});
 }
 const transitions=[];const steps=arr(f.pasos),texts=arr(f.transiciones),names=transitionLabels[f.id]||[];
 if(texts.length===steps.length-1&&names.length===texts.length)for(let i=0;i<texts.length;i++){
  const from=parts.find(p=>p.stepId===steps[i].id&&p.sub===steps[i].sub_id),to=parts.find(p=>p.stepId===steps[i+1].id&&p.sub===steps[i+1].sub_id);
  if(from&&to&&clean(texts[i]))transitions.push({from:from.sub,to:to.sub,label:names[i],text:texts[i]});
 }
 if(f.id==='proemio')transitions.push(...projectProemioPaths(parts,proemioRelations,revision));
 return {label,parts,transitions};
}
// Capa separada del modelo de exploración: no participa de selección IA, evaluación ni Cypher.
export function createCompactFaqLayer(exploration){
 const items=new Map(),branches=new Map(),sequences=new Map();
 for(const parent of exploration?.nodes?.values()||[]){
  if(parent.kind!=='ficha'||!parent.compact?.parts?.length)continue;
  const list=[];
  for(const part of parent.compact.parts){
   const id=`visual-faq:${parent.id}:${part.sub}`,edgeId=`visual-faq-edge:${parent.id}:${part.sub}`;
   if(items.has(id)||items.has(edgeId)||exploration.nodes.has(id)||exploration.edges.has(id)||exploration.nodes.has(edgeId)||exploration.edges.has(edgeId))continue;
   const child={...part,id,parentId:parent.id,kind:'faq-parte',url:parent.url,state:parent.state};
   const edge={id:edgeId,source:parent.id,target:id,kind:'faq-visual',label:'',parentId:parent.id,sub:part.sub};
   items.set(id,child);items.set(edgeId,edge);list.push({id,edgeId});
  }
  if(list.length)branches.set(parent.id,list);
  const links=[];for(const t of parent.compact.transitions||[]){const from=list.find(x=>items.get(x.id).sub===t.from),to=list.find(x=>items.get(x.id).sub===t.to);if(!from||!to||from===to)continue;
   const id=`visual-faq-sequence:${parent.id}:${t.from}:${t.to}`;
   if(items.has(id)||exploration.nodes.has(id)||exploration.edges.has(id))continue;
   items.set(id,{id,kind:'faq-secuencia',parentId:parent.id,source:from.id,target:to.id,label:t.label,text:t.text,...(Array.isArray(t.path)?{path:t.path,sourceFile:t.source,revision:t.revision}:{})});links.push(id);
  }if(links.length)sequences.set(parent.id,links);
 }
 return {items,branches,sequences};
}
export function visibleCompactFaqs(base,layer,opened){
 const nodes=new Set(base.nodes),edges=new Set(base.edges);
 for(const parent of opened){
  if(!base.nodes.has(parent))continue;
  const children=layer.branches.get(parent)||[],links=layer.sequences?.get(parent)||[];
  // Una entrada por componente conectado. Si no hay secuencia, cada apoyo es independiente.
  const neighbors=new Map(children.map(c=>[c.id,new Set()])),incoming=new Set();
  for(const id of links){const e=layer.items.get(id);if(!neighbors.has(e?.source)||!neighbors.has(e?.target))continue;neighbors.get(e.source).add(e.target);neighbors.get(e.target).add(e.source);incoming.add(e.target);edges.add(id);}
  const visited=new Set();
  for(const child of children){nodes.add(child.id);if(visited.has(child.id))continue;const queue=[child.id];visited.add(child.id);for(let i=0;i<queue.length;i++)for(const id of neighbors.get(queue[i]))if(!visited.has(id)){visited.add(id);queue.push(id);}
   const entry=children.find(c=>queue.includes(c.id)&&!incoming.has(c.id))||child;edges.add(entry.edgeId);
  }
 }
 return {nodes,edges};
}
export function toggleCompactFaq(layer,opened,id,visible){
 if(!visible.nodes.has(id)||!layer.branches.has(id))return false;
 if(opened.has(id))opened.delete(id);else opened.add(id);
 return true;
}
export function compactGraphLabel(item){return item?.compact?.label||(item?.kind==='faq-parte'&&/^p\d+$/.test(item.stepId||'')?item.stepId.slice(1)+'. '+item.label:item?.kind==='faq-visual'?'Apoyo editorial':item?.label||'');}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function compactFaqControls(item,layer,opened){
 const parts=layer.branches.get(item.id);if(!parts?.length)return '';
 const active=opened.has(item.id);
 return `<button type="button" data-faq-expand="${esc(item.id)}" aria-expanded="${active}">${active?'− Colapsar':'+ Desplegar'} subnodos (${parts.length})</button>`;
}
export function compactFaqDetail(item,items){
 if(item.kind==='faq-secuencia'&&Array.isArray(item.path))return '<h3>'+esc(item.label)+'</h3><p>'+esc(items.get(item.source)?.label)+' → '+esc(items.get(item.target)?.label)+'</p><p>'+esc(item.text)+'</p><ol>'+item.path.map(r=>'<li><strong>'+esc(r.nombre)+'</strong> · '+esc(r.de)+' → '+esc(r.a)+'<p>'+esc(r.fundamento)+'</p><small>'+esc(r.id)+' · '+esc(r.tipo)+' · '+esc(r.estado)+'</small></li>').join('')+'</ol><p class="paseo-note">Fuente: '+esc(item.sourceFile)+' · revisión '+esc(item.revision)+'</p><button type="button" data-graph-item="'+esc(item.source)+'">Origen</button> <button type="button" data-graph-item="'+esc(item.target)+'">Destino</button>';
 if(item.kind==='faq-secuencia')return `<h3>${esc(item.label)}</h3><p>${esc(items.get(item.source)?.label)} → ${esc(items.get(item.target)?.label)}</p><p>${esc(item.text)}</p><p class="paseo-note">Transición editorial del recorrido explicativo. No equivale a una inferencia demostrada.</p><button type="button" data-graph-item="${esc(item.source)}">Origen</button> <button type="button" data-graph-item="${esc(item.target)}">Destino</button>`;
 if(item.kind==='faq-visual')return `<h3>Apoyo editorial</h3><p>${esc(items.get(item.source)?.label)} · ${esc(item.sub)}</p><p>Enlace de presentación a un apoyo registrado; no es una nueva relación filosófica ni una inferencia.</p><button type="button" data-graph-item="${esc(item.target)}">Leer ficha breve</button>`;
 if(item.kind!=='faq-parte')return '';
 return `<h3>${esc(item.label)}</h3><p>${esc(item.text)}</p><p class="paseo-note">${esc(item.origin)} · ${esc(item.state)} · ${esc(item.role)}</p><p>EN I · ${esc(item.sub)}${item.stepId?' · Paso '+esc(item.stepId):''}</p><button type="button" data-graph-item="${esc(item.parentId)}">Volver a la FAQ</button> <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Abrir ficha completa y leer griego y castellano ↗</a><p class="paseo-note">En la ficha completa, seleccioná el paso o apoyo indicado para consultar el texto original.</p>`;
}
