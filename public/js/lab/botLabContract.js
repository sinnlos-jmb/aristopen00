// N1-U.22.1a · Contrato experimental, no modifica el catálogo ni acredita citas.
export const BOT_LAB_VERSION='agora.bot-lab.v1';
export const BOT_CONTEXTS=Object.freeze({
 maestro:'Sos un interlocutor filosófico que acompaña al lector en el estudio de Aristóteles. Dialogá con naturalidad, libertad explicativa y rigor filosófico. Atendé a sus preguntas y repreguntas. Fundamentá tus explicaciones con citas textuales de la Ética cuando dispongas de los textos; no inventes citas ni atribuciones.',
 investigador:'Investigá la cuestión propuesta. Distinguí el texto de Aristóteles, la interpretación editorial y las hipótesis. Identificá conceptos, relaciones y fuentes pertinentes. No afirmes haber consultado grafos o documentos que no recibiste.'
});
export const BOT_MAX_FOLLOWUPS=2;
export const PLAYGROUND_TURNS=5;
export const PLAYGROUND_GUIDANCE='Elegí con libertad el enfoque y la extensión. Distinguí las paráfrasis de las citas verificables. Evitá inventar citas o atribuciones.';
export const BOT_FORMATS=Object.freeze(['texto','json','cytoscape']);
export const BOT_LENGTHS=Object.freeze({libre:'Elegí libremente la extensión.',breve:'Preferí una respuesta breve.',media:'Desarrollá una respuesta de extensión media.',larga:'Desarrollá la cuestión con amplitud.'});
const bad=message=>{throw Object.assign(new Error(message),{status:400});};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>Object.hasOwn(o,k);
const str=(s,n)=>typeof s==='string'&&s.length<=n;
export function validateBotRequest(body){
 const required=['requestId','profile','role','format','length','context','prompt'];
 const optional=['temperature','reasoningEffort','maxTokens','previousId','bibliography','access'];
 if(!object(body)||required.some(k=>!own(body,k))||Object.keys(body).some(k=>!required.includes(k)&&!optional.includes(k)))bad('Configuración de bot inválida.');
 if(!str(body.requestId,64)||! /^[A-Za-z0-9_-]{8,64}$/.test(body.requestId)||!str(body.profile,80)||! /^[a-z0-9_-]+$/.test(body.profile)||!own(BOT_CONTEXTS,body.role)||!BOT_FORMATS.includes(body.format)||!own(BOT_LENGTHS,body.length)||!str(body.context,12000)||!str(body.prompt,12000)||!body.prompt.trim())bad('Revisá el perfil, la función, el formato y la longitud del prompt/contexto.');
 if(own(body,'temperature')&&(!Number.isFinite(body.temperature)||body.temperature<0||body.temperature>2))bad('Temperatura fuera del rango 0–2.');
 if(own(body,'reasoningEffort')&&!['none','low','medium','high','xhigh','max'].includes(body.reasoningEffort))bad('Esfuerzo de razonamiento inválido.');
 if(own(body,'maxTokens')&&(!Number.isSafeInteger(body.maxTokens)||body.maxTokens<1))bad('Límite de tokens inválido.');
 if(own(body,'previousId')&&(!str(body.previousId,64)||! /^[A-Za-z0-9_-]{8,64}$/.test(body.previousId)||body.previousId===body.requestId))bad('Antecedente de conversación inválido.');
 if(own(body,'bibliography')&&typeof body.bibliography!=='boolean')bad('Selección de bibliografía inválida.');
 if(own(body,'access')&&!['libre','grafo','interpretes'].includes(body.access))bad('Modalidad de acceso inválida.');
 return {...body,prompt:body.prompt.trim()};
}
// Etiquetas concisas; una abreviación de seguridad nunca sustituye el sentido original.
export function compactBotLabel(label,edge=false){
 const clean=label.trim().replace(/\s+/gu,' '),max=edge?30:42,words=edge?3:4;
 if(Array.from(clean).length<=max&&clean.split(' ').length<=words)return {label:clean};
 const cut=Array.from(clean.split(' ').slice(0,words).join(' ')).slice(0,max-1).join('').trimEnd();
 return {label:cut+'…',original:clean};
}
// parentId expresa jerarquía de exploración, no una arista filosófica ni un padre compuesto de Cytoscape.
export function validateBotGraph(value){
 if(!object(value)||Object.keys(value).join(',')!=='elements'||!Array.isArray(value.elements)||value.elements.length>150)bad('El grafo requiere {"elements":[...]} (máximo 150 elementos).');
 const ids=new Set(),nodes=new Map(),edges=[];
 const elements=value.elements.map(el=>{
  if(!object(el)||Object.keys(el).join(',')!=='data'||!object(el.data))bad('Elemento de grafo inválido.');
  const d=el.data,edge=own(d,'source')||own(d,'target');
  const allowed=edge?['id','label','source','target','ficha']:['id','label','parentId','ficha'];
  if(Object.keys(d).some(k=>!allowed.includes(k))||!str(d.id,80)||! /^[A-Za-z0-9_:.-]+$/.test(d.id)||['__proto__','constructor','prototype'].includes(d.id)||ids.has(d.id)||!str(d.label,240)||!d.label.trim()||(own(d,'ficha')&&(!str(d.ficha,2000)||!d.ficha.trim())))bad('Identidad, etiqueta o campos del grafo inválidos.');
  if(own(d,'parentId')&&(!str(d.parentId,80)||!d.parentId||d.parentId===d.id))bad('Padre de exploración inválido.');
  ids.add(d.id);
  const short=compactBotLabel(d.label,edge),ficha=short.original?[short.original,d.ficha].filter(Boolean).join('\n\n').slice(0,2000):d.ficha;
  const data={id:d.id,label:short.label,...(ficha?{ficha}:{}),...(own(d,'parentId')?{parentId:d.parentId}:{})};
  if(edge){if(!str(d.source,80)||!str(d.target,80))bad('Extremos de arista inválidos.');Object.assign(data,{source:d.source,target:d.target});edges.push(data);}
  else nodes.set(d.id,data);
  return {data};
 });
 if(!nodes.size||nodes.size>50||edges.length>100||edges.some(d=>!nodes.has(d.source)||!nodes.has(d.target)))bad('El grafo debe tener 1–50 nodos y hasta 100 aristas con extremos existentes.');
 for(const node of nodes.values()){
  const seen=new Set([node.id]);let parent=node.parentId;
  while(parent!==undefined){if(!nodes.has(parent)||seen.has(parent))bad('Jerarquía de exploración cíclica o con padre inexistente.');seen.add(parent);parent=nodes.get(parent).parentId;}
 }
 return {elements};
}
export function parseBotOutput(format,raw,incomplete=false){
 if(incomplete)return {status:'incomplete',value:null,warning:'Salida incompleta; no se presenta como resultado estructurado válido.'};
 if(format==='texto')return {status:'valid',value:raw};
 try{
  // Admitir un único bloque Markdown de JSON, no texto mezclado.
  const fenced=/^\s*```(?:json)?\s*\n([\s\S]*?)\n```\s*$/i.exec(raw);
  const value=JSON.parse(fenced?fenced[1]:raw);
  if(format==='cytoscape')return {status:'valid',value:validateBotGraph(value)};
  if(!object(value)&&!Array.isArray(value))throw Error('Se requiere objeto o array JSON.');
  const stack=[[value,0]];let count=0;while(stack.length){const [v,depth]=stack.pop();if(++count>12000||depth>40)throw Error('JSON demasiado complejo.');if(v&&typeof v==='object')for(const item of Object.values(v))stack.push([item,depth+1]);}
  return {status:'valid',value};
 }catch(e){return {status:'invalid',value:null,warning:'El modelo no respetó el formato solicitado. Se conserva la salida original; no se repite la llamada.'};}
}
