import {test} from 'node:test';
import assert from 'node:assert/strict';
import {separar,proyectar,reconstruir} from './evidencias.repository.mjs';

const unidades=[{id:'u',subunidades:[{id:'p'}]},{id:'v',subunidades:[{id:'q'}]}];
const cita=(gr_ancla,unidad='u',subunidad='p')=>({obra:'EN',libro:1,unidad,subunidad,parrafo_local:1,gr_ancla});
const original={catalogo:{nucleos:[
  {id:'a',unidad:'u',evidencias:[cita('λόγος'),cita('ψυχή')],manifestaciones:[
    {id:'razon',expreso:true,evidencia:0},{id:'palabra',expreso:false,evidencia:0}]},
  {id:'b',unidad:'v',evidencias:[cita('ἀρετή','v','q')],manifestaciones:[]}
]}};
function preparar(){
  const {documento,filas}=separar(original);
  return {documento,filas,leer:()=>proyectar(documento,filas,unidades)};
}
test('La ida y vuelta conserva la estructura, las citas sin usos y el orden de claves',()=>{
  const {documento,leer}=preparar();
  assert.equal(documento.catalogo.nucleos[0].evidencias,null);
  assert.equal(JSON.stringify(leer()),JSON.stringify(original));
  assert.equal(JSON.stringify(leer()),JSON.stringify(original));
});
test('El ID permanece aunque cambien el fragmento y el orden de presentación',()=>{
  const {documento,filas,leer}=preparar();
  const ref=documento.catalogo.nucleos[0].manifestaciones[0].evidencia;
  filas.evidencias[0].gr_ancla='λόγου';
  filas.vinculos[0].orden=1;
  filas.vinculos[1].orden=0;
  filas.vinculos.reverse();
  const n=leer().catalogo.nucleos[0];
  assert.equal(filas.evidencias[0].id,ref);
  assert.equal(n.evidencias[1].gr_ancla,'λόγου');
  assert.deepEqual(n.manifestaciones.map(m=>[m.evidencia,m.expreso]),[[1,true],[1,false]]);
});
test('Dos núcleos pueden compartir una evidencia con usos distintos',()=>{
  const {documento,filas,leer}=preparar();
  const id=filas.evidencias[0].id;
  filas.vinculos.push({nucleo_id:'b',evidencia_id:id,orden:1});
  documento.catalogo.nucleos[1].manifestaciones.push({id:'docencia',evidencia:id,expreso:false});
  const [a,b]=leer().catalogo.nucleos;
  assert.deepEqual(a.evidencias[0],b.evidencias[1]);
  assert.equal(b.evidencias[1].unidad,'u');
  assert.equal(b.unidad,'v');
  assert.equal(b.manifestaciones[0].evidencia,1);
  assert.equal(a.manifestaciones.length,2);
});
test('Una manifestación no puede tomar una cita ajena a su núcleo',()=>{
  const {documento,filas,leer}=preparar();
  documento.catalogo.nucleos[0].manifestaciones[0].evidencia=filas.evidencias[2].id;
  assert.throws(leer,/contexto/);
});
test('Rechaza citas huérfanas, vínculos inválidos, doble fuente y orden discontinuo',()=>{
  for(const alterar of [
    ({filas:f})=>{f.evidencias[0].subunidad_id='inexistente'},
    ({filas:f})=>{f.vinculos[0].evidencia_id='inexistente'},
    ({filas:f})=>{f.vinculos[0].orden=4},
    ({filas:f})=>{f.vinculos[0].evidencia_id=f.vinculos[1].evidencia_id},
    ({documento:d})=>{d.catalogo.nucleos[0].evidencias=[]},
    ({documento:d})=>{d.modeloEvidencias='desconocida'}
  ]){const caso=preparar();alterar(caso);assert.throws(caso.leer,/M2.2c/)}
});
test('Lectura anterior sin consultar tablas y lectura activa sin ocultar errores de SQL',async()=>{
  const db={query:async()=>{throw Error('SQL interrumpida')}};
  assert.deepEqual(await reconstruir(db,original,unidades),original);
  await assert.rejects(reconstruir(db,preparar().documento,unidades),/SQL interrumpida/);
});
test('El ancla castellana es opcional y admite una cita revisada',()=>{
  const {filas,leer}=preparar();
  filas.evidencias[0].es_ancla='razón';
  const [a,b]=leer().catalogo.nucleos[0].evidencias;
  assert.equal(a.es_ancla,'razón');
  assert.ok(!Object.hasOwn(b,'es_ancla'));
});
