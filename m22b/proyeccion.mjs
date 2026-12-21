// Se inserta en el servidor solo al aplicar. Es compatible con ambas ediciones.
import {readFileSync,writeFileSync,renameSync,unlinkSync,statSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {sha,exige} from './evidencias.mjs';
const firma='f5caaa98ca3cd4d7a40114175f7a609f7c018e4637c09dcee3e608f2534ed4fc';

const bloque=String.raw`  // M2.2b · Las referencias de Árboles siguen el catálogo activo de MariaDB.
  for(const nucleo of catalog.nucleos){
    for(const [indice,e] of nucleo.evidencias.entries()){
      const clave='evidencia:'+nucleo.id+':'+indice;
      const ficha=X[clave];
      const destinos=ficha?.links.filter(l=>l.k.startsWith('subunidad:'));
      const pasaje='subunidad:'+e.subunidad;
      verificar(ficha && destinos.length===1 && D[pasaje],clave);
      if(ficha.ref!==e.subunidad || !ficha.desc.startsWith(e.gr_ancla+'\n')){
        ficha.ref=e.subunidad;
        ficha.title='EN I · '+e.subunidad;
        ficha.desc=e.gr_ancla+'\n\nLibro I · §'+e.parrafo_local;
        destinos[0].k=pasaje;
      }
    }
    for(const uso of nucleo.manifestaciones){
      const ficha=X['manifestacion:'+nucleo.id+':'+uso.id];
      verificar(ficha,'manifestación '+uso.id);
      ficha.ref=nucleo.evidencias[uso.evidencia].subunidad;
    }
  }
`;
export function revisar(path){
  const actual=readFileSync(path,'utf8'),nl=actual.includes('\r\n')?'\r\n':'\n';
  const cambio=bloque.replaceAll('\n',nl),antes=actual.replace(cambio,'');
  exige(sha(antes.replaceAll('\r\n','\n'))===firma,'Cambios locales en src/labo/edicion-m1.js. Se conserva el archivo.');
  const punto='}'+nl+'export async function recursoM1(';
  const despues=antes.replace(punto,cambio+punto);
  exige(antes!==despues&&(actual===antes||actual===despues),'Proyección local no reconocida');
  return {path,antes,despues,actual,instalada:actual===despues};
}
export async function simularFuente(codigo){
  return import('data:text/javascript;base64,'+Buffer.from(codigo).toString('base64'));
}
export function sustituir(path,previo,nuevo){
  const tmp=path+'.'+randomUUID()+'.tmp';
  try{
    writeFileSync(tmp,nuevo,{flag:'wx',mode:statSync(path).mode&0o777,flush:true});
    exige(readFileSync(path,'utf8')===previo,'Cambió el servidor durante la operación');
    renameSync(tmp,path);
  }finally{try{unlinkSync(tmp)}catch(e){if(e.code!=='ENOENT')throw e}}
}
