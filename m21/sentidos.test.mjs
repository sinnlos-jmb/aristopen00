import test from 'node:test';
import assert from 'node:assert/strict';
import {separar,proyectar,conSentidos} from './sentidos.mjs';
const rows=[
  {id:'bios',sentidos:JSON.stringify([{id:'completa',label:'Vida entera',ref:'I.7',en:'teleios#integro'}])},
  {id:'arete',sentidos:JSON.stringify([{id:'completa',label:'Virtud completa',ref:'I.9',ancla:false}])},
  {id:'teleios',sentidos:JSON.stringify([{id:'integro',label:'Entero',ref:'I.7',ver:'bios'},
    {id:'excelencia',label:'Plenitud',def:'Ejemplo',ref:'Δ.16',voz:'nuestra'}])},
  {id:'psuche',sentidos:null}
];
test('Reconstruye exactamente, incluidos orden, campos omitidos, referencias y ancla falsa',()=>{
  assert.deepEqual(proyectar(rows,separar(rows)),rows);
});
test('Dos claves locales iguales ocupan entradas independientes',()=>{
  const m=separar(rows);
  const ids=m.vinculos.filter(x=>x.clave_local==='completa').map(x=>x.sentido_id);
  assert.equal(new Set(ids).size,2);
  assert.deepEqual(separar(rows.slice().reverse()),m);
});
test('El mismo sentido puede vincularse explícitamente a dos conceptos',()=>{
  const m=separar(rows);
  m.vinculos.push({...m.vinculos[0],concepto_id:'psuche',clave_local:'ejemplo',referencia:'prueba'});
  const matriz=proyectar(rows,m);
  assert.equal(JSON.parse(matriz[3].sentidos)[0].label,JSON.parse(matriz[1].sentidos)[0].label);
  assert.equal(m.sentidos.length,4);
});
test('Rechaza claves locales duplicadas, incluso si las etiquetas difieren',()=>{
  const x=JSON.parse(rows[0].sentidos)[0];
  assert.throws(()=>separar([{id:'bios',sentidos:JSON.stringify([x,{...x,label:'Otra'}])}]),/duplicada/);
});
test('Rechaza remisiones huérfanas y vínculos sin sentido',()=>{
  const m=separar(rows);
  m.vinculos[0].en_destino='bios#ausente';
  assert.throws(()=>proyectar(rows,m),/Remisión/);
  m.vinculos[0].sentido_id=99;
  assert.throws(()=>proyectar(rows,m),/Vínculo/);
});
test('La lectura anterior sigue operativa hasta la activación',async()=>{
  assert.equal(await conSentidos({query:async()=>[]},rows),rows);
  await assert.rejects(conSentidos({query:async()=>[{contenido:'{"version":"M2.1/v1"}'}]},rows),/JSON/);
});
