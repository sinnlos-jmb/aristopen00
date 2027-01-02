// Las claves de ficha son estables. F01–F09 solo ordenan este recorrido.
export const claveFichas='biblioteca.EN.2.1.fichas.v1'
export const huellaFichas='dd7b38675e29059e0d7cc40e333f6a05ca96670634d5c79672c1b808a4feaaf3'
const ok=(x,s)=>{if(!x)throw Error('Fichas de II.1 · '+s)}
const tipos={N:'Nucleo',P:'Proposicion',Q:'Interrogante',H:'Hipotesis',T:'Tratamiento',L:'Lectura'}
const contexto={Q:'ABRE_PREGUNTA',H:'EXPLORA_HIPOTESIS',T:'REGISTRA_TRATAMIENTO',L:'ADMITE_LECTURA'}
const clave=c=>tipos[c[0]].toLowerCase()+':EN.2.1.'+c.toLowerCase()
const unicos=a=>new Set(a).size===a.length
const texto=s=>typeof s==='string'&&s.trim().length>0
export function validarFichas(d,{revisiones:r,argumentosII:a,conexionesII:h}){
 ok(d?.estado==='publicado'&&d.version===1&&d.unidad==='EN.2.1'&&a?.unidad===d.unidad&&h?.unidad===d.unidad&&
 r.fichasII===huellaFichas&&d.revisionI===r.I&&d.revisionII===r.II&&d.revisionArgumentos===r.argumentosII&&d.revisionConexiones===r.conexionesII,'revisión distinta')
 const fs=d.fichas,as=fs.flatMap(f=>f.articulaciones)
 ok(fs.length===9&&unicos(fs.map(f=>f.key))&&as.length===9&&unicos(as.map(t=>t.id)),'identidades')
 const idx=new Map([a.nucleos,a.proposiciones,a.preguntas,a.tratamientos,a.hipotesis,a.lecturas].flat().map(x=>[x.codigo,x]))
 const cs=fs.flatMap(f=>f.conexiones)
 ok(cs.length===16&&unicos(cs)&&h.conexiones.every(c=>cs.includes(c.codigo)),'cobertura de conexiones')
 for(const [i,f] of fs.entries()){
  ok(f.codigo==='F0'+(i+1)&&f.uso===(i<3?'referencia':i<7?'ampliación':'nueva')&&texto(f.key)&&texto(f.papel),'identidad '+f.codigo)
  if(i>=7)ok([f.titulo,f.pregunta,f.respuesta].every(texto),'ficha incompleta')
  const ns=f.nucleos.map(n=>n.codigo)
  ok(ns.length===[0,0,0,1,3,2,1,6,3][i]&&unicos(ns)&&f.nucleos.every(n=>/^N0[1-6]$/.test(n.codigo)&&texto(n.rol)),'núcleos '+f.codigo)
  ok(f.articulaciones.length===[0,0,0,1,1,1,1,2,3][i]&&unicos(f.preguntasI)&&f.preguntasI.every(q=>/^h_[a-z_]+$/.test(q)),'usos '+f.codigo)
  const miembros=new Set(ns.flatMap(n=>idx.get(n).miembros))
  for(const t of f.articulaciones){
   ok(texto(t.titulo)&&texto(t.limite)&&t.id.startsWith('art.')&&t.miembros.length&&unicos(t.miembros.map(m=>m.codigo)),'articulación '+t.id)
   for(const m of t.miembros)ok(miembros.has(m.codigo)&&texto(m.rol),'proposición ajena '+m.codigo)
   ok(unicos(t.contexto)&&t.contexto.every(c=>idx.has(c)&&contexto[c[0]]),'contexto '+t.id)
  }
 }
 ok(d.relaciones.length===8&&d.relaciones.filter(z=>z.tipo==='SUBFICHA').length===4,'composición')
 for(const x of d.relaciones)ok(['SUBFICHA','RELACION_EDITORIAL'].includes(x.tipo)&&x.desde!==x.hacia&&[x.desde,x.hacia].every(c=>fs.some(f=>f.codigo===c))&&texto(x.rol)&&texto(x.justificacion),'vínculo inválido')
}
export function incorporarFichas(datos,nodes,edges,unir){
 const d=datos.fichasII
 validarFichas(d,datos)
 const index=new Map(d.fichas.map(f=>[f.codigo,f.key]))
 const alta=new Map(),pendientes=[],pares=new Set(),previos=[...edges.values()]
 const revision=huellaFichas,estado='propuesta',voz='Ágora'
 const nodo=(key,label,props)=>{
  ok(!nodes.has(key)&&!alta.has(key)&&![...nodes.values()].some(n=>n.label===label&&n.props.id===key),'identidad ocupada '+key)
  alta.set(key,{key,label,props:{id:key,uid:key,revision,estado,voz,...props},graphId:null})
 }
 const exige=(k,l)=>ok((alta.get(k)||nodes.get(k))?.label===l,'falta '+l+' · '+k)
 const enlace=(from,type,to,label,rol,extra={})=>{
  exige(to,label)
  const par=JSON.stringify([from,type,to])
  ok(!pares.has(par)&&!previos.some(e=>e.from===from&&e.type===type&&e.to===to),'relación repetida '+par)
  pares.add(par);pendientes.push({from,type,to,props:{revision,voz,estado,rol,...extra}})
 }
 for(const f of d.fichas){
  if(f.uso==='nueva')nodo(f.key,'Ficha',{titulo:f.titulo,problema:f.pregunta,interpretacion:f.respuesta,alcance:'EN I y II',codigo:f.codigo})
  else exige(f.key,'Ficha')
 }
 const hay=(x,t,y)=>previos.some(e=>e.from===index.get(x)&&e.type===t&&e.to===index.get(y))
 ok(hay('F02','RELACION_EDITORIAL','F05')&&hay('F04','SUBFICHA','F07')&&hay('F05','SUBFICHA','F07'),'revisá las relaciones de M3.1i.1')
 for(const [i,v] of d.relaciones.entries())enlace(index.get(v.desde),v.tipo,index.get(v.hacia),'Ficha',v.rol,{justificacion:v.justificacion,orden:i+1})
 const abajo=new Map()
 for(const e of [...previos,...pendientes])if(e.type==='SUBFICHA'){
  if(!abajo.has(e.from))abajo.set(e.from,[])
  abajo.get(e.from).push(e.to)
 }
 const vistos=new Set(),pila=new Set()
 function visitar(k){
  ok(!pila.has(k),'ciclo de composición '+k)
  if(vistos.has(k))return
  pila.add(k);for(const hijo of abajo.get(k)||[])visitar(hijo)
  pila.delete(k);vistos.add(k)
 }
 for(const k of abajo.keys())visitar(k)
 for(const f of d.fichas){
  const k=f.key
  for(const [i,n] of f.nucleos.entries())enlace(k,'REMITE_A_NUCLEO',clave(n.codigo),'Nucleo',n.rol,{orden:i+1})
  for(const c of f.conexiones)enlace(k,'REMITE_A_CONEXION','conexion:II1.'+c.toLowerCase(),'Conexion',c==='C10'?'pendiente para II.3':f.uso,{justificacion:f.papel,codigo:c})
  for(const q of f.preguntasI)enlace(k,'RETOMA_PREGUNTA','horizonte:'+q,'Interrogante','pregunta previa del Libro I')
  for(const t of f.articulaciones){
   nodo(t.id,'Articulacion',{titulo:t.titulo,letra:t.letra,limite:t.limite,unidad:d.unidad,estado:t.contexto.includes('H06')?'hipótesis abierta':'propuesta'})
   enlace(k,'USA_ARTICULACION',t.id,'Articulacion',t.letra,{justificacion:f.papel})
   for(const [i,m] of t.miembros.entries())enlace(t.id,'CONTIENE_PROPOSICION',clave(m.codigo),'Proposicion',m.rol,{orden:i+1})
   for(const [i,c] of t.contexto.entries())enlace(t.id,contexto[c[0]],clave(c),tipos[c[0]],nodes.get(clave(c))?.props.estado||'contexto',{orden:i+1})
  }
 }
 ok(alta.size===11&&pendientes.length===129,'cobertura de la red')
 for(const [k,n] of alta)nodes.set(k,n)
 for(const e of pendientes)unir(e.from,e.type,e.to,e.props)
}
export const consultasFichas=[
 ['Fichas · Adquisición y subfichas',"MATCH (f:Ficha)-[r:SUBFICHA]->(s:Ficha) WHERE f.id = 'ficha.adquisicion.virtud_etica' RETURN f.titulo, r.rol, s.titulo, r.justificacion",'El papel de la subficha depende del recorrido.'],
 ['Fichas · Actividad y disposición',"MATCH (f:Ficha)-[r:REMITE_A_NUCLEO]->(n:Nucleo) WHERE f.id = 'ficha.actividad.disposicion' RETURN f.titulo, n.codigo, r.rol, n.titulo",'La ficha puede leerse por sí sola.'],
 ['Fichas · Nueve articulaciones',"MATCH (f:Ficha)-[r:USA_ARTICULACION]->(a:Articulacion) WHERE a.unidad = 'EN.2.1' RETURN f.titulo, r.rol, a.titulo, a.limite",'Cada articulación reúne proposiciones existentes.'],
 ['Fichas · Las dieciséis remisiones',"MATCH (f:Ficha)-[r:REMITE_A_CONEXION]->(c:Conexion) RETURN f.titulo, r.rol, c.codigo, c.origen, c.recorte LIMIT 20",'C10 queda pendiente para II.3.'],
 ['Fichas · Preguntas recuperadas',"MATCH (f:Ficha)-[:RETOMA_PREGUNTA]->(q:Interrogante) WHERE f.id = 'ficha.actividad.disposicion' RETURN f.titulo, q.id, q.pregunta",'Revisá las preguntas del I sobre el ejercicio y la adquisición.'],
 ['Fichas · Roles de P32',"MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE p.id = 'EN.2.1.p32' RETURN a.titulo, r.rol, p.formulacion",'La proposición es una sola, aunque cambie su papel.'],
 ['Fichas · Las dos lecturas de ὁμοίων',"MATCH (a:Articulacion)-[:ADMITE_LECTURA]->(l:Lectura) WHERE a.id = 'art.actividad.semejanza' RETURN l.estado, l.formulacion",'Conservamos la alternativa junto a la lectura preferente.'],
 ['Fichas · De la orientación a H06',"MATCH (a:Articulacion)-[:EXPLORA_HIPOTESIS]->(h:Hipotesis) WHERE h.id = 'EN.2.1.h06' RETURN a.titulo, h.estado, h.formulacion",'La orientación hacia la felicidad es una hipótesis de Ágora.']
].map(([title,query,guide])=>({title,query,guide}))
