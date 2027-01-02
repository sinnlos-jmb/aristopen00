// M3.1b. Las posiciones UTF-16 son relativas a cada párrafo y lengua. Fin exclusivo.
export const claveEstructura='biblioteca.EN.2.estructura.v1'
export const huellaEstructura='63c7e643c5d7b1b1e370631698d26a99879b6dc6c7d30098cd5fab462c5e6828'
const exigir=(v,s)=>{if(!v)throw Error('Estructura del II · '+s)}
const n2=i=>String(i).padStart(2,'0')
const grupos=[7,5,2,4,3,4]
const parrafos=[1,2,2,3,4,4]
const titulo=x=>typeof x?.titulo==='string'&&x.titulo.trim()
export function validarEstructura(a,mapa,revision){
 exigir(a?.version===1&&a.obra==='EN'&&a.libro===2&&a.estado==='publicado'&&a.superunidad==='S2'&&revision&&a.revisionTexto===revision,'edición incompatible')
 exigir(a.macro?.id==='EN.2.mac01'&&titulo(a.macro)&&a.macro.estado==='propuesta'&&a.macro.cobertura==='II.1'&&
   a.unidad?.id==='EN.2.1'&&a.unidad.capitulo===1&&titulo(a.unidad),'macro o unidad')
 exigir(a.momentos?.length===6&&a.recortes?.length===25,'cobertura')
 const siguientes=new Map(),pasajes={}
 let pos=0
 for(const [i,m] of a.momentos.entries()){
  exigir(m.id==='EN.2.1.m'+n2(i+1)&&m.orden===i+1&&titulo(m)&&m.subs.length===grupos[i],'momento '+(i+1))
  for(const id of m.subs){
   const r=a.recortes[pos++],p=parrafos[i]
   exigir(id==='EN.2.1.r'+n2(pos)&&r.id===id&&r.orden===pos&&titulo(r)&&r.ref==='EN:2:p'+p,'orden o identidad del recorte '+pos)
   const row=mapa.refs.get(r.ref)
   exigir(row?.book.id==='II'&&row.p.chapter===1&&row.p.number===p&&(!row.book.revision||row.book.revision===revision),'párrafo ajeno al II')
   const pasaje={id,title:r.titulo,book:'II',chapter:1,approximate:false}
   for(const l of ['es','gr']){
    const s=row.p[l],k=r.ref+l,[start,end]=r[l]
    exigir(r[l].length===2&&Number.isInteger(start)&&Number.isInteger(end)&&start===(siguientes.get(k)??0)&&end>start&&end<=s.length&&s.slice(start,end).trim()===s.slice(start,end)&&
     (end===s.length||s[end]===' '),'ancla '+id+' · '+l)
    siguientes.set(k,end+1)
    pasaje[l]=[{paragraph:p,start,end}]
   }
   pasajes[id]=pasaje
  }
 }
 for(const {ref,book,p} of mapa.refs.values())if(book.id==='II'&&p.chapter===1){
  for(const l of ['es','gr'])exigir(siguientes.get(ref+l)===p[l].length+1,'falta texto en '+ref)
 }
 return pasajes
}

// La proyección recibe copias de los índices. El grafo histórico no se modifica.
export function incorporarII(a,mapa,r,nodes,edges,unir){
 exigir(r.estructuraII===huellaEstructura,'revisión desconocida')
 validarEstructura(a,mapa,r.II)
 exigir([...edges.values()].some(e=>e.from==='super:S2'&&e.type==='INCLUYE_LIBRO'&&e.to==='libro:EN.II'),'falta S2 → II')
 function nodo(label,item,padre,tipo,extra={}){
  const {id,titulo,orden=1}=item,key=(label==='Macrounidad'?'macro':label.toLowerCase())+':'+id
  exigir(!nodes.has(key),'identidad ocupada '+key)
  nodes.set(key,{key,label,graphId:null,props:{uid:key,id,titulo,orden,obra:'EN',libro:2,revision:r.estructuraII,origen:'registrado',contexto:'II.1 · '+a.unidad.titulo,...extra}})
  unir(padre,tipo,key,{orden})
  return key
 }
 const ma=nodo('Macrounidad',a.macro,'libro:EN.II','CONTIENE_MACROUNIDAD',{...a.macro,origen:'propuesto',contexto:'II.1–4 · propuesta con cobertura de II.1'})
 const u=nodo('Unidad',a.unidad,ma,'CONTIENE_UNIDAD',{...a.unidad,macro:ma,contexto:'II.1 · '+a.macro.titulo})
 const subs=new Map(a.recortes.map(s=>[s.id,s]))
 for(const m of a.momentos){
  const mk=nodo('Momento',m,u,'CONTIENE_MOMENTO',{unidad:a.unidad.id,macro:ma,capitulo:1,ref:subs.get(m.subs[0]).ref})
  for(const id of m.subs){
   const sub=subs.get(id),ref=sub.ref,p=mapa.refs.get(ref).p
   const sk=nodo('Subunidad',sub,mk,'CONTIENE_SUBUNIDAD',{ref,capitulo:1,parrafo_local:p.number,contexto:'II.1 §'+p.number+' · '+m.titulo,unidad:a.unidad.id,momento:m.id,macro:ma,
    es:p.es.slice(...sub.es),gr:p.gr.slice(...sub.gr),es_inicio:sub.es[0],es_fin:sub.es[1],gr_inicio:sub.gr[0],gr_fin:sub.gr[1]})
   unir(sk,'EN_PARRAFO','parrafo:'+ref,{ref,orden:sub.orden})
  }
 }
}
export const ejemplosII=[
 ['S2 y el Libro II',"MATCH (s:Superunidad)-[:INCLUYE_LIBRO]->(l:Libro)-[:CONTIENE_MACROUNIDAD]->(a:Macrounidad)-[:CONTIENE_UNIDAD]->(u:Unidad) WHERE s.id = 'S2' RETURN l.id, a.titulo, a.estado, u.titulo",'La primera división de II.1–4 es provisional. Solo está editado II.1.'],
 ['Seis momentos',"MATCH (u:Unidad)-[:CONTIENE_MOMENTO]->(m:Momento) WHERE u.id = 'EN.2.1' RETURN m.orden, m.titulo, m.ref",'Doble clic en un momento para desplegar sus recortes.'],
 ['25 recortes',"MATCH (m:Momento)-[:CONTIENE_SUBUNIDAD]->(s:Subunidad)-[:EN_PARRAFO]->(p:Parrafo) WHERE p.libro = 2 RETURN m.orden, s.id, s.titulo, p.ref LIMIT 25",'Elegí un recorte debajo del grafo para leerlo resaltado en ambas lenguas.'],
 ['Actividades y disposiciones',"MATCH (m:Momento)-[:CONTIENE_SUBUNIDAD]->(s:Subunidad) WHERE m.id = 'EN.2.1.m06' RETURN s.id, s.es, s.gr",'§4 · Compará la generalización, la consecuencia práctica y el cierre educativo.']
].map(([title,query,guide])=>({title,query,guide}))

// Árboles usa un índice efímero. Los números locales de II nunca son claves de P.
export function arbolConLibros(pack,graph){
 const d=pack.data,D={...d.D},parent={...d.parent},P={...d.P},moments=[...d.moments]
 const libros=[]
 for(const [k,x] of Object.entries(D))if(x.kind==='Superunidad'){
  const refs=[...graph.edges.values()].filter(e=>e.type==='INCLUYE_LIBRO'&&e.from===k).map(e=>e.to)
  exigir(refs.length,'superunidad sin libro')
  D[k]={...x,links:refs}
  for(const id of refs){
   const b=graph.nodes.get(id).props,num=b.id.slice(3),meta='Libro '+num
   const links=[...graph.edges.values()].filter(e=>e.from===id&&e.type==='CONTIENE_MACROUNIDAD').map(e=>e.to)
   const nombre=x.desc.split('\n').find(t=>t.startsWith(meta+' · '))?.slice(meta.length+3)||b.titulo
   D[id]={kind:'Libro',title:nombre,meta,desc:links.length?(num==='I'?'Edición del Libro I.':'Edición parcial · II.1'):'Solo índice.',links}
   libros.push(id);parent[id]=k
   for(const m of links)parent[m]=id
  }
 }
 exigir(libros.length===10&&new Set(libros).size===10,'distribución de libros')
 const a=graph.estructuraII
 if(a){
  const ma='macro:'+a.macro.id,u='unidad:'+a.unidad.id
  exigir(D['libro:EN.II'].links.includes(ma),'falta macrounidad del II')
  D[ma]={kind:'Macrounidad',title:a.macro.titulo,meta:a.macro.capitulos+' · propuesta',desc:'Cobertura actual · II.1',links:[u]}
  D[u]={kind:'Unidad',title:a.unidad.titulo,meta:'II.1',desc:a.unidad.pregunta,links:[]};parent[u]=ma
  for(const m of a.momentos){
   const k='momento:'+m.id,ref=graph.nodes.get(k).props.ref,num=graph.nodes.get('parrafo:'+ref).props.numero
   D[k]={kind:'Momento',title:m.titulo,meta:n2(m.orden),tag:'registrado',ref:'II.1 §'+num,links:[],libro:'II'}
   parent[k]=u;D[u].links.push(k);moments.push(k)
   P[ref]=graph.nodes.get('parrafo:'+ref).props
   for(const id of m.subs){
    const sk='subunidad:'+id,s=graph.nodes.get(sk).props
    D[sk]={kind:'Subunidad',title:s.titulo,meta:'S'+n2(s.orden)+' · II.1 §'+num,p:ref,numero:num,libro:'II',links:[],es:[s.es_inicio,s.es_fin],gr:[s.gr_inicio,s.gr_fin]}
    D[k].links.push(sk);parent[sk]=k
   }
  }
 }
 return {...pack,data:{...d,D,parent,P,moments,libros}}
}
