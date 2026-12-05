// N1-U.22.4. Itinerario editorial: los enlaces de navegación no son nuevas tesis.
export const ROUTE_VERSION='agora.thematic-route.v1';
export const LABELS=Object.freeze({n01:'Actividad y obra',n02:'Función propia',n03:'Excelencia',n04:'Bien humano',n05:'Posesión y ejercicio',n06:'Fin por sí mismo',n07:'Virtudes',n08:'Virtud y fortuna',n09:'Vida mortal',n10:'Aprendizaje y cultivo',n11:'Naturaleza del asunto',n12:'Razón en ejercicio',n13:'Principios',n14:'Felicidad como principio',n15:'Bien común',n16:'Palabra y deseo'});
export const ENERGEIA=Object.freeze({id:'energeia',title:'Enérgeia · Actividad',question:'¿Cómo llega Aristóteles a comprender el bien humano como actividad?',main:Object.freeze(['n01','n06','n02','n03','n04','n08']),comparison:Object.freeze({from:'n04',to:'n05',label:'Poseer y ejercer',reason:'Lectura comparada: confrontar la definición con el examen posterior de la posesión y el ejercicio. No hay una transición directa n04 → n05 registrada en el catálogo.'}),closing:'¿Por qué la felicidad se comprende desde el ejercicio excelente y no desde la mera posesión, ni desde las vicisitudes de la fortuna?'});
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
export function buildThematicRoute(pilot,check,route=ENERGEIA){
 need(check?.nodes instanceof Map&&check.transitions instanceof Map&&check.paragraphs instanceof Map&&!check.issues?.length,'El catálogo activo contiene incidencias.');
 const checkpoints=[...route.main,route.comparison.to];
 need(new Set(checkpoints).size===checkpoints.length&&route.main.includes(route.comparison.from),'Puntos de paso inválidos.');
 for(const id of checkpoints){const n=check.nodes.get(id);need(n?.evidencias?.length&&n.evidencias.every(e=>{const p=check.paragraphs.get(e.parrafo_local);return typeof p?.es==='string'&&p.es.trim()&&typeof p?.gr==='string'&&p.gr.trim();}),'Falta evidencia bilingüe de '+id);}
 const spine=route.main.slice(1).map((to,i)=>{const from=route.main[i],t=check.transitions.get(`${from}/${to}`);need(t?.de===from&&t.a===to&&t.justificacion,'Falta transición registrada '+from+' → '+to);return t;});
 return {route,checkpoints,spine,nodes:check.nodes,paragraphs:check.paragraphs,transitions:check.transitions,horizons:pilot.horizontes_abiertos||[]};
}
export function startThematic(model){const id=model.route.main[0];return {current:id,anchor:id,history:[{id,kind:'inicio',from:null,anchor:id}]};}
export function thematicChoices(model,state){return [...model.transitions.values()].filter(t=>t.de===state.current&&model.nodes.has(t.a));}
export function moveThematic(model,state,action,id){
 need(state?.history?.length&&model.nodes.has(state.current),'Recorrido inválido.');
 const from=state.current;let kind,anchor=state.anchor;
 if(action==='station'){
  need(model.route.main.includes(id),'Estación desconocida.');
  if(id===from)return state;
  kind='salto_mapa';anchor=id;
 }else if(action==='transition'){
  need(thematicChoices(model,state).some(t=>t.a===id),'Transición no registrada.');
  kind='transicion_registrada';if(model.route.main.includes(id))anchor=id;
 }else if(action==='comparison'){
  need(from===model.route.comparison.from&&id===model.route.comparison.to,'Lectura comparada no disponible.');kind='lectura_comparada';
 }else if(action==='return'){
  need(model.route.main.includes(anchor)&&from!==anchor,'No hay desviación que retomar.');id=anchor;kind='retorno';
 }else throw Error('Acción desconocida.');
 return {current:id,anchor,history:[...state.history,{id,kind,from,anchor}]};
}
export function thematicProgress(model,state){const visited=new Set(state.history.map(h=>h.id));return {visited,covered:model.checkpoints.filter(id=>visited.has(id)),pending:model.checkpoints.filter(id=>!visited.has(id))};}
export function thematicReadings(model,id){
 const n=model.nodes.get(id);need(n,'Núcleo desconocido.');const grouped=new Map();
 for(const e of n.evidencias||[]){const p=model.paragraphs.get(e.parrafo_local);need(p?.es?.trim()&&p?.gr?.trim(),'Falta párrafo bilingüe de '+id);if(!grouped.has(e.parrafo_local))grouped.set(e.parrafo_local,{id:`EN:1:p${e.parrafo_local}`,number:e.parrafo_local,es:p.es,gr:p.gr,evidences:[]});grouped.get(e.parrafo_local).evidences.push(e);}
 return [...grouped.values()];
}
export function exportThematic(model,state,identity){return {schema:ROUTE_VERSION,route:model.route.id,revision:identity.revision,textHash:identity.textHash,catalogRevision:identity.catalogRevision,history:state.history.map(h=>({...h})),visited:thematicProgress(model,state).covered,state:'exploracion_editorial_no_evaluada'};}
