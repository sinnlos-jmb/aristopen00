// Contrato común: identificadores de pasajes y bibliografía, no citas inventadas.
export const CONCLUSION_VERSION='agora.paseo-conclusion.v1';
const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const keys=(v,expected)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===expected;
const unique=a=>new Set(a).size===a.length;
export function validateConclusion(packet,value){
 const fail=()=>{throw Error('Conclusión inválida o referencias fuera del expediente.');};
 if(!keys(value,'distinctions,openQuestions,readings,research,summary')||!text(value.summary,5500))fail();
 for(const k of ['distinctions','openQuestions'])if(!Array.isArray(value[k])||value[k].length>6||!value[k].every(x=>text(x,900)))fail();
 if(!Array.isArray(value.readings)||value.readings.length<1||value.readings.length>5||!unique(value.readings.map(r=>r?.id)))fail();
 for(const r of value.readings)if(!keys(r,'id,reason')||!packet.readings.some(p=>p.id===r.id)||!text(r.reason,1000))fail();
 if(!Array.isArray(value.research)||value.research.length>4||!unique(value.research.map(r=>r?.id)))fail();
 for(const r of value.research)if(!keys(r,'id,reason')||!packet.bibliography.some(p=>p.id===r.id)||!text(r.reason,1200))fail();
 return value;
}
export function conclusionRequest(graph,history,action,{archiveQuestions=false,archiveConclusion=false}={}){
 if(!['reuse','generate'].includes(action)||graph.nodes.length!==history.length||!history.length||history.length>24)throw Error('El cierre admite de 1 a 24 pasos.');
 return {action,...(archiveConclusion===true?{archiveConclusion:true}:{}),...(archiveQuestions===true?{archiveQuestions:true}:{}),revision:graph.revision,semanticHash:graph.textHash,themeId:graph.themeId,steps:history.map(t=>({focus:t.step.focus,kind:t.step.kind,question:t.step.question,origin:t.editorial?'editorial':t.reused?'memory':'session',...(t.editorial?{}:t.reused?{ref:t.memoryId}:{ref:t.requestId})}))};
}
