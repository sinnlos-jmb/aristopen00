import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {simularFuente} from '../m22b/proyeccion.mjs';
import {ok} from './manifestaciones.repository.mjs';

// El módulo de revisión es local y se comprueba contra la versión firmada antes de cargarlo.
export async function revisar(dir,fuente,cat,lectura){
  const cargar=p=>import(pathToFileURL(join(dir,'js',p)).href);
  const {inspectSemanticContract}=await cargar('lab/semanticContract.js');
  const {inspectNuclei}=await cargar('lab/semanticNuclei.js');
  const {buildTagTrees}=await cargar('lab/tagTreesGraph.js');
  const {parseBook}=await cargar('reader/text.js');
  const {reviewSnapshot}=await simularFuente(fuente);
  const subs=new Set(lectura.tags.unidades.flatMap(u=>u.subunidades.map(s=>u.id+'/'+s.id)));
  const check=inspectNuclei(cat,buildTagTrees(lectura),parseBook(lectura.txt),subs);
  const errores=[...inspectSemanticContract(cat),...check.issues];
  ok(!errores.length,'Revisá el catálogo del laboratorio '+JSON.stringify(errores[0]));
  const rev=reviewSnapshot(cat,check);
  ok(rev.cases.length===17&&rev.cases.every(x=>x.key&&x.evidence)&&rev.languageStatus==='candidato'&&!rev.issues.length,
    'Referencias del laboratorio pendientes · '+rev.issues.join(' · '));
  for(const [id,sub,ancla] of [['n15','1094b7-10','θειότερον'],['n16','1102b33-1103a1','ἡ νουθέτησις']]){
    ok(rev.cases.some(x=>x.id===id&&x.subunidad===sub&&x.evidence.gr_ancla.includes(ancla)),'Cita incorrecta en '+id);
  }
}
