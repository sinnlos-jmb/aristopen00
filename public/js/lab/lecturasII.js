// M3.1f · Solo se anotan usos concretos del II. Los lexemas compartidos y los dos árboles se conservan.
export const claveLecturas='biblioteca.EN.2.1.lecturas.v1'
export const huellaLecturas='1d1c1120562ee34f774e1d1353d62f22f5ba4c7fb44d1f361c3747a2b79fa520'
const exigir=(v,s)=>{if(!v)throw Error('Lecturas de II.1 · '+s)}
const tipoC={directa:'REMITE_A',contextual:'CONTEXTO_CONCEPTUAL',abierta:'CONCEPTO_EN_ESTUDIO'}
const tipoS={directa:'TIENE_SENTIDO',contextual:'SENTIDO_CONTEXTUAL'}
export function validarLecturas(d,lex,r){
 exigir(d?.estado==='publicado'&&d.voz==='Ágora'&&d.unidad==='EN.2.1'&&d.unidad===lex?.unidad&&
  d.revisionI===r.I&&d.revisionLexico===r.lexicoII&&r.lecturasII===huellaLecturas,'edición o catálogo distinto')
 const lista=[...lex.ocurrencias,...lex.sintagmas]
 exigir(d.lecturas?.length===lista.length&&lista.length===148,'cobertura incompleta')
 for(const [i,v] of d.lecturas.entries()){
  const {id,estado,concepto:c,sentido:s,funcion:f,comparar:b}=v
  exigir(id===lista[i].id&&v.motivo?.trim()&&['directa','contextual','abierta','léxica'].includes(estado),'identidad o estado '+id)
  exigir((!c||/^concepto:estatico:[a-z_]+$/.test(c))&&(!f||/^concepto:funcional:[a-z_]+$/.test(f))&&
   (!b||/^sentido:estatico:[a-z_]+:[a-z_]+$/.test(b)&&b!==s),'destino '+id)
  exigir(estado!=='léxica'||!(c||s||f||b),'reserva con vínculos '+id)
  exigir(!tipoS[estado]||c,'falta concepto '+id)
  exigir(!s||tipoS[estado]&&c&&s.startsWith(c.replace('concepto:','sentido:')+':'),'sentido de otro concepto '+id)
 }
}
export function validarDestinos(d,nodes,edges){
 const registrados=new Set()
 for(const e of edges.values())if(e.type==='REGISTRA_SENTIDO')registrados.add(e.from+'|'+e.to)
 for(const v of d.lecturas){
  for(const k of [v.concepto,v.funcion])if(k)exigir(['Concepto','Categoria'].includes(nodes.get(k)?.label),'falta '+k+' en '+v.id)
  for(const k of [v.sentido,v.comparar])if(k){
   const padre=k.slice(0,k.lastIndexOf(':')).replace('sentido:','concepto:')
   exigir(nodes.get(k)?.label==='Sentido'&&registrados.has(padre+'|'+k),'sentido sin registro '+k)
  }
 }
}
export function incorporarLecturas(d,lex,r,nodes,edges,unir){
 validarLecturas(d,lex,r);validarDestinos(d,nodes,edges)
 const ini=edges.size
 for(const v of d.lecturas){
  const {id,estado,concepto:c,sentido:s,funcion:f,comparar:b,motivo}=v
  const n=nodes.get(id)
  exigir(n?.props.revision===r.lexicoII&&n.props.unidad===d.unidad,'uso sin ancla '+id)
  nodes.set(id,{...n,props:{...n.props,lectura:estado,criterio:motivo}})
  const link=(tipo,k,rol)=>{if(k)unir(id,tipo,k,{rol,estado,voz:d.voz,justificacion:motivo,revision:r.lecturasII,ref:n.props.ref})}
  link(tipoC[estado],c,'concepto · '+estado)
  link(tipoS[estado],s,'sentido · '+estado)
  link('COMPARA_SENTIDO',b,'contraste sin asignación')
  link('RUTA_FUNCIONAL',f,'lectura funcional · '+estado)
 }
 // S22 distingue la formación de las disposiciones del uso de lo adquirido en I.8.
 const x='oc.EN.2.1.22.03',y='oc.EN.2.1.22.04'
 exigir(nodes.get(x)?.props.forma==='ἐνεργειῶν'&&nodes.get(y)?.props.forma==='ἕξεις','par de S22')
 unir(x,'FORMA_DISPOSICION',y,{rol:'actividades semejantes → disposiciones',voz:d.voz,ref:'EN:2:p4',revision:r.lecturasII,estado:'lectura local',justificacion:'N05 · S22 · P32. La interpretación de la semejanza queda abierta.'})
 exigir(edges.size-ini===248,'cantidad de vínculos')
}
export const consultasLecturas=[
 ['S22 · Formación',"MATCH (a:Ocurrencia)-[:FORMA_DISPOSICION]->(d:Ocurrencia)-[:TIENE_SENTIDO]->(s:Sentido) RETURN a.forma, d.forma, s.titulo, d.ref",'La generación se lee en S22. Comparar el uso de una disposición en I §32.'],
 ['ἕξις · Disposición en II.1',"MATCH (o:Ocurrencia)-[:TIENE_SENTIDO]->(s:Sentido) WHERE o.unidad = 'EN.2.1' AND s.uid = 'sentido:estatico:hexis:disposicion' RETURN o.forma, o.subunidad, o.glosa LIMIT 30",'Usos con sentido asignado. Las formulaciones castellanas quedan fuera.'],
 ['Hábito y habituación',"MATCH (o:Ocurrencia)-[:TIENE_SENTIDO]->(s:Sentido) WHERE o.unidad = 'EN.2.1' AND s.conceptoId = 'estatico:ethos' RETURN o.forma, o.subunidad, s.titulo",'Compará S03 con S07 y el verbo en S25.'],
 ['Actividad · Árbol funcional',"MATCH (x)-[:RUTA_FUNCIONAL]->(f) WHERE x.unidad = 'EN.2.1' AND f.uid = 'concepto:funcional:actividad' RETURN x.subunidad, x.forma, x.lectura",'S08, S10 y S22–23 cumplen funciones distintas.'],
 ['Virtud · Concepto estático',"MATCH (o:Ocurrencia)-[:REMITE_A]->(c) WHERE o.unidad = 'EN.2.1' AND c.uid = 'concepto:estatico:arete' RETURN o.forma, o.ref, c.titulo",'Virtud humana en el contexto del capítulo.'],
 ['Sentidos en contraste',"MATCH (x)-[:COMPARA_SENTIDO]->(s:Sentido) WHERE x.unidad = 'EN.2.1' RETURN x.subunidad, x.forma, s.titulo LIMIT 30",'Comparar un sentido no equivale a asignarlo.'],
 ['Lecturas abiertas',"MATCH (x) WHERE x.unidad = 'EN.2.1' AND x.lectura = 'abierta' RETURN x.forma, x.ref, x.criterio",'Conservá la cuestión abierta al leer el contexto.'],
 ['Formación · Contexto',"MATCH (x)-[:SENTIDO_CONTEXTUAL]->(s:Sentido) WHERE x.unidad = 'EN.2.1' AND x.lectura = 'contextual' RETURN x.forma, s.titulo, x.criterio",'El enlace contextual no acredita la presencia literal del nombre del concepto.']
].map(([title,query,guide])=>({title,query,guide}))
