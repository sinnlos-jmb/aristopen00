import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {una} from '../m22c/esquema.mjs';
import {leerTablas as evidencias} from '../m22c/evidencias.repository.mjs';
import {estructura} from '../m23b/esquema.mjs';
import {leerTablas} from '../m23b/manifestaciones.repository.mjs';
import {proyectar} from './plan.mjs';
import {POST as PRE,BRUTO as previo,FILAS} from '../m23c/firmas.mjs';
import {POST,BRUTO,ALTAS,MODELO,CAMBIO} from './firmas.mjs';
const claves=['texto.EN_libro1_v8','tags.parrafos','labo.edicion.EN.I.7.27.v1'];
const campos=xs=>Object.keys(xs).map(k=>'\u0060'+k+'\u0060');
const cond=xs=>campos(xs).map(k=>k+'=?').join(' AND ');
const valores=Object.values;
const normales=t=>JSON.stringify(JSON.parse(t));
export async function preparar(c,app,bloquear,archivos){
 ok((await estructura(c)).length===4&&await app.sentidos.activa(c),'Faltan tablas anteriores');
 const tablas=['subunidades','documentos','conceptos','concepto_sentido','sentidos','subunidad_conceptos'];
 const qs=tablas.map(()=>'?').join(',');
 const info=await c.query('SELECT TABLE_NAME AS tabla, ENGINE AS motor FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('+qs+')',tablas);
 ok(info.length===tablas.length&&info.every(t=>t.motor==='InnoDB'),'Se requieren tablas InnoDB');
 const tr=await c.query('SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND EVENT_OBJECT_TABLE IN ('+qs+')',tablas);
 ok(!tr.length,'Hay disparadores locales en tablas de la migración');
 const suf=bloquear?' FOR UPDATE':'',docs=[];
 for(const clave of claves){
  const r=await c.query('SELECT contenido FROM documentos WHERE clave=?'+suf,[clave]);
  ok(r.length===1&&typeof r[0].contenido==='string','Revisá '+clave);
  docs.push(r[0].contenido);
 }
 const bruto=JSON.parse(docs[2]),activa=sha(bruto)===BRUTO;
 ok(activa||sha(bruto)===previo,'La edición no corresponde a M2.3c.1 ni a M2.3c.2');
 ok(!activa||archivos.instalado,'Base actualizada con archivos incompletos. Conservá el respaldo y revisá la instalación.');
 const ss=await app.sentidos.leerTablas(c),ev=await evidencias(c),ma=await leerTablas(c);
 ss.vinculos.sort((a,b)=>a.concepto_id<b.concepto_id?-1:a.concepto_id>b.concepto_id?1:a.orden-b.orden);
 if(activa)ok(sha([ss,ev,ma])===MODELO,'Cambió el contenido normalizado de M2.3c.2');
 else ok(sha(ss)==='2af96586450fd5d48f47a361781db100101976b9a7a69cf2e2861eeef35f4d2f'&&sha(ev)==='51aeb88b9d18858302fe9f79701b6a0ed4f37bc67e35dc0103fca7382b1627a7'&&sha(ma)===FILAS,'Cambió el inventario de M2.3c.1');
 let bundle;
 const s=await app.sql.snapshotEnConexion(c,async conn=>bundle=await app.contenido.buildBundle(conn));
 const revision=sha(s);
 ok(revision===(activa?POST:PRE),'Revisión lógica inesperada '+revision);
 ok(normales(docs[0])===JSON.stringify(s.textRaw)&&normales(docs[1])===JSON.stringify(s.tags.parrafos),'Documentos divergentes');
 if(activa)return {activa,revision,x:s,bundle,datos:{docs}};
 const {x,raw,altas,cambios}=proyectar(s,bruto,ev,ma,app.mod);
 ok(sha(x)===POST&&sha(raw)===BRUTO&&sha(altas)===ALTAS&&sha(cambios)===CAMBIO,'Proyección distinta de la prevista');
 const originales=[];
 for(const {tabla,clave,antes} of cambios){
   const rows=await c.query('SELECT '+campos(antes).join(',')+' FROM '+tabla+' WHERE '+cond(clave)+suf,valores(clave));
   ok(rows.length===1,'Revisá '+tabla);
   for(const [k,v] of Object.entries(antes))ok((tabla==='subunidades'?normales(rows[0][k]):rows[0][k])===v,'Dato distinto en '+tabla+' · '+k);
   originales.push(rows[0]);
 }
 return {activa,revision,x,bundle,datos:{docs,altas,cambios,originales},destino:[x.textRaw,x.tags.parrafos,raw].map(a=>JSON.stringify(a))};
}
export async function escribir(c,b,destino,revertir){
 const {altas,cambios,originales,docs}=b;
 ok(sha(altas)===ALTAS&&sha(cambios)===CAMBIO,'Operaciones incompatibles con el respaldo');
 const orden=Object.entries(altas);
 if(revertir)orden.reverse();
 for(const [tabla,rows] of orden)for(const fila of rows){
   if(revertir){
    const keys=Object.hasOwn(fila,'id')?['id']:({concepto_sentido:['concepto_id','clave_local'],nucleo_evidencia:['nucleo_id','evidencia_id'],subunidad_conceptos:['subunidad_id','orden','concepto_id']})[tabla];
    const pk=Object.fromEntries(keys.map(k=>[k,fila[k]]));
    await una(c,'DELETE FROM '+tabla+' WHERE '+cond(pk),valores(pk));
   }else await una(c,'INSERT INTO '+tabla+' ('+campos(fila).join(',')+') VALUES ('+campos(fila).map(()=>'?').join(',')+')',valores(fila));
 }
 for(const [i,{tabla,clave,despues}] of cambios.entries()){
   const valoresNuevos=revertir?originales[i]:despues;
   await una(c,'UPDATE '+tabla+' SET '+campos(despues).map(k=>k+'=?').join(',')+' WHERE '+cond(clave),[...Object.keys(despues).map(k=>valoresNuevos[k]),...valores(clave)]);
 }
 for(const [i,k] of claves.entries())await una(c,'UPDATE documentos SET contenido=? WHERE clave=?',[(revertir?docs:destino)[i],k]);
}
