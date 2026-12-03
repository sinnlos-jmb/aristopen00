// N1-U.22.2.3 · Proyección abreviada de N1-U.3 sobre los cuatro apoyos compactos.
const paths=[
 {from:'1094a1-3',to:'1094a18-22',label:'Hacia fin último',ids:['r01','r02','r03','r05']},
 {from:'1094a18-22',to:'1094a26-b3',label:'Hacia saber rector',ids:['r06','r07','r08']},
 {from:'1094a26-b3',to:'1094b7-10',label:'Hacia bien común',ids:['r09','r10']},
];
const clean=x=>typeof x==='string'&&!!x.trim();
export function projectProemioPaths(parts,resource,revision){
 if(!clean(revision)||resource?.schema!=='agora.lab.n1u3.relaciones_argumentativas.v1'||resource.fuente?.revision!==revision||resource.fuente?.unidad_id!=='proemio'||resource.estado!=='propuesta_no_validada'||!Array.isArray(resource.relaciones))return [];
 const byId=new Map();
 for(const r of resource.relaciones){if(!r||!clean(r.id)||byId.has(r.id)||!['de','a','nombre','tipo','fundamento'].every(k=>clean(r[k]))||r.estado!==resource.estado)return [];byId.set(r.id,r);}
 const visible=new Set(parts.filter(p=>p.unit==='proemio').map(p=>p.sub));
 const result=[];
 for(const p of paths){
  if(!visible.has(p.from)||!visible.has(p.to))continue;
  const chain=p.ids.map(id=>byId.get(id));
  if(chain.some(r=>!r)||chain[0].de!==p.from||chain.at(-1).a!==p.to||chain.some((r,i)=>i>0&&chain[i-1].a!==r.de))continue;
  // Si hay un apoyo visible intermedio, no lo saltamos con una proyección abreviada.
  if(chain.slice(0,-1).some(r=>visible.has(r.a)))continue;
  result.push({from:p.from,to:p.to,label:p.label,text:'Camino abreviado de N1-U.3. Las relaciones intermedias son propuestas editoriales no validadas; no se afirma una inferencia directa.',path:chain.map(({id,de,a,nombre,tipo,fundamento,estado})=>({id,de,a,nombre,tipo,fundamento,estado})),source:'n1u3-relaciones-proemio.json',revision});
 }
 return result;
}
