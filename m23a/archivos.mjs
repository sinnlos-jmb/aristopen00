import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok,POST as PRE} from '../m22b/evidencias.mjs';
import {simularFuente,sustituir} from '../m22b/proyeccion.mjs';
import {codigo as codigo22} from '../m22c/archivos.mjs';
import {citas} from './cambios.mjs';

const firma='8bd50c7089460f637cfee744293be41d29b140e91a97a5531da60ab0f09eded2';
const lf=t=>t.replaceAll('\r\n','\n');
const linea='      ficha.ref=nucleo.evidencias[uso.evidencia].subunidad;';
const titulo='      ficha.title=uso.ancla; // M2.3a · Usar el ancla del catálogo activo.';

export function codigo(root){
  ok(codigo22(root).instalado,'Falta el lector de evidencias de M2.2c');
  const ruta=join(root,'src/labo/edicion-m1.js');
  ok(lstatSync(ruta).isFile(),'Revisá edicion-m1.js');
  const actual=readFileSync(ruta,'utf8'),fin=actual.includes('\r\n')?'\r\n':'\n';
  const cambio=linea+fin+titulo;
  const previo=actual.replace(cambio,linea);
  ok(sha(lf(previo))===firma,'Cambios locales en edicion-m1.js. Se conserva el archivo.');
  const listo=previo.replace(linea,cambio);
  ok(listo!==previo&&(actual===previo||actual===listo),'Formato del servidor inesperado');
  return {actual,previo,instalado:actual===listo,
    simular:()=>simularFuente(listo),
    instalar(){if(actual!==listo)sustituir(ruta,actual,listo)},
    restaurar(texto){
      ok(sha(lf(texto))===firma,'El respaldo del lector no corresponde a M2.2c');
      if(actual!==texto)sustituir(ruta,actual,texto);
    }};
}

export function respaldo(root,config,p,crear){
  const {host,port,database}=config.db;
  const key=sha([root,host,port,database]).slice(0,20);
  const archivo=join(homedir(),'.agora','respaldos','M23a-'+key+'.json');
  const existe=lstatSync(archivo,{throwIfNoEntry:false});
  const evidencias=p.antes.filas.evidencias.filter(e=>citas.some(([id])=>id===e.id));
  const base={version:'M2.3a/v1',key,revision:PRE,documento:JSON.stringify(p.antes.documento),evidencias};
  if(!existe&&crear){
    ok(!p.activa&&!p.archivos.instalado,'Falta el respaldo previo a la transición');
    mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
    const datos={...base,lector:p.archivos.previo};
    writeFileSync(archivo,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
  }
  ok(lstatSync(archivo,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado de M2.3a');
  const {datos,huella}=JSON.parse(readFileSync(archivo,'utf8'));
  ok(sha(datos)===huella&&sha({...base,lector:datos.lector})===huella&&sha(lf(datos.lector))===firma,
    'Respaldo incompatible. Se conserva.');
  console.log('Respaldo privado',archivo);
  return datos;
}
