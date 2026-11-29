// N1-U.20.3b: agrupación de presentación; las filas y el expediente no cambian.
export function groupSemanticRows(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.n.id)) groups.set(row.n.id,{n:row.n,rows:[],evidences:new Map()});
    const group=groups.get(row.n.id); group.rows.push(row);
    for (const e of [...row.evidencias,...(row.evidencias_destino||[])]) group.evidences.set(e.uid,e);
  }
  return [...groups.values()].map(g=>({...g,evidences:[...g.evidences.values()]}));
}
export function nucleusQuery(id) {
  if(typeof id!=='string'||!/^n\d{2,8}$/.test(id))throw Error('Identidad de núcleo inválida.');
  return `MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = '${id}' RETURN n, e LIMIT 12`;
}
export function verifySemanticFocus(focus,{revision,textHash,pilot,check,graphIssues=[],contractIssues=[]}) {
  if(!focus||focus.revision!==revision||focus.textHash!==textHash||! /^[a-f0-9]{64}$/.test(textHash||'')||textHash!==pilot?.texto?.sha256)throw Error('El contexto trasladado no coincide con el corpus activo.');
  if(!check?.nodes?.has(focus.id)||check.issues?.length||graphIssues.length||contractIssues.length)throw Error('El núcleo trasladado no está verificado en el catálogo activo.');
  return focus;
}
