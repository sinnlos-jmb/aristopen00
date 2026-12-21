import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {homedir} from 'node:os';
import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {simularFuente,sustituir} from '../m22b/proyeccion.mjs';
import {PRE} from './plan.mjs';
const firma='b5000504b5402f79a64029fef954a0ffb9607a08631eec9a8ed5e12921ddf497';
export const lf=t=>t.replaceAll('\r\n','\n');
const linea='  verificar(p?.es.endsWith(unidad.es_ancla.fin)';
const bloque=lf(readFileSync(new URL('arbol.txt',import.meta.url),'utf8'));
export function codigo(root){
  ok(sha(bloque)==='e700c1989ed3ab7cc10c69eebfcb44efb2241599f566aa0833435da931a5abf3','Cambió el ajuste de Árboles');
  const ruta=join(root,'src/labo/edicion-m1.js');
  ok(lstatSync(ruta).isFile(),'Revisá edicion-m1.js');
  const actual=readFileSync(ruta,'utf8'),fin=actual.includes('\r\n')?'\r\n':'\n';
  const cambio=bloque.replaceAll('\n',fin)+linea;
  const previo=actual.replace(cambio,linea);
  ok(sha(lf(previo))===firma,'Cambios locales en edicion-m1.js. Se conserva el archivo.');
  const listo=previo.replace(linea,cambio);
  ok(listo!==previo&&(actual===previo||actual===listo),'Formato del servidor inesperado');
  return {actual,previo,instalado:actual===listo,
    simular:()=>simularFuente(listo),
    instalar(){if(actual!==listo)sustituir(ruta,actual,listo)},
    restaurar(texto){
      ok(sha(lf(texto))===firma,'El respaldo del lector no corresponde a M2.3b');
      if(actual!==texto)sustituir(ruta,actual,texto);
    }};
}

export function respaldo(root,config,p,crear){
  const {host,port,database}=config.db;
  const key=sha([root,host,port,database]).slice(0,20);
  const archivo=join(homedir(),'.agora','respaldos','M23c1-'+key+'.json');
  const existe=lstatSync(archivo,{throwIfNoEntry:false});
  const base={version:'M2.3c.1/v1',key,revision:PRE};
  if(!existe&&crear){
    ok(!p.activa&&!p.archivos.instalado,'Falta el respaldo previo a la transición');
    mkdirSync(dirname(archivo),{recursive:true,mode:0o700});
    const datos={...base,original:p.datos,lector:p.archivos.previo};
    writeFileSync(archivo,JSON.stringify({datos,huella:sha(datos)}),{flag:'wx',mode:0o600,flush:true});
  }
  ok(lstatSync(archivo,{throwIfNoEntry:false})?.isFile(),'Falta el respaldo privado de M2.3c.1');
  const {datos,huella}=JSON.parse(readFileSync(archivo,'utf8'));
  ok(sha(datos)===huella&&sha({...base,original:p.activa?datos.original:p.datos,lector:datos.lector})===huella&&sha(lf(datos.lector))===firma,
    'Respaldo incompatible. Se conserva.');
  console.log('Respaldo privado',archivo);
  return datos;
}
