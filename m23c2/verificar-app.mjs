import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {ejecutar,informar} from './migracion.mjs';
import {comprobarApp} from './grafo.mjs';
import {revisar} from '../m23b/laboratorio.mjs';
import {lf} from './archivos.mjs';
import {sha} from '../m22b/evidencias.mjs';
import {ok} from '../m23b/manifestaciones.repository.mjs';
try{
  const config=await ejecutar('--check',true);
  const origen='http://127.0.0.1:'+config.port;
  const pedir=globalThis.fetch;
  async function local(p,opts={}){
    const u=new URL(p,origen);
    ok(u.origin===origen,'Solo se permite la app local');
    const r=await pedir(u,{method:'GET',cache:'no-store',redirect:'error',signal:opts.signal??AbortSignal.timeout(30000)});
    ok(r.ok,'HTTP '+r.status+' en '+u.pathname);
    return r;
  }
  const g=await comprobarApp(config.publicDir,local);
  const fuente=readFileSync(join(config.publicDir,'js/lab/semanticReview.js'),'utf8');
  const servidor=await (await local('/js/lab/semanticReview.js')).text();
  ok(sha(lf(servidor))===sha(lf(fuente)),'El servidor entrega otra versión de la revisión del laboratorio');
  for(const nombre of ['semanticNuclei.js','semanticContract.js','freeGraph.js','ergonQueryGraph.js']){
    const js=await (await local('/js/lab/'+nombre)).text();
    ok(sha(lf(js))===sha(lf(readFileSync(join(config.publicDir,'js/lab',nombre),'utf8'))),'El servidor entrega otra versión de '+nombre);
  }
  const cat=await (await local('/lab/n1u1935e-nucleos-semanticos.json')).json();
  const lectura=await (await local('/api/labo/lectura')).json();
  await revisar(config.publicDir,fuente,cat,lectura);
  console.log('M2.3c.2 VERIFICADA · MariaDB, lector, catálogo, Playground y Árboles');
  console.log('ψυχή · 4 sentidos · 16 manifestaciones · n17 con 5 evidencias');
  console.log('72/72 manifestaciones · 38 relaciones · 24 tipos · 7 familias');
  console.log('64/64 evidencias · 65 vínculos · 17/17 referencias del laboratorio');
  console.log('175/175 subunidades bilingües · 0 avisos de lectura');
  console.log(g.nodos,'nodos ·',g.aristas,'aristas');
}catch(e){informar(e)}
