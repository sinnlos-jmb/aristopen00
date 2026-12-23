import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22a/anclas.mjs';
import {POST as PRE,BRUTO,MODELO} from '../m23c2/firmas.mjs';
import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {leerTablas as manifestaciones} from '../m23b/manifestaciones.repository.mjs';
import {proyectar,docs,sub,ed} from './plan.mjs';
import {archivo,lf} from './archivo.mjs';
import {simularApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
const tablas=['documentos','subunidades','evidencias','manifestaciones'];
async function validarTablas(c){
 const qs=tablas.map(()=>'?').join(',');
 const info=await c.query('SELECT ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===4&&info.every(x=>x.motor==='InnoDB'),'Se requiere InnoDB');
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
 return join(homedir(),'.agora','respaldos','M23d-'+sha([resolve('.'),host,port,database]).slice(0,20)+'.json');
}
export function respaldo(config,a,datos){
 const path=ruta(config);
 if(datos&&!lstatSync(path,{throwIfNoEntry:false})){
   ok(!a.instalado,'Archivo modificado sin respaldo anterior');
   mkdirSync(dirname(path),{recursive:true,mode:0o700});
   writeFileSync(path,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
 }
 ok(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado M2.3d');
 const b=JSON.parse(readFileSync(path,'utf8')),v=b.datos;
 ok(sha(v)===b.huella&&v.pre===PRE&&v.ed===sha(ed)&&sha(lf(v.archivo))===sha(lf(a.antes))&&
    sha(lf(a.despues))===v.proyeccion&&(!datos||sha(datos)===b.huella),'Respaldo incompatible. Se conserva.');
 return v;
}
export async function inspeccionar(c,app,lock=false){
 const a=archivo(),{config,sql,contenido,mod}=app;
 await validarTablas(c);
 const documentos=[];
 for(const id of docs)documentos.push(await valor(c,'documentos','contenido','clave',id,lock));
 const ancla=await valor(c,'subunidades','es_ancla','id',sub,lock);
 const ev=await evidencias(c),ma=await manifestaciones(c),ss=await app.sentidos.leerTablas(c);
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 const fila=ev.evidencias.find(e=>e.subunidad_id===sub);
 ok(fila&&ev.evidencias.length===64&&ev.vinculos.length===65,'Revisar evidencias y vínculos');
 const gr=await valor(c,'evidencias','gr_ancla','id',fila.id,lock);
 ok(gr===fila.gr_ancla,'Cambió la evidencia');
 let bundle;
 const s=await sql.snapshotEnConexion(c,async conn=>bundle=await contenido.buildBundle(conn));
 const revision=sha(s),activa=revision!==PRE;
 const raw=JSON.parse(documentos[2]),u=s.tags.unidades.flatMap(u=>u.subunidades).find(t=>t.id===sub);
 ok(JSON.parse(documentos[0])===s.textRaw&&sha(JSON.parse(documentos[1]))===sha(s.tags.parrafos)&&sha(JSON.parse(ancla))===sha(u.es_ancla),'Datos divergentes');
 const actual={documentos,ancla,gr};
 let x,b;
 if(!activa){
   ok(sha(raw)===BRUTO&&sha([ss,ev,ma])===MODELO,'Se requiere M2.3c.2 verificada');
   const p=proyectar(s,raw,ev,ma,mod);
   x=p.x;
   const destino={documentos:[p.documentos[0],documentos[1],p.documentos[2]],ancla:p.ancla,gr:p.fila.gr_ancla};
   const ma2=structuredClone(ma),ev2=structuredClone(ev);
   ev2.evidencias.find(v=>v.id===fila.id).gr_ancla=destino.gr;
   ma2.manifestaciones.push(...p.altas);
   ma2.manifestaciones.sort((a,b)=>a.nucleo_id.localeCompare(b.nucleo_id)||a.orden-b.orden);
   b={pre:PRE,post:sha(x),ed:sha(ed),archivo:a.antes,proyeccion:sha(lf(a.despues)),original:actual,destino,altas:p.altas,id:fila.id,modelo:sha([ss,ev2,ma2])};
 }else{
   ok(a.instalado,'La base no coincide con M2.3c.2 y falta el ajuste de Árboles. Comprobar versión.');
   b=respaldo(config,a);
   ok(revision===b.post&&sha(actual)===sha(b.destino)&&sha([ss,ev,ma])===b.modelo,'Cambios posteriores o edición distinta. No se sobrescribe.');
   x=s;
 }
 const dir=config.publicDir,fuente=readFileSync(join(dir,'js/lab/semanticReview.js'),'utf8');
 ok(sha(lf(fuente))==='7980f4cfe555e5b6f12fe8d3ba0f57870bea2f471d4cada1c00be733c6e443d8','Revisión del laboratorio distinta');
 await revisar(dir,fuente,x.m1.catalogo,{...x,txt:x.textRaw,revision:b.post});
 const g=await simularApp(dir,x,bundle,app.servicio,await a.simular());
 return {a,x,b,activa,revision,g};
}
async function una(c,q,args){
 const r=await c.query(q,args);
 ok(r.affectedRows===1&&!r.warningStatus,'Escritura inesperada en '+q.split(' ').slice(0,3).join(' '));
}
export async function escribir(c,b,rev){
 const t=rev?b.original:b.destino;
 for(const m of b.altas){
   if(rev)await una(c,'DELETE FROM manifestaciones WHERE id=? AND nucleo_id=? AND evidencia_id=?',[m.id,'n10',b.id]);
   else {
    const cols=Object.keys(m);
    ok(cols.every(k=>/^[a-z_]+$/.test(k)),'Columna inesperada');
    await una(c,'INSERT INTO manifestaciones ('+cols.map(k=>String.fromCharCode(96)+k+String.fromCharCode(96)).join(',')+') VALUES ('+cols.map(()=>'?').join(',')+')',Object.values(m));
   }
 }
 await una(c,'UPDATE evidencias SET gr_ancla=? WHERE id=?',[t.gr,b.id]);
 await una(c,'UPDATE subunidades SET es_ancla=? WHERE id=?',[t.ancla,sub]);
 for(const [i,id] of docs.entries())if(id!=='tags.parrafos')await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[t.documentos[i],id]);
}
