import {readFileSync,writeFileSync,lstatSync,unlinkSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {homedir} from 'node:os';
import {sha} from '../m22b/evidencias.mjs';
import {sustituir} from '../m22b/proyeccion.mjs';
import {ok,VERSION} from './manifestaciones.repository.mjs';
import {POST} from '../m23a/cambios.mjs';

export const lf=t=>t?.replaceAll('\r\n','\n');
function leer(path){
  const st=lstatSync(path,{throwIfNoEntry:false});
  if(!st)return null;
  ok(st.isFile(),'Archivo inesperado en '+path);
  return readFileSync(path,'utf8');
}
const repo=leer(new URL('manifestaciones.repository.mjs',import.meta.url));
const snap='      snapshot.m1 = await reconstruir(conn,docs[M1_KEY],bundle.tags.unidades);';
const nuevo=`      // M2.3b · Resolver usos y relaciones antes de convertir las evidencias a índices.
      let edicion=docs[M1_KEY];
      if(Object.hasOwn(edicion,'modeloManifestaciones')){
        const {reconstruirUsos}=await import('../repositories/manifestaciones.repository.mjs');
        edicion=await reconstruirUsos(conn,edicion);
      }
      snapshot.m1 = await reconstruir(conn,edicion,bundle.tags.unidades);`;
const buscar='const n=nodes.get(id);const evidence=arr(n?.evidencias).find(e=>e.subunidad===subunidad);';
const seleccionar=`const n=nodes.get(id);
  // Una misma subunidad contiene dos citas en cada uno de estos casos.
  const uso=({n15:'divino',n16:'palabra'})[id];
  const indice=uso&&arr(n?.manifestaciones).find(m=>m.id===uso)?.evidencia;
  const evidence=arr(n?.evidencias).find((e,i)=>e.subunidad===subunidad&&(!uso||indice===i));`;
const cambios=[
  ['snapshot','1d013dd167d2c41fb5bd8447cd1e7c6a453736b39839368d77d58c32ac09cd0d',[[snap,nuevo]]],
  ['revision','f9faea5e25d03297c2edd81621ded603b603153943591ace42f10d3371f4551c',[
    ["'n15','1094b10-11'","'n15','1094b7-10'"],["'n16','1102b31-33'","'n16','1102b33-1103a1'"],[buscar,seleccionar]]]
];

export function codigo(root,dir){
  const rutas={snapshot:join(root,'src/labo/snapshot.js'),revision:join(dir,'js/lab/semanticReview.js'),
    repo:join(root,'src/repositories/manifestaciones.repository.mjs')};
  const actual={},antes={},despues={};
  ok(sha(lf(repo))==='95a5fecb70a833d7176ac3178f706b4a5fff24dabe59b0d8890fedfe477963a0','Revisá la integridad del paquete');
  for(const [k,firma,pares] of cambios){
    actual[k]=leer(rutas[k]);ok(actual[k],'Falta '+rutas[k]);
    const nl=actual[k].includes('\r\n')?'\r\n':'\n';
    const bloques=pares.map(([a,b])=>[a,b.replaceAll('\n',nl)]);
    antes[k]=bloques.reduce((s,[a,b])=>s.replace(b,a),actual[k]);
    despues[k]=bloques.reduce((s,[a,b])=>s.replace(a,b),antes[k]);
    ok(sha(lf(antes[k]))===firma&&[antes[k],despues[k]].includes(actual[k])&&antes[k]!==despues[k],
      'Cambio local en '+rutas[k]+'. Se conserva.');
  }
  actual.repo=leer(rutas.repo);
  ok(actual.repo===null||lf(actual.repo)===lf(repo),'Ya existe otro repositorio de manifestaciones. Se conserva.');
  const instalado=actual.repo!==null&&actual.snapshot===despues.snapshot&&actual.revision===despues.revision;
  const original=actual.repo===null&&actual.snapshot===antes.snapshot&&actual.revision===antes.revision;
  function editar(k,valor){if(actual[k]!==valor)sustituir(rutas[k],actual[k],valor)}
  return {actual,antes,despues,instalado,original,
    instalar(){
      if(actual.repo===null)writeFileSync(rutas.repo,repo,{flag:'wx',flush:true});
      editar('revision',despues.revision);
      editar('snapshot',despues.snapshot);
    },
    restaurar(b){
      for(const k of ['snapshot','revision']){
        ok(lf(b[k])===lf(antes[k]),'El respaldo del código no corresponde a M2.3a');
        editar(k,b[k]);
      }
      if(actual.repo!==null){
        ok(leer(rutas.repo)===actual.repo,'Cambio concurrente del repositorio de manifestaciones');
        unlinkSync(rutas.repo);
      }
    }
  };
}

export function respaldo(root,config,p,crear){
  const {host,port,database}=config.db;
  const key=sha([root,host,port,database]).slice(0,20);
  const archivo=join(homedir(),'.agora','respaldos','M23b-'+key+'.json');
  const base={version:VERSION,key,revision:POST,documento:p.original};
  if(leer(archivo)===null&&crear){
    ok(p.archivos.original&&!p.activa,'Falta el respaldo de la transición');
    const datos={...base,codigo:p.archivos.antes};
    mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
    writeFileSync(archivo,JSON.stringify({datos,huella:sha(datos)}),{mode:0o600,flag:'wx',flush:true});
  }
  const texto=leer(archivo);
  ok(texto,'Falta el respaldo privado de M2.3b');
  const {datos,huella}=JSON.parse(texto);
  ok(sha(datos)===huella&&sha({...base,codigo:datos.codigo})===huella&&
    cambios.every(([k])=>lf(datos.codigo[k])===lf(p.archivos.antes[k])),'Copia incompatible. Se conserva.');
  console.log('Respaldo privado',archivo);
  return datos;
}
