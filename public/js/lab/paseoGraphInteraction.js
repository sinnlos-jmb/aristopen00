// N1-U.21.4a.1 · Doble toque/clic y ramas locales; los horizontes son independientes.
import {branchEdges,sheetBranch} from './paseoExploration.js';

export function createGraphDoubleTap({maxDelay=360,maxDistance=18}={}){
 let last=null;
 return {
  reset(){last=null;},
  tap(id,position,time){
   const valid=typeof id==='string'&&id&&Number.isFinite(position?.x)&&Number.isFinite(position?.y)&&Number.isFinite(time);
   if(!valid){last=null;return false;}
   const double=last?.id===id&&time>=last.time&&time-last.time<=maxDelay&&Math.hypot(position.x-last.x,position.y-last.y)<=maxDistance;
   last=double?null:{id,x:position.x,y:position.y,time};
   return !!double;
  }
 };
}
// Una sola actualización para ambas ramas: no modificar las claves horizonte:*.
export function toggleLocalGraphBranches(model,id,opened,pages){
 if(!model?.nodes.has(id))return {changed:false,expanded:false};
 const branches=[['fichas',sheetBranch(model,id)],['conceptos',branchEdges(model,id,'conceptos')]].filter(([,edges])=>edges.length);
 if(!branches.length)return {changed:false,expanded:false};
 const collapse=branches.some(([group])=>opened.has(JSON.stringify([id,group])));
 for(const [group,edges] of branches){
  const key=JSON.stringify([id,group]);
  if(collapse){opened.delete(key);pages.delete(key);}
  else{const count=group==='fichas'&&model.base.has(id)?edges.length:18;pages.set(key,count);opened.set(key,edges.slice(0,count).map(e=>e.id));}
 }
 return {changed:true,expanded:!collapse};
}
// Cytoscape dibuja en canvas: usar colores CSS resueltos, no var() en sus estilos.
export function graphThemePalette(background){
 const rgb=String(background).match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
 const dark=rgb?(.2126*Number(rgb[1])+.7152*Number(rgb[2])+.0722*Number(rgb[3]))<128:false;
 return dark?{node:'#28584f',nodeBorder:'#83b8a8',text:'#ffffff',sheet:'#38577b',sheetBorder:'#9eb8d8',concept:'#775629',conceptBorder:'#dcb97e',free:'#4b536e',edge:'#a1b4b1',edgeText:'#ffffff',edgeBackground:'#39474b',sheetEdge:'#8eafd5',freeEdge:'#9b93c4',selected:'#f3c365'}:
 {node:'#dcece5',nodeBorder:'#467d70',text:'#233c37',sheet:'#e0eaf6',sheetBorder:'#5078a4',concept:'#f7edd9',conceptBorder:'#9b702e',free:'#e9e5f5',edge:'#526a66',edgeText:'#253b36',edgeBackground:'#f1f5f3',sheetEdge:'#486c98',freeEdge:'#74649d',selected:'#a7620b'};
}
