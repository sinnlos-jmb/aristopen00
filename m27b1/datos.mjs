import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {existsSync,mkdirSync} from 'node:fs';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {leer,resolver} from '../m27b/notas.mjs';
import {leer as paseos} from '../src/labo/paseos-m27.mjs';
import {existe,comprobar,usos} from '../m27b/almacen.mjs';
import {ampliar,ampliarNotas,validar} from './plan.mjs';
import {archivos,cambios,escribir,guardar,soloArchivo,paquete} from './archivos.mjs';
const local=({nucleos,familias_relacion,...parte})=>sha(parte);
const key='labo.edicion.EN.I.7.27.v1';
const base=JSON.parse(paquete('../m27b/edicion.json'));
function respaldo(config,datos){
 const {host,port,database}=config.db;
 const ruta=join(homedir(),'.agora','respaldos','M27b1-'+sha([resolve('.'),host,port,database,datos.post]).slice(0,30)+'.json');
 if(!existsSync(ruta)){
  mkdirSync(dirname(ruta),{recursive:true,mode:0o700});
  guardar(ruta,JSON.stringify({datos,huella:sha(datos)}));
 }
 const b=JSON.parse(soloArchivo(ruta));
 ok(b.huella===sha(b.datos)&&b.huella===sha(datos),'Revisá el respaldo privado');
}
export async function inspeccionar(db,app,edu){
 ok(await existe(db)===2,'Se requiere M2.7b activa');
 const [t]=await db.query("SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='documentos'");
 ok(t?.motor==='InnoDB','Revisá la tabla documentos');
 const tr=await db.query("SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('documentos','agora_notas_ediciones','agora_notas_usos')");
 ok(!tr.length,'Revisá los disparadores locales');
 const rows=await db.query('SELECT contenido FROM documentos WHERE clave=?',[key]);
 ok(rows.length===1&&typeof rows[0].contenido==='string','Falta la edición del Libro I');
 const antes=rows[0].contenido,doc=JSON.parse(antes);
 const actual=await leer(db),p=await paseos(db);
 ok(actual&&p,'Se requieren Notas y Paseos publicados');
 await comprobar(db,actual);
 let bundle;
 const s=await app.sql.snapshotEnConexion(db,async conn=>bundle=await app.contenido.buildBundle(conn));
 const pre=sha(s),activa=!!doc.catalogo.estudio_51;
 ok(local(s.m1.catalogo)===local(doc.catalogo)&&sha(s.m1.red)===sha(doc.red),'El documento difiere de la proyección del Libro I');
 const x=structuredClone(s);
 if(!activa){ampliar(doc);ampliar(x.m1)}
 const edicion=activa?actual.edicion:ampliarNotas(actual.edicion,base);
 const estudio51=validar(x.m1.catalogo,edicion);
 const datos=resolver(edicion,edu,x.m1.catalogo.ergon_revisado.lectura_fedro,p.edicion);
 datos.estudio51=estudio51;
 const notas={revision:activa?actual.revision:'simulada',huella:sha(datos),...datos};
 const destino=activa?antes:JSON.stringify(doc);
 ok(sha(s.textRaw)===sha(x.textRaw)&&sha(s.tags)===sha(x.tags)&&local(doc.catalogo)===local(x.m1.catalogo)&&sha(doc.red)===sha(x.m1.red),'Revisá el texto y la red');
 for(const a of doc.red.aristas.filter(a=>a.de?.startsWith('horizonte:h_')&&a.rel==='SE_APOYA_EN'&&a.a?.startsWith('subunidad:'))){
  if(estudio51.preguntas.some(p=>'horizonte:'+p.id===a.de))ok(s.tags.unidades.some(u=>u.subunidades.some(sub=>'subunidad:'+sub.id===a.a)),'Revisá '+a.a)
 }
 return {actual,edicion,activa,antes,destino,pre,post:sha(x),x,bundle,notas,paseos:p.revision};
}
export async function aplicar(db,app,a,p,edu){
 const items=cambios(a,false);
 if(!p.activa)respaldo(app.config,{antes:p.antes,notas:p.actual,post:p.post,pre:p.pre});
 if(p.activa&&!items.length)return console.log('M2.7b.1 ya aplicada');
 let archivosListos=false,commit=false;
 await db.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
 await db.query('START TRANSACTION READ WRITE');
 try{
  const [r]=await db.query('SELECT contenido FROM documentos WHERE clave=? FOR UPDATE',[key]);
  const current=await leer(db);
  ok(r.contenido===p.antes&&current?.revision===p.actual.revision&&(await paseos(db))?.revision===p.paseos,'Edición concurrente. Volvé a comprobar.');
  if(!p.activa){
   const result=await db.query('UPDATE documentos SET contenido=? WHERE clave=? AND BINARY contenido=BINARY ?',[p.destino,key,p.antes]);
   ok(Number(result.affectedRows)===1,'No se actualizó el Libro I');
   const texto=JSON.stringify(p.edicion);
   if(sha(texto)!==current.revision.split('-')[1]){
    const alta=await db.query('INSERT INTO agora_notas_ediciones (anterior,huella,contenido) VALUES (?,?,?)',[current.revision.split('-')[0],sha(texto),texto]);
    for(const fila of usos(p.edicion))await db.query('INSERT INTO agora_notas_usos (numero,destino,nota,posicion,motivo) VALUES (?,?,?,?,?)',[alta.insertId,...fila]);
   }
  }
  const post=await inspeccionar(db,app,edu);
  ok(post.activa&&post.antes===p.destino&&post.pre===p.post&&p.notas.huella===post.notas.huella,'La relectura difiere de la proyección');
  escribir(items);archivosListos=true;
  ok(archivos(app.config.publicDir).activa,'Revisá los archivos instalados');
  commit=true;await db.commit();
  console.log('Respaldo privado validado en ~/.agora/respaldos');
  console.log('M2.7b.1 aplicada ·',post.pre);
 }catch(e){
  try{await db.rollback()}finally{
   if(archivosListos&&!commit)escribir(items.reverse().map(i=>({...i,antes:i.destino,destino:i.antes})));
   if(commit)console.error('Confirmación incierta. Ejecutá --check con la aplicación detenida.');
  }
  throw e;
 }
}

