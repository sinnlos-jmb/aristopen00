// M3.1g · Cada papel es local a un núcleo. La evidencia se identifica por el recorte.
export const claveManifestaciones='biblioteca.EN.2.1.manifestaciones.v1'
export const huellaManifestaciones='593c3ce91a2bf91558c46558abc1bf30bb7c687d678a8cf1afa271dc3f9c6506'
const exigir=(ok,msg)=>{if(!ok)throw Error('Manifestaciones II.1 · '+msg)}
const unique=(a,k)=>{const m=new Map(a.map(x=>[x[k],x]));exigir(m.size===a.length,'identidad duplicada '+k);return m}
const texto=x=>typeof x==='string'&&x.trim().length>0
const familias={"miembro_de_division": "clasificatoria", "via_de_adquisicion": "dinamica", "requiere": "condicional", "se_distingue_de": "contrastiva", "contrasta_con": "contrastiva", "se_caracteriza_en_escala_publica": "determinativa", "se_determina_por": "determinativa", "no_determina_por_si_sola": "condicional", "se_caracteriza_como": "determinativa", "se_cualifica_por": "determinativa"}
export function validarManifestaciones(d,arg,lex,lecturas,r,tipos=familias){
 exigir(r.manifestacionesII===huellaManifestaciones&&d?.estado==='publicado'&&d.version===1&&d.unidad==='EN.2.1'&&
  arg?.unidad===d.unidad&&lecturas?.unidad===d.unidad&&lex?.unidad===d.unidad&&
  d.revisionLecturas===r.lecturasII&&d.revisionArgumentos===r.argumentosII&&lecturas.revisionLexico===r.lexicoII,'revisión distinta')
 exigir(d.manifestaciones.length===47&&d.relaciones.length===33&&d.evidencias.length===22,'cobertura')
 const ns=unique(arg.nucleos,'codigo'),ps=unique(arg.proposiciones,'codigo'),ls=unique(lecturas.lecturas,'id')
 const xs=unique([...lex.ocurrencias,...lex.sintagmas],'id'),ms=unique(d.manifestaciones,'id'),pares=new Set(),usos=new Set()
 unique(d.relaciones,'id')
 function test(n,p){
  const s=ps.get(p)?.recorte
  exigir(ns.get(n)?.miembros.includes(p)&&ns.get(n).recortes.includes(s),'proposición fuera de '+n+' · '+p)
  usos.add(n+'|'+s)
  return s
 }
 const editorial=x=>x.voz==='nuestra'&&x.estado==='propuesto'
 for(const m of ms.values()){
  const y=ls.get(m.marca),x=xs.get(m.marca)
  exigir(editorial(m)&&m.id.startsWith(d.unidad+'.'+m.nucleo.toLowerCase()+'.')&&texto(m.papel_local)&&texto(m.determinacion),'papel '+m.id)
  exigir(test(m.nucleo,m.proposicion)===m.recorte&&x?.subunidad===d.unidad+'.r'+m.recorte.slice(1)&&x.forma===m.ancla,'ancla '+m.id)
  exigir(y?.concepto==='concepto:'+m.concepto&&m.lectura===y.estado&&m.sentido===(y.sentido?.split(':').at(-1)??null)&&
   (m.lectura!=='abierta'||m.sentido===null),'asignación '+m.id)
  exigir(m.expreso===(m.lectura!=='contextual')&&(m.expreso||texto(m.justificacion_implicito)),'mediación '+m.id)
 }
 for(const x of d.relaciones){
  const par=x.de+'|'+x.rel+'|'+x.a
  exigir(editorial(x)&&texto(x.justificacion)&&!pares.has(par)&&x.de!==x.a&&ms.get(x.de)?.nucleo===x.nucleo&&ms.get(x.a)?.nucleo===x.nucleo,'extremos '+x.id)
  exigir(Object.hasOwn(familias,x.rel)&&familias[x.rel]===x.familia&&tipos?.[x.rel]===x.familia,'tipo o familia '+x.rel)
  exigir(x.proposiciones.length&&new Set(x.proposiciones).size===x.proposiciones.length,'apoyo '+x.id)
  x.proposiciones.forEach(p=>test(x.nucleo,p));pares.add(par)
 }
 for(const n of ns.keys())exigir(d.relaciones.some(x=>x.nucleo===n),'sin relaciones '+n)
 for(const m of ms.keys())exigir(d.relaciones.some(x=>x.de===m||x.a===m),'manifestación aislada '+m)
 exigir([...new Set([...usos].map(k=>k.split('|')[1]))].sort().join()===d.evidencias.join(),'evidencias')
 return usos
}
export function incorporarManifestaciones(datos,nodes,edges,unir){
 const {manifestacionesII:d,revisiones:r}=datos
 const usos=validarManifestaciones(d,datos.argumentosII,datos.lexicoII,datos.lecturasII,r)
 const revision=r.manifestacionesII,antes=edges.size
 const mk=id=>'manifestacion:'+id,ek=s=>'evidencia:EN.2.1.'+s.toLowerCase(),nk=n=>'nucleo:EN.2.1.'+n.toLowerCase()
 function poner(key,label,props){
  exigir(!nodes.has(key),'identidad ocupada '+key)
  nodes.set(key,{key,label,graphId:null,props:{uid:key,obra:'EN',libro:2,capitulo:1,unidad:d.unidad,revision,...props}})
 }
 function link(a,t,b,p={}){
  exigir(nodes.has(a)&&nodes.has(b),'extremo ausente '+a+' / '+b)
  unir(a,t,b,{...p,revision})
 }
 for(const s of d.evidencias){
  const id=d.unidad+'.'+s.toLowerCase(),subunidad=d.unidad+'.r'+s.slice(1),k=ek(s),v=nodes.get('subunidad:'+subunidad)?.props
  exigir(v?.revision===r.estructuraII&&texto(v.gr)&&texto(v.es),'recorte '+s)
  poner(k,'Evidencia',{id,evidenciaId:id,subunidad,recorte:s,titulo:s+' · '+v.titulo,tipo:'textual',ancla:v.gr,gr_ancla:v.gr,es_ancla:v.es,ref:v.ref,parrafo_local:v.parrafo_local})
  link(k,'LOCALIZADO_EN','subunidad:'+subunidad)
  link(k,'ANCLADA_EN','parrafo:'+v.ref)
 }
 for(const k of usos){
  const [n,s]=k.split('|')
  link(nk(n),'FUNDAMENTADO_EN',ek(s),{rol:'base de la lectura local',voz:'nuestra',estado:'propuesto'})
 }
 for(const m of d.manifestaciones){
  const k=mk(m.id),c='concepto:'+m.concepto,x=nodes.get(m.marca)?.props,e=nodes.get(ek(m.recorte)).props
  exigir(x?.revision===r.lexicoII&&x.ref===e.ref&&x.subunidad===e.subunidad&&x.forma===m.ancla&&nodes.has(c),'origen '+k)
  const {lectura:baseLexica,...resto}=m
  poner(k,'Manifestacion',{...resto,baseLexica,titulo:nodes.get(c).props.titulo+' · '+m.papel_local,nucleo:d.unidad+'.'+m.nucleo.toLowerCase(),contexto:m.nucleo,
   glosa:x.glosa,subunidad:x.subunidad,ref:x.ref,evidencia:e.id,parrafo_local:e.parrafo_local})
  link(nk(m.nucleo),'CONTIENE_MANIFESTACION',k)
  link(k,m.lectura==='abierta'?'CONCEPTO_EN_ESTUDIO':'MANIFIESTA',c,{rol:m.lectura})
  link(k,'FUNDAMENTADO_EN',ek(m.recorte))
  link(k,'TIENE_ANCLA',m.marca)
  link(k,'EN_PROPOSICION','proposicion:EN.2.1.'+m.proposicion.toLowerCase())
  if(m.sentido)link(k,m.lectura==='directa'?'TIENE_SENTIDO':'SENTIDO_CONTEXTUAL','sentido:'+m.concepto+':'+m.sentido)
 }
 for(const x of d.relaciones)link(mk(x.de),'RELACION_CONTEXTUAL',mk(x.a),{...x,tipo:x.rel,relacionId:x.id})
 exigir(edges.size-antes===361,'vínculos inesperados')
}
export const consultasManifestaciones=[
 ['Papeles locales',"MATCH (n:Nucleo)-[:CONTIENE_MANIFESTACION]->(m:Manifestacion) WHERE n.unidad = 'EN.2.1' RETURN n.codigo, m.ancla, m.papel_local, m.baseLexica LIMIT 50",'Una manifestación expresa el papel del concepto dentro del núcleo.'],
 ['Relaciones de II.1',"MATCH (a:Manifestacion)-[r:RELACION_CONTEXTUAL]->(b:Manifestacion) WHERE a.unidad = 'EN.2.1' RETURN a.contexto, a.ancla, r.tipo, b.ancla, r.justificacion LIMIT 40",'Las propuestas de Ágora relacionan dos manifestaciones del mismo núcleo.'],
 ['S22 · Una fuente, dos núcleos',"MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE e.evidenciaId = 'EN.2.1.s22' RETURN n.codigo, e.evidenciaId, e.gr_ancla, e.es_ancla",'El mismo recorte se reutiliza sin duplicar evidencia.'],
 ['S22 · Dos funciones de ἕξεις',"MATCH (m:Manifestacion)-[:TIENE_ANCLA]->(a:Ocurrencia) WHERE a.uid = 'oc.EN.2.1.22.04' RETURN m.contexto, m.papel_local, m.determinacion, a.forma",'Compará la explicación de N05 y el uso práctico en N06.'],
 ['N03 · Legislación',"MATCH (a:Manifestacion)-[r:RELACION_CONTEXTUAL]->(b:Manifestacion) WHERE a.nucleo = 'EN.2.1.n03' RETURN a.papel_local, r.familia, b.papel_local, r.justificacion",'Distinguir propósito y ejecución.'],
 ['N04 · Contrastes',"MATCH (a:Manifestacion)-[r:RELACION_CONTEXTUAL]->(b:Manifestacion) WHERE a.nucleo = 'EN.2.1.n04' AND r.tipo = 'contrasta_con' RETURN a.ancla, b.ancla, a.ref, r.justificacion",'Los pares están en el pasaje. La doctrina del término medio sigue por desarrollar.'],
 ['Contexto · Sentidos abiertos',"MATCH (m:Manifestacion)-[:CONCEPTO_EN_ESTUDIO]->(c) WHERE m.unidad = 'EN.2.1' RETURN m.contexto, m.ancla, c.titulo, m.determinacion",'El texto presenta actividades y su función se estudia sin resolver la cuestión de II.4.'],
 ['Contexto · Vías de adquisición',"MATCH (a:Manifestacion)-[r:RELACION_CONTEXTUAL]->(b:Manifestacion) WHERE a.unidad = 'EN.2.1' AND r.tipo = 'via_de_adquisicion' RETURN a.contexto, a.ancla, b.ancla, r.justificacion",'La repetición de S22 representa dos usos del mismo pasaje.'],
 ['Contexto · Disposición',"MATCH (m:Manifestacion)-[:TIENE_SENTIDO]->(s:Sentido) WHERE m.unidad = 'EN.2.1' AND s.uid = 'sentido:estatico:hexis:disposicion' RETURN m.contexto, m.papel_local, m.ref, m.proposicion",'Compará S22 y S24 en los dos núcleos finales.']
].map(([title,query,guide])=>({title,query,guide}))
