import {answerMaterial,noteMaterial,currentGraphMaterial,validateMaterial} from './personalManual.js';
import {cardMaterial,validateCardLayer} from './researchPersonalCards.js';
import {explanationPacket,pilotLegends} from './researchArticulation.js';
// Cosechar solo materiales expresamente seleccionables. Ninguno se añade automáticamente.
export function collectManualMaterials({args,snapshot,focus,readings=[],notes=[],explanation=null,dialogue=null,label=id=>id}){
 const materials=[],warnings=[];
 const attempt=(name,fn)=>{try{materials.push(validateMaterial(fn()));}catch(e){warnings.push(name+': '+e.message);}};
 if(args.visible.nodes.size)attempt('Grafo',()=>{
  const m=currentGraphMaterial(explanationPacket({...args,includeText:false}),snapshot);
  if(args.pilotEnabled&&args.pilot&&snapshot.presentation?.legends){m.body+='\n\n'+pilotLegends(args.visible,args.pilot,args.mode).map(l=>[l.title,l.text,l.enigma].filter(Boolean).join('\n')).join('\n\n');}return m;
 });
 for(const n of notes)attempt('Nota',()=>noteMaterial(n,args.identity,n.target===null?'Grafo entero':label(n.target)||n.target));
 for(const p of validateCardLayer(snapshot.personalCards).placements)attempt('Ficha personal',()=>cardMaterial(p.card));
 if(explanation)attempt('Explicación',()=>answerMaterial(explanation,'explanation'));
 for(const t of [...(dialogue?.antecedents||[]),...(dialogue?.turns||[])])attempt('Respuesta',()=>answerMaterial(t,'dialogue'));
 const n=args.items.get(focus);
 if(n&&(args.visible.nodes.has(focus)||args.visible.edges.has(focus))){
  const title=label(n.id)||n.label||n.id,body=[n.formulation,Array.isArray(n.intro)?n.intro.join('\n\n'):null,n.text,n.justification,n.limit?'Límite: '+n.limit:null,n.gr?'Griego: '+n.gr:null,n.source?.sentidos?.map?.(s=>[s.label||s.id,s.def||s.descripcion].filter(Boolean).join(' · ')).join('\n')].filter(s=>typeof s==='string'&&s.trim()).join('\n\n');
  if(body)attempt('Elemento seleccionado',()=>({kind:'editorial',title:title.slice(0,160),body,source:{id:n.id,origin:'Ágora · '+n.kind,state:n.state||'Elaboración del catálogo activo; no supone validación filosófica',...args.identity,reference:[...(Array.isArray(n.references)?n.references:[]),n.reference,n.sub].filter(s=>typeof s==='string').join('; ')}}));
 }
 for(const r of readings)attempt('Lectura '+r.id,()=>({kind:'reading',title:('Ética nicomáquea · '+r.id).slice(0,160),body:r.es,greek:r.gr,source:{id:r.id,origin:'Aristóteles · edición bilingüe activa de Ágora',state:'Párrafo de la edición activa',...args.identity,reference:[...new Set(r.evidences.map(e=>e.subunidad))].join('; ')}}));
 return {materials,warnings};
}
