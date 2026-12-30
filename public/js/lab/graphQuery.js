// Subconjunto de Cypher local, sin eval, red, persistencia ni inferencia automática.
const fail=msg=>{throw Error(msg);};
const ident=/^[A-Za-z_][A-Za-z0-9_]*$/;
function tokenize(source){
 if(typeof source!=='string'||!source.trim()||source.length>2500)fail('Consulta vacía o demasiado larga (máx. 2500 caracteres).');
 const tokens=[];let i=0;
 while(i<source.length){if(/\s/.test(source[i])){i++;continue;}const rest=source.slice(i);let m;
  if((m=/^'(?:[^'\\\r\n]|\\['\\])*'/.exec(rest))){tokens.push({kind:'string',value:m[0].slice(1,-1).replace(/\\(['\\])/g,'$1')});i+=m[0].length;}
  else if((m=/^(?:->|<-|[()[\]:.,=;\-]|[A-Za-z_][A-Za-z0-9_]*|[0-9]+)/.exec(rest))){tokens.push({kind:'token',value:m[0]});i+=m[0].length;}
  else fail('Símbolo no admitido en posición '+(i+1)+'.');
 }
 return tokens;
}
export function compileGraphQuery(source,{labels,relations}){
 const ts=tokenize(source);let i=0;const vars=new Map();
 const peek=()=>ts[i]?.kind==='token'?ts[i].value:null;
 const take=x=>{if(peek()===x){i++;return true;}return false;};
 const expect=x=>{if(!take(x))fail('Se esperaba '+x+' en token '+(i+1)+'.');};
 const name=()=>{const v=peek();if(!v||!ident.test(v))fail('Identificador esperado.');i++;return v;};
 const bind=(v,kind)=>{if(vars.has(v)&&vars.get(v)!==kind)fail('Variable de tipo incompatible: '+v);vars.set(v,kind);};
 const readNode=()=>{expect('(');const variable=name();bind(variable,'node');let label=null;if(take(':')){label=name();if(!labels.includes(label))fail('Etiqueta desconocida: '+label);}expect(')');return {variable,label};};
 const ref=()=>{const variable=name();if(!vars.has(variable))fail('Variable no declarada: '+variable);let property=null;if(take('.'))property=name();return {variable,property};};
 expect('MATCH');const nodes=[readNode()],rels=[];
 while(peek()==='-'||peek()==='<-'){
  if(rels.length>=6)fail('Máximo seis relaciones por patrón.');const backwards=take('<-');if(!backwards)expect('-');expect('[');let variable=null;if(peek()!==':'){variable=name();if(vars.has(variable))fail('Variable de relación repetida: '+variable);bind(variable,'edge');}const type=take(':')?name():null;if(type&&!relations.includes(type))fail('Relación desconocida: '+type);expect(']');expect(backwards?'-':'->');rels.push({variable,type,backwards});nodes.push(readNode());
 }
 const filters=[];if(take('WHERE')){do{const r=ref();if(!r.property)fail('WHERE requiere una propiedad.');expect('=');const t=ts[i++];if(!t||!(t.kind==='string'||/^\d+$/.test(t.value)&&t.kind==='token'))fail('WHERE admite igualdad con texto entre comillas simples o entero.');filters.push({...r,value:t.kind==='string'?t.value:Number(t.value)});if(filters.length>8)fail('Máximo ocho filtros.');}while(take('AND'));}
 expect('RETURN');const distinct=take('DISTINCT'),returns=[];do{const r=ref(),key=r.variable+(r.property?'.'+r.property:'');if(returns.some(x=>x.key===key))fail('Columna repetida.');returns.push({...r,key});}while(take(','));
 let limit=20;if(take('LIMIT')){const v=peek();if(!v||!/^\d+$/.test(v))fail('LIMIT entero esperado.');i++;limit=Number(v);if(limit<1||limit>50)fail('LIMIT debe estar entre 1 y 50.');}take(';');if(i!==ts.length)fail('Solo se admite una consulta MATCH de lectura.');
 return {nodes,rels,filters,returns,distinct,limit};
}
const own=(obj,key)=>Object.hasOwn(obj,key)?obj[key]:null;
function value(item,property){if(property)return own(item.props,property);return item.label?{label:item.label,...item.props}:{type:item.type,from:item.from,to:item.to,...item.props};}
export function runGraphQuery(source,graph,schema=graph.schema){
 const ast=compileGraphQuery(source,schema),out=[],seen=new Set(),outgoing=new Map(),incoming=new Map();let total=0,work=0;
 const push=(map,key,e)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(e);};for(const e of graph.edges.values()){push(outgoing,e.from,e);push(incoming,e.to,e);}
 const fits=(bindings)=>ast.filters.every(f=>!bindings.has(f.variable)||value(bindings.get(f.variable),f.property)===f.value);
 function visit(pos,node,bindings,path,edgeKeys){
  if(++work>200000)fail('Consulta demasiado amplia. Agregá etiquetas o filtros.');const spec=ast.nodes[pos],old=bindings.get(spec.variable);if(spec.label&&spec.label!==node.label||old&&old.key!==node.key)return;
  const b=new Map(bindings);b.set(spec.variable,node);if(!fits(b))return;
  const nodes=[...path,node.key];
  if(pos===ast.rels.length){const row=Object.fromEntries(ast.returns.map(r=>[r.key,value(b.get(r.variable),r.property)]));
   // Dos relaciones paralelas pueden tener idénticas propiedades.
   if(ast.distinct){
    const key=JSON.stringify(ast.returns.map(r=>r.property?row[r.key]:b.get(r.variable).key));
    if(seen.has(key))return;
    seen.add(key);
   }
   total++;if(out.length<ast.limit)out.push({row,nodeKeys:nodes,edgeKeys:[...edgeKeys]});return;}
  const rel=ast.rels[pos];for(const e of (rel.backwards?incoming:outgoing).get(node.key)||[]){if(++work>200000)fail('Consulta demasiado amplia. Agregá etiquetas o filtros.');if((rel.type&&e.type!==rel.type)||edgeKeys.includes(e.key))continue;const bb=new Map(b);if(rel.variable)bb.set(rel.variable,e);if(!fits(bb))continue;visit(pos+1,graph.nodes.get(rel.backwards?e.from:e.to),bb,nodes,[...edgeKeys,e.key]);}
 }
 for(const n of graph.nodes.values())visit(0,n,new Map(),[],[]);
 const nodeKeys=new Set(out.flatMap(r=>r.nodeKeys)),edgeKeys=new Set(out.flatMap(r=>r.edgeKeys));
 return {query:source,origin:graph.origin,perspective:graph.perspective,scope:graph.scope,revision:graph.revision,textHash:graph.textHash,...(graph.revisiones?{revisiones:{...graph.revisiones}}:{}),columns:ast.returns.map(r=>r.key),rows:out.map(r=>r.row),total,truncated:total>out.length,nodes:[...nodeKeys].map(k=>graph.nodes.get(k)),edges:[...edgeKeys].map(k=>graph.edges.get(k)),paths:out.map(r=>({nodes:r.nodeKeys,edges:r.edgeKeys}))};
}
