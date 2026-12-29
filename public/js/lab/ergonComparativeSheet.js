import {revisarFicha,nexosE} from './ergonEstudio.js';
// 22.7b.3c · Proyección hermenéutica local. Identidades de 3a/3b reutilizadas, sin escrituras.
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const str=x=>typeof x==='string'&&!!x.trim();
const unique=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length;
const arr=x=>Array.isArray(x)?x:[];
export const ROOT='ficha.ergon.comparativa';
const key=(...parts)=>JSON.stringify(parts);
const kindLabels={...nexosE,contextualiza:'contextualiza',precisa:'precisa',apoyo_inductivo:'apoyo inductivo',inferencia_propuesta:'inferencia propuesta · conjunto'};
export const describeProposition=p=>p.forma.modalidad==='antecedente_condicional'?'Si '+p.formulacion[0].toLowerCase()+p.formulacion.slice(1).replace(/\.$/,'')+'…':p.formulacion;
const short=p=>{const text=describeProposition(p);return p.id.replace(/^prop\./,'')+' · '+(text.length>63?text.slice(0,60)+'…':text);};
export function buildErgonSheet({data,argument,base}){
 const m=argument;data=revisarFicha(data,m);
 need(data?.schema==='agora.ficha.comparativa.piloto.v1'&&data.estado==='propuesto'&&data.voz==='nuestra'&&data.raiz===ROOT,'Contrato de ficha incompatible.');
 need(m?.revision===data.revision_catalogo&&m?.textHash===data.sha256_texto&&base?.revision===m.revision&&base?.textHash===m.textHash&&/^[a-f0-9]{64}$/.test(m.textHash||''),'Revisión o huella de ficha incompatible.');
 need(m.props instanceof Map&&m.articulations instanceof Map&&m.sources instanceof Map&&m.uses instanceof Map&&base.documentary?.check?.nodes instanceof Map,'Faltan modelos comprobados de 3a/3b.');
 const sheets=new Map(),nodes=new Map(),edges=new Map(),branches=new Map(),usedArts=new Set(),usedNuclei=new Set();
 const add=n=>{need(str(n.id)&&!nodes.has(n.id),'Nodo duplicado: '+n.id);nodes.set(n.id,n);};
 const edge=(source,target,kind,label,scope=null,identity='')=>{need(nodes.has(source)&&nodes.has(target)&&source!==target,'Extremo gráfico no resuelto: '+source+' / '+target);const id=key(kind,source,target,scope,identity);need(!edges.has(id),'Arista duplicada: '+id);const texto={identidad:'afirma',criterio:'propone como criterio',ejemplo:'se ilustra con',reformulacion:'retoma',calificacion:'distingue el modo de obrar',regla_propia:'recurre a',antecedente:'parte de',resultado_textual:'examina el resultado',determinacion:'retoma',distincion:'distingue con',premisa:'se apoya en',conclusion:'examina'};
 const e={id,source,target,kind,label,scope,...(m.estudio&&texto[label]&&(source==='ficha.ergon.texto'||source.startsWith('art.ergon.lectura_'))?{codigo:label,label:texto[label]}:{})};edges.set(id,e);if(kind==='estructura'){if(!branches.has(source))branches.set(source,[]);branches.get(source).push(e);}return e;};
 for(const f of arr(data.fichas)){
  need(/^ficha\.ergon\.[a-z0-9]+$/.test(f.id||'')&&!sheets.has(f.id)&&str(f.titulo)&&str(f.interpretacion)&&str(f.limite)&&unique(f.subfichas)&&unique(f.articulaciones)&&unique(f.nucleos),'Ficha inválida: '+f.id);
  need(f.id===ROOT?f.fuenteId===null&&!f.articulaciones.length&&!f.nucleos.length:m.sources.has(f.fuenteId),'Procedencia de ficha inválida: '+f.id);
  sheets.set(f.id,f);add({id:f.id,kind:'ficha',label:f.titulo,record:f});
 }
 need(sheets.size===4&&sheets.has(ROOT),'Faltan las cuatro fichas del piloto.');
 for(const a of m.articulations.values())add({id:a.id,kind:'articulacion',label:a.titulo,record:a});
 for(const r of m.props.values())add({id:r.p.id,kind:'proposicion',label:short(r.p),record:r});
 for(const f of sheets.values())for(const nid of f.nucleos){
  const n=base.documentary.check.nodes.get(nid);need(f.fuenteId==='fuente.en'&&(m.estudio?Object.keys(m.estudio.nucleos):['n02','n04']).includes(nid)&&n?.unidad==='ergon','Núcleo ajeno o ausente: '+nid);
  if(!usedNuclei.has(nid)){add({id:'nucleo:'+nid,kind:'nucleo',label:nid+' · '+({n02:'Función propia',n12:'Razón en ejercicio',n03:'Excelencia',n04:'Bien humano'}[nid]),record:n});usedNuclei.add(nid);}
 }
 for(const a of m.articulations.values())for(const e of a.nexos)add({id:'nexo:'+a.id+':'+e.id,kind: "nexo",label:nexosE[e.tipo]?e.desde.map(k=>k.slice(-3)).join(" + ")+" → "+e.hacia.slice(-3):kindLabels[e.tipo]||e.tipo,record:e,articulationId:a.id});
 for(const f of sheets.values()){
  for(const id of f.subfichas){const child=sheets.get(id);need(child&&id!==ROOT&&(f.fuenteId===null||child.fuenteId===f.fuenteId),'Subficha ajena o inválida: '+id);edge(f.id,id,'estructura','subficha');}
  for(const id of f.articulaciones){const a=m.articulations.get(id);need(a?.fuenteId===f.fuenteId&&!usedArts.has(id),'Articulación ajena o repetida: '+id);usedArts.add(id);edge(f.id,id,'estructura','usa articulación');}
  for(const id of f.nucleos)edge(f.id,'nucleo:'+id,'estructura',m.estudio?.nucleos[id]||'remite a núcleo');
 }
 need(usedArts.size===m.articulations.size&&usedNuclei.size===(m.estudio?4:2),'Articulación o núcleo sin referencia en ficha.');
 for(const a of m.articulations.values()){
  for(const member of a.miembros)edge(a.id,member.proposicionId,'estructura',member.rol);
  for(const e of a.nexos){const id='nexo:'+a.id+':'+e.id;edge(a.id,id,'estructura','contiene nexo');for(const from of e.desde)edge(from,id,'entrada',e.desde.length>1?'apoyo conjunto':'origen',a.id);edge(id,e.hacia,'salida',kindLabels[e.tipo]||e.tipo,a.id);}
 }
 // Toda rama debe ser acíclica y alcanzable. Las aristas semánticas no intervienen en la composición.
 const done=new Set(),stack=new Set();function visit(id){need(!stack.has(id),'Ciclo de composición: '+id);if(done.has(id))return;stack.add(id);for(const e of branches.get(id)||[])visit(e.target);stack.delete(id);done.add(id);}visit(ROOT);need(done.size===nodes.size,'Nodos fuera de la ficha raíz.');
 const seen=new Set();function editorial(items,kind,validate){need(Array.isArray(items)&&items.length,'Falta '+kind);for(const r of items){need(str(r.id)&&!seen.has(r.id)&&unique(r.referencias)&&r.referencias.length&&r.referencias.every(id=>nodes.has(id)),kind+' sin identidad o fundamento: '+r.id);seen.add(r.id);validate(r);}return items;}
 const comparisons=editorial(data.comparaciones,'Comparación',r=>need(str(r.titulo)&&str(r.texto),'Comparación incompleta.'));
 const exams=editorial(data.examinacion,'Examinación',r=>need(str(r.pregunta)&&str(r.explicacion)&&arr(r.opciones).length>=2&&unique(r.opciones.map(o=>o.id))&&r.opciones.every(o=>str(o.id)&&str(o.texto))&&r.opciones.some(o=>o.id===r.correcta),'Pregunta inválida: '+r.id));
 const horizons=editorial(data.interrogantes,'Interrogante',r=>need(['enigma_abierto','interrogante'].includes(r.tipo)&&r.estado==='abierto'&&str(r.pregunta)&&str(r.suelo)&&str(r.limite),'Interrogante cerrado o incompleto: '+r.id));
 return {root:ROOT,sheets,nodes,edges,branches,comparisons,exams,horizons,argument:m,base};
}
export function projectErgonSheet(network,expanded,{semantic=true}={}){
 const nodes=new Set([network.root]),edges=new Set(),queue=[network.root];
 for(let i=0;i<queue.length;i++){const source=queue[i];if(!expanded.has(source))continue;for(const e of network.branches.get(source)||[]){edges.add(e.id);if(!nodes.has(e.target)){nodes.add(e.target);queue.push(e.target);}}}
 if(semantic)for(const e of network.edges.values())if(e.kind!=='estructura'&&expanded.has(e.scope)&&nodes.has(e.scope)&&nodes.has(e.source)&&nodes.has(e.target))edges.add(e.id);
 return {nodes,edges};
}
// Abrir la rama mínima que contiene el destino, conservando otras expansiones y la cámara.
export function revealErgonNode(network,state,id){
 if(!network.nodes.has(id))return false;
 const queue=[[network.root]],seen=new Set([network.root]);
 for(let i=0;i<queue.length;i++){const path=queue[i],last=path.at(-1);if(last===id){for(const x of path.slice(0,-1))state.expanded.add(x);state.selected=id;return true;}for(const e of network.branches.get(last)||[])if(!seen.has(e.target)){seen.add(e.target);queue.push([...path,e.target]);}}
 return false;
}
export function checkErgonAnswer(network,id,optionId){const q=network.exams.find(x=>x.id===id);if(!q||!q.opciones.some(o=>o.id===optionId))return null;return {correct:optionId===q.correcta,explanation:q.explicacion};}
