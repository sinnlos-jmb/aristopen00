import {validateBotGraph} from './botLabContract.js';
// Estado de navegación local: no modifica las propuestas ni realiza llamadas a IA.
export function createBotGraphExploration(graph){
 const {elements}=validateBotGraph(graph),nodes=new Map(),children=new Map(),edges=[],expanded=new Set();
 for(const {data:d} of elements){if(d.source!==undefined)edges.push(d);else{nodes.set(d.id,d);if(d.parentId){if(!children.has(d.parentId))children.set(d.parentId,[]);children.get(d.parentId).push(d.id);}}}
 function visible(id){let node=nodes.get(id);if(!node)return false;while(node.parentId){if(!expanded.has(node.parentId))return false;node=nodes.get(node.parentId);}return true;}
 function collapse(id){expanded.delete(id);for(const child of children.get(id)||[])collapse(child);}
 return {elements,nodes,edges,children,expanded,visible,
  isVisibleElement(id){const node=nodes.get(id);if(node)return visible(id);const e=edges.find(e=>e.id===id);return !!e&&visible(e.source)&&visible(e.target);},
  toggle(id){if(!visible(id)||!children.has(id))return false;if(expanded.has(id))collapse(id);else expanded.add(id);return true;},
  reset(){expanded.clear();},
  expandAll(){for(const id of children.keys())expanded.add(id);}
 };
}
