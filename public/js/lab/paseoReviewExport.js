import {makeWalkReview} from './philosophyEvaluation.js';
import {downloadJSON} from './session.js';
export function mountPaseoReviewExport(root,graph,history,getConclusion=()=>null,getGraph=()=>null){
 const doc=root.ownerDocument,section=doc.createElement('section');section.className='paseo-note';
 const button=doc.createElement('button');button.type='button';button.textContent='Exportar paseo para evaluación';
 const note=doc.createElement('p');note.textContent='Descarga local voluntaria: incluye preguntas, explicaciones, fuentes, grafo visible y el cuaderno actual si está disponible. Puede incluir preguntas propias. No se guarda en MariaDB ni se envía al proveedor.';
 const status=doc.createElement('p');status.setAttribute('role','status');section.append(button,note,status);root.querySelector('.paseo-graph-header')?.after(section);
 button.onclick=()=>{try{downloadJSON(makeWalkReview(graph,history,getConclusion(),getGraph()),'agora-paseo-evaluacion.json');status.textContent='Descarga solicitada. Abrí Evaluación filosófica desde el Laboratorio e importá el archivo.';}catch(e){status.textContent=e.message;}};
 return {destroy(){button.onclick=null;section.remove();}};
}
