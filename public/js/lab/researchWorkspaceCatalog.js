// Adaptar el catálogo de Paseos sin simular un diálogo ni copiar el conocimiento.
import {buildPaseoExploration} from './paseoExploration.js';
import {LABELS,ENERGEIA} from './thematicRoutes.js';
export function buildResearchWorkspace(data){
 const {check,lectura,pilot}=data;
 if(check.issues?.length||check.graph?.issues?.length||lectura.revision!==check.graph?.revision)throw Error('Catálogo activo incompatible.');
 const nodes=[...check.nodes.values()].map(n=>({id:`nucleo:${n.id}`,kind:'nucleo',label:LABELS[n.id]||n.id,focus:n.id,formulation:n.formulacion,limit:n.limite,state:n.estado,voice:n.voz,concepts:n.manifestaciones.map(m=>({uid:m.concepto})),manifestations:n.manifestaciones,evidence:n.evidencias}));
 const edges=[...check.transitions.values()].map(t=>({id:`transicion:${t.de}:${t.a}`,kind:'transicion',source:`nucleo:${t.de}`,target:`nucleo:${t.a}`,label:t.tipo.replaceAll('_',' '),question:t.pregunta,justification:t.justificacion,voice:t.voz,state:t.estado,provenance:`${t.de}/${t.a}`}));
 const graph={nodes,edges,revision:lectura.revision};
 let model=buildPaseoExploration(graph,data,lectura,data.sheetFiles);
 // Si falló una parte del catálogo de fichas, descartar TODA esa proyección.
 if(model.sheetWarning){const warning=model.sheetWarning;model=buildPaseoExploration(graph,data,lectura,null);model.sheetWarning=warning;}
 return {...model,seed:ENERGEIA.main.map(id=>`nucleo:${id}`),identity:{revision:lectura.revision,textHash:lectura.sha256_texto,catalogRevision:pilot.revision_catalogo}};
}
