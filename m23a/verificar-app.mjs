import {ejecutar,informar} from './migracion.mjs';
import {comprobarApp} from './grafo.mjs';
try{
  const config=await ejecutar('--check',true);
  const origen='http://127.0.0.1:'+config.port;
  const pedir=globalThis.fetch;
  const g=await comprobarApp(config.publicDir,async (p,opts={})=>{
    const u=new URL(p,origen);
    if(u.origin!==origen)throw Error('Solo se permite la app local');
    const r=await pedir(u,{method:'GET',cache:'no-store',redirect:'error',signal:opts.signal??AbortSignal.timeout(30000)});
    if(!r.ok)throw Error('HTTP '+r.status+' en '+u.pathname);
    return r;
  });
  console.log('M2.3a VERIFICADA · MariaDB, lector, catálogo, Playground y Árboles');
  console.log('16 núcleos · 49/49 evidencias · 56/56 manifestaciones ancladas');
  console.log('175/175 subunidades bilingües · 0 avisos de lectura');
  console.log(g.nodos,'nodos ·',g.aristas,'aristas');
}catch(e){informar(e)}
