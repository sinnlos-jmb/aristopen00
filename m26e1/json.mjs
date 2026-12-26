// Vista portátil. Las fichas y los textos se resuelven contra la edición local.
const formatoFedro='agora/fedro/19-30/v1'
export function guardarFedro(g,s,cy){
 const pan=cy.pan(),zoom=cy.zoom()
 return {
  formato:formatoFedro,
  nodos:[...g.nodes.keys()].map(id=>({id,...cy.getElementById(id).position()})),
  relaciones:[...g.edges.keys()],
  camara:{zoom,x:(cy.width()/2-pan.x)/zoom,y:(cy.height()/2-pan.y)/zoom},
  modo:s.modo,centro:s.centro,abiertos:[...s.abiertos],seleccion:s.id,
  recorrido:s.ruta,circuito:s.ciclo,paso:s.paso,
  cypher:{texto:s.consulta,ejecutada:s.ejecutada!==null&&s.ejecutada===s.consulta}
 }
}
export function leerFedro(g,archivo){
 const validar=(ok,parte)=>{if(!ok)throw Error('Archivo incompatible. Revisá '+parte+'.')}
 validar(archivo?.formato===formatoFedro,'el formato del paseo de Fedro')
 const {nodos,relaciones,camara,modo,centro,abiertos,seleccion,recorrido,circuito,paso,cypher}=archivo
 const conjunto=(xs,map,completo)=>Array.isArray(xs)&&xs.length<=map.size&&(!completo||xs.length===map.size)&&new Set(xs).size===xs.length&&xs.every(k=>map.has(k))
 const finito=n=>Number.isFinite(n)&&Math.abs(n)<=1e7
 validar(Array.isArray(nodos)&&nodos.length===g.nodes.size&&conjunto(nodos.map(t=>t?.id),g.nodes,true)&&nodos.every(t=>finito(t.x)&&finito(t.y)),'las posiciones de los conceptos')
 validar(conjunto(relaciones,g.edges,true),'las relaciones')
 validar(finito(camara?.x)&&finito(camara.y)&&Number.isFinite(camara.zoom)&&camara.zoom>=.19&&camara.zoom<=3,'el encuadre')
 validar(['libre','ruta','ciclo','cypher'].includes(modo)&&g.nodes.has(centro)&&conjunto(abiertos,g.nodes,false),'el modo de exploración')
 validar(g.nodes.has(seleccion)||g.edges.has(seleccion),'la ficha seleccionada')
 validar(Number.isInteger(recorrido)&&recorrido>=0&&recorrido<5&&Number.isInteger(circuito)&&circuito>=5&&circuito<g.guias.length,'el recorrido o circuito')
 const max=modo==='ruta'?g.guias[recorrido].tramos.length:modo==='ciclo'?g.guias[circuito].tramos.length:0
 validar(Number.isInteger(paso)&&paso>=0&&paso<=max,'el paso seleccionado')
 validar(typeof cypher?.texto==='string'&&cypher.texto.length<=2500&&typeof cypher.ejecutada==='boolean','la consulta Cypher')
 return {modo,centro,abiertos:new Set(abiertos),id:seleccion,ruta:recorrido,ciclo:circuito,paso,
  consulta:cypher.texto,ejecutada:cypher.ejecutada?cypher.texto:null,
  pos:Object.fromEntries(nodos.map(t=>[t.id,{x:t.x,y:t.y}]))}
}
