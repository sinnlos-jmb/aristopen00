// N1-U.21.4b. Consultas explícitas de solo lectura, sin IA ni escritura.
import {runSemanticQuery,SEMANTIC_EXAMPLES} from './semanticQuery.js';
const valid=id=>typeof id==='string'&&/^[A-Za-z0-9_.:-]{1,100}$/.test(id);
export function queriesForGraphItem(item){
 if(!item)return [];
 const id=item.focus??(item.kind==='nucleo'?item.canonicalId:null);
 if(valid(id))return [
 ['Evidencias',`MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = '${id}' RETURN n, e LIMIT 20`],
 ['Relaciones contextuales',`MATCH (n:Nucleo)-[:CONTIENE]->(a:Manifestacion)-[:RELACION_CONTEXTUAL]->(b:Manifestacion) WHERE n.id = '${id}' RETURN n, a, b LIMIT 20`],
 ['Continuaciones',`MATCH (n:Nucleo)-[:CONTINUA_CON]->(s:Nucleo) WHERE n.id = '${id}' RETURN n, s LIMIT 20`]];
 const uid=item.uid??item.canonicalId;
 if(item.kind==='concepto'&&valid(uid)&&/^(estatico|funcional):[A-Za-z0-9_.-]+$/.test(uid))return [['Manifestaciones',`MATCH (n:Nucleo)-[:CONTIENE]->(m:Manifestacion)-[:MANIFIESTA]->(c:Concepto) WHERE c.uid = '${uid}' RETURN n, m, c LIMIT 20`]];
 if(item.kind==='guiado'&&valid(item.from)&&valid(item.to))return [['Transición elegida',`MATCH (n:Nucleo)-[:CONTINUA_CON]->(s:Nucleo) WHERE n.id = '${item.from}' AND s.id = '${item.to}' RETURN n, s LIMIT 12`]];
 return [];
}
// Proyección únicamente de los patrones efectivamente ejecutados. Los IDs de
// visualización son nombres compuestos; canonicalId conserva la identidad real.
export function projectQueryResult(result){
 const nodes=new Map(),edges=new Map();
 const node=(kind,canonicalId,label,record)=>{if(typeof canonicalId!=='string'||!canonicalId)throw Error('Identidad de resultado ausente.');const id=JSON.stringify([kind,canonicalId]);if(!nodes.has(id))nodes.set(id,{id,kind,canonicalId,label:String(label||canonicalId),record});return id;};
 const nucleus=n=>node('nucleo',n.id,n.id+' · '+n.formulacion,n);
 const manifestation=m=>node('manifestacion',m.uid,m.ancla||m.id,m);
 const edge=(source,target,type,record,identity=type)=>{const id=JSON.stringify(['arista',source,target,identity]);if(!edges.has(id))edges.set(id,{id,source,target,type,label:type,record});};
 for(const row of result.rows){const n=nucleus(row.n);
  if(result.ast.kind==='evidencias'){const ev=row.e;const target=node('evidencia',ev.uid,ev.subunidad+' · '+ev.gr_ancla,ev);edge(n,target,'FUNDAMENTADO_EN',ev);}
  else if(result.ast.kind==='manifestaciones'){const m=manifestation(row.m),c=node('concepto',row.c.uid,row.c.label,row.c);edge(n,m,'CONTIENE',row.m);edge(m,c,'MANIFIESTA',row.m);}
  else if(result.ast.kind==='relaciones'){const a=manifestation(row.a),b=manifestation(row.b);edge(n,a,'CONTIENE',row.a);edge(a,b,'RELACION_CONTEXTUAL',row.relacion,JSON.stringify(row.relacion));}
  else if(result.ast.kind==='continuaciones'){const s=nucleus(row.s);edge(n,s,'CONTINUA_CON',{...row.transicion,nota_editorial:row.nota_editorial},JSON.stringify(row.transicion));}
  else throw Error('Patrón sin proyección.');
 }
 return {nodes:[...nodes.values()],edges:[...edges.values()],total:result.total,truncated:result.truncado,revision:result.revision_activa,catalogRevision:result.revision_catalogo,textHash:result.sha256_activo};
}
export function executePaseoQuery(data,query){const result=runSemanticQuery(query,data.pilot,data.check,data.options);return {result,projection:projectQueryResult(result)};}
export {SEMANTIC_EXAMPLES};
