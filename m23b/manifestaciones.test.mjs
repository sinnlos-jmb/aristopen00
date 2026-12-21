import {test} from 'node:test';
import assert from 'node:assert/strict';
import {separar} from './separar.mjs';
import {proyectar} from './manifestaciones.repository.mjs';

function ejemplo(){
  const palabra={id:'palabra',concepto:'estatico:logos',sentido:null,ancla:'ἡ νουθέτησις',papel_local:'mediacion',
    determinacion:'Palabra',evidencia:'ev0049',expreso:false,sentido_candidato:'lenguaje',
    funcion_sintactica:'sujeto',justificacion_implicito:'Acto de palabra'};
  const razon={id:'razon',concepto:'estatico:logos',sentido:'razon',ancla:'λόγου',papel_local:'agente',
    determinacion:'Razón',evidencia:'ev0048',expreso:true};
  const nucleo=id=>({id,estado:'propuesto',manifestaciones:[razon,palabra],relaciones:[
    {de:'palabra',a:'razon',rel:'ejemplo',justificacion:'Caso ficticio',voz:'nuestra',estado:'propuesto'}]});
  return {catalogo:{nucleos:[nucleo('uno'),nucleo('dos')],propuestas_sentidos:[{concepto:'estatico:logos',id:'lenguaje'}],
    familias_relacion:{ejemplo:'dinamica'}}};
}

test('Conserva claves locales repetidas en núcleos distintos y usos de distintas evidencias',()=>{
  const doc=ejemplo(),{documento,filas}=separar(doc);
  assert.equal(documento.catalogo.nucleos[0].manifestaciones,null);
  assert.equal(new Set(filas.manifestaciones.map(m=>m.id)).size,4);
  assert.equal(JSON.stringify(proyectar(documento,filas)),JSON.stringify(doc));
});
test('No cruza núcleos',()=>{
  const {documento,filas}=separar(ejemplo());
  filas.relaciones_contextuales[0].manifestacion_destino_id=filas.manifestaciones.at(-1).id;
  assert.throws(()=>proyectar(documento,filas),/fuera de contexto/);
});
test('Preserva el candidato sin asignarlo como sentido',()=>{
  const {documento,filas}=separar(ejemplo());
  const palabra=proyectar(documento,filas).catalogo.nucleos[0].manifestaciones[1];
  assert.equal(palabra.sentido,null);
  assert.equal(palabra.sentido_candidato,'lenguaje');
  documento.catalogo.propuestas_sentidos=[];
  assert.throws(()=>proyectar(documento,filas),/Candidato/);
});
test('Rechaza una segunda fuente de relaciones y una familia ausente',()=>{
  const {documento,filas}=separar(ejemplo());
  documento.catalogo.nucleos[0].relaciones=[];
  assert.throws(()=>proyectar(documento,filas),/Dos fuentes/);
  documento.catalogo.nucleos[0].relaciones=null;
  filas.familias_relacion_contextual=[];
  assert.throws(()=>proyectar(documento,filas),/familia/);
});
