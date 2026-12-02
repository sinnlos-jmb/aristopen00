// N1-U.22.1a · Contrato experimental, no modifica el catálogo ni acredita citas.
export const BOT_LAB_VERSION='agora.bot-lab.v1';
export const BOT_CONTEXTS=Object.freeze({
 maestro:'Sos un interlocutor filosófico que acompaña al lector en el estudio de Aristóteles. Dialogá con naturalidad, libertad explicativa y rigor filosófico. Atendé a sus preguntas y repreguntas. Fundamentá tus explicaciones con citas textuales de la Ética cuando dispongas de los textos; no inventes citas ni atribuciones.',
 investigador:'Investigá la cuestión propuesta. Distinguí el texto de Aristóteles, la interpretación editorial y las hipótesis. Identificá conceptos, relaciones y fuentes pertinentes. No afirmes haber consultado grafos o documentos que no recibiste.'
});
export const BOT_FORMATS=Object.freeze(['texto','json','cytoscape']);
export const BOT_LENGTHS=Object.freeze({libre:'Elegí libremente la extensión.',breve:'Preferí una respuesta breve.',media:'Desarrollá una respuesta de extensión media.',larga:'Desarrollá la cuestión con amplitud.'});
const bad=message=>{throw Object.assign(new Error(message),{status:400});};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>Object.hasOwn(o,k);
const str=(s,n)=>typeof s==='string'&&s.length<=n;
export function validateBotRequest(body){
 const required=['requestId','profile','role','format','length','context','prompt'];
 const optional=['temperature','reasoningEffort','maxTokens','previousId'];
 if(!object(body)||required.some(k=>!own(body,k))||Object.keys(body).some(k=>!required.includes(k)&&!optional.includes(k)))bad('Configuración de bot inválida.');
 if(!str(body.requestId,64)||! /^[A-Za-z0-9_-]{8,64}$/.test(body.requestId)||!str(body.profile,80)||! /^[a-z0-9_-]+$/.test(body.profile)||!own(BOT_CONTEXTS,body.role)||!BOT_FORMATS.includes(body.format)||!own(BOT_LENGTHS,body.length)||!str(body.context,12000)||!str(body.prompt,12000)||!body.prompt.trim())bad('Revisá el perfil, la función, el formato y la longitud del prompt/contexto.');
 if(own(body,'temperature')&&(!Number.isFinite(body.temperature)||body.temperature<0||body.temperature>2))bad('Temperatura fuera del rango 0–2.');
 if(own(body,'reasoningEffort')&&!['none','low','medium','high','xhigh','max'].includes(body.reasoningEffort))bad('Esfuerzo de razonamiento inválido.');
 if(own(body,'maxTokens')&&(!Number.isSafeInteger(body.maxTokens)||body.maxTokens<1))bad('Límite de tokens inválido.');
 if(own(body,'previousId')&&(!str(body.previousId,64)||! /^[A-Za-z0-9_-]{8,64}$/.test(body.previousId)||body.previousId===body.requestId||body.format!=='texto'))bad('Antecedente de conversación inválido.');
 return {...body,prompt:body.prompt.trim()};
}
// Solo datos Cytoscape, sin estilos, HTML, posiciones, selectores ni acciones del modelo.
export function validateBotGraph(value){
 if(!object(value)||Object.keys(value).join(',')!=='elements'||!Array.isArray(value.elements)||value.elements.length>150)bad('El grafo requiere {"elements":[...]} (máximo 150 elementos).');
 const ids=new Set(),nodes=new Set(),edges=[];
 const elements=value.elements.map(el=>{
  if(!object(el)||Object.keys(el).join(',')!=='data'||!object(el.data))bad('Elemento de grafo inválido.');
  const d=el.data,edge=own(d,'source')||own(d,'target');
  const keys=Object.keys(d).sort().join(',');
  if(keys!==(edge?'id,label,source,target':'id,label')||!str(d.id,80)||! /^[A-Za-z0-9_:.-]+$/.test(d.id)||['__proto__','constructor','prototype'].includes(d.id)||ids.has(d.id)||!str(d.label,240)||!d.label.trim())bad('Identidad, etiqueta o campos del grafo inválidos.');
  ids.add(d.id);
  if(edge){if(!str(d.source,80)||!str(d.target,80))bad('Extremos de arista inválidos.');edges.push(d);}
  else nodes.add(d.id);
  return {data:edge?{id:d.id,label:d.label,source:d.source,target:d.target}:{id:d.id,label:d.label}};
 });
 if(!nodes.size||nodes.size>50||edges.length>100||edges.some(d=>!nodes.has(d.source)||!nodes.has(d.target)))bad('El grafo debe tener 1–50 nodos y hasta 100 aristas con extremos existentes.');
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
