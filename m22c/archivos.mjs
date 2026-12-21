import {readFileSync,writeFileSync,mkdirSync,renameSync,unlinkSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {sha,POST} from '../m22b/evidencias.mjs';
import {exigir as ok,VERSION} from './evidencias.repository.mjs';

const sello='b9de1e1558d6262785f0af17664d4e1c69f72ced4af71044c8a9735eb4e23dec';
const modulo=readFileSync(new URL('evidencias.repository.mjs',import.meta.url),'utf8');
export const plantilla=readFileSync(new URL('esquema.sql',import.meta.url),'utf8');
const lf=t=>t.replaceAll('\r\n','\n');
const origen='      snapshot.m1 = docs[M1_KEY];';
const nuevo=`      // M2.2c · Lectura transaccional desde las tablas de evidencias.
      const {reconstruir}=await import('../repositories/evidencias.repository.mjs');
      snapshot.m1 = await reconstruir(conn,docs[M1_KEY],bundle.tags.unidades);`;

function leer(p){
  const st=lstatSync(p,{throwIfNoEntry:false});
  if(!st)return null;
  ok(st.isFile(),'El archivo no es ordinario: '+p);
  return readFileSync(p,'utf8');
}
function cambiar(p,antes,despues){
  if(antes===despues)return;
  ok(leer(p)===antes,'Modificación concurrente en '+p);
  if(despues===null){unlinkSync(p);return}
  if(antes===null){writeFileSync(p,despues,{flag:'wx',flush:true});return}
  const tmp=p+'.'+randomUUID();
  try{
    writeFileSync(tmp,despues,{flag:'wx',flush:true,mode:lstatSync(p).mode&0o777});
    ok(leer(p)===antes,'Modificación concurrente en '+p);
    renameSync(tmp,p);
  }finally{try{unlinkSync(tmp)}catch(e){if(e.code!=='ENOENT')throw e}}
}

export function codigo(root){
  ok(sha(lf(plantilla))==='d28a2acb5fee9b653772701ba1ace8fb0ef1de6357c59b0d9eb1c58f8eb0b489'
    &&sha(lf(modulo))==='381bb7c73a91d11cec55188a5b283a17c622c167a87f7e83ed3dab84110a37b6','El paquete difiere del original');
  const snap=join(root,'src/labo/snapshot.js'),repo=join(root,'src/repositories/evidencias.repository.mjs');
  const s=leer(snap),r=leer(repo);
  ok(s&&sha(lf(s).replace(nuevo,origen))===sello,'Cambios locales en snapshot.js. Se conservan.');
  ok(r===null||lf(r)===lf(modulo),'El repositorio de evidencias tiene cambios locales. Se conserva.');
  const bloque=nuevo.replaceAll('\n',s.includes('\r\n')?'\r\n':'\n');
  const previo=s.replace(bloque,origen);
  ok(sha(lf(previo))===sello,'Formato de snapshot.js inesperado');
  const listo=previo.replace(origen,bloque);
  const instalado=s===listo&&r!==null,original=s===previo&&r===null;
  return {instalado,original,previo,s,r,
    instalar(){
      cambiar(repo,r,r??modulo);
      cambiar(snap,s,listo);
    },
    restaurar(archivo){
      ok(lf(archivo)===lf(previo),'El respaldo pertenece a otro servidor');
      cambiar(snap,s,archivo);
      cambiar(repo,r,null);
    }};
}

export function respaldo(root,config,actual,doc,crear){
  const {host,port,database}=config.db;
  const key=sha([root,host,port,database]).slice(0,20);
  const archivo=join(homedir(),'.agora','respaldos','M22c-'+key+'.json');
  if(leer(archivo)===null&&crear){
    ok(actual.original,'Hay archivos de transición sin respaldo local. Se conservan.');
    const datos={version:VERSION,key,revision:POST,documento:doc,snapshot:actual.previo};
    mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
    writeFileSync(archivo,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
  }
  const texto=leer(archivo);
  ok(texto,'Falta el respaldo privado de M2.2c');
  const {datos,huella}=JSON.parse(texto);
  ok(sha(datos)===huella&&datos.key===key&&datos.version===VERSION&&datos.revision===POST
    &&sha(lf(datos.snapshot))===sello&&datos.documento===doc,'Copia incompatible. Se conserva.');
  console.log('Respaldo privado',archivo);
  return datos;
}
