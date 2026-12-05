// R.2.1.3 · Presentación local. No altera la selección, las aristas ni el expediente.
export function centeredPan(pan,before,after){
 if(![pan?.x,pan?.y,before?.width,before?.height,after?.width,after?.height].every(Number.isFinite)||[before.width,before.height,after.width,after.height].some(n=>n<=0))return null;
 return {x:pan.x+(after.width-before.width)/2,y:pan.y+(after.height-before.height)/2};
}
// Una incorporación puede revelar vínculos con cualquier nodo ya visible, no solo con el origen.
// La comparación utiliza la proyección efectiva, incluida la opción de ocultar apoyos.
export function additionDelta(before,after,id,items){
 if(before.nodes.has(id)||!after.nodes.has(id))return null;
 const added=[...after.edges].filter(k=>!before.edges.has(k));
 const incident=added.filter(k=>{const e=items.get(k);return e&&(e.source===id||e.target===id);});
 const removed=[...before.edges].filter(k=>!after.edges.has(k));
 return {id,incident,other:added.filter(k=>!incident.includes(k)),removed};
}
