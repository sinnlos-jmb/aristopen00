// M3.1i.1 · La unidad de cómputo es la identidad, con sus rutas conservadas.
import {createHash} from 'node:crypto'
const unicos=a=>[...new Set(a.filter(Boolean))].sort()
const normal=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const cmp=(a,b)=>a<b?-1:a>b?1:0
const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v
export const firma=v=>createHash('sha256').update(JSON.stringify(canon(v))).digest('hex')
const agrupados=(lista,clave)=>{
 const m=new Map()
 for(const v of lista){const k=clave(v);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(v)}
 return [...m].filter(([,v])=>v.length>1).map(([valor,v])=>({valor,claves:unicos(v.map(x=>x.key))}))
}
const piloto='ficha:piloto.educacion-ciudad.'
const plan=[
 [piloto+'deseo','C05 C11 C12','Examinar si habituarse a temer o a cobrar ánimo ayuda a entender la educación del deseo. C12 conserva el estatuto de hipótesis.'],
 [piloto+'oyente','C15 C16','Distinguir la formación que permite escuchar de la que se procura desde la juventud. Conservar los dos usos de esta ficha.'],
 [piloto+'legislacion','C07 C08 C09','Distinguir la finalidad del legislador, el medio y el acierto. Revisar el antecedente de p5.'],
 [piloto+'naturaleza','C02 C03 C04','Contrastar la aptitud natural y el completamiento por el hábito. Mantener abierta la lectura de πεφυκόσι.'],
 ['ficha.ergon.texto','C06','Contrastar el ejercicio excelente y la actividad mediante la que se aprende. Conservar las lecturas A y B.'],
 ['editorial:faq.lab.virtudes','C01','Volver a la división de las virtudes en I.13 y preguntar por su adquisición.'],
 ['editorial:faq.lab.felicidad','C14','Examinar la orientación hacia la felicidad. El eje vertical y la estrella son imágenes de Ágora.']
]
export function inventario(g){
 const nodes=g.nodes, avisos=[],errores=[],out=new Map(),inc=new Map(),rels=[]
 const add=(m,k,e)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(e)}
 const p=k=>nodes.get(k)?.props||{}, clase=k=>nodes.get(k)?.label
 const de=(k,t)=>(out.get(k)||[]).filter(e=>!t||e.type===t)
 const a=(k,t)=>(inc.get(k)||[]).filter(e=>!t||e.type===t)
 const ir=(k,t)=>unicos(de(k,t).map(e=>e.to))
 const keys=l=>[...nodes.keys()].filter(k=>clase(k)===l).sort()
 const ficha=keys('Ficha'),arts=keys('Articulacion')
 const tipos={SUBFICHA:['Ficha','Ficha'],ADAPTA:['Ficha','Ficha'],RELACION_EDITORIAL:['Ficha','Ficha'],USA_ARTICULACION:['Ficha','Articulacion'],CONTIENE_PROPOSICION:['Articulacion','Proposicion'],CONTIENE_NEXO:['Articulacion','Nexo']}
 for(const raw of g.edges.values()){
  const {from,to,type}=raw,{id,...props}=raw.props||{}
  if(!nodes.has(from)||!nodes.has(to)){errores.push('Destino o inicio ausente · '+[from,type,to].join(' '));continue}
  const e={from,type,to,props}
  if(tipos[type]&&[from,to].some((k,i)=>clase(k)!==tipos[type][i])&&[from,to].some(k=>['Ficha','Articulacion'].includes(clase(k))))errores.push('Tipos incompatibles · '+[from,type,to].join(' '))
  if(clase(from)==='Ficha'&&type==='REMITE_A_NUCLEO'&&clase(to)!=='Nucleo')errores.push('Núcleo inválido · '+to)
  add(out,from,e);add(inc,to,e)
  if([from,to].some(k=>clase(k)==='Ficha'))rels.push(e)
 }
 const ordenar=arr=>arr.sort((x,y)=>cmp(JSON.stringify(canon(x)),JSON.stringify(canon(y))))
 for(const m of [out,inc])for(const r of m.values())ordenar(r)
 ordenar(rels)
 if(!ficha.length)errores.push('Sin fichas en la proyección')
 // SUBFICHA admite múltiples padres. Un circuito de lectura editorial es legítimo.
 for(const tipo of ['SUBFICHA','ADAPTA']){
  const vistos=new Set(),pila=[]
  function visitar(k){
   if(pila.includes(k)){(tipo==='SUBFICHA'?errores:avisos).push('Ciclo '+tipo+' · '+[...pila.slice(pila.indexOf(k)),k].join(' → '));return}
   if(vistos.has(k))return
   pila.push(k);for(const z of ir(k,tipo))visitar(z);pila.pop();vistos.add(k)
  }
  ficha.forEach(visitar)
 }
 const nombre=k=>p(k).titulo||p(k).pregunta||p(k).id||k
 const v=k=>({key:k,id:p(k).id,titulo:nombre(k)})
 function apoyo(k){
  const sitios=ir(k,'LOCALIZADO_EN')
  return {key:k,identidadSQL:p(k).evidenciaId,subunidades:sitios,refs:unicos([p(k).ref,...ir(k,'ANCLADA_EN').map(z=>p(z).ref),...sitios.flatMap(refs)])}
 }
 function refs(k){return [p(k).ref,...ir(k,'EN_PARRAFO').map(z=>p(z).ref)]}
 const articulaciones=arts.map(k=>{
  const miembros=de(k,'CONTIENE_PROPOSICION').map(({to,props})=>({...v(to),rol:props.rol,uso:props,orden:p(to).orden,voz:p(to).voz,clase:p(to).clase,estado:p(to).estado,formulacion:p(to).formulacion,apoyos:ir(to,'FUNDAMENTADO_EN').map(apoyo)}))
  const nexos=ir(k,'CONTIENE_NEXO').map(z=>({...v(z),estado:p(z).estado,justificacion:p(z).justificacion,extremos:[...de(z),...a(z)].filter(e=>['ENTRADA','SALIDA'].includes(e.type))}))
  return {...v(k),voz:p(k).voz,fuente:p(k).fuenteId,limite:p(k).limite,pendiente:p(k).pendiente,usos:a(k,'USA_ARTICULACION').map(e=>({ficha:e.from,...e.props})),miembros,nexos}
 })
 const conexiones=keys('Conexion').map(k=>{
  const {codigo,origen,ref,recorte,nucleo,proposicion,limite,justificacion}=p(k)
  const examen=ir(k,'EXAMINA_HIPOTESIS')
  return {...v(k),codigo,origen,ref,recorte,nucleo,proposicion,limite,justificacion,examen}
 }).sort((x,y)=>cmp(x.codigo,y.codigo))
 const fichas=ficha.map(k=>{
  const t=p(k)
  if(!t.id||nodes.get(k).key!==k||t.uid&&t.uid!==k)errores.push('Identidad incompleta o incompatible · '+k)
  const pasos=ir(k,'CONTIENE_PASO'),rutas=[k,...pasos],subunidades=unicos(rutas.flatMap(z=>ir(z,'SE_APOYA_EN')).filter(z=>clase(z)==='Subunidad'))
  const nucleos=unicos(rutas.flatMap(z=>ir(z,'REMITE_A_NUCLEO'))).map(n=>{
   const vias=rutas.flatMap(z=>de(z,'REMITE_A_NUCLEO').filter(e=>e.to===n).map(e=>({desde:z,...e.props})))
   for(const rol of vias.filter(r=>r.desde===k).flatMap(r=>Array.isArray(r.roles)?r.roles:[]))
    if(!vias.some(r=>r.desde!==k&&p(r.desde).id===rol.paso&&r.rol===rol.rol))avisos.push('Revisar el rol de '+rol.paso+' · '+k+' → '+n)
   return {...v(n),vias,apoyos:ir(n,'FUNDAMENTADO_EN').map(apoyo)}
  })
  const usos=articulaciones.filter(b=>b.usos.some(u=>u.ficha===k))
  const miembros=usos.flatMap(b=>b.miembros)
  const pasajes={texto:unicos(subunidades.flatMap(refs)),nucleos:unicos(nucleos.flatMap(n=>n.apoyos.flatMap(x=>x.refs))),proposiciones:unicos(miembros.flatMap(m=>m.apoyos.flatMap(x=>x.refs)))}
  const coincidencias=[],examen=[]
  for(const c of conexiones){
   const vias=Object.keys(pasajes).filter(v=>pasajes[v].includes(c.origen))
   if(vias.length)coincidencias.push({codigo:c.codigo,ref:c.origen,vias})
   for(const art of usos)for(const m of art.miembros)if(c.examen.includes(m.key))examen.push({codigo:c.codigo,articulacion:art.key,miembro:m.key,apoyos:unicos(m.apoyos.map(x=>x.identidadSQL||x.key))})
  }
  const padres=a(k,'SUBFICHA'),hijas=de(k,'SUBFICHA')
  const grupo=k.startsWith(piloto)?'Educación':k.startsWith('ficha.ergon.')?'Érgon':k.startsWith('editorial:')?'Catálogo':'Otras'
  return {...v(k),grupo,voz:t.voz,fuente:t.fuenteId,estado:t.estado,problema:t.problema,lectura:t.interpretacion||t.adaptacion,limite:t.limite,
   padres,hijas,adapta:ir(k,'ADAPTA'),adaptaciones:unicos(a(k,'ADAPTA').map(e=>e.from)),pasos:pasos.map(v),subunidades,nucleos,
   articulaciones:usos.map(b=>b.key),preguntas:ir(k,'ABRE_PREGUNTA').map(v),pasajes,coincidencias,examen}
 })
 for(const col of agrupados(fichas,f=>f.id))errores.push('ID de ficha ambiguo · '+col.valor+' · '+col.claves.join(', '))
 const titulos=agrupados(fichas,f=>normal(f.titulo))
 const porClave=new Map(fichas.map(f=>[f.key,f]))
 for(const f of fichas){
  const hijos=new Set(),q=[f.key]
  for(const k of q)for(const r of porClave.get(k)?.hijas||[])if(!hijos.has(r.to)&&r.to!==f.key){hijos.add(r.to);q.push(r.to)}
  f.viaSubfichas=unicos([...hijos].flatMap(h=>porClave.get(h)?.nucleos.map(n=>n.key)||[]))
  if(!de(f.key).length&&!a(f.key).length)avisos.push('Ficha aislada · '+f.key)
 }
 const compartidos=keys('Nucleo').map(k=>({...v(k),fichas:fichas.filter(f=>f.nucleos.some(n=>n.key===k)).map(f=>f.key)})).filter(n=>n.fichas.length>1)
 const usosProp=new Map()
 for(const art of articulaciones)for(const m of art.miembros){
  add(usosProp,m.key,{articulacion:art.key,rol:m.rol,fichas:art.usos.map(u=>u.ficha)})
 }
 const proposicionesCompartidas=[...usosProp].filter(([,usos])=>new Set(usos.map(u=>u.articulacion)).size>1).map(([key,usos])=>({key,usos}))
 const propuestas=plan.map(([key,cs,motivo])=>({key,codigos:cs.split(' '),motivo})).filter(x=>porClave.has(x.key)&&x.codigos.every(c=>conexiones.some(y=>y.codigo===c)))
 const pendientes=conexiones.filter(c=>!propuestas.some(x=>x.codigos.includes(c.codigo))).map(c=>c.codigo)
 const relaciones=Object.fromEntries(unicos(rels.map(e=>e.type)).map(t=>[t,rels.filter(e=>e.type===t).length]))
 const resumen={fichas:fichas.length,subfichas:relaciones.SUBFICHA||0,adaptaciones:relaciones.ADAPTA||0,editoriales:relaciones.RELACION_EDITORIAL||0,
  multipadres:fichas.filter(f=>new Set(f.padres.map(e=>e.from)).size>1).length,
  pares:fichas.reduce((s,f)=>s+f.nucleos.length,0),articulaciones:articulaciones.filter(b=>b.usos.length).length,conexiones:conexiones.length}
 return {resumen,relaciones,fichas,articulaciones,compartidos,proposicionesCompartidas,titulos,incidencias:rels,conexiones,propuestas,pendientes,avisos:unicos(avisos),errores:unicos(errores)}
}
