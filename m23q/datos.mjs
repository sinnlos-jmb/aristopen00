import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';

import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {proyectar,docs,editables,ed,PRE,incrementoNodos,incrementoAristas} from './plan.mjs';
import {archivo,lf} from './archivo.mjs';
import {simularApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
const tablas=['documentos','subunidades','subunidad_conceptos','conceptos','evidencias','nucleo_evidencia'];
async function validarTablas(c){
 const qs=tablas.map(()=>'?').join(',');
 const info=await c.query('SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===tablas.length&&info.every(x=>x.motor==='InnoDB'),'Se requiere InnoDB');
 const tr=await c.query('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('+qs+')',tablas);
 ok(!tr.length,'Revisar disparadores locales');
}
async function valor(c,tabla,campo,k,id,lock){
 const filas=await c.query('SELECT '+campo+' AS dato FROM '+tabla+' WHERE '+k+'=?'+(lock?' FOR UPDATE':''),[id]);
 ok(filas.length===1&&typeof filas[0].dato==='string','Falta '+id);
 return filas[0].dato;
}
function ruta(config){
 const {host,port,database}=config.db;
 return join(homedir(),'.agora','respaldos','M23q-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,a,datos){
 const path=ruta(config);
 if(datos&&!lstatSync(path,{throwIfNoEntry:false})){
   ok(a.original,'Archivo modificado sin respaldo anterior');
   mkdirSync(dirname(path),{recursive:true,mode:0o700});
   writeFileSync(path,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado M2.3q');
 const b=JSON.parse(readFileSync(path,'utf8')),v=b.datos;
 ok(sha(v)===b.huella&&v.pre===PRE&&v.ed===sha(ed)&&sha(v.archivo.map(lf))===sha(a.antes.map(lf))&&
    sha(a.despues.map(lf))===v.proyeccion&&(!datos||sha(datos)===b.huella),'Respaldo incompatible. Se conserva.');
 return v;
}
export async function inspeccionar(c,app,lock=false){
 const a=archivo(app.config.publicDir),{config,sql,contenido,mod}=app;
 await validarTablas(c);
 const documentos=[];
 for(const id of docs)documentos.push(await valor(c,'documentos','contenido','clave',id,lock));
 const filas=[];
 for(const id of editables){
  const ancla=await valor(c,'subunidades','es_ancla','id',id,lock);
  const intro=await valor(c,'subunidades','intro','id',id,lock);
  const titulo=await valor(c,'subunidades','titulo','id',id,lock);
  filas.push({id,ancla,intro,titulo});
 }
 const ev=await evidencias(c),ma=await manifestaciones(c),ss=await app.sentidos.leerTablas(c);
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 let bundle;
 const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 const raw=JSON.parse(documentos[0]),subs=s.tags.unidades.flatMap(u=>u.subunidades);
 ok(JSON.parse(documentos[1])===s.textRaw&&sha(JSON.parse(documentos[2]))===sha(s.tags.parrafos),'Texto o párrafos divergentes');
 for(const f of filas){
  const u=subs.find(s=>s.id===f.id);
  ok(u&&sha(JSON.parse(f.ancla))===sha(u.es_ancla)&&u.intro===f.intro&&u.titulo===f.titulo,'Datos divergentes en '+f.id);
 }
 const def=await valor(c,'conceptos','def','id','hexis',lock);
 const actual={documentos,filas,def};
 let x,b;
 if(!activa){
   ok(ev.evidencias.length===75&&ev.vinculos.length===76,'Se esperaba M2.3p');
   ok(ma.manifestaciones.length===77,'Revisá el estado inicial de las manifestaciones');
   const p=proyectar(s,raw,ev,ma,mod);
   x=p.x;
   b={pre:PRE,post:sha(x),ed:sha(ed),archivo:a.antes,proyeccion:sha(a.despues.map(lf)),
      original:actual,destino:p.destino,tags:p.tags,delta:p.delta,altas:p.altas,modelo:sha([ss,p.ev,ma])};
 }else{
   ok(a.instalado,'La base no coincide con M2.3p y falta el ajuste de Árboles. Comprobar versión.');
   b=respaldo(config,a);
   ok(revision===b.post&&sha(actual)===sha(b.destino)&&sha([ss,ev,ma])===b.modelo,'Cambios posteriores o edición distinta. No se sobrescribe.');
   x=s;
 }
 const dir=config.publicDir,fuente=readFileSync(join(dir,'js/lab/semanticReview.js'),'utf8');
 ok(sha(lf(fuente))==='7980f4cfe555e5b6f12fe8d3ba0f57870bea2f471d4cada1c00be733c6e443d8','Revisión del laboratorio distinta');
 const hook=a.interceptar();
 try{
 const edicion=await import('../src/labo/edicion-m1.js');
 await revisar(dir,fuente,x.m1.catalogo,{...x,txt:x.textRaw,revision:b.post});
 const g=await simularApp(dir,x,bundle,app.servicio,edicion);
 ok(g.nodos===2778+incrementoNodos&&g.aristas===7710+b.delta+incrementoAristas,'Revisar grafo '+g.nodos+' / '+g.aristas);
 return {a,x,b,activa,revision,g};
 }finally{hook.deregister()}
}
async function una(c,q,args){
 const r=await c.query(q,args);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+q.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const t=rev?b.original:b.destino;
 const tablasAlta={evidencias:['id'],nucleo_evidencia:['nucleo_id','evidencia_id']};
 const lista=Object.keys(tablasAlta);
 for(const tabla of rev?lista.reverse():lista){
  for(const row of b.altas[tabla]){
   const cols=rev?tablasAlta[tabla]:Object.keys(row);
   ok(cols.every(k=>/^[a-z_]+$/.test(k)),'Columna inesperada');
   const q=rev?'DELETE FROM '+tabla+' WHERE '+cols.map(k=>k+'=?').join(' AND '):
     'INSERT INTO '+tabla+' ('+cols.join(',')+') VALUES ('+cols.map(()=>'?').join(',')+')';
   await una(c,q,cols.map(k=>row[k]));
  }
 }
 for(const {id,orden,antes,despues} of b.tags)
   await una(c,'UPDATE subunidad_conceptos SET concepto_id=? WHERE subunidad_id=? AND orden=? AND concepto_id=?',
    [rev?antes:despues,id,orden,rev?despues:antes]);
 await una(c,'UPDATE conceptos SET def=? WHERE id=?',[t.def,'hexis']);
 for(const f of t.filas)await una(c,'UPDATE subunidades SET es_ancla=?, intro=?, titulo=? WHERE id=?',[f.ancla,f.intro,f.titulo,f.id]);
 for(const [i,id] of docs.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[t.documentos[i],id]);
}
