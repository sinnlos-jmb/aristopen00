// Cierre editorial de II.1. La edición conserva los originales y sus revisiones.
export const claveCierre='biblioteca.EN.2.1.cierre.v1'
export const huellaCierre='e3895e4f7e3923fafc044ec9358dd9d5a10d5293307a4070688d3ff9157b2979'
const ok=(v,m)=>{if(!v)throw Error('Cierre de II.1 · '+m)}
const codigo=n=>'S'+String(n).padStart(2,'0')
const serie=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const uno=(lista,p)=>{const x=lista.filter(p);ok(x.length===1,'referencia ausente o ambigua');return x[0]}
export function validarCierre({cierreII:c,notasII,argumentosII:a,estructuraII:s,fichasII:f,lexicoII:l,lecturasII:v,manifestacionesII:m,revisiones:r},mapa){
 ok(c.estado==='publicado'&&c.version===1&&c.voz==='Ágora'&&c.unidad==='EN.2.1'&&r.cierreII===huellaCierre&&r.II===c.revisionTexto&&r.fichasII===c.revisionFichas&&f,'revisión incompatible')
 ok(serie(c.ejes.map(e=>e.id),['argumento','formacion','felicidad'])&&c.ejes.every(e=>e.titulo&&e.pregunta),'ejes')
 ok(c.rutas.length===12&&serie(c.rutas.map(x=>x.codigo),a.preguntas.map(q=>q.codigo)),'orden y cobertura de preguntas')
 ok(serie(c.rutas.filter(x=>x.siguiente).map(x=>[x.codigo,x.siguiente]),[['Q04','II.2'],['Q06','II.2']]),'paso a II.2')
 const fich=k=>uno(f.fichas,x=>x.codigo===k)
 for(const [i,t] of c.rutas.entries()){
  const q=a.preguntas[i],art=uno(fich(t.ficha).articulaciones,x=>x.letra===t.letra)
  ok(q.estado==='abierta'&&q.voz==='Ágora'&&art.contexto.includes(q.codigo)&&t.criterio.trim(),'articulación de '+t.codigo)
  ok(t.ejes.length&&new Set(t.ejes).size===t.ejes.length&&t.ejes.every(k=>c.ejes.some(e=>e.id===k)),'ejes de '+t.codigo)
  ok(t.retomar===(q.codigo==='Q11'?'F08 · La adquisición de la virtud ética · H06':q.retomar),'retomar '+t.codigo)
  ok(t.hipotesis===(['Q08','Q11'].includes(q.codigo)?'H06':undefined),'hipótesis editorial')
 }
 ok(c.ejes.every(e=>c.rutas.some(t=>t.ejes[0]===e.id)),'eje sin recorrido')
 ok(notasII.length===2&&serie(c.notas.map(x=>x.id),['EN.2.nota.boulema','EN.2.nota.hexis']),'notas de la edición')
 for(const [i,t] of c.notas.entries()){
  const n=notasII[i],o=uno(l.ocurrencias,x=>x.id===t.marca),b=uno(s.recortes,x=>x.id===o.subunidad)
  const p=mapa.refs.get(n.ref)?.p,gr=p?.gr.slice(...b.gr),ini=gr?.indexOf(n.ancla)
  ok(n.id===t.id&&n.estado==='aprobada'&&n.voz==='nuestra'&&n.texto.trim()&&n.ref===o.ref&&n.ref===b.ref&&codigo(b.orden)===t.recorte,'nota y referencia '+t.id)
  ok(ini>=0&&ini===gr.lastIndexOf(n.ancla)&&ini+b.gr[0]<=o.gr[0]&&ini+b.gr[0]+n.ancla.length>=o.gr[1]&&p.gr.slice(...o.gr)===o.forma,'ancla '+t.id)
  ok(a.nucleos.some(y=>y.codigo===t.nucleo&&y.recortes.includes(t.recorte))&&fich(t.ficha).nucleos.some(z=>z.codigo===t.nucleo),'nota y núcleo')
  ok(serie(t.preguntas,i?['Q05','Q06','Q12']:['Q03','Q09'])&&t.preguntas.every(k=>c.rutas.some(x=>x.codigo===k&&x.ficha===t.ficha)),'preguntas de la nota')
 }
 const cubiertos=new Set(a.nucleos.flatMap(x=>x.recortes)),miembros=new Set(a.nucleos.flatMap(x=>x.miembros))
 ok(s.recortes.length===25&&s.recortes.every(b=>cubiertos.has(codigo(b.orden)))&&a.proposiciones.length===35&&a.proposiciones.every(p=>miembros.has(p.codigo)),'cobertura argumentativa')
 const contexto=new Set(f.fichas.flatMap(y=>y.articulaciones.flatMap(t=>t.contexto)))
 ok([...a.preguntas,...a.hipotesis,...a.lecturas,...a.tratamientos].every(z=>contexto.has(z.codigo)),'contexto sin articulación')
 ok(serie(a.lecturas.filter(x=>x.estado==='preferente').map(x=>x.codigo).sort(),['L1B','L5B'])&&a.tratamientos.every(x=>x.estado==='incipiente')&&a.hipotesis.every(x=>x.estado==='abierta'),'estatuto de las propuestas')
 ok(serie(s.recortes.map(b=>codigo(b.orden)).filter(k=>!m.evidencias.includes(k)),['S06','S11','S18']),'recortes sin evidencia independiente')
 ok(v.lecturas.filter(x=>x.estado==='abierta').length===13&&m.manifestaciones.filter(x=>x.lectura==='abierta').length===4,'pendientes declarados')
 ok(serie(l.ocurrencias.filter(x=>x.lema==='πολιτεία').map(x=>x.forma),['πολιτεία','πολιτείας']),'S14')
}
export function incorporarCierre(d,mapa,nodes,edges,unir){
 validarCierre(d,mapa)
 const {cierreII:c,argumentosII:a,fichasII:f}=d,revision=huellaCierre,voz='Ágora'
 const crear=(key,label,p)=>{
  ok(!nodes.has(key),'identidad ocupada '+key)
  nodes.set(key,{key,label,graphId:null,props:{...p,uid:key,revision,voz}})
 }
 const conectar=(x,t,y,rol,p={})=>unir(x,t,y,{rol,revision,voz,...p})
 const fk=k=>f.fichas.find(z=>z.codigo===k).key
 const qk=k=>'interrogante:'+a.preguntas.find(z=>z.codigo===k).id
 const inicial=edges.size
 for(const e of c.ejes)crear('investigacion:'+e.id,'EjeInvestigacion',{...e,estado:'en investigación'})
 for(const t of c.rutas){
  const key=qk(t.codigo),q=nodes.get(key)
  ok(q?.label==='Interrogante'&&q.props.codigo===t.codigo,'interrogante '+t.codigo)
  nodes.set(key,{...q,props:{...q.props,retomar:t.retomar,contexto:'Retomar en '+t.retomar,criterio:t.criterio,eje:t.ejes[0],revisionEditorial:revision,...(t.siguiente?{siguiente:t.siguiente}:{})}})
  t.ejes.forEach((id,i)=>conectar('investigacion:'+id,'ORGANIZA_PREGUNTA',key,i?'complementario':'principal'))
  conectar(key,'SE_RETOMA_EN',fk(t.ficha),'lectura editorial',{articulacion:t.letra})
  if(t.hipotesis)conectar(key,'EXPLORA_HIPOTESIS','hipotesis:EN.2.1.h06','hipótesis abierta de Ágora')
 }
 for(const [i,t] of c.notas.entries()){
  const n=d.notasII[i],k='nota:'+n.id,p='parrafo:'+n.ref
  crear(k,'Nota',{...n,coleccion:'laterales',revision_notas:c.revisionNotas,unidad:c.unidad,libro:2,obra:'EN',capitulo:1,recorte:t.recorte})
  conectar(p,'TIENE_NOTA',k,'lectura lateral')
  conectar(k,'REFERENCIA_EN',p,'nota')
  conectar(fk(t.ficha),'TIENE_NOTA',k,'aclaración terminológica')
  conectar('nucleo:EN.2.1.'+t.nucleo.toLowerCase(),'TIENE_NOTA',k,'contexto de lectura')
  conectar('subunidad:'+d.lexicoII.ocurrencias.find(o=>o.id===t.marca).subunidad,'TIENE_NOTA',k,'ancla griega')
  conectar(t.marca,'TIENE_NOTA',k,'uso léxico')
  t.preguntas.forEach((q,j)=>conectar(k,'ABRE_PREGUNTA',qk(q),'lectura relacionada',{estudio:'II.1',orden:j+1}))
 }
 ok(edges.size-inicial===48,'relaciones incompletas')
}
export const consultasCierre=[
 ['Notas de II.1',"MATCH (p:Parrafo)-[:TIENE_NOTA]->(n:Nota) WHERE p.libro = 2 RETURN p.ref, n.bekker, n.titulo, n.ancla",'Dos notas editoriales sobre la traducción.'],
 ['De la forma a la nota',"MATCH (o:Ocurrencia)-[:TIENE_NOTA]->(n:Nota) WHERE n.unidad = 'EN.2.1' RETURN o.forma, o.glosa, n.titulo",'Cada enlace identifica una ocurrencia precisa.'],
 ['Preguntas de las notas',"MATCH (n:Nota)-[r:ABRE_PREGUNTA]->(q:Interrogante) WHERE r.estudio = 'II.1' RETURN n.titulo, q.codigo, q.pregunta",'Son relaciones editoriales.'],
 ['Ejes de II.1',"MATCH (e:EjeInvestigacion)-[r:ORGANIZA_PREGUNTA]->(q:Interrogante) WHERE r.rol = 'principal' RETURN e.titulo, q.codigo, q.pregunta, q.retomar",'Una entrada principal por pregunta.'],
 ['Cruces de investigación',"MATCH (e:EjeInvestigacion)-[r:ORGANIZA_PREGUNTA]->(q:Interrogante) WHERE r.rol = 'complementario' RETURN e.titulo, q.codigo, q.pregunta",'Una misma pregunta puede aparecer en dos recorridos.'],
 ['Para volver en II.2',"MATCH (q:Interrogante)-[r:SE_RETOMA_EN]->(f:Ficha) WHERE q.siguiente = 'II.2' RETURN q.codigo, q.pregunta, f.titulo, r.articulacion",'Agenda de lectura de II.2.'],
 ['Felicidad como orientación',"MATCH (q:Interrogante)-[:EXPLORA_HIPOTESIS]->(h:Hipotesis) WHERE h.id = 'EN.2.1.h06' RETURN q.codigo, h.formulacion, h.contexto",'H06 es una hipótesis de Ágora. La felicidad no se nombra en II.1.']
].map(([title,query,guide])=>({title,query,guide}))
