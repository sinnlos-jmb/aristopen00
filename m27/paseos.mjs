// Ágora M2.7 · La API solo lee. La publicación requiere acceso local al servidor.
import {createHash} from 'node:crypto'
export const firma=s=>createHash('sha256').update(s,'utf8').digest('hex')
const exigir=(x,m)=>{if(!x)throw Error(m)}
const objeto=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9_-]{0,79}$/.test(x)
const lleno=x=>typeof x==='string'&&!!x.trim()
const lista=x=>Array.isArray(x)&&x.length>0
const propio=(o,k)=>Object.hasOwn(o,k)
const parrafo=n=>Number.isInteger(n)&&n>=1&&n<=52
const etiquetas=new Set('p div figure figcaption section aside summary details span small b i strong blockquote h2 h3 h4'.split(' '))

// El plano, los circuitos y los ejercicios especiales de M2.6h tienen un contrato
// propio. Se comprueban las claves y la topología, dejando libres los textos.
function estructura(v){
 if(Array.isArray(v))return v.map(estructura)
 if(objeto(v))return Object.fromEntries(Object.keys(v).sort().map(k=>[k,estructura(v[k])]))
 return typeof v
}
export function contrato(p,ep){
 const r=p.recursos
 const f=r.historia.nodos.map(n=>ep[n.episodio].perspectivas[n.destino])
 const anclas=r.red.nodes.concat(r.red.edges).map(([k,o])=>[k,o.key,o.type,o.from,o.to,o.props.id])
 return firma(JSON.stringify([estructura(r),estructura(f),anclas,r.red.guias.map(g=>g.pasos),
  r.historia.nodos.map(n=>[n.id,n.destino,n.episodio,n.parada]),
  r.historia.enlaces.map(e=>[e.id,e.de,e.a]),r.vueltas,r.desenlace,
  Object.entries(r.nodos).sort().map(([k,t])=>[k,t[3]]),p.paradas.map(t=>t.id)]))
}
const perfil='35ae90e6ea64f48f8732855619ae4531da8ba5527c8cc6738666fef5cebd36a2'
export function validar(ed,catalogo){
 exigir(ed?.formato==='agora.paseos/1'&&lista(ed.paseos)&&objeto(ed.episodios)&&objeto(ed.lugares)&&objeto(ed.testimonios)&&Array.isArray(ed.relaciones),'Formato de edición incompatible')
 const {episodios:ep}=ed,usadas=new Set(),paseos=new Set()
 function recorrer(v,n=0){
  exigir(n<=50,'Exceso de anidación')
  if(typeof v==='string')exigir(!/[<\u0000]/.test(v),'Ingresá texto sin etiquetas HTML')
  else if(v&&typeof v==='object')for(const [k,h] of Object.entries(v)){
   exigir(/^[a-zA-Z0-9_-]+$/.test(k)&&!['prototype','__proto__','constructor'].includes(k),'Clave no admitida')
   recorrer(h,n+1)
  }
 }
 recorrer(ed)
 const preguntas=catalogo&&new Set(catalogo.horizontes_abiertos.map(q=>q.id))
 const pregunta=k=>exigir(typeof k==='string'&&/^h_[a-z0-9_]+$/.test(k)&&(!preguntas||preguntas.has(k)),'Revisá el interrogante '+k)
 for(const [k,l] of Object.entries(ed.lugares))exigir(id(k)&&lleno(l.toponimo)&&Array.isArray(l.variantes),'Lugar inválido · '+k)
 for(const [k,t] of Object.entries(ed.testimonios))exigir(id(k)&&['autor','obra','localizador','edicion','lengua','estado'].every(c=>lleno(t[c])),'Testimonio inválido · '+k)
 for(const a of ed.relaciones)exigir([a.origen,a.destino].every(k=>propio(ep,k))&&[a.tipo,a.ficha,a.pregunta,a.certeza].every(lleno)&&Array.isArray(a.referencias)&&a.referencias.every(k=>propio(ed.testimonios,k)),'Relación de episodios incompleta')
 function bloques(xs,ctx=null){
  exigir(Array.isArray(xs),'Faltan bloques')
  for(const b of xs){
   if(typeof b==='string')continue
   exigir(objeto(b)&&lleno(b.tipo),'Bloque ilegible')
   const t=b.tipo
   if(!etiquetas.has(t))exigir(!('contenido' in b),'Contenido fuera de un bloque contenedor')
   if(etiquetas.has(t)){
    for(const k of ['class','lang','aria-hidden','data-episodio'])if(k in b)exigir(typeof b[k]==='string'&&/^[a-zA-Z0-9_ -]+$/.test(b[k]),'Atributo inválido')
    if(b['data-episodio'])ctx?.destinos.add(b['data-episodio'])
    bloques(b.contenido,ctx)
   }else if(t==='br')continue
   else if(t==='tabla')exigir(lista(b.cabecera)&&b.cabecera.every(lleno)&&lista(b.filas)&&b.filas.every(f=>Array.isArray(f)&&f.length===b.cabecera.length&&f.every(x=>typeof x==='string')),'Revisá las columnas de la tabla')
   else if(t==='lectura')exigir(parrafo(b.parrafo),'Referencia fuera del Libro I')
   else if(t==='ficha'){
    pregunta(b.id)
    exigir(['hipotesis','lectura','limite','paralelo','pregunta'].includes(b.campo),'Campo desconocido')
   }else if(t==='preguntas'){exigir(lista(b.ids),'Faltan preguntas');b.ids.forEach(pregunta)}
   else if(t==='episodio'){
    exigir(ctx&&id(b.id)&&propio(ep,b.id),'Episodio inexistente o anidado · '+b.id)
    usadas.add(b.id);ctx.ids.push(b.id)
    if(ep[b.id].alternativas.length)ctx.destinos.add(b.id.replace(/^fedro-/,''))
   }else{
    exigir(ctx?.piloto&&['extracto','elogio','reflexion','releer','balance','umbral','final'].includes(t),'Bloque no admitido · '+t)
    ctx.especiales.push(t)
    if(t==='final')for(const [grupo,ids] of b.grupos){
      exigir(lleno(grupo)&&lista(ids),'Grupo sin preguntas')
      ids.forEach(k=>pregunta('h_'+k))
    }
   }
  }
 }
 for(const [k,e] of Object.entries(ep)){
  exigir(id(k)&&lleno(e.titulo)&&lleno(e.voz)&&Number.isSafeInteger(e.version)&&e.version>0&&lista(e.relato),'Episodio incompleto · '+k)
  exigir(e.lugares.every(l=>propio(ed.lugares,l.id)&&['presencia','recuerdo','viaje','relato'].includes(l.modo))&&e.testimonios.every(t=>propio(ed.testimonios,t)),'Revisá las referencias de '+k)
  exigir(Array.isArray(e.alternativas)&&(!e.alternativas.length||lleno(e.pregunta)&&e.alternativas.length>=2&&e.alternativas.every(a=>Array.isArray(a)&&a.length===2&&a.every(lleno))),'Alternativas incompletas · '+k)
  bloques(e.relato)
 }
 for(const p of ed.paseos){
  exigir(id(p.id)&&!paseos.has(p.id)&&[p.titulo,p.coleccion,p.inicio].every(lleno)&&lista(p.presentacion)&&lista(p.paradas),'Paseo incompleto o repetido · '+p.id)
  paseos.add(p.id)
  const piloto=p.id==='obedecer-decidir', secciones=new Map()
  for(const a of [{id:'inicio',bloques:p.presentacion},...p.paradas]){
   exigir(id(a.id)&&!secciones.has(a.id)&&lista(a.bloques),'Parada inválida o repetida · '+a.id)
   if(a.id!=='inicio')exigir(lleno(a.breve)&&lleno(a.titulo)&&parrafo(a.parrafo)&&['resumen','transicion','pregunta'].every(k=>!(k in a)||lleno(a[k])),'Revisá la parada '+a.id)
   const ctx={ids:[],destinos:new Set([a.id]),especiales:[],piloto}
   secciones.set(a.id,ctx);bloques(a.bloques,ctx)
  }
  if(!piloto){
    exigir(!p.recursos,'El perfil gráfico avanzado corresponde al piloto')
    if(p.repaso!==undefined){
      exigir(Array.isArray(p.repaso)&&p.repaso.length===3,'El repaso requiere tres fichas')
      for(const f of p.repaso){
        exigir(lleno(f.tema)&&lleno(f.escena)&&lista(f.refs)&&f.refs.every(parrafo)&&lista(f.quiz),'Ficha de repaso incompleta')
        const [q,correcta,...opciones]=f.quiz
        exigir(lleno(q)&&Number.isInteger(correcta)&&correcta>=0&&correcta<opciones.length&&opciones.length>=2&&opciones.every(a=>Array.isArray(a)&&a.length===2&&a.every(lleno)),'Revisá las opciones del repaso')
      }
    }
    continue
  }
  const r=p.recursos
  exigir(contrato(p,ep)===perfil,'Revisá la estructura del perfil de Fedro, sus destinos y sus circuitos')
  exigir(r.hipotesis.estado==='abierta','La hipótesis de reconocimiento queda abierta')
  exigir(ep['fedro-turnos'].alternativas.length&&ep['fedro-lucha'].alternativas.length===3,'Faltan alternativas de la lucha')
  const requeridas=['','elogio reflexion extracto','','umbral','releer final balance']
  for(const [j,ctx] of [...secciones.values()].entries()){
    exigir(ctx.especiales.join(' ')===requeridas[j]&&new Set(ctx.ids).size===ctx.ids.length,'Revisá los ejercicios del piloto · '+j)
  }
  for(const n of r.historia.nodos){
   const ctx=secciones.get(n.parada),f=ep[n.episodio].perspectivas[n.destino]
   exigir((n.destino!=='lucha'||n.parada==='lucha')&&ctx.ids.includes(n.episodio)&&ctx.destinos.has(n.destino)&&f.refs.every(parrafo)&&[f.texto,f.titulo,f.pregunta].every(lleno),'Revisá el destino '+n.destino)
  }
  for(const f of [...r.historia.enlaces,...Object.values(r.fichasFedro)]){
    exigir(f.refs.every(parrafo),'Referencia fuera del Libro I')
    if(f.quiz)exigir(Number.isInteger(f.quiz[1])&&f.quiz[1]>=0&&f.quiz[1]<f.quiz.length-2,'Respuesta de repaso inválida')
  }
  for(const grupo of r.repasoFedro)exigir(grupo.fichas.every(k=>r.fichasFedro[k]?.quiz),'Repaso sin ficha')
  for(const [,n] of [...r.red.nodes,...r.red.edges])pregunta(n.props.pregunta)
  for(const [,n] of r.red.nodes)exigir(parrafo(n.props.parrafo),'Referencia inválida en el minigrafo')
  for(const n of Object.values(r.nodos))exigir(parrafo(n[1]),'Referencia inválida en los enlaces')
  for(const k of ['pasaje','cierre','flujo'])bloques(r[k])
 }
 exigir(paseos.has('obedecer-decidir'),'Falta el piloto de M2.6h')
 return {paseos:paseos.size,episodios:Object.keys(ep).length,utilizados:usadas.size}
}

// Una revisión completa evita combinar paradas de dos publicaciones distintas.
export async function leer(db,numero=null){
 const [row]=await db.query('SELECT numero,huella,contenido FROM agora_paseos_ediciones '+(numero===null?'ORDER BY numero DESC LIMIT 1':'WHERE numero=?'),numero===null?[]:[numero])
 if(!row)return null
 exigir(firma(row.contenido)===row.huella,'Contenido de Paseos inconsistente')
 const edicion=JSON.parse(row.contenido)
 validar(edicion)
 return {revision:String(row.numero)+'-'+row.huella,edicion}
}
export function instalarPaseos(app,getPool){
 app.get('/api/labo/paseos',async(req,res,next)=>{
  res.set('Cache-Control','no-store')
  try{
   const doc=await leer(getPool())
   if(!doc)return res.status(503).json({error:'Todavía no hay una edición publicada.'})
   res.json(doc)
  }catch(e){next(e)}
 })
}
