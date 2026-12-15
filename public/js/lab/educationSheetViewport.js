// 22.7b.2a · Posiciones incrementales, independientes de la cámara.
// Las posiciones ocultas se reservan para recuperar ramas sin desplazarlas.
export function allocateSheetPositions(network, visible, positions) {
 const occupied=[...positions.values()];
 const free=(x,y)=>occupied.every(p=>Math.abs(p.x-x)>=195||Math.abs(p.y-y)>=90);
 for(const id of visible.nodes){
  if(positions.has(id))continue;
  let parent=null;
  for(const [source,edges] of network.branches){
   if(positions.has(source)&&edges.some(e=>e.target===id&&visible.edges.has(e.id))){parent=positions.get(source);break;}
  }
  const base=parent?{x:parent.x,y:parent.y+125}:{x:0,y:0};
  let x=base.x,y=base.y;
  for(let i=1;!free(x,y);i++)x=base.x+(i%2?1:-1)*Math.ceil(i/2)*220;
  const p={x,y};positions.set(id,p);occupied.push(p);
 }
 return positions;
}
export function captureSheetViewport(cy,state){
 for(const n of cy.nodes())state.positions.set(n.id(),{...n.position()});
 state.viewport={zoom:cy.zoom(),pan:{...cy.pan()}};
}
export function restoreSheetViewport(cy,viewport){
 if(!viewport)return;
 const pan=cy.pan();
 if(cy.zoom()!==viewport.zoom||pan.x!==viewport.pan.x||pan.y!==viewport.pan.y)
  cy.viewport({zoom:viewport.zoom,pan:{...viewport.pan}});
}
