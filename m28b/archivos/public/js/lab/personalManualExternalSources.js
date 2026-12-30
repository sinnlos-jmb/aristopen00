// N1-U.22.6c · Adaptadores de lectura y Paseos. Capturas explícitas, sin IA ni archivo.
import {validateMaterial} from './personalManual.js';
import {validateConclusion} from './paseoConclusion.js';
const need=(ok,message)=>{if(!ok)throw Error(message);};
const identities=x=>Object.fromEntries(['revision','textHash','catalogRevision'].filter(k=>typeof x?.[k]==='string'&&x[k]).map(k=>[k,x[k]]));
const str=x=>typeof x==='string'?x:'';
const title=x=>str(x).trim().slice(0,160);
const ref=s=>Array.isArray(s?.reference)?s.reference.join('; '):str(s?.reference)||str(s?.id);
const refs=sources=>[...new Set(sources.map(s=>[s.label?'['+s.label+']':'',ref(s),s.id].filter(Boolean).join(' · ')))].join('; ');
export function readerManualMaterial(book,chapter,paragraph){
 need(book?.id!=null&&chapter?.number!=null&&paragraph?.number!=null&&book.chapters?.includes(chapter)&&chapter.paragraphs?.includes(paragraph),'Párrafo del lector no localizado.');
 const reference=`EN · Libro ${book.id} · Capítulo ${chapter.number} · § ${paragraph.number}`;
 return validateMaterial({kind:'reading',title:title('Ética nicomáquea · '+reference),body:paragraph.es,greek:paragraph.gr,source:{id:`EN:${book.id}:c${chapter.number}:p${paragraph.number}`,origin:'Aristóteles · lector bilingüe de Ágora',...identities(book),state:book.revision?'Párrafo íntegro de la edición consultada':'Párrafo íntegro de la edición mostrada; el lector no expone huella de revisión',reference,coverage:'Párrafo bilingüe completo'}});
}
export function paseoReadingMaterial(s,identity){
 need(s?.id&&s.truncated!==true,'No se incorpora un pasaje recortado como párrafo íntegro.');
 return validateMaterial({kind:'reading',title:title('Ética nicomáquea · '+s.id),body:s.es,greek:s.gr,source:{id:s.id,origin:'Aristóteles · texto suministrado en Paseos',state:'Párrafo bilingüe conservado en el expediente',...identities(identity),reference:ref(s),coverage:'Párrafo bilingüe completo'}});
}
export function paseoStepMaterial(t,i,identity,themeId='paseo'){
 need(t?.step&&typeof t.step.question==='string'&&typeof t.text==='string'&&t.text.trim()&&Array.isArray(t.sources),'Paso del paseo inválido.');
 const sources=t.sources,reference=`${t.step.focus} · ${refs(sources)}`;
 const common={id:t.editorial?`paseo:editorial:${themeId}:${i+1}:${t.step.focus}`:t.reused?`paseo:memoria:${t.memoryId}`:t.requestId, ...identities(identity),reference,coverage:sources.some(s=>s.truncated===true)?'Incluye fuentes recortadas':'Fuentes del paso; no implica validación de las citas'};
 if(t.editorial)return validateMaterial({kind:'editorial',title:title(t.step.question),body:['Pregunta: '+t.step.question,t.text,t.limit?'Límite: '+t.limit:''].filter(Boolean).join('\n\n'),source:{...common,origin:'Ágora · lectura editorial de Paseos',state:'Elaboración editorial; no es respuesta de IA'}});
 const model=t.model||'Modelo no informado';
 return validateMaterial({kind:'dialogue',title:title(t.step.question),question:t.step.question,body:t.text,source:{...common,origin:'LLM · '+model,model,state:(t.reused?'Explicación recuperada':'Explicación generada')+' · '+(t.incomplete?'Respuesta incompleta':t.reused&&t.memoryState==='aprobado'?'Aprobada editorialmente':'No validada editorialmente')}});
}
export function paseoGraphMaterial(snapshot,identity,themeId='paseo',themeTitle=''){
 need(snapshot&&Array.isArray(snapshot.nodes)&&Array.isArray(snapshot.edges),'Grafo del paseo no disponible.');
 const graph={nodes:snapshot.nodes.map(n=>({id:n.id,label:n.label,kind:n.kind,...(Number.isFinite(n.x)&&Number.isFinite(n.y)?{x:n.x,y:n.y}:{})})),edges:snapshot.edges.map(e=>({id:e.id,source:e.source,target:e.target,kind:e.kind,label:e.label??'',...(typeof e.justification==='string'?{justification:e.justification}:{}),...(typeof e.reference==='string'?{reference:e.reference}:{})}))};
 return validateMaterial({kind:'graph',title:title('Grafo del paseo'+(themeTitle?' · '+themeTitle:'')),body:'Proyección visible del paseo. Las continuaciones, las preguntas propias y las relaciones documentales cumplen funciones distintas; no constituyen por sí mismas una demostración. Perspectiva: '+(snapshot.perspective||'no informada')+'.',source:{id:'paseo:grafo:'+themeId,origin:'Usuario · selección de Paseos de Ágora',state:'Selección no validada filosóficamente',...identities(identity)},graph});
}
export function paseoConclusionMaterial(result,identity,themeTitle=''){
 need(result&&typeof result.contextHash==='string'&&/^[a-f0-9]{64}$/.test(result.contextHash)&&Array.isArray(result.readings)&&Array.isArray(result.bibliography),'Conclusión del paseo no disponible.');
 const c=validateConclusion(result,result.conclusion),rs=new Map(result.readings.map(p=>[p.id,p])),bs=new Map(result.bibliography.map(b=>[b.id,b]));
 const list=a=>a.map(s=>'• '+s).join('\n');
 const blocks=['Síntesis filosófica\n'+c.summary,'Distinciones\n'+list(c.distinctions),'Lecturas recomendadas\n'+list(c.readings.map(r=>{const p=rs.get(r.id);return [p.id,(p.references||[]).join('; '),r.reason].filter(Boolean).join(' · ');})), 'Problemas abiertos\n'+list(c.openQuestions),'Investigación especializada\n'+list(c.research.map(r=>{const b=bs.get(r.id);return [b.author,b.work,r.reason].filter(Boolean).join(' · ');}))];
 const model=result.model||'Modelo no informado';
 return validateMaterial({kind:'explanation',title:title('Conclusión del paseo'+(themeTitle?' · '+themeTitle:'')),body:blocks.join('\n\n'),source:{id:'paseo:conclusion:'+result.contextHash,origin:'LLM · '+model,model,state:(result.reused?'Recuperada':'Generada')+' · '+(result.memoryState==='aprobado'?'Aprobada editorialmente':'Propuesta pendiente de revisión'),...identities(identity),reference:result.contextHash,coverage:'Cuaderno: síntesis, distinciones, lecturas, problemas abiertos y referencias recomendadas. No reproduce las digitalizaciones bibliográficas.'}});
}
export function collectPaseoMaterials({history=[],identity={},themeId='paseo',themeTitle='',snapshot=null,conclusion=null}={}){
 const materials=[],warnings=[],seen=new Set();
 const add=(name,build)=>{try{const m=build(),key=JSON.stringify(m);if(!seen.has(key)){seen.add(key);materials.push(m);}}catch(e){warnings.push(name+': '+e.message);}};
 history.forEach((t,i)=>{add('Paso '+(i+1),()=>paseoStepMaterial(t,i,identity,themeId));for(const s of t.sources||[])add('Lectura '+s.id,()=>paseoReadingMaterial(s,identity));});
 if(snapshot)add('Grafo del paseo',()=>paseoGraphMaterial(snapshot,identity,themeId,themeTitle));
 if(conclusion)add('Conclusión del paseo',()=>paseoConclusionMaterial(conclusion,identity,themeTitle));
 return {materials,warnings};
}
export function collectReaderMaterials(book,chapter){
 const materials=[],warnings=[];
 for(const p of chapter?.paragraphs||[])try{materials.push(readerManualMaterial(book,chapter,p));}catch(e){warnings.push('§ '+p.number+': '+e.message);}
 return {materials,warnings};
}
