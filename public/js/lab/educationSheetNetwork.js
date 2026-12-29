// 22.7b.2 · Red editorial local. La composición no es inferencia.
import {SUMMARY} from './educationIntegrated.js';
export const ROOT='ficha:piloto.educacion-ciudad.v1';
export const SHEETS=Object.freeze([
 {id:'ficha:piloto.educacion-ciudad.naturaleza',title:'Naturaleza y realización',steps:['p3'],children:['ficha:piloto.educacion-ciudad.oyente'],interpretation:'La educación puede mediar entre las capacidades naturales y su realización excelente. No produce necesariamente la felicidad ni identifica disposición con ejercicio. La hipótesis de un llamado indeterminado de la phúsis hacia la areté permanece abierta.'},
 {id:'ficha:piloto.educacion-ciudad.deseo',title:'Formación del deseo',steps:['p4'],children:['ficha:piloto.educacion-ciudad.oyente'],interpretation:'La formación ética no se reduce a la obediencia exterior: puede transformar la manera de desear. La posibilidad de escuchar a la razón y concordar con ella permite investigar la eficacia de la palabra sin sustituir el ejercicio por la exhortación.'},
 {id:'ficha:piloto.educacion-ciudad.legislacion',title:'Educación y legislación',steps:['p1','p5'],children:[],interpretation:'La política procura el bien humano en la escala de la ciudad y se ocupa de formar ciudadanos. Pensar los bienes públicos como érgon de la pólis es una elaboración nuestra que requiere articulación propia; obedecer la ley no equivale necesariamente a ser bueno.'},
 {id:'ficha:piloto.educacion-ciudad.oyente',title:'Formación del oyente',steps:['p2'],children:[],interpretation:'La buena formación y la experiencia disponen al oyente para reconocer inicialmente lo noble y lo justo. Partir del hecho suficientemente manifiesto no elimina la investigación del porqué. Esta comprensión puede intervenir en el examen de la realización humana y de la educación del deseo.'}
].map(s=>Object.freeze({...s,steps:Object.freeze(s.steps),children:Object.freeze(s.children)})));
const require=(ok,msg)=>{if(!ok)throw Error(msg)};
const key=(...parts)=>JSON.stringify(parts);
export const nucleusId=id=>`nucleo:${id}`;
export const manifestationId=(id,local)=>`manifestacion:${key(id,local)}`;
export function buildSheetNetwork(m,labels={},definitions=SHEETS){
 const nodes=new Map(),edges=new Map(),branches=new Map();
 const add=n=>{require(n.id&&!nodes.has(n.id),'Identidad repetida: '+n.id);nodes.set(n.id,n);};
 const link=(kind,source,target,label,extra={})=>{
  const id=key(kind,source,target,extra.identity??'');require(nodes.has(source)&&nodes.has(target)&&!edges.has(id),'Relación inválida: '+id);
  const e={...extra,id,kind,source,target,label};edges.set(id,e);
  if(['composicion','uso','manifestacion'].includes(kind)){if(!branches.has(source))branches.set(source,[]);branches.get(source).push(e);}
 };
 const steps=new Map(m.steps.map(s=>[s.step.id,s]));require(steps.size===m.steps.length,'Pasos ambiguos.');
 const owned=new Set();
 add({id:ROOT,kind:'ficha',label:m.faq.pregunta,interpretation:SUMMARY,steps:[...steps.keys()],root:true});
 for(const s of definitions){require(s.id.startsWith('ficha:')&&s.title&&s.interpretation&&s.steps.length&&Array.isArray(s.children),'Subficha incompleta.');for(const id of s.steps){require(steps.has(id)&&!owned.has(id),'Paso no resuelto o repetido: '+id);owned.add(id);}add({id:s.id,kind:'ficha',label:s.title,interpretation:m.deseo?.id===s.id?m.deseo.interpretacion:s.interpretation,steps:[...s.steps],root:false});}
 require(owned.size===steps.size,'Hay pasos sin subficha.');
 for(const id of m.usedNuclei){const n=m.check.nodes.get(id);require(n&&n.id===id,'Núcleo no resuelto: '+id);add({id:nucleusId(id),kind:'nucleo',label:labels[id]||id,record:n});for(const v of n.manifestaciones){const c=m.check.concepts.get(v.concepto);require(c,'Concepto no resuelto: '+v.concepto);add({id:manifestationId(id,v.id),kind:'manifestacion',label:`${c.label} · ${v.id}`,record:v,nucleus:n,concept:c});}}
 const childIds=new Set(definitions.flatMap(s=>s.children));
 for(const s of definitions){if(!childIds.has(s.id))link('composicion',ROOT,s.id,'contiene');for(const id of s.children){require(nodes.get(id)?.kind==='ficha'&&id!==ROOT,'Subficha no resuelta: '+id);link('composicion',s.id,id,'contiene',
  s.id.endsWith('.deseo')?{rol:'condición de la escucha',justificacion:'¿Cómo se aprende a escuchar razones si una buena formación ya parece necesaria para escucharlas?'}:{rol:'mediación educativa',justificacion:'La formación inicial permite examinar cómo se ejercen las capacidades naturales.'});}
  const uses=new Map();for(const id of s.steps){const step=steps.get(id);for(const n of step.nuclei){const entry=uses.get(n.id)||[];entry.push({step:id,role:step.antecedent?'antecedente':'referencia'});uses.set(n.id,entry);}}
  for(const [id,roles] of uses)link('uso',s.id,nucleusId(id),roles.every(r=>r.role==='antecedente')?'antecedente':'utiliza',{roles});
 }
 for(const id of m.usedNuclei){const n=m.check.nodes.get(id);for(const v of n.manifestaciones)link('manifestacion',nucleusId(id),manifestationId(id,v.id),'contiene');for(const [i,r] of n.relaciones.entries())link('relacion',manifestationId(id,r.de),manifestationId(id,r.a),r.rel,{record:r,identity:i});}
 for(const t of m.transitions)link('transicion',nucleusId(t.de),nucleusId(t.a),t.tipo,{record:t});
 // Toda la composición debe ser acíclica, incluso ramas no alcanzables desde la raíz.
 const done=new Set(),visiting=new Set();function visit(id){require(!visiting.has(id),'Ciclo de composición: '+id);if(done.has(id))return;visiting.add(id);for(const e of branches.get(id)||[])visit(e.target);visiting.delete(id);done.add(id);}
 for(const id of nodes.keys())visit(id);
 const network={root:ROOT,nodes,edges,branches,steps};
 require(projectSheetNetwork(network,new Set(branches.keys())).nodes.size===nodes.size,'Material fuera de la composición de la ficha.');
 return network;
}
// Visibilidad por alcanzabilidad desde la raíz, no por eliminación de descendientes.
// Una rama cerrada no borra la expansión ni las identidades compartidas.
export function projectSheetNetwork(network,expanded,{semantic=true}={}){
 const nodes=new Set([network.root]),edges=new Set(),queue=[network.root];
 for(let i=0;i<queue.length;i++){const id=queue[i];if(!expanded.has(id))continue;for(const e of network.branches.get(id)||[]){edges.add(e.id);if(!nodes.has(e.target)){nodes.add(e.target);queue.push(e.target);}}}
 if(semantic)for(const e of network.edges.values())if(['relacion','transicion'].includes(e.kind)&&nodes.has(e.source)&&nodes.has(e.target))edges.add(e.id);
 return {nodes,edges};
}
