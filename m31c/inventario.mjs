import {norma,exigir,sha} from './lectura.mjs'
const unique=a=>[...new Set(a)]
const unir=a=>unique(a.filter(Boolean)).join(' · ')
const partes=(...ss)=>ss.flatMap(s=>typeof s==='string'?[norma(s),...norma(s).split(/[^\p{L}]+/u).filter(Boolean)]:[])
const nom=p=>p.lema||p.forma||p.texto||p.titulo||p.label||''
export function clasificar(o,g){
 const p=o.props,es=g.filter(e=>e.from===o.key||e.to===o.key)
 const lema=unique([p.lexemaId,...es.filter(e=>e.from===o.key&&e.type==='TIENE_LEXEMA').map(e=>e.to)].filter(Boolean))
 const local=unique([p.subunidad,...es.filter(e=>e.from===o.key&&e.type==='LOCALIZADO_EN'&&e.to.startsWith('subunidad:')).map(e=>e.to.slice(10))].filter(Boolean))
 const prop=unique([p.proposicionId,...es.filter(e=>e.to===o.key&&e.from.startsWith('prop.')).map(e=>e.from)].filter(Boolean))
 const tipo=local.length||p.parrafo?'con localización':prop.length?'en formulación':'por revisar'
 return {id:o.key,forma:nom(p),tipo,lema:unir(lema),lugar:unir([p.parrafo?'§'+p.parrafo:'',...local]),proposicion:unir(prop),ambito:p.ambito||'',alineacion:unir(es.filter(e=>e.type==='ALINEADO_CON').map(e=>(e.from===o.key?e.to:e.from)+' '+(e.props?.formaGr||'')))}
}
export function inventario(S,g,cat,cap){
 const ns=[...g.nodes.values()],es=[...g.edges.values()],de=t=>ns.filter(n=>n.label===t)
 const avisos=[]
 const dobles=es.filter(e=>e.type==='COMPARTE_ID'),rem=es.filter(e=>e.type==='REMISION_EDITORIAL')
 const subs=Object.values(S.SUB).map(s=>[s.id,new Set(s.conceptos_clave||[])])
 const nuc=cat.nucleos
 const arbol=[],usos=[],contexto=[],relaciones=[],sentidos=[]
 for(const n of nuc){
  for(const m of n.manifestaciones){
   const e=n.evidencias[m.evidencia],key='manifestacion:'+n.id+':'+m.id
   exigir(e&&g.nodes.has(key)&&es.some(t=>t.from===key&&t.type==='MANIFIESTA'&&t.to==='concepto:'+m.concepto)&&
    es.some(t=>t.from===key&&t.type==='FUNDAMENTADO_EN'&&t.to==='evidencia:'+n.id+':'+m.evidencia),'Uso sin respaldo en el grafo · '+key)
   usos.push({concepto:m.concepto,uso:n.id+'/'+m.id,estado:m.sentido?'registrado':m.sentido_candidato?'candidato':'sin asignar',sentido:m.sentido||m.sentido_candidato||'',forma:m.expreso?'expreso':'implícito',lugar:'I §'+e.parrafo_local+' · '+e.subunidad,ancla:m.ancla||'',motivo:m.justificacion_implicito||m.determinacion||''})
  }
  for(const r of n.relaciones){
   const p=k=>n.manifestaciones.find(m=>m.id===k)
   const k=id=>'manifestacion:'+n.id+':'+id
   exigir(p(r.de)&&p(r.a)&&es.some(e=>e.from===k(r.de)&&e.to===k(r.a)&&e.type==='RELACION_CONTEXTUAL'&&e.props.tipo===r.rel),'Relación contextual no resuelta en '+n.id)
   contexto.push({nucleo:n.id,de:p(r.de).concepto,rel:r.rel,a:p(r.a).concepto,usos:r.de+' → '+r.a,estado:r.estado,voz:r.voz,motivo:r.justificacion})
  }
 }
 for(const [tipo,raices] of [['estatico',S.tree.raices],['funcional',S.ftree.categorias]]){
  const vistos=new Set()
  function visitar(x,raiz,padre=''){
   const uid=tipo+':'+x.id,key='concepto:'+uid,n=g.nodes.get(key)
   exigir(!vistos.has(x.id)&&n,'Entrada ausente o repetida · '+uid)
   vistos.add(x.id)
   const local=usos.filter(m=>m.concepto===uid)
   const pares=dobles.filter(e=>e.from===key||e.to===key).map(e=>e.from===key?e.to:e.from)
   const remitidos=rem.filter(e=>e.from===key).map(e=>e.to)
   for(const s of x.sentidos||[])sentidos.push({concepto:uid,id:s.id,estado:'registrado',sentido:s.label||'',usos:local.filter(m=>m.estado==='registrado'&&m.sentido===s.id).length,def:s.def||''})
   for(const s of (cat.propuestas_sentidos||[]).filter(s=>s.concepto===uid))sentidos.push({concepto:uid,id:s.id,estado:'candidato',sentido:s.label,usos:local.filter(m=>m.estado==='candidato'&&m.sentido===s.id).length,def:s.def||''})
   let ancla='',empates=[]
   if(tipo==='funcional'){
    const claves=unique([...(S.N[x.id]?[x.id]:[]),...(x.remite_a||[]).map(v=>v.split('#')[0])])
    let max=0
    for(const [id,set] of subs){
     const num=claves.filter(c=>set.has(c)).length
     if(num>max){max=num;empates=[id]}else if(num===max&&num)empates.push(id)
    }
    ancla=S.NODE_UNIT?.[x.id]?.sub||''
    if(ancla!==(empates[0]||''))avisos.push('Revisar selección del ancla · '+uid)
   }
   arbol.push({id:uid,raiz,padre,titulo:n.props.titulo||x.label||'',gr:n.props.gr||x.gr||'',clase:n.label,comparte:unir(pares),remite:unir(remitidos),sentidos:(x.sentidos||[]).length,usos:local.length,ancla,empate:empates.length>1?empates.length:0,alternativas:empates.length>1?unir(empates.slice(1)):''})
   for(const h of x.hijos||[])visitar(h,raiz,x.id)
  }
  for(const r of raices)visitar(r,r.id)
 }
 for(const f of S.FE){
  const id=f.id||f.de+'--'+f.a,ancla=k=>S.NODE_UNIT?.[k]?.sub
  const de=ancla(f.de),a=ancla(f.a)
  const estado=!de||!a?'falta ancla':de===a?'misma ancla':'dos anclas distintas'
  const ne=nuc.filter(n=>n.aristas_funcionales_existentes?.includes(id)).map(n=>n.id)
  if(!S.FN[f.de]||!S.FN[f.a])avisos.push('Extremo funcional por revisar · '+id)
  relaciones.push({id,de:f.de,rel:f.rel||'',a:f.a,estado,desde:de||'',hasta:a||'',nucleos:unir(ne),nota:f.nota||''})
 }
 const os=de('Ocurrencia').map(o=>clasificar(o,es))
 const lemas=de('Lexema').map(({key,props:p})=>({id:key,lema:nom(p),lengua:p.lengua||p.idioma||key.split('.')[1],categoria:p.categoria||'',glosa:p.glosa||'',usos:os.filter(o=>o.lema.split(' · ').includes(key)).length,alineaciones:es.filter(e=>e.type==='ALINEADO_CON'&&e.to===key).length}))
 const frases=de('Sintagma').map(({key,props:p})=>({id:key,texto:p.texto||p.titulo||'',tipo:p.tipo||p.ambito||'',componentes:unir(es.filter(e=>e.from===key&&(e.type==='CONTIENE_OCURRENCIA'||['Ocurrencia','Sintagma'].includes(g.nodes.get(e.to)?.label))).map(e=>e.type+' '+e.to))}))
 const dudas=ns.filter(t=>t.props.ambito==='disposicion_habituacion').map(n=>({id:n.key,clase:n.label,descripcion:n.props.pregunta||n.props.titulo||n.props.glosa||'',lugar:n.props.subunidad||''}))
 for(const o of os){
  if(o.lema&&o.lema.split(' · ').some(k=>g.nodes.get(k)?.label!=='Lexema'))avisos.push('Destino léxico por revisar · '+o.id)
 }
 const pares=new Map()
 for(const l of lemas){
  const k=norma(l.lema)
  if(!k)continue
  if(!pares.has(k))pares.set(k,[])
  pares.get(k).push(l.id)
 }
 const homografos=[...pares].filter(([,v])=>v.length>1).map(([forma,v])=>({forma,ids:unir(v)}))
 const candidatos=cap.busquedas.map(f=>{
  const keys=f.alias.map(norma),match=xs=>xs.some(x=>keys.includes(x))
  const cc=arbol.filter(c=>match(partes(c.id.split(':')[1],c.titulo,c.gr)))
  const ls=lemas.filter(l=>match(partes(l.id.split('.').at(-1),l.lema)))
  return {lema:f.lema,estaticos:unir(cc.filter(c=>c.id.startsWith('estatico:')).map(c=>c.id)),funcionales:unir(cc.filter(c=>c.id.startsWith('funcional:')).map(c=>c.id)),lexemas:unir(ls.map(l=>l.id)),usosI:unir(usos.filter(u=>cc.some(c=>c.id===u.concepto)).map(u=>u.lugar)),formasII:unir(f.usos.map(u=>u.ref+' '+u.forma)),nota:f.nota}
 })
 const faltan=arbol.filter(c=>c.id.startsWith('funcional:')&&!c.comparte)
 const sin=arbol.filter(c=>c.id.startsWith('funcional:')&&!c.ancla)
 const foco=arbol.filter(c=>c.empate)
 const resumen=[
  'Árboles · '+Object.keys(S.N).length+' estáticos / '+S.tree.raices.length+' raíces · '+Object.keys(S.FN).length+' funcionales / '+S.ftree.categorias.length+' raíces',
  dobles.length+' COMPARTE_ID · '+rem.length+' remisiones editoriales · '+relaciones.length+' aristas de la fuente funcional',
  'Sin COMPARTE_ID ('+faltan.length+') · '+(unir(faltan.map(c=>c.id.slice(10)))||'ninguno'),
  'Sin ancla calculada ('+sin.length+') · '+(unir(sin.map(c=>c.id.slice(10)))||'ninguno'),
  'Ambas condiciones · '+(unir(sin.filter(c=>!c.comparte).map(c=>c.id.slice(10)))||'ninguna')+' · empates en la mejor puntuación · '+foco.length,
  'Aristas funcionales · '+['dos anclas distintas','misma ancla','falta ancla'].map(k=>relaciones.filter(r=>r.estado===k).length+' '+k).join(' · ')+' · '+relaciones.filter(r=>r.nucleos).length+' citadas explícitamente por núcleos',
  'Sentidos · '+sentidos.filter(s=>s.estado==='registrado').length+' registrados · '+sentidos.filter(s=>s.estado==='candidato').length+' candidatos',
  'Manifestaciones de M1 · '+usos.length+' ('+['registrado','candidato','sin asignar'].map(k=>usos.filter(m=>m.estado===k).length+' '+k).join(' / ')+') · '+contexto.length+' relaciones contextuales',
  'Léxico del grafo · '+lemas.length+' lexemas · '+frases.length+' sintagmas · '+os.length+' ocurrencias · '+es.filter(e=>e.type==='ALINEADO_CON').length+' alineaciones',
  'Ocurrencias · '+['con localización','en formulación','por revisar'].map(k=>os.filter(o=>o.tipo===k).length+' '+k).join(' · ')+' · '+homografos.length+' grupos de lemas homógrafos tras normalizar',
  'M2.3q · '+dudas.length+' nodos del ámbito disposicion_habituacion'
 ]
 const datos={arbol,sentidos,relaciones,usos,contexto,lemas,frases,ocurrencias:os,homografos,formacion:dudas,candidatos}
 return {datos,resumen,avisos,firma:sha(datos)}
}
