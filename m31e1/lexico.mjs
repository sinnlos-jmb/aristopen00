import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {clasificar} from '../m31c/inventario.mjs'
export const hash=x=>createHash('sha256').update(Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex')
export const ok=(v,m)=>{if(!v)throw new Error(m)}
export const leer=p=>readFileSync(new URL(p,import.meta.url))
function json(p,h){
 const b=leer(p).toString('utf8').replaceAll('\r\n','\n')
 if(h)ok(hash(Buffer.from(b))===h,'Archivo modificado · '+p)
 return JSON.parse(b)
}
export const base=json('fuentes.json','0796fc1fe14c3b847b553abd2296304df08d914fd683ae7b97803c27bdcf7c51')
export const formacion=json('formacion.json','522b63dc31da974b93371aecbcbc4072c8ba7628d9191eddd27467b741f7a4cc')
export const conexiones=json('conexiones.json','401edc59ec7c3e6e4643cf2deadd20856a792b40ff18abba0cf8e4dfaa1c62a8')
export const analogia=json('analogia.json','932b93ac3a98d33f5b4d6318cd7837c1cc375fc80f0dc00c71727d5b298f8c52'),arg=json('../m31d/argumentos.json')
export const textoII=json('../m31a/tagueo.json').recortes
const roles={miembro:'MIEMBRO_GRAMATICAL',pronombre:'PRONOMBRE',complemento:'COMPLEMENTO',sujeto:'SUJETO',nucleo:'NUCLEO_GRAMATICAL',atributo:'ATRIBUTO',complemento_nombre:'COMPLEMENTO_NOMBRE',determinante:'DETERMINANTE',modificador:'MODIFICADOR',termino:'TERMINO',predicado:'PREDICADO',auxiliar:'AUXILIAR',clitico:'CLITICO',relativo:'RELATIVO',complemento_directo:'COMPLEMENTO_DIRECTO',alternativa:'ALTERNATIVA',conector:'CONECTOR',negador:'NEGADOR',alcance:'ALCANCE'}
const piezas=new Set([...Object.values(roles),'CONTIENE_OCURRENCIA'])
const raices=['SUJETO','PREDICADO','SEGUNDO_MIEMBRO']
const unico=a=>[...new Set(a)]
const juntar=a=>unico(a.filter(Boolean)).join(' · ')
const ordenar=(x,y)=>x<y?-1:x===y?0:1
export function referencia(){
 const nodes=new Map(),edges=new Map()
 function n(key,label,props){ok(!nodes.has(key),key);nodes.set(key,{key,label,props})}
 function e(from,type,to,props={}){ok(type&&nodes.has(from)&&nodes.has(to),from+' → '+to);edges.set(edges.size,{from,to,type,props})}
 for(const [k,autor] of Object.entries(base.autor))n(k,'Fuente',{autor})
 for(const [k,lema,idioma] of base.lex)n(k,'Lexema',{lema,idioma})
 for(const [k,forma,lexemaId] of base.oc){n(k,'Ocurrencia',{forma,lexemaId});e(k,'TIENE_LEXEMA',lexemaId)}
 for(const [k,texto] of base.sint)n(k,'Sintagma',{texto})
 for(const [k,,cs] of base.sint)for(const [j,[v,r]] of cs.entries())e(k,roles[r],v,{rol:r,orden:j})
 for(const [k,fuenteId,formulacion,s,p,b,al,c] of base.props){
  n(k,'Proposicion',{fuenteId,formulacion,corchetes:c?'sí':'no'});e(k,'PROCEDE_DE',fuenteId)
  for(const [j,v] of [s,p,b].entries())if(v)e(k,raices[j],v)
  for(const [o,l,formaGr,evidencia] of al)e(o,'ALINEADO_CON',l,{formaGr,evidencia})
 }
 return {nodes,edges}
}
function indexar(g){
 const entrada=new Map(),salida=new Map(),edges=[...g.edges.values()]
 for(const e of edges){
  if(!entrada.has(e.to))entrada.set(e.to,[])
  if(!salida.has(e.from))salida.set(e.from,[])
  entrada.get(e.to).push(e);salida.get(e.from).push(e)
 }
 const out=(id,t)=>(salida.get(id)||[]).filter(e=>!t||e.type===t)
 return {edges,incoming:id=>entrada.get(id)||[],out,node:k=>g.nodes.get(k),tipo:k=>g.nodes.get(k)?.label}
}
// La pertenencia se reconstruye solo por enlaces gramaticales, sin interpretar el nombre del nodo.
function seguir(x,k){
 const rutas=[],problemas=[]
 function subir(v,camino,visitados){
  if(visitados.has(v)){problemas.push('ciclo');return}
  if(camino.length>40||rutas.length>32){problemas.push('ramificación o profundidad excesiva');return}
  const pasos=x.incoming(v).filter(e=>x.tipo(e.from)==='Sintagma'&&piezas.has(e.type)||x.tipo(e.from)==='Proposicion'&&raices.includes(e.type))
  if(!pasos.length)problemas.push('rama sin proposición')
  for(const e of pasos){
   const c=[e,...camino]
   if(x.tipo(e.from)==='Proposicion')rutas.push(c)
   else subir(e.from,c,new Set([...visitados,v]))
  }
 }
 subir(k,[],new Set())
 if(rutas.length>1)problemas.push('múltiples rutas')
 return {rutas,problemas}
}
export function analizar(g){
 const x=indexar(g),filas=[],locales=[],sint=new Set()
 const pos=new Map(Object.entries(base.orden).flatMap(([p,ids])=>ids.map((id,i)=>[id,{p,i:i+1}])))
 const alineaciones=x.edges.filter(e=>e.type==='ALINEADO_CON').map(e=>({origen:e.from,destino:e.to,tipo:x.tipo(e.from)+' → '+x.tipo(e.to),forma:e.props.formaGr||'',evidencia:e.props.evidencia??''}))
 for(const o of g.nodes.values()){
  if(o.label!=='Ocurrencia')continue
  const old=clasificar(o,x.edges)
  if(old.tipo!=='por revisar'){locales.push(old);continue}
  const {rutas,problemas}=seguir(x,o.key)
  const ruta=rutas.length===1?rutas[0]:[],id=ruta[0]?.from,p=x.node(id)?.props
  const ls=x.out(o.key,'TIENE_LEXEMA').map(e=>e.to)
  const fs=x.out(id,'PROCEDE_DE').map(e=>e.to)
  if(ls.length!==1||x.tipo(ls[0])!=='Lexema'||o.props.lexemaId&&o.props.lexemaId!==ls[0])problemas.push('lema no unívoco')
  if(fs.length!==1||x.tipo(fs[0])!=='Fuente'||p?.fuenteId&&fs[0]!==p.fuenteId)problemas.push('procedencia no unívoca')
  const al=x.out(o.key,'ALINEADO_CON')
  if(al.some(e=>x.tipo(e.to)!=='Lexema'||!e.props.formaGr))problemas.push('alineación no resuelta')
  for(const e of ruta.slice(1))sint.add(e.from)
  const lugar=pos.get(o.key)
  if(id&&lugar?.p!==id)problemas.push('difiere del análisis de origen')
  const soporte=x.out(id,'FUNDAMENTADO_EN').map(e=>x.node(e.to)).filter(n=>n?.label==='Evidencia')
  filas.push({id:o.key,orden:lugar?.i,componentes:ruta.slice(1).map(e=>e.props.orden).join('.'),forma:o.props.forma,lexema:ls[0],lema:x.node(ls[0])?.props.lema,
   estado:problemas.length?'revisar':'en formulación',observacion:juntar(problemas),proposicion:id,formulacion:p?.formulacion,
   fuente:fs[0],autor:x.node(fs[0])?.props.autor,corchetes:p?.corchetes==='sí'?'sí':'',funcion:ruta[0]?.type,
   ruta:ruta.map(e=>e.from+' → '+e.type).join(' → ')+(ruta.length?' → '+o.key:''),niveles:Math.max(0,ruta.length-1),
   griego:juntar(al.map(e=>e.props.formaGr)),soporte:juntar(soporte.map(e=>e.props.subunidad||e.props.localizador||e.key))})
 }
 const fuentes=Object.keys(base.autor)
 filas.sort((a,b)=>fuentes.indexOf(a.fuente)-fuentes.indexOf(b.fuente)||ordenar(a.proposicion||'',b.proposicion||'')||a.orden-b.orden||ordenar(a.id,b.id))
 const conteo=Object.keys(base.autor).map(fuente=>{
  const r=filas.filter(f=>f.fuente===fuente&&f.estado==='en formulación')
  return {fuente,autor:base.autor[fuente],ocurrencias:r.length,proposiciones:unico(r.map(f=>f.proposicion)).length}
 })
 return {filas,locales,alineaciones,conteo,sintagmas:sint.size}
}
export function contrastar(a,b){
 const avisos=[]
 const map=new Map(a.filas.map(f=>[f.id,f]))
 for(const f of b.filas){
  const r=map.get(f.id)
  if(!r){avisos.push(f.id+' · ausente de la lista de pendientes');continue}
  const dif=Object.keys(f).filter(k=>k!=='soporte'&&r[k]!==f[k])
  if(dif.length)avisos.push(f.id+' · '+dif.join(', '))
  map.delete(f.id)
 }
 for(const id of map.keys())avisos.push(id+' · fuera del patrón de referencia')
 const aligns=v=>v.alineaciones.filter(x=>x.tipo==='Ocurrencia → Lexema').map(x=>JSON.stringify(x)).sort()
 if(hash(aligns(a))!==hash(aligns(b)))avisos.push('Verificar alineaciones con lexemas')
 return avisos
}
export const puentes=[
 ['h_habituacion_principios','S25','N06','¿Qué puede reconocer el oyente formado en sus hábitos?'],
 ['h_hecho_justo','S12','N02','Distinguir realizar una acción justa de entender su razón.'],
 ['h_posesion_uso','S22','N05','Comparar poseer una disposición, ejercerla y adquirirla.'],
 ['h_tierra_semilla','S25','N06','La formación del oyente y el trabajo de quien educa.'],
 ['h_habito_caracter','S03','N01','Conservar ἔθος y ἦθος como entradas distintas.'],
 ['h_obrar_virtuoso','S10','N02','Actividad previa y ejercicio excelente. Retomar en II.4.'],
 ['h_hexis_capacidad','S08','N02','La aptitud de recibir y la nueva disposición. Retomar en II.5.'],
 ['h_adquirir_disposiciones','S02','N01','Enseñanza y hábito. ¿Cómo se articulan?'],
 ['h_habituacion_felicidad','S23','N06','H06 pregunta cómo orienta el fin la cualidad de las actividades.']
]
export function recuperar(g){
 const x=indexar(g),faltas=[],vistos=new Set(),ambito='disposicion_habituacion'
 function ver(k,t){
  vistos.add(k);const n=x.node(k)
  if(n?.label!==t||n?.props.ambito!==ambito)faltas.push(k+' · tipo o ámbito')
  return n?.props||{}
 }
 const campos=[...g.nodes.values()].filter(n=>n.props.ambito===ambito)
 for(const t of formacion.terminos){
  const p=ver(t.id,t.tipo)
  if((p.lema||p.texto||p.titulo)!==t.titulo)faltas.push(t.id+' · expresión')
 }
 for(const o of formacion.ocurrencias){
  const p=ver(o.id,'Ocurrencia')
  if(p.forma!==o.forma||p.parrafo!==o.p||p.subunidad!==o.s||p.lexemaId!==o.lexemaId||
    !x.out(o.id,'TIENE_LEXEMA').some(e=>e.to===o.lexemaId&&x.tipo(e.to)==='Lexema')||
    !x.out(o.id,'LOCALIZADO_EN').some(e=>e.to==='subunidad:'+o.s&&x.tipo(e.to)==='Subunidad'))faltas.push(o.id+' · forma, lema o ubicación')
 }
 for(const h of formacion.interrogantes){
  const p=ver('horizonte:'+h.id,'Interrogante')
  if(p.pregunta!==h.pregunta||p.entrada!==h.entrada||!x.node(p.entrada))faltas.push(h.id+' · pregunta o entrada')
 }
 const esperadas=[...conexiones]
 for(const h of formacion.interrogantes){
  const k='horizonte:'+h.id
  esperadas.push(['nucleo:'+h.desde,k,'ABRE_PREGUNTA'])
  for(const a of h.vinculos)esperadas.push([k,a,a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A'])
 }
 for(const [de,a,t] of esperadas)if(!x.node(a)||!x.out(de,t).some(e=>e.to===a))faltas.push([de,t,a].join(' → '))
 const evidencias=formacion.evidencias.map(v=>{
  const es=x.out('nucleo:'+v.n,'FUNDAMENTADO_EN').map(e=>x.node(e.to)).filter(e=>e?.label==='Evidencia'&&e.props.gr_ancla===v.gr&&e.props.subunidad===v.s)
  if(es.length!==1||!v.formas.every(k=>x.out('oc.formacion.'+k,'FUNDAMENTADO_EN').some(e=>e.to===es[0]?.key)))faltas.push(v.n+' · '+v.s+' · evidencia')
  return {nucleo:v.n,ancla:v.gr,uso:juntar(es.map(e=>e.key))}
 })
 const notas=formacion.notas.map(([p,b,voz,t,i])=>{
  const q='horizonte:'+formacion.interrogantes[i-1].id
  const rel=x.out(q,'REMITE_A').map(e=>x.node(e.to)).filter(n=>n?.key.startsWith('nota:parrafo:'+p+':'))
  const match=rel.filter(n=>[n.props.texto,n.props.t,n.props.titulo].includes(t))
  if(match.length!==1)faltas.push(q+' · cotejar nota §'+p+' '+b)
  return {pregunta:q,pasaje:b,nota:juntar(match.map(n=>n.key))}
 })
 const otros=campos.filter(n=>!vistos.has(n.key)).map(n=>({id:n.key,tipo:n.label,titulo:n.props.titulo||n.props.pregunta||n.props.forma}))
 const relaciones=x.edges.filter(e=>vistos.has(e.from)||vistos.has(e.to)).map(e=>({de:e.from,tipo:e.type,a:e.to}))
 return {esperadas:esperadas.length,ambito:campos.length,identificados:campos.filter(n=>vistos.has(n.key)).length,otros,evidencias,notas,relaciones,faltas}
}
