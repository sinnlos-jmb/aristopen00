// M3.1e.2 · Las dos anclas se cuentan en UTF-16 desde el comienzo de cada párrafo.
export const claveLexico='biblioteca.EN.2.1.lexico.v1'
export const huellaLexico='4943ce12e2ef28433871b17c641f0e75acc2b7174e616acb7645d38dfb3326ed'
const exigir=(x,m)=>{if(!x)throw Error('Léxico de II.1 · '+m)}
const pad=n=>String(n).padStart(2,'0')
const letra=c=>!!c&&/[\p{L}\p{M}]/u.test(c)
export function validarLexico(d,a,mapa,r){
 exigir(d?.estado==='publicado'&&d.unidad==='EN.2.1'&&a?.unidad.id===d.unidad&&r.lexicoII===huellaLexico&&
  d.revisionTexto===r.II&&d.revisionEstructura===r.estructuraII&&r.argumentosII&&d.revisionArgumentos===r.argumentosII,'revisión incompatible')
 exigir(d.ocurrencias.length===138&&d.sintagmas.length===10&&new Set(d.ocurrencias.map(x=>x.lema)).size===74,'cobertura')
 const cortes=new Map(a.recortes.map(s=>[s.id,s]))
 for(const [tipo,filas] of [['oc',d.ocurrencias],['sint',d.sintagmas]]){
  const cont=new Map()
  let ant=0,fin=-1
  for(const x of filas){
   const s=cortes.get(x.subunidad),v=mapa.refs.get(x.ref)
   exigir(s&&v?.book.id==='II'&&s.ref===x.ref&&s.orden>=ant&&x.forma&&x.glosa,'origen '+x.id)
   const num=1+(cont.get(s.id)||0);cont.set(s.id,num)
   exigir(x.id===tipo+'.EN.2.1.'+pad(s.orden)+'.'+pad(num),'identidad '+x.id)
   for(const l of ['gr','es']){
    const [i,j]=x[l],t=v.p[l]
    exigir(x[l].length===2&&Number.isInteger(i)&&Number.isInteger(j)&&i>=s[l][0]&&j<=s[l][1]&&j>i&&
     t.slice(i,j)===(l==='es'?x.glosa:x.forma)&&!letra(t[i-1])&&!letra(t[j]),'ancla '+x.id+' · '+l)
   }
   exigir(s.orden>ant||fin<=x.gr[0],'solapamiento '+x.id)
   ant=s.orden;fin=x.gr[1]
   if(tipo==='oc')exigir(/^[\p{Script=Greek}\p{M}]+$/u.test(x.lema||'')&&!x.forma.includes(' '),'lema '+x.id)
   else{
    const ms=d.ocurrencias.filter(o=>o.subunidad===s.id&&o.gr[0]>=x.gr[0]&&o.gr[1]<=x.gr[1]).map(o=>o.id)
    exigir(ms.length&&JSON.stringify(ms)===JSON.stringify(x.miembros),'componentes '+x.id)
   }
  }
  if(tipo==='oc')exigir(cont.size===25,'recortes sin léxico')
 }
}
export function incorporarLexico(d,a,mapa,r,nodes,unir){
 validarLexico(d,a,mapa,r)
 const ids=new Map(),total=nodes.size
 // El acento y las vocales se conservan. Una semejanza de caracteres no basta.
 const anteriores=[...nodes.values()].filter(n=>n.label==='Lexema'&&typeof n.props.lema==='string'&&(n.props.idioma==='grc'||n.key.startsWith('lex.grc.')))
 const poner=(key,label,props)=>{
  exigir(!nodes.has(key),'identidad ocupada '+key)
  nodes.set(key,{key,label,graphId:null,props:{id:key,uid:key,revision:r.lexicoII,voz:'Ágora',...props}})
 }
 for(const o of d.ocurrencias){
  if(ids.has(o.lema))continue
  const iguales=anteriores.filter(n=>n.props.lema.normalize('NFC')===o.lema.normalize('NFC'))
  exigir(iguales.length<2,'lema ambiguo '+o.lema)
  const k=iguales[0]?.key||'lex.grc.II.'+o.lema.normalize('NFC')
  if(!iguales.length)poner(k,'Lexema',{titulo:o.lema,lema:o.lema,idioma:'grc'})
  ids.set(o.lema,k)
 }
 for(const x of [...d.ocurrencias,...d.sintagmas]){
  const oc=!!x.lema,k=x.id,sk='subunidad:'+x.subunidad,s=nodes.get(sk)
  exigir(s?.label==='Subunidad'&&s.props.ref===x.ref,'recorte ausente')
  const props={titulo:x.forma,forma:x.forma,glosa:x.glosa,nota:x.nota||'',ref:x.ref,libro:2,obra:'EN',unidad:d.unidad,capitulo:1,
   parrafo_local:s.props.parrafo_local,subunidad:x.subunidad,idioma:'grc',gr_inicio:x.gr[0],gr_fin:x.gr[1],es_inicio:x.es[0],es_fin:x.es[1]}
  poner(k,oc?'Ocurrencia':'Sintagma',{...props,...(oc?{lema:x.lema,lexemaId:ids.get(x.lema)}:{texto:x.forma})})
  unir(k,'LOCALIZADO_EN',sk,{ref:x.ref,rol:'original griego y versión castellana'})
  if(oc)unir(k,'TIENE_LEXEMA',ids.get(x.lema),{rol:'lema griego'})
  else x.miembros.forEach((id,i)=>unir(k,'CONTIENE_OCURRENCIA',id,{orden:i,rol:'componente marcado'}))
 }
 return nodes.size-total
}
export const consultasLexico=[
 ['Disposiciones en II.1',"MATCH (o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema) WHERE o.unidad = 'EN.2.1' AND l.lema = 'ἕξις' RETURN o.ref, o.subunidad, o.forma, o.glosa",'Compará el origen de las disposiciones con su correspondencia con las diferencias entre actividades.'],
 ['Hábito en II.1',"MATCH (o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema) WHERE o.unidad = 'EN.2.1' AND l.lema = 'ἔθος' RETURN o.ref, o.forma, o.gr_inicio",'Dos posiciones en S03 y otra en S07.'],
 ['Habituar y habituarse',"MATCH (o:Ocurrencia)-[:LOCALIZADO_EN]->(s:Subunidad) WHERE o.unidad = 'EN.2.1' AND o.lema = 'ἐθίζω' RETURN s.id, o.forma, o.glosa",'De la piedra a la educación desde la juventud.'],
 ['Dos formas de πολιτεία',"MATCH (o:Ocurrencia)-[:LOCALIZADO_EN]->(s:Subunidad) WHERE o.unidad = 'EN.2.1' AND o.lema = 'πολιτεία' RETURN o.forma, o.glosa, o.nota",'Compará las dos anclas de S14.'],
 ['Expresiones de II.1',"MATCH (t:Sintagma)-[:LOCALIZADO_EN]->(s:Subunidad) WHERE t.unidad = 'EN.2.1' RETURN s.id, t.texto, t.glosa",'Las expresiones incluyen sus componentes léxicos seleccionados.'],
 ['Actividades semejantes',"MATCH (t:Sintagma)-[:CONTIENE_OCURRENCIA]->(o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema) WHERE t.id = 'sint.EN.2.1.22.02' RETURN t.texto, o.forma, l.lema",'La lectura de ὁμοίων sigue abierta.'],
 ['ἕξις en I y II',"MATCH (o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema) WHERE l.lema = 'ἕξις' RETURN o.subunidad, o.forma, o.glosa LIMIT 50",'El mismo lema permite comparar los usos sin presuponer el mismo sentido.']
].map(([title,query,guide])=>({title,query,guide}))
