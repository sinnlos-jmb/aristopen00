// N1-U.22.5a · Selección del usuario sobre identidades del catálogo, no nuevas tesis.
export const WORKSPACE_VERSION='agora.research-workspace.v1';
export const MAX_WORKSPACE_NODES=60;
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
export function workspaceSelection(model,ids=[]){
 const nodes=new Set(ids);need(nodes.size<=MAX_WORKSPACE_NODES,'Límite del piloto: 60 nodos principales.');
 for(const id of nodes)need(model.nodes.has(id),'Nodo no registrado: '+id);
 return nodes;
}
export function changeWorkspace(model,selected,action,ids){
 const next=new Set(selected);need(action==='add'||action==='remove','Operación desconocida.');
 for(const id of ids){need(model.nodes.has(id),'Nodo no registrado: '+id);if(action==='add')next.add(id);else next.delete(id);}
 return workspaceSelection(model,next);
}
export function workspaceVisible(model,selected){
 const nodes=workspaceSelection(model,selected),edges=new Set();
 for(const [id,e] of model.edges)if(e.id===id&&nodes.has(e.source)&&nodes.has(e.target)&&e.source!==e.target)edges.add(id);
 return {nodes,edges};
}
export function workspaceNeighbors(model,selected,id){
 if(!selected.has(id))return [];
 const found=new Map();for(const e of model.edges.values()){
  const other=e.source===id?e.target:e.target===id?e.source:null;
  if(!other||selected.has(other)||!model.nodes.has(other))continue;
  if(!found.has(other))found.set(other,[]);found.get(other).push(e);
 }
 return [...found].map(([id,edges])=>({id,edges}));
}
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ς/g,'σ');
export function searchWorkspace(model,selected,query='',kind='all'){
 const terms=norm(query).trim().split(/\s+/).filter(Boolean);
 return [...model.nodes.values()].filter(n=>!selected.has(n.id)&&(kind==='all'||n.kind===kind)&&terms.every(t=>norm([n.id,n.label,n.gr,n.uid,n.formulation].join(' ')).includes(t))).sort((a,b)=>a.label.localeCompare(b.label,'es')||a.id.localeCompare(b.id));
}
export function workspaceSnapshot(model,selected,identity,{opened=[],positions=new Map(),focus=null,viewport=null}={}){
 const base=workspaceVisible(model,selected);
 return {schema:WORKSPACE_VERSION,revision:identity.revision,textHash:identity.textHash,catalogRevision:identity.catalogRevision,mode:'neutral',nodeIds:[...base.nodes],edgeIds:[...base.edges],expandedFaqs:[...new Set(opened)].filter(id=>base.nodes.has(id)&&model.nodes.get(id).kind==='ficha'),positions:[...base.nodes].flatMap(id=>{const p=positions.get(id);return Number.isFinite(p?.x)&&Number.isFinite(p?.y)?[{id,x:p.x,y:p.y}]:[];}),focus:base.nodes.has(focus)?focus:null,viewport:Number.isFinite(viewport?.zoom)&&viewport.zoom>0&&Number.isFinite(viewport?.pan?.x)&&Number.isFinite(viewport?.pan?.y)?{zoom:viewport.zoom,pan:{...viewport.pan}}:null,state:'seleccion_usuario_no_validada_filosoficamente'};
}
