// II.1 · Compartido por el servidor y la proyección de lectura.
export const claveArgumentos='biblioteca.EN.2.1.argumentos.v1'
export const huellaArgumentos='85d49b6d234cbf9bf85bff4b49a8699b773217444c76e4a4ba12e5f93a5c36cd'
const grupos={
 nucleos:['Nucleo','N',6],proposiciones:['Proposicion','P',35],premisas:['Premisa','PR',4],
 nexos:['Nexo','',19],hipotesis:['Hipotesis','H',6],lecturas:['Lectura','L',4],
 preguntas:['Interrogante','Q',12],tratamientos:['Tratamiento','T',3]
}
const check=(v,m)=>{if(!v)throw Error('Argumentos de II.1 · '+m)}
const numero=i=>String(i).padStart(2,'0')
const texto=s=>typeof s==='string'&&s.trim().length>0
function lista(a,test){
 return Array.isArray(a)&&a.length>0&&new Set(a).size===a.length&&a.every(test)
}
export function validarArgumentos(d,a,r){
 check(d?.estado==='publicado'&&d.version===1&&d.obra==='EN'&&d.libro===2&&d.unidad==='EN.2.1'&&
 a?.unidad?.id===d.unidad&&a.revisionTexto===d.revisionTexto&&d.revisionTexto===r.II&&d.revisionEstructura===r.estructuraII&&r.argumentosII===huellaArgumentos,'edición incompatible')
 const idx=new Map(a.recortes.map(s=>['S'+numero(s.orden),s]))
 const sec=[3,5,2,3,3,3].flatMap((n,i)=>Array.from({length:n},(_,j)=>'N0'+(i+1)+'.'+(j+1)))
 for(const [k,[,pref,n]] of Object.entries(grupos)){
  check(d[k]?.length===n,k)
  for(const [i,x] of d[k].entries()){
   const c=k==='nexos'?sec[i]:k==='lecturas'?['L1A','L1B','L5A','L5B'][i]:pref+numero(i+1)
   check(x.codigo===c&&x.id==='EN.2.1.'+c.toLowerCase()&&!idx.has(c)&&x.voz===(k==='proposiciones'?'Aristóteles':'Ágora'),c+' · identificador o atribución')
   idx.set(c,x)
  }
 }
 const es=p=>c=>idx.has(c)&&p.test(c)
 const s=es(/^S/),p=es(/^P\d/),n=es(/^N\d\d$/)
 for(const x of d.proposiciones)check(x.clase==='paráfrasis editorial'&&texto(x.formulacion)&&s(x.recorte),x.codigo)
 for(const x of d.nucleos)check(texto(x.titulo)&&texto(x.pregunta)&&lista(x.recortes,s)&&lista(x.miembros,p),x.codigo)
 for(const k of ['hipotesis','preguntas','premisas','tratamientos'])for(const x of d[k]){
  check(lista(x.recortes,s)&&texto(x.formulacion||x.pregunta||x.titulo),x.codigo)
  if(k==='tratamientos')check(n(x.nucleo)&&x.estado==='incipiente',x.codigo)
  else if(k!=='premisas')check(lista(x.nucleos,n)&&x.estado==='abierta',x.codigo)
 }
 for(const x of d.lecturas)check(n(x.nucleo)&&p(x.proposicion)&&texto(x.formulacion)&&x.estado===(x.codigo.endsWith('B')?'preferente':'alternativa'),x.codigo)
 for(const x of d.nexos){
  const nuc=idx.get(x.nucleo)
  check(x.codigo.startsWith(x.nucleo+'.')&&n(x.nucleo)&&texto(x.justificacion)&&texto(x.limite)&&texto(x.tipo)&&
    lista(x.desde,c=>nuc.miembros.includes(c)||nuc.recortes.includes(c)||es(/^PR/)(c))&&nuc.miembros.includes(x.hacia)&&
    !x.desde.includes(x.hacia)&&(!x.paso||nuc.miembros.includes(x.paso)),x.codigo+' · premisas, destino o alcance')
 }
 check(a.recortes.every(t=>d.nucleos.some(u=>u.recortes.includes('S'+numero(t.orden))))&&
 d.proposiciones.every(t=>d.nucleos.some(u=>u.miembros.includes(t.codigo))),'cobertura')
 return idx
}

export function incorporarArgumentos(d,a,r,nodes,unir){
 const idx=validarArgumentos(d,a,r)
 const keys=new Map(a.recortes.map(s=>['S'+numero(s.orden),'subunidad:'+s.id]))
 for(const [k,[label]] of Object.entries(grupos))for(const v of d[k]){
  const key=label.toLowerCase()+':'+v.id
  check(!nodes.has(key),'identidad ocupada '+key)
  keys.set(v.codigo,key)
  const rec=v.recorte&&idx.get(v.recorte)
  const props={uid:key,libro:2,obra:'EN',capitulo:1,unidad:d.unidad,revision:r.argumentosII,
   titulo:v.codigo+' · '+(v.tipo||v.termino||v.titulo||v.formulacion),clase:label+' · '+v.voz,estado:'revisión editorial',
   ...v,...(rec?{ref:rec.ref,subunidad:rec.id}:{}),
   ...(v.tipo?{formulacion:v.justificacion+' Límite · '+v.limite}:{}),
   ...(v.pregunta?{problema:v.pregunta}:{}),
   ...(v.retomar?{contexto:v.contexto||'Retomar en '+v.retomar}:{})}
  nodes.set(key,{key,label,props,graphId:null})
 }
 function link(x,t,y,rol,orden){
  const from=keys.get(x),to=keys.get(y)
  check(nodes.has(from)&&nodes.has(to),x+' / '+y)
  unir(from,t,to,{rol,orden})
 }
 const uno=(a,t,bs,rol)=>bs.forEach((b,i)=>link(a,t,b,rol,i+1))
 for(const x of d.nucleos){
  unir('unidad:'+d.unidad,'CONTIENE_NUCLEO',keys.get(x.codigo),{rol:'reconstrucción editorial'})
  uno(x.codigo,'CONTIENE_PROPOSICION',x.miembros,'miembro')
  uno(x.codigo,'LEE_RECORTE',x.recortes,'base o contexto')
 }
 for(const p of d.proposiciones)link(p.codigo,'PARAFRASEA',p.recorte,'texto bilingüe')
 for(const x of d.nexos){
  link(x.nucleo,'CONTIENE_NEXO',x.codigo,x.tipo)
  x.desde.forEach((v,i)=>link(v,'ENTRADA_DE',x.codigo,idx.get(v).clase||'ejemplo',i+1))
  if(x.paso)link(x.codigo,'PASA_POR',x.paso,'paso intermedio')
  link(x.codigo,'DESTINO_DEL_NEXO',x.hacia,x.modo)
 }
 for(const x of d.lecturas){
  link(x.nucleo,'ADMITE_LECTURA',x.codigo,x.estado)
  link(x.codigo,'INTERPRETA',x.proposicion,x.termino)
 }
 for(const [k,t] of [['hipotesis','EXPLORA_HIPOTESIS'],['preguntas','ABRE_PREGUNTA'],['tratamientos','REGISTRA_TRATAMIENTO'],['premisas',null]]){
  for(const x of d[k]){
   if(t)for(const nu of x.nucleos||[x.nucleo])link(nu,t,x.codigo,x.estado)
   uno(x.codigo,'TOMA_COMO_CONTEXTO',x.recortes,'contexto editorial')
  }
 }
}
export const consultasArgumentos=[
 ['Núcleos de II.1',"MATCH (u:Unidad)-[:CONTIENE_NUCLEO]->(n:Nucleo) WHERE u.id = 'EN.2.1' RETURN n.codigo, n.titulo, n.pregunta",'Cada núcleo puede compartir recortes y proposiciones con otros.'],
 ['35 proposiciones',"MATCH (p:Proposicion)-[:PARAFRASEA]->(s:Subunidad) WHERE p.unidad = 'EN.2.1' RETURN p.codigo, p.formulacion, s.id, s.ref LIMIT 35",'Elegí un recorte para leer la formulación original en ambas lenguas.'],
 ['19 nexos',"MATCH (n:Nucleo)-[:CONTIENE_NEXO]->(x:Nexo) WHERE n.unidad = 'EN.2.1' RETURN n.codigo, x.tipo, x.modo, x.hacia, x.limite",'El destino de un contraste no es una conclusión deductiva.'],
 ['Premisas reconstruidas',"MATCH (p:Premisa)-[:ENTRADA_DE]->(x:Nexo) WHERE p.unidad = 'EN.2.1' RETURN p.codigo, p.formulacion, x.codigo",'Los supuestos son reconstrucciones de Ágora.'],
 ['De la explicación a la educación',"MATCH (p)-[:ENTRADA_DE]->(x:Nexo)-[:DESTINO_DEL_NEXO]->(s:Proposicion) WHERE x.id = 'EN.2.1.n06.1' RETURN p.codigo, x.tipo, s.formulacion",'PR04 explicita el supuesto práctico. Compará el orden del argumento con el texto.'],
 ['Lecturas de ὁμοίων',"MATCH (l:Lectura)-[:INTERPRETA]->(p:Proposicion)-[:PARAFRASEA]->(s:Subunidad) WHERE p.id = 'EN.2.1.p32' RETURN l.estado, l.formulacion, s.ref",'La lectura B tiene prioridad. Las dos son compatibles.'],
 ['H06 · Felicidad',"MATCH (n:Nucleo)-[:EXPLORA_HIPOTESIS]->(h:Hipotesis) WHERE h.id = 'EN.2.1.h06' RETURN n.codigo, h.formulacion, h.horizontal, h.vertical",'Hipótesis de Ágora, abierta para N01, N05 y N06.'],
 ['Antecedentes',"MATCH (t:Tratamiento)-[:TOMA_COMO_CONTEXTO]->(s:Subunidad) WHERE t.unidad = 'EN.2.1' RETURN t.titulo, t.estado, s.id, t.retomar",'Tratamientos incipientes en su contexto.'],
 ['Preguntas de II.1',"MATCH (q:Interrogante) WHERE q.unidad = 'EN.2.1' RETURN q.codigo, q.pregunta, q.retomar",'Preguntas editoriales abiertas.']
].map(([title,query,guide])=>({title,query,guide}))
