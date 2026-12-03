// N1-U.22.2.3 · Solo relaciones registradas entre extremos ya visibles.
const admitted=new Set(['conceptual','remision','ficha-relacion']);
export function enrichVisiblePaseo(model,base,enabled=true){
 const nodes=new Set(base.nodes),edges=new Set(base.edges),added=new Set();
 if(enabled)for(const [id,e] of model?.edges||[]){
  if(!e||e.id!==id||!admitted.has(e.kind)||e.source===e.target||!nodes.has(e.source)||!nodes.has(e.target)||edges.has(id))continue;
  if(typeof e.label!=='string'||!e.label.trim())continue;
  // Excluir rótulos puramente organizativos: no son relaciones filosóficas adicionales.
  if(/^(agrupaci[oó]n|grupo|pertenece a|concepto del n[uú]cleo|tag de apoyo|apoyo compartido)$/i.test(e.label.trim()))continue;
  edges.add(id);added.add(id);
 }
 return {nodes,edges,added};
}
