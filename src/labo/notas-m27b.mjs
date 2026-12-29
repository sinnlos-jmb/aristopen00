// M2.7b · Notas laterales. La API pública solo ofrece la última edición.
import {createHash} from 'node:crypto';
export const firma=s=>createHash('sha256').update(s,'utf8').digest('hex');
const ok=(v,m)=>{if(!v)throw Error(m)};
const str=(s,n=240)=>typeof s==='string'&&s.trim().length&&s.length<=n;
const keys=(o,allowed)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k));
const tipos=['Léxico','Diálogo','Comentario','Interrogante','Hipótesis','Interpretación','Filología','Contexto'];
export function resolver(ed,educacion,caso,paseos){
 ok(keys(ed,['formato','notas','usos'])&&ed.formato==='agora.notas.v1'&&Array.isArray(ed.notas)&&ed.notas.length&&Array.isArray(ed.usos),'Formato de notas incompatible');
 const destinos={},alta=(k,titulo,clase,datos={})=>{ok(!Object.hasOwn(destinos,k)&&str(titulo,500),'Destino repetido o sin título · '+k);destinos[k]={titulo,clase,...datos}};
 for(let i=1;i<=52;i++)alta('parrafo:'+i,'EN I · §'+i,'Parrafo');
 for(const p of educacion.pasos)alta('paso:'+p.id,'Educación · '+p.titulo,'Paso');
 alta('ficha.ergon.texto','El argumento del érgon','Ficha');
 alta('ficha:piloto.educacion-ciudad.deseo','Formación del deseo','Ficha');
 for(const p of paseos.paseos){
  const padre='paseo:'+p.id;
  alta(padre,p.titulo,'Paseo');
  p.paradas.forEach((x,i)=>alta('parada:'+p.id+':'+x.id,p.titulo+' · '+x.titulo,'Parada',{padre,orden:i+1,parrafo:x.parrafo}));
 }
 const ids=new Set(),notas=[];
 for(const n of ed.notas){
  ok(keys(n,n?.origen?['id','tipo','temas','origen']:['id','tipo','temas','titulo','texto','ref','pregunta','estado','voz']),'Campos de nota no admitidos');
  ok(str(n.id,100)&&/^[a-z][a-z0-9_.-]+$/.test(n.id)&&!ids.has(n.id),'Identidad inválida o duplicada · '+n.id);ids.add(n.id);
  ok(tipos.includes(n.tipo)&&Array.isArray(n.temas)&&n.temas.length&&n.temas.every(t=>str(t,80)),'Tipo o temas · '+n.id);
  let v={...n};
  if(n.origen==='educacion'){
   ok(Object.hasOwn(educacion.notas_laterales,n.id),'Falta la nota de Educación · '+n.id);
   Object.assign(v,educacion.notas_laterales[n.id],{voz:'Nota editorial · Educación',estado:'preliminar',aviso:'Las fuentes externas de este piloto quedan pendientes de cotejo.'});
  }else if(n.origen==='fedro'){
   ok(n.id==='fedro.tribunal'&&caso?.voz==='nuestra'&&Array.isArray(caso.referencias),'Se requiere Fedro ante el tribunal · M2.7a.5.1');
   Object.assign(v,{titulo:'La virtud completa y el ejercicio del λόγος',voz:'Nuestra',estado:'propuesta',texto:caso.propuesta+'\n\n'+caso.alcance,ref:caso.referencias.join('\n')});
  }else ok(!Object.hasOwn(n,'origen')&&!Object.hasOwn(educacion.notas_laterales,n.id)&&n.id!=='fedro.tribunal'&&['abierta','propuesta','preliminar'].includes(n.estado),'Origen o estado · '+n.id);
  ok(str(v.titulo)&&str(v.texto,12000)&&str(v.ref,3000)&&str(v.voz,120)&&(!Object.hasOwn(v,'pregunta')||str(v.pregunta,1200)),'Contenido incompleto · '+n.id);
  if(['Hipótesis','Interrogante'].includes(v.tipo)&&!n.origen)ok(v.estado==='abierta'&&str(v.pregunta,1200),'Se requiere pregunta abierta · '+n.id);
  notas.push(v);
 }
 const seen=new Set(),used=new Set(),orden=new Map();
 const usos=ed.usos.map(u=>{
  ok(keys(u,['nota','destino','motivo'])&&ids.has(u.nota)&&str(u.destino,190)&&Object.hasOwn(destinos,u.destino)&&str(u.motivo,400),'Revisá el uso · '+u?.nota+' · '+u?.destino);
  const k=u.destino+'|'+u.nota;ok(!seen.has(k),'Uso duplicado · '+k);seen.add(k);used.add(u.nota);
  orden.set(u.destino,(orden.get(u.destino)||0)+1);
  return {...u,orden:orden.get(u.destino)};
 });
 for(const id of ids)ok(used.has(id),'Nota sin destino · '+id);
 for(const p of educacion.pasos)for(const k of p.notas_laterales)ok(seen.has('paso:'+p.id+'|'+k),'Falta el uso original de '+k);
 ok(seen.has('ficha.ergon.texto|fedro.tribunal'),'Falta la nota de Fedro');
 return {notas,usos,destinos:Object.fromEntries(Object.entries(destinos).filter(([k])=>orden.has(k)||usos.some(u=>destinos[u.destino].padre===k)))};
}
export async function contexto(db,educacion,leerPaseos){
 const [r]=await db.query('SELECT contenido FROM documentos WHERE clave=?',['labo.edicion.EN.I.7.27.v1']);
 const cat=r&&JSON.parse(r.contenido).catalogo;
 const caso=cat?.ergon_revisado?.lectura_fedro;
 ok(caso,'Falta M2.7a.5.1');const p=await leerPaseos(db);ok(p,'Falta la edición de Paseos');
 return [educacion,caso,p.edicion,cat];
}
export async function leer(db,numero=null){
 const [r]=await db.query('SELECT numero,huella,contenido FROM agora_notas_ediciones '+(numero===null?'ORDER BY numero DESC LIMIT 1':'WHERE numero=?'),numero===null?[]:[numero]);
 if(!r)return null;
 ok(firma(r.contenido)===r.huella,'Huella de notas inconsistente');
 return {revision:String(r.numero)+'-'+r.huella,edicion:JSON.parse(r.contenido)};
}
export function documento(doc,ctx){
 const datos=resolver(doc.edicion,...ctx);
 const cat=ctx[3],s=cat?.estudio_51;
 if(s){
  datos.estudio51={...s,preguntas:s.preguntas.map(p=>{
   const h=cat.horizontes_abiertos.find(x=>x.id===p.id);
   ok(h?.estado==='pendiente'&&datos.notas.some(n=>n.id===p.nota),'Revisá la conexión de '+p.id);
   return {...p,pregunta:h.pregunta,referencias:h.referencias};
  })};
 }
 return {revision:doc.revision,huella:firma(JSON.stringify(datos)),...datos};
}
export function instalarNotas(app,pool,edu,leerPaseos){
 app.get('/api/labo/notas-laterales',async(req,res,next)=>{
  res.set('Cache-Control','no-store');
  try{
   const db=await pool().getConnection();
   try{
    await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await db.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
    const doc=await leer(db);
    if(!doc)return res.status(503).json({error:'Falta la edición de notas laterales.'});
    const datos=documento(doc,await contexto(db,edu,leerPaseos));
    res.json(datos);
   }finally{try{await db.rollback()}finally{db.release()}}
  }catch(e){next(e)}
 });
}
