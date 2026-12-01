// N1-U.21.4 · Proyección del camino efectivamente recorrido, no un grafo inferido.
import {startPaseo,nextPaseoStep,freePaseoStep,checkPaseoStep,verifyPaseoAnswer,editorialPaseo} from './paseos.js';
import {continuationChoices} from './semanticContinuations.js';

const require = (ok,msg)=>{if(!ok)throw Error(msg);};
const sameStep=(a,b)=>['focus','query','question','kind','previousId'].every(k=>a[k]===b[k]);
const sameSources=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a.map(s=>s.id)).size===a.length&&a.every(s=>b.some(p=>p.id===s.id&&p.es===s.es&&p.gr===s.gr));

export function buildPaseoGraph(data,themeId,history){
 require(Array.isArray(history)&&history.length>0,'Todavía no hay pasos para representar.');
 const first=startPaseo(data,themeId),nodes=[],edges=[];
 for(let i=0;i<history.length;i++){
  const t=history[i],s=t?.step,prior=history[i-1];
  require(s&&typeof t.text==='string'&&t.text.trim(),'Paso sin explicación.');
  let expected=first;
  if(i){
   if(s.kind==='guiado')expected=nextPaseoStep(data,prior,history.slice(0,i),s.focus);
   else if(s.kind==='libre')expected=freePaseoStep(data,prior,history.slice(0,i),s.question,s.focus);
   else throw Error('Tipo de paso no admitido en este lugar del recorrido.');
  }
  require(sameStep(s,expected),'El paso no coincide con la continuación elegida.');
  const {result,packet}=checkPaseoStep(data,s);
  require(t.trace?.consulta===s.query,'La traza no coincide con el paso.');
  continuationChoices(data,t.trace,data.options.revision);
  if(t.editorial){
   const local=editorialPaseo(data,s);
   require(s.kind!=='libre'&&t.text===local.text&&t.limit===local.limit&&sameSources(t.sources,packet.parrafos),'Lectura editorial incompatible con el catálogo.');
  }else verifyPaseoAnswer(data,s,{answer:t.text,revision:data.options.revision,graphTrace:t.trace,sources:t.sources});
  const nucleus=data.check.nodes.get(s.focus);
  const concepts=(nucleus.manifestaciones||[]).map(m=>({uid:m.concepto,label:data.check.concepts.get(m.concepto)?.label||m.concepto,sense:m.sentido??null,candidate:m.sentido_candidato??null,anchor:m.ancla,role:m.papel_local,determination:m.determinacion,express:m.expreso===true}));
  const id=`paso-${i+1}`;
  nodes.push({id,index:i,question:s.question,label:`${i+1}. ${s.question}`,kind:s.kind,focus:s.focus,unit:nucleus.unidad,formulation:nucleus.formulacion,limit:nucleus.limite,argumentativeFunction:nucleus.funcion_argumentativa,concepts,evidence:nucleus.evidencias.map(e=>({reference:e.subunidad,paragraph:`${e.obra}:${e.libro}:p${e.parrafo_local}`,anchor:e.gr_ancla})),origin:t.editorial?'editorial':t.reused?'recuperada':'generada',incomplete:t.incomplete===true});
  if(!i)continue;
  const base={id:`enlace-${i}`,source:nodes[i-1].id,target:id};
  if(s.kind==='libre'){
   edges.push({...base,kind:'libre',label:prior.step.focus===s.focus?'Pregunta propia':'Retorno · pregunta propia',from:prior.step.focus,to:s.focus,antecedent:s.previousId?'turno de IA anterior':'sin antecedente de IA registrado'});
  }else{
   const row=result.rows[0],tr=row?.transicion;
   require(result.rows.length===1&&result.total===1&&tr?.de===prior.step.focus&&tr.a===s.focus&&tr.pregunta===s.question,'Transición editorial no inequívoca.');
   const note=row.nota_editorial;
   edges.push({...base,kind:'guiado',label:note?.movimiento||tr.tipo,from:tr.de,to:tr.a,type:tr.tipo,question:tr.pregunta,justification:tr.justificacion,voice:tr.voz,state:tr.estado,orientations:[...(tr.orientaciones||[])],note:note?{...note}:null});
  }
 }
 return {schema:'agora.paseo-graph.v1',themeId,revision:data.options.revision,textHash:data.options.textHash,catalogRevision:data.pilot.revision_catalogo,nodes,edges};
}

// IDs de pasos, no de núcleos: preguntas distintas sobre un mismo núcleo no colapsan.
export function paseoGraphElements(graph){
 return [...graph.nodes.map(n=>({group:'nodes',data:{id:n.id,label:n.label.length>94?n.label.slice(0,91)+'…':n.label},position:{x:0,y:n.index*180},classes:`${n.kind} ${n.origin}`})),...graph.edges.map(e=>({group:'edges',data:{id:e.id,source:e.source,target:e.target,label:e.label},classes:e.kind}))];
}
