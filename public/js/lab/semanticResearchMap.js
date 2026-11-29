// N1-U.20.4a · Mapa del contexto recuperado. No crea relaciones filosóficas.
import {runSemanticQuery} from './semanticQuery.js';
import {continuationChoices} from './semanticContinuations.js';
import {renderBilingualEvidence} from './evidencePresentation.js';
import {FICHAS_PUBLICAS} from './architecturePublicRoutes.js';

// Etiquetas de presentación ya utilizadas en Articulaciones; el ID es la identidad.
const labels = Object.freeze({n01:'Actividad y obra',n02:'Función humana',n03:'Excelencia',n04:'Bien humano',n05:'Posesión y ejercicio',n06:'Fin por sí mismo',n07:'Disposición elogiable',n08:'Fortuna',n09:'Vida mortal',n10:'Aprendizaje y cultivo',n11:'Lógos: argumento y rigor',n12:'Lógos: razón en ejercicio',n13:'Desde y hacia los principios',n14:'Felicidad como principio',n15:'Bien de la ciudad',n16:'Lógos: palabra y deseo'});
const name=n=>labels[n.id]||n.unidad||n.id;
const slugs=new Map(Object.entries(FICHAS_PUBLICAS).map(([slug,id])=>[id,slug]));

// Reutiliza el índice de apoyos de Recuperación. Las fichas usan sub_id sin unidad:
// solo se admite una coincidencia si el sub_id identifica una única subunidad activa.
// Fallo de fichas no bloquea las consultas semánticas.
export function buildResearchSheetIndex(lectura, files, buildSheetLinks){
  const [f5,f6,f7]=files;
  const unavailable=reason=>({ready:false,reason,bySub:new Map(),units:new Map()});
  if(!lectura?.revision||![f5,f6,f7].every(f=>f?.fuente?.revision===lectura.revision))return unavailable('Las fichas no están disponibles para esta revisión del corpus.');
  if(!Array.isArray(f5.fichas)||!Array.isArray(f6.puentes)||!Array.isArray(f7.fichas))return unavailable('Catálogos de fichas incompletos.');
  if(!Array.isArray(lectura.tags?.unidades))return unavailable('No se pudo comprobar la identidad de las subunidades.');
  const units=new Map();
  for(const u of lectura.tags.unidades)for(const s of u.subunidades||[]){
    if(!units.has(s.id))units.set(s.id,u.id);else units.set(s.id,null);
  }
  try{return {ready:true,reason:'',bySub:buildSheetLinks([f5,f7],f6),units};}
  catch{return unavailable('No se pudo preparar el índice de apoyos editoriales.');}
}

export function researchSheetsForEvidence(evidences,index){
  const found=new Map();
  if(!index?.ready)return [];
  for(const e of evidences){
    if(e.obra!=='EN'||e.libro!==1||index.units.get(e.subunidad)!==e.unidad)continue;
    for(const f of index.bySub.get(e.subunidad)||[]){
      const slug=slugs.get(f.id);if(!slug)continue;
      if(!found.has(f.id))found.set(f.id,{id:f.id,title:f.title,url:`/#/fichas/${slug}`,supports:new Map()});
      found.get(f.id).supports.set(`${e.unidad}/${e.subunidad}`,{unidad:e.unidad,subunidad:e.subunidad});
    }
  }
  return [...found.values()].map(f=>({...f,supports:[...f.supports.values()]}));
}

// Se reconstruye el turno con el mismo control de alcance de 20.3c.
// Solo las transiciones realmente recuperadas aparecen como flechas; ni las
// coincidencias de concepto ni los apoyos compartidos se vuelven aristas.
export function buildResearchMap(data,trace,revision){
  const choices=continuationChoices(data,trace,revision);
  const result=runSemanticQuery(trace.consulta,data.pilot,data.check,data.options);
  const nodes=new Map(choices.map(c=>[c.id,{id:c.id,title:name(c.nucleus),nucleus:c.nucleus,evidences:new Map()}]));
  const edges=new Map();
  for(const row of result.rows){
    for(const e of row.evidencias)nodes.get(row.n.id).evidences.set(e.uid,e);
    if(row.s){
      for(const e of row.evidencias_destino||[])nodes.get(row.s.id).evidences.set(e.uid,e);
      if(row.transicion)edges.set(`${row.n.id}/${row.s.id}`,{from:row.n.id,to:row.s.id,question:row.transicion.pregunta,kind:row.transicion.tipo,voice:row.transicion.voz,state:row.transicion.estado,note:row.nota_editorial?.movimiento||''});
    }
  }
  const visible=[...nodes.values()].map(n=>{
    const evidences=[...n.evidences.values()];
    return {...n,evidences,sheets:researchSheetsForEvidence(evidences,data.sheetIndex)};
  });
  return {nodes:visible,edges:[...edges.values()],sheetsReady:!!data.sheetIndex?.ready,sheetsReason:data.sheetIndex?.reason||'No se pudo consultar el catálogo de fichas.'};
}

export function renderResearchMap(map,esc){
  const names=new Map(map.nodes.map(n=>[n.id,n.title]));
  return `<section class="research-map" aria-label="Mapa de la respuesta"><h4>Explorá esta respuesta</h4><p class="nuc-note">Elegí un núcleo para ver sus pasajes y las fichas con apoyos coincidentes. El mapa representa el contexto recuperado, no una demostración ni el razonamiento interno del modelo.</p>
    <div class="research-map-nodes" role="group" aria-label="Núcleos recuperados">${map.nodes.map((n,i)=>`<button type="button" class="research-map-node" data-map-node="${esc(n.id)}" aria-pressed="${i===0}"><small>${esc(n.id)}</small><strong>${esc(n.title)}</strong><small>${n.evidences.length} anclas</small></button>`).join('')}</div>
    ${map.edges.length?`<div class="research-map-edges" aria-label="Transiciones consultadas">${map.edges.map(e=>`<div class="research-map-edge"><span>${esc(names.get(e.from))}</span><span class="research-map-arrow"><span aria-hidden="true">→</span><small>${esc(e.note||e.kind)} · ${esc(e.state)}</small></span><span>${esc(names.get(e.to))}</span><p>${esc(e.question)} <small>Voz: ${esc(e.voice)} · no deducción</small></p></div>`).join('')}</div>`:'<p class="nuc-note">No se consultaron transiciones entre núcleos; no se dibujan flechas por coaparición.</p>'}
    <div data-map-detail aria-live="polite"></div></section>`;
}

export function renderResearchMapDetail(map,id,check,esc){
  const n=map.nodes.find(x=>x.id===id);if(!n)return '';
  return `<section class="research-map-detail"><h4>${esc(n.title)}</h4><p>${esc(n.nucleus.formulacion)}</p><p class="nuc-note">${esc(n.nucleus.voz)} · ${esc(n.nucleus.estado)}. Límite: ${esc(n.nucleus.limite)}</p>
    <details><summary>Leer los pasajes (${n.evidences.length} anclas)</summary>${n.evidences.map(e=>`<details><summary>EN I · ${esc(e.subunidad)} · §${esc(e.parrafo_local)}</summary><p lang="grc">${esc(e.gr_ancla)}</p><p class="nuc-note">Párrafo bilingüe completo, no traducción aislada del ancla.</p>${renderBilingualEvidence(check.paragraphs.get(e.parrafo_local))}</details>`).join('')}</details>
    <h4>Fichas y grafos relacionados</h4>${!map.sheetsReady?`<p class="nuc-note">${esc(map.sheetsReason)}</p>`:n.sheets.length?`<p class="nuc-note">Coinciden en pasajes de apoyo seleccionados editorialmente; esto no equivale a una relación conceptual ni a una validación de la ficha.</p><ul class="research-map-sheets">${n.sheets.map(f=>`<li><a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.title)} · Abrir ficha y grafo ↗</a><small>Apoyo compartido: ${esc(f.supports.map(s=>s.subunidad).join(' · '))}</small></li>`).join('')}</ul>`:'<p class="nuc-note">No hay fichas con estos apoyos exactos en el catálogo activo.</p>'}
    <button type="button" data-map-investigate="${esc(n.id)}">Investigar este núcleo</button><p class="nuc-note">Prepara una consulta local de sus evidencias, sin generar una respuesta.</p></section>`;
}
