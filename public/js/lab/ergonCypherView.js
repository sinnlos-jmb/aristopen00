import {structureExample} from './bookContext.js';
import {buildErgonQueryGraph} from './ergonQueryGraph.js';
import {ERGON_SCHEMA,ERGON_EXAMPLES} from './ergonCypher.js';
import {mountGraphPlayground} from './graphPlayground.js';

export function mountErgonCypher(root,net,state,session,options={}){
 return mountGraphPlayground(root,session,{
  name:'érgon',collection:'ergon',examples:net.base.structure?[...ERGON_EXAMPLES,structureExample]:ERGON_EXAMPLES,schema:ERGON_SCHEMA,
  scopes:[
   {id:'catalogo',title:'Catálogo completo del érgon',note:'Incluye la ficha, el léxico, la sintaxis, las fuentes, las evidencias y las referencias semánticas del érgon. '+(net.base.structure?'Incluye su contexto estructural.':'Arquitectura no disponible. '+(net.base.structureError||''))},
   {id:'visible',title:'Grafo actualmente desplegado',note:'Solo ramas visibles al salir de Red de fichas, con el ajuste de nexos aplicado.'}
  ],
  selected:()=>state.selected,
  build:scope=>buildErgonQueryGraph(net,{scope,state}),
  ...options
 });
}
