// Funciones puras compartidas por el instalador y la lectura de Ágora.
export const CLAVE='agora.modelo.sentidos.v1';
export const MARCA='M2.1/v1';
export function verificar(ok,error){if(!ok)throw Error('M2.1 · '+error)}
export async function activa(db){
  const filas=await db.query('SELECT contenido FROM documentos WHERE clave = ?',[CLAVE]);
  if(!filas.length)return false;
  verificar(filas.length===1 && JSON.parse(filas[0].contenido)?.version===MARCA,'Marca de activación desconocida.');
  return true;
}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export function separar(rows){
  const sentidos=[],vinculos=[];
  for(const row of [...rows].sort((a,b)=>cmp(a.id,b.id))){
    if(row.sentidos==null)continue;
    const items=JSON.parse(row.sentidos);
    verificar(Array.isArray(items)&&items.length,'Lista vacía o inválida en '+row.id);
    const ids=new Set();
    for(const [orden,s] of items.entries()){
      verificar(/^[a-z0-9_]+$/.test(s.id)&&!ids.has(s.id)&&s.label&&s.ref,'Clave duplicada o inválida en '+row.id);
      ids.add(s.id);
      const id=sentidos.length+1;
      sentidos.push({id,etiqueta:s.label,definicion:s.def??null});
      vinculos.push({concepto_id:row.id,clave_local:s.id,sentido_id:id,orden,
        referencia:s.ref,voz:s.voz??null,ancla:s.ancla==null?null:Number(s.ancla),
        ver_destino:s.ver??null,en_destino:s.en??null});
    }
  }
  return {sentidos,vinculos};
}
// Se preserva el orden de las claves porque M1 calcula la revisión del JSON exacto.
export function proyectar(rows,{sentidos,vinculos}){
  const conceptos=new Map(rows.map(r=>[r.id,[]]));
  const dic=new Map(sentidos.map(s=>[s.id,s]));
  const claves=new Set();
  for(const v of vinculos){
    const s=dic.get(v.sentido_id),lista=conceptos.get(v.concepto_id);
    const clave=v.concepto_id+'#'+v.clave_local;
    verificar(s&&lista&&!claves.has(clave)&&lista.length===v.orden,'Vínculo inconsistente en '+clave);
    claves.add(clave);
    const item={id:v.clave_local,label:s.etiqueta};
    if(s.definicion!=null)item.def=s.definicion;
    item.ref=v.referencia;
    if(v.ancla!=null)item.ancla=Boolean(v.ancla);
    if(v.ver_destino!=null)item.ver=v.ver_destino;
    if(v.en_destino!=null)item.en=v.en_destino;
    if(v.voz!=null)item.voz=v.voz;
    lista.push(item);
  }
  for(const v of vinculos)for(const ref of [v.ver_destino,v.en_destino]){
    if(ref!=null)verificar(ref.includes('#')?claves.has(ref):conceptos.has(ref),'Remisión sin destino '+ref);
  }
  return rows.map(r=>{
    const lista=conceptos.get(r.id);
    return {...r,sentidos:lista.length?JSON.stringify(lista):null};
  });
}
export async function leerTablas(db){
  const sentidos=await db.query('SELECT id, etiqueta, definicion FROM sentidos ORDER BY id');
  const vinculos=await db.query('SELECT concepto_id, clave_local, sentido_id, orden, referencia, voz, ancla, ver_destino, en_destino FROM concepto_sentido ORDER BY concepto_id, orden');
  return {sentidos,vinculos};
}
export async function conSentidos(db,rows){
  if(!await activa(db))return rows;
  verificar(rows.every(r=>r.sentidos==null),'Hay sentidos JSON y tablas activas. Revisá la edición.');
  const datos=await leerTablas(db);
  verificar(datos.vinculos.length,'Catálogo de sentidos activo vacío.');
  return proyectar(rows,datos);
}
export async function protegerImportacion(db){
  verificar(!await activa(db),'La importación estática anterior está deshabilitada con los sentidos normalizados.');
}
