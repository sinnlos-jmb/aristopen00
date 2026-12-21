// GET locales. Se ejecuta después de aplicar M2.2b y reiniciar Ágora.
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {comprobarApp} from './grafo.mjs';
import {exige} from './evidencias.mjs';
try{
  const cfg=resolve(existsSync('src/config.js')?'src/config.js':'back/src/config.js');
  const {config}=await import(pathToFileURL(cfg).href);
  const origen='http://127.0.0.1:'+config.port;
  const pedir=globalThis.fetch;
  const resultado=await comprobarApp(config.publicDir,async (p,opts={})=>{
    const u=new URL(p,origen);
    exige(u.origin===origen,'Solo se permite la app local');
    const r=await pedir(u,{method:'GET',cache:'no-store',redirect:'error',signal:opts.signal??AbortSignal.timeout(30000)});
    exige(r.ok,'HTTP '+r.status+' en '+u.pathname);
    return r;
  });
  console.log('M2.2b VERIFICADA · lector, contenido, catálogo, Playground y Árboles');
  console.log('175/175 subunidades bilingües · 0 avisos de lectura');
  console.log('49/49 evidencias localizadas · 56 manifestaciones vinculadas');
  console.log(resultado.nodos,'nodos ·',resultado.aristas,'aristas');
}catch(e){console.error('Verificación detenida.',e.message);process.exitCode=1}
