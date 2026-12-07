// Pilot only. Browser capability is separate from the ephemeral LLM cookie.
import {createHash} from 'node:crypto';
import {passportAllowsArchive} from './paseoPassportPolicy.js';
const hash=x=>createHash('sha256').update(x,'utf8').digest('hex');
const id=x=>typeof x==='string'&&/^[1-9]\d{0,19}$/.test(x);
const key=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export const localArchiveRequest=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket?.remoteAddress);
export const personalArchiveAuthorized=s=>passportAllowsArchive(s)&&s.personalArchiveAuthorized===true;
export function createPersonalArchiveStore({db=null}={}){
 const getDB=async()=>db||(await import('../utils/db.js')).getPool();
 return {
  async save(owner,bundle,counts){const payload=JSON.stringify(bundle),digest=hash(payload),pool=await getDB();await pool.query('INSERT INTO agora_archivo_personal (propietario_hash,contenido_hash,contenido_json,resumen_json) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE id=id',[owner,digest,payload,JSON.stringify(counts)]);const rows=await pool.query('SELECT CAST(id AS CHAR) AS id,creado_en AS created FROM agora_archivo_personal WHERE propietario_hash=? AND contenido_hash=?',[owner,digest]);if(!rows[0])throw Error('No se confirmó la copia.');return rows[0];},
  async list(owner,before=null){const pool=await getDB();const rows=await pool.query('SELECT CAST(id AS CHAR) AS id,creado_en AS created,resumen_json AS summary FROM agora_archivo_personal WHERE propietario_hash=?'+(before?' AND id < ?':'')+' ORDER BY id DESC LIMIT 41',before?[owner,before]:[owner]);const more=rows.length>40;const copies=rows.slice(0,40).map(r=>({id:r.id,created:r.created,summary:typeof r.summary==='string'?JSON.parse(r.summary):r.summary}));return {copies,next:more?copies.at(-1).id:null};},
  async load(owner,copyId){const pool=await getDB();const rows=await pool.query('SELECT contenido_json AS content,contenido_hash AS digest FROM agora_archivo_personal WHERE propietario_hash=? AND id=?',[owner,copyId]);if(!rows[0])return null;const content=typeof rows[0].content==='string'?rows[0].content:JSON.stringify(rows[0].content);if(hash(content)!==rows[0].digest)throw Error('Huella de copia incompatible.');return JSON.parse(content);},
  async remove(owner,copyId){const pool=await getDB();const r=await pool.query('DELETE FROM agora_archivo_personal WHERE propietario_hash=? AND id=?',[owner,copyId]);return r.affectedRows===1;}
 };
}
const defaultContract=async()=>{const {loadPublicModule}=await import('../utils/public-module.js');return loadPublicModule('js/lab/personalArchiveBundle.js');};
export function createPersonalArchiveHandler({sessions,providerEnv,allowedRequest,json,store=createPersonalArchiveStore(),loadContract=defaultContract,localRequest=localArchiveRequest}){
 return async(req,res)=>{
  if(!allowedRequest(req)||!localRequest(req))return json(res,403,{error:'Archivo personal disponible solo en el piloto local.'});
  if(providerEnv.AGORA_PERSONAL_ARCHIVE_ENABLED!=='1')return json(res,404,{error:'Archivo personal deshabilitado.'});
  const token=req.get('X-Agora-Archive-Key');if(!key(token))return json(res,400,{error:'Clave de recuperación inválida.'});
  const b=req.body;if(!b||typeof b!=='object'||Array.isArray(b)||!['save','list','load','delete'].includes(b.action))return json(res,400,{error:'Operación inválida.'});
  const expected=b.action==='save'?['action','bundle']:b.action==='list'?['action',...(b.before===undefined?[]:['before'])]:['action','id'];
  if(Object.keys(b).length!==expected.length||expected.some(k=>!Object.hasOwn(b,k))||(b.action==='list'&&b.before!==undefined&&!id(b.before))||(['load','delete'].includes(b.action)&&!id(b.id)))return json(res,400,{error:'Operación inválida.'});
  const owner=hash('agora-personal-archive:v1:'+token);
  try{
   if(b.action==='save'){
    const s=sessions.open(req,res);if(!s)return json(res,503,{error:'Sesión no disponible.'});
    if(!personalArchiveAuthorized(s))return json(res,403,{error:'Autorizá el pasaporte de investigación para guardar.'});
    const contract=await loadContract();let bundle,counts;try{bundle=contract.validateArchiveBundle(b.bundle);counts=contract.archiveCounts(bundle);}catch(e){return json(res,400,{error:e.message});}
    if(!personalArchiveAuthorized(s))return json(res,403,{error:'El permiso fue revocado.'});
    return json(res,200,{saved:await store.save(owner,bundle,counts)});
   }
   // Access or deletion of already stored copies requires the browser key, not new consent to write.
   if(b.action==='list')return json(res,200,await store.list(owner,b.before));
   if(b.action==='delete')return await store.remove(owner,b.id)?json(res,200,{deleted:true}):json(res,404,{error:'Copia no encontrada.'});
   const bundle=await store.load(owner,b.id);if(!bundle)return json(res,404,{error:'Copia no encontrada.'});const contract=await loadContract();return json(res,200,{bundle:contract.validateArchiveBundle(bundle)});
  }catch{console.error('[Ágora archivo personal] Operación no confirmada.');return json(res,503,{error:'No se pudo confirmar la operación en MariaDB. Revisá la migración y la conexión; tus materiales locales no cambian.'});}
 };
}
