import {redFedro,consultasFedro} from './red.mjs'
// El estado se conserva dentro del paseo, sin escribir en el perfil.
import {fichasFedro} from './fichas.mjs'
import {guardarFedro,leerFedro} from './json.mjs'
export function estadoFedro(){
 return {intentos:{},centro:'deseo',abiertos:new Set(['deseo']),pos:{},modo:'libre',ruta:0,ciclo:5,paso:0,id:'deseo',consulta:consultasFedro[0][1],ejecutada:null}
}
export function visiblesFedro(g,s){
 const seen=new Set([s.centro])
 for(const k of seen){
  if(!s.abiertos.has(k))continue
  for(const e of g.edges.values()){
   if(e.from===k)seen.add(e.to)
   if(e.to===k)seen.add(e.from)
  }
 }
 return seen
}
export async function abrirFedro(el,data,fuente,esc,s,signal){
 if(el.querySelector('.fedro26'))return
 const g=redFedro(),{nodes,edges,guias}=g
 const dlg=document.createElement('dialog')
 dlg.className='fedro26'
 dlg.setAttribute('aria-label','Minigrafo de Fedro')
 const $=k=>dlg.querySelector(k)
 const boton=(k,t)=>'<button type="button" data-fed="'+k+'">'+esc(t)+'</button>'
 const opcion=(k,t)=>'<option value="'+k+'">'+esc(t)+'</option>'
 const modos={libre:'Explorar',ruta:'Recorridos',ciclo:'Circuitos',cypher:'Cypher'}
 const todos=[...nodes.values()]
 const lista=todos.slice().sort((a,b)=>a.props.nombre.localeCompare(b.props.nombre,'es'))
 const enlace=(k)=>boton('ver:'+k,nodes.get(k).props.nombre)
 const color=getComputedStyle(el).color.match(/[\d.]+/g)?.slice(0,3).map(Number)||[0,0,0]
 if(color.reduce((a,b)=>a+b,0)>425)dlg.classList.add('noche')
 dlg.innerHTML=`<style>
 .ci26 dialog.fedro26{--papel:#fcfaf5;--tinta:#272e34;--suave:#646760;--linea:#dcdad0;--verde:#14665e;--agua:#e0f0e9;--ocre:#954516;--fondo:#f4f2ea;--borde:#b3b9ac;background:var(--papel);color:var(--tinta);width:min(1420px,96vw);height:min(940px,94dvh);max-height:96dvh;max-width:98vw;border:1px solid var(--linea);border-radius:16px;box-shadow:0 20px 80px #0004;padding:0;margin:auto;font:normal 15px/1.48 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain;container:fedro / inline-size;overflow-wrap:anywhere}
 .ci26 dialog.fedro26.noche{--papel:#20282c;--tinta:#f4f0e7;--suave:#c0c9c8;--linea:#435257;--verde:#86decb;--agua:#223f3e;--ocre:#ffc48c;--fondo:#182125;--borde:#637478;color-scheme:dark}
 .fedro26::backdrop{background:#111e26a8}
 .ci26 .fedro26 *{box-sizing:border-box}
 .ci26 .fedro26 button,.ci26 .fedro26 select,.ci26 .fedro26 textarea{margin:0;padding:7px 11px;font:inherit;font-size:14px;color:inherit;background:var(--papel);border:1px solid var(--borde);border-radius:7px;max-width:100%;min-width:0;line-height:1.32;white-space:normal;height:auto;box-shadow:none}
 .ci26 .fedro26 button:hover,.ci26 .fedro26 button[aria-pressed=true]{color:var(--verde);border-color:var(--verde);background:var(--agua)}
 .ci26 .fedro26 button:disabled{opacity:.45;cursor:default}
 .ci26 .fedro26 button:focus-visible,.ci26 .fedro26 :focus-visible{outline:2px solid var(--ocre);outline-offset:2px}
 .fedro26 .fbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
 .fedro26 .fhead{padding:13px 18px;border-bottom:1px solid var(--linea);position:sticky;top:0;z-index:5;background:var(--papel)}
 .fedro26 .ftitle{font:bold 21px Georgia,serif;margin-right:auto}
 .fedro26 .fhead button[data-fed=salir]{margin-left:auto}
 .fedro26 .fbody{padding:14px 18px;display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,30%,395px);gap:18px}
 .fedro26 .fbody>div{min-width:0}
 .fedro26 .fmap{height:clamp(350px,56dvh,640px);border-radius:12px;background:radial-gradient(var(--linea) .95px,transparent 1px) 0 0 / 17px 17px,var(--fondo);position:relative;overflow:hidden;outline:1px solid var(--linea)}
 .fedro26 .fsketch{position:relative;inset:0;width:100%;height:100%}
 .fedro26 .fcontrols{margin:0 0 11px}
 .fedro26 .fcounter{margin-left:auto;font:13px system-ui;color:var(--suave)}
 .fedro26 .flegend{align-items:center;margin:10px 0;display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--suave)}
 .fedro26 .flegend span:before{content:"";border-top:2px solid;display:inline-block;width:24px;margin:0 6px 4px 0}
 .fedro26 .flegend span:nth-child(2):before{border-top-style:dashed}
 .fedro26 .flegend span:nth-child(3):before{border-top-style:dotted}
 .fedro26 .fguide{margin-bottom:12px;color:var(--verde)}
 .fedro26 .fguide:empty,.fedro26 .fquery[hidden]{display:none}
 .ci26 .fedro26 .fcard{border-left:1px solid var(--linea);padding:4px 0 10px 18px;max-height:calc(94dvh - 108px);overflow:auto;scrollbar-gutter:stable}
 .fedro26 .fcard h3{font:bold 26px/1.15 Georgia,serif;margin:8px 0;color:var(--tinta)}
 .fedro26 .fcard p{margin:10px 0}
 .fedro26 .fcard .fgreek{font:22px Georgia,serif;color:var(--verde)}
 .fedro26 .fmeta{font:bold 12px system-ui;color:var(--ocre);letter-spacing:.055em;text-transform:uppercase}
 .fedro26 .fask{background:var(--agua);border-radius:10px;padding:13px;color:var(--verde);font:18px/1.4 Georgia,serif}
 .fedro26 .fcard .flinks button{width:100%;text-align:left;padding:9px 10px;margin-top:5px}
 .ci26 .fedro26 details{margin:8px 0;padding:9px 11px;border:1px solid var(--linea);border-radius:8px;background:var(--papel);color:inherit}
 .fedro26 .fread{grid-column:1/-1}
 .ci26 .fedro26 .fquery textarea{width:100%;font:14px/1.45 monospace;resize:vertical;height:84px;margin:8px 0}
 .fedro26 .fresults{overflow:auto;max-height:270px}
 .fedro26 .fresults table{font:14px system-ui;border-collapse:collapse;width:100%}
 .fedro26 .fresults td,.fedro26 .fresults th{border-bottom:1px solid var(--linea);text-align:left;padding:6px}
 .fedro26 .fresults .fbar{flex-wrap:wrap}
 .fedro26 .fresults button{font-size:12px;padding:4px 6px}
 .fedro26 .ferr{color:var(--ocre)}
 .fedro26 .fguide .fbar{margin-top:7px}
 .fedro26 .fzoom{justify-content:flex-end;margin-left:auto}
 .fedro26 .fzoom button{padding:5px 10px}
 @container fedro (max-width:840px){
 .fedro26 .fbody{grid-template-columns:minmax(0,1fr);padding:10px;gap:8px}
 .ci26 .fedro26 .fcard{border:0;border-top:1px solid var(--linea);max-height:none;padding:12px 0;overflow:visible}
 .fedro26 .fhead{padding:9px}
 .fedro26 .ftitle{font-size:18px}
 .fedro26 .fhead .fbar{order:3;width:100%;gap:4px}
 .ci26 .fedro26 .fhead button{padding:7px 5px;font-size:13px}
 .fedro26 .fmap{height:clamp(275px,39dvh,440px)}
 }
 .ci26 .fedro26 .fmap .fpregunta{position:absolute;left:10px;bottom:10px;z-index:3;width:42px;height:42px;border:2px solid var(--papel);border-radius:50%;background:var(--verde);color:var(--papel);font:bold 24px Georgia,serif;box-shadow:0 2px 7px #0003;display:grid;place-items:center;padding:0}
 .ci26 .fedro26 .fmap .fpregunta:hover{background:var(--tinta)}
 .ci26 .fedro26 .fayuda{background:var(--papel);color:var(--tinta);width:min(750px,94vw);max-width:96vw;max-height:88dvh;overflow:auto;overscroll-behavior:contain;margin:auto;border-radius:15px;border:1px solid var(--linea);padding:0;box-shadow:0 16px 60px #0004;container:ayuda / inline-size}
 .fedro26 .fayuda::backdrop{background:#101c24a8}
 .fedro26 .ftop{justify-content:space-between;position:sticky;top:0;z-index:2;background:var(--papel);border-bottom:1px solid var(--linea);padding:12px 18px}
 .fedro26 .ftexto{padding:14px clamp(15px,4vw,32px) 25px}
 .ci26 .fedro26 .ftexto h2{font: bold 28px/1.16 Georgia,serif;margin:4px 0 18px;color:var(--tinta)}
 .ci26 .fedro26 .ftexto h3{font:600 17px/1.35 system-ui;margin:18px 0 9px}
 .ci26 .fedro26 .ftexto p{line-height:1.55;margin:10px 0 15px}
 .fedro26 .fsecuencia{color:var(--verde);line-height:1.9;margin-bottom:10px}
 .fedro26 .fsecuencia span[aria-current]{background:var(--agua);border-radius:6px;font-weight:bold;padding:4px}
 .fedro26 .fcaso{font:19px Georgia,serif}
 .fedro26 .freto{margin-top:20px;border:1px solid var(--linea);border-radius:14px;background:var(--fondo);padding:16px}
 .ci26 .fedro26 .freto button{width:100%;text-align:left;margin:4px 0;line-height:1.5}
 .fedro26 .fretorno:not(:empty){padding:10px 0 0;color:var(--verde)}
 .fedro26 .fretorno.frevisar{color:var(--ocre)}
 .ci26 .fedro26 .farchivo,.ci26 .fedro26 [hidden]{display:none!important}
 .ci26 .fedro26 .fnombre{border:1px solid var(--borde);font:14px system-ui;color:var(--tinta);background:var(--papel);border-radius:7px;width:min(100%,14em);padding:8px}
 .fedro26 .fguardar{margin-top:12px;border-top:1px solid var(--linea);padding-top:10px}
 .fedro26 .faviso{display:block;color:var(--verde);font-weight:600}
 @container ayuda (max-width:560px){.ci26 .fedro26 .fayuda .lectura26b{grid-template-columns:1fr}}
 </style>
 <div class="fhead fbar"><span class="ftitle">De obedecer a decidir</span><div class="fbar">${Object.entries(modos).map(([k,t])=>boton(k,t)).join('')}</div>${boton('salir','Cerrar ×')}</div>
 <div class="fbody"><div>
 <div class="fbar fcontrols"></div><div class="fguide"></div>
 <div class="fquery" hidden>
 <label>Consulta local · Solo lectura<textarea aria-label="Consulta Cypher" spellcheck="false" maxlength="2500"></textarea></label>
 <div class="fbar">${boton('run','Ejecutar')}<small>Ctrl + Enter</small><span class="fstatus" role="status"></span></div>
 <details><summary>Campos y sintaxis</summary>El patrón se aplica a los 19 conceptos y las 30 relaciones, incluso a los ocultos. Usá MATCH con hasta seis relaciones, WHERE con igualdad, RETURN y LIMIT de 1 a 50. Por defecto se muestran 20 filas.<p>Concepto · id, nombre, griego, familia, parrafo, ficha, pregunta.</p><p>Relación · id, tipo, nombre, estado, referencia, ficha, pregunta. Estados «Texto», «Interpretación» e «Hipótesis».</p><small>${g.schema.relations.join(' · ')}</small></details>
 </div>
 <div class="fmap"><div class="fsketch" aria-label="Grafo de conceptos de Fedro"></div><button type="button" class="fpregunta" aria-label="Explicar esta vista" title="Explicar esta vista" aria-haspopup="dialog" data-fed="ayuda">?</button></div>
 <div class="flegend"><span>Apoyo textual</span><span>Interpretación</span><span>Hipótesis abierta</span><div class="fzoom fbar">${boton('menos','−')}${boton('mas','+')}${boton('fit','Encuadrar')}</div></div>
 <div class="fresults"></div>
 <div class="fbar fguardar">
 <input class="fnombre" type="text" maxlength="80" aria-label="Nombre del archivo JSON" placeholder="Nombre de la vista">
 ${boton('guardar','Guardar JSON')}${boton('cargar','Abrir JSON')}
 <input class="farchivo" type="file" accept=".json,application/json" hidden>
 <button type="button" data-fed="deshacer" hidden>Volver a la vista anterior</button>
 </div><small role="status" class="faviso"></small>
 <dialog class="fayuda" aria-labelledby="ftitulo"></dialog>
 <small>Elegí un nodo o una flecha para leer su ficha. Arrastrá para mover, usá la rueda para acercar y hacé doble clic para abrir o cerrar vecinos.</small>
 </div><div class="fcard" tabindex="0" aria-label="Ficha seleccionada"></div>
 <div class="fread"></div></div>`
 el.querySelector('.ci26').append(dlg)
 let cy,observer,resultado,ultima=0,anteriorTap='',cancelado=false
 $('[data-fed=mas]').setAttribute('aria-label','Acercar')
 $('[data-fed=menos]').setAttribute('aria-label','Alejar')
 const panel=$('.fcard'),lienzo=$('.fsketch'),editor=$('textarea')
 editor.value=s.consulta
 function salir(){
  if(cancelado)return
  cancelado=true
  signal?.removeEventListener('abort',salir)
  observer?.disconnect()
  if(cy){s.vista={zoom:cy.zoom(),pan:{...cy.pan()}};cy.destroy()}
  $('.fayuda').close();dlg.close();dlg.remove()
 }
 signal?.addEventListener('abort',salir,{once:true})
 dlg.oncancel=e=>{e.preventDefault();salir()}
 dlg.onclick=e=>{if(e.target.closest('[data-fed=salir]'))salir()}
 dlg.showModal()
 lienzo.textContent='Cargando Cytoscape…'
 try{
 const [{cargarCytoscape},{runGraphQuery}]=await Promise.all([import('../lab/cytoscapeLoader.js'),import('../lab/graphQuery.js')])
 const cytoscape=await cargarCytoscape()
 if(cancelado)return
 const style=getComputedStyle(dlg),tono=k=>style.getPropertyValue('--'+k).trim()
 const oscuro=dlg.classList.contains('noche')
 const verde=tono('verde'),ocre=tono('ocre'),papel=tono('papel'),tinta=tono('tinta')
 const suave=oscuro?'#90a5ab':'#7c888b'
 const nodo=n=>({data:{id:n.key,text:n.props.nombre+'\n'+n.props.griego},position:{...(s.pos[n.key]||n.position)}})
 const arco=e=>({data:{id:e.key,source:e.from,target:e.to,tipo:({Texto:'solid',Interpretación:'dashed',Hipótesis:'dotted'})[e.props.estado]}})
 lienzo.textContent=''
 cy=cytoscape({container:lienzo,elements:[...todos.map(nodo),...[...edges.values()].map(arco)],layout:{name:'preset',fit:false},minZoom:.19,maxZoom:3,boxSelectionEnabled:false,autounselectify:true,style:[
  {selector:'node',style:{shape:'round-rectangle',width:133,height:62,label:'data(text)','font-family':'Georgia, serif','font-size':17,'text-wrap':'wrap','line-height':1.25,'text-valign':'center',color:tinta,'background-color':papel,'border-width':1.6,'border-color':suave,'overlay-opacity':0}},
  {selector:'edge',style:{width:2.5,'line-style':'data(tipo)','curve-style':'bezier','control-point-step-size':64,'target-arrow-shape':'triangle','arrow-scale':1.18,'line-color':suave,'target-arrow-color':suave,'overlay-opacity':0}},
  {selector:'node.pista',style:{'background-color':tono('agua'),'border-color':verde,'border-width':2.6}},
  {selector:'edge.pista',style:{width:3.8,'line-color':verde,'target-arrow-color':verde}},
  {selector:'.tenue',style:{opacity:.19}},
  {selector:'node.actual',style:{opacity:1,'background-color':verde,color:papel,'border-color':verde,'border-width':3}},
  {selector:'edge.actual',style:{opacity:1,width:4.6,'line-color':ocre,'target-arrow-color':ocre}},
  {selector:'.oculto',style:{display:'none'}}
 ]})
 const item=k=>nodes.get(k)||edges.get(k)
 const guia=()=>['ruta','ciclo'].includes(s.modo)?guias[s[s.modo]]:null
 const visibles=()=>cy.elements().not('.oculto')
 const encuadrar=()=>{cy.fit(visibles(),lienzo.clientWidth<500?14:36);if(cy.zoom()>1.3){cy.zoom(1.3);cy.center(visibles())}}
 const texto=k=>nodes.get(k).props.nombre
 function pintar(ajuste=false){
  const ruta=guia(),libre=s.modo==='libre'
  const mostrar=libre?visiblesFedro(g,s):null
  const pista=ruta?new Set([...ruta.pasos,...ruta.tramos]):s.modo==='cypher'&&resultado?.total?new Set([...resultado.nodes,...resultado.edges].map(t=>t.key)):null
  const elegido=item(s.id)
  cy.batch(()=>{
   cy.elements().forEach(t=>{
    const k=t.id(),e=edges.get(k)
    const oculto=!!mostrar&&(e?!(mostrar.has(e.from)&&mostrar.has(e.to)):!mostrar.has(k))
    t.toggleClass('oculto',oculto)
    t.toggleClass('tenue',!!pista&&!pista.has(k)&&![s.id,elegido?.from,elegido?.to].includes(k))
    t.toggleClass('pista',pista?pista.has(k):[elegido?.from,elegido?.to].includes(k))
    t.toggleClass('actual',k===s.id)
   })
  })
  if(ajuste)encuadrar()
  const ayudaNombre=ruta?.nombre||(s.modo==='cypher'?'Cypher':mostrar.size===nodes.size?'Grafo completo':'Exploración libre')
  const pregunta=$('.fpregunta')
  pregunta.title='Explicar · '+ayudaNombre
  pregunta.setAttribute('aria-label',pregunta.title)
  $('.fcounter').textContent=visibles().nodes().length+' / 19 nodos'
  ficha()
 }
 function ficha(){
  const t=item(s.id),p=t.props,esNodo=!!t.label
  const q=data.pilot.horizontes_abiertos.find(x=>x.id===p.pregunta)
  const anclas=esNodo?[p.parrafo]:[...new Set([...p.referencia.matchAll(/§+(\d+)/g)].map(m=>Number(m[1])))]
  const elegir='<select aria-label="Abrir ficha de concepto" class="findice">'+opcion('','Ir a un concepto…')+lista.map(n=>opcion(n.key,n.props.nombre)).join('')+'</select>'
  panel.innerHTML=`<div class="fbar">${elegir}</div><p class="fmeta">${esNodo?p.familia:'Relación · '+(p.estado==='Texto'?'Apoyo textual':p.estado)}</p>
  <h3>${esc(p.nombre)}</h3>
  ${esNodo?'<div class="fgreek" lang="grc">'+p.griego+'</div>':'<div class="fbar">'+enlace(t.from)+' → '+enlace(t.to)+'</div>'}
  <p>${esc(p.ficha)}</p><p class="fask">${esc(q?.pregunta||'Pregunta no disponible')}</p>
  <p><small>${esNodo?'EN I · §'+p.parrafo:esc(p.referencia)}</small></p>
  <div class="fbar">${boton('leer','Leer en paralelo ↓')}${esNodo?boton('expandir',s.modo==='libre'&&s.abiertos.has(s.id)?'Contraer vecinos':'Explorar vecinos'):''}</div>
  ${esNodo?'<h4>Fichas de relaciones</h4><div class="flinks">'+[...edges.values()].filter(e=>[e.from,e.to].includes(s.id)).map(e=>boton('ver:'+e.key,(e.from===s.id?'→ '+texto(e.to):'← '+texto(e.from))+' · '+e.props.nombre)).join('')+'</div>':'<p><small>'+p.tipo+'</small></p>'}`
  panel.scrollTop=0
  $('.fread').innerHTML=anclas.map(fuente).join('')+boton('arriba','↑ Volver al grafo')
 }
 function controles(){
  for(const k in modos)$('[data-fed="'+k+'"]').setAttribute('aria-pressed',String(k===s.modo))
  const r=guia()
  $('.fquery').hidden=s.modo!=='cypher'
  if(s.modo!=='cypher')$('.fresults').replaceChildren()
  $('.fcontrols').innerHTML=(r?
   '<select class="fruta" aria-label="Camino guiado">'+guias.map((t,j)=>(s.modo==='ruta'?j<5:j>=5)?opcion(j,t.nombre):'').join('')+'</select>'+boton('ant','←')+boton('sig','→'):
   s.modo==='cypher'?'<select class="fejemplo" aria-label="Ejemplos de Cypher">'+opcion('','Cargar ejemplo…')+consultasFedro.map(([t],j)=>opcion(j,t)).join('')+'</select>':
   boton('todo','Grafo completo')+boton('centro','Centrar en la selección')+boton('restaurar','Restablecer'))+
   '<span class="fcounter"></span>'
  $('.fguide').textContent=''
  if(!r)return
  $('.fruta').value=String(s[s.modo])
  $('[data-fed=ant]').disabled=!s.paso
  $('[data-fed=sig]').disabled=s.paso===r.tramos.length
  $('[data-fed=ant]').setAttribute('aria-label','Tramo anterior')
  $('[data-fed=sig]').setAttribute('aria-label','Tramo siguiente')
  $('.fguide').innerHTML=esc(r.pregunta)+'<div class="fbar">'+r.pasos.map((k,j)=>(j?' → ':'')+boton('paso:'+j,texto(k))).join('')+'</div>'
  $('[data-fed="paso:'+s.paso+'"]').setAttribute('aria-pressed','true')
 }
 function paso(j){
  s.paso=j
  const r=guia()
  s.id=j?r.tramos[j-1]:r.pasos[0]
  controles();pintar()
 }
 function resultados(query){
  const status=$('.fstatus'),box=$('.fresults')
  box.replaceChildren();resultado=null;s.ejecutada=null
  try{
   resultado=runGraphQuery(query,g);s.ejecutada=query
   const {columns,rows,total,paths}=resultado
   status.className='fstatus'
   status.textContent=total?rows.length+' de '+total+' filas':'Sin coincidencias'
   if(total){
    const str=x=>x===null?'—':typeof x==='object'?x.nombre||JSON.stringify(x):String(x)
    box.innerHTML='<table><thead><tr><th>Fila</th>'+columns.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,j)=>{
     const camino=paths[j]
     const botones=camino.nodes.map((k,i)=>(i?boton('ver:'+camino.edges[i-1],edges.get(camino.edges[i-1]).props.tipo):'')+enlace(k)).join(' ')
     return '<tr><td>'+(j+1)+'</td>'+columns.map(c=>'<td>'+esc(str(row[c]))+'</td>').join('')+'</tr><tr><td colspan="'+(columns.length+1)+'"><div class="fbar"><small>Fichas</small>'+botones+'</div></td></tr>'
    }).join('')+'</tbody></table>'
    s.id=paths[0].edges[0]||paths[0].nodes[0]
   }
  }catch(e){status.className='fstatus ferr';status.textContent=e.message}
  pintar()
 }
 function modo(m){
  s.modo=m;s.paso=0
  if(guia())s.id=guia().pasos[0]
  if(m==='libre')s.id=s.centro
  controles()
  if(m==='cypher'&&s.ejecutada!==null)resultados(s.ejecutada)
  pintar(true)
 }
 function centro(k){
  s.centro=k;s.abiertos=new Set([k]);modo('libre')
 }
 function ver(k){
  if(!item(k))return
  if(s.modo==='libre'){
   const visto=visiblesFedro(g,s),e=edges.get(k)
   if(!e&&!visto.has(k)){centro(k);return}
   if(e&&(!visto.has(e.from)||!visto.has(e.to))){
    s.abiertos.add(visto.has(e.from)?e.from:e.to)
    s.id=k;pintar(true);return
   }
  }
  s.id=k;pintar()
  if(cy.getElementById(k).isNode()){
   const p=cy.getElementById(k).renderedPosition()
   if(p.x<10||p.y<10||p.x>cy.width()-10||p.y>cy.height()-10)cy.center(cy.getElementById(k))
  }
 }
 function expandir(k){
  if(s.modo!=='libre')return centro(k)
  if(s.abiertos.size===nodes.size)return centro(k)
  const antes=visiblesFedro(g,s)
  if(s.abiertos.has(k))s.abiertos.delete(k)
  else s.abiertos.add(k)
  const despues=visiblesFedro(g,s)
  for(const t of s.abiertos)if(!despues.has(t))s.abiertos.delete(t)
  s.id=despues.has(k)?k:s.centro
  pintar(false)
  if(despues.size>antes.size){
   const b=visibles().renderedBoundingBox()
   if(b.x1<0||b.y1<0||b.x2>cy.width()||b.y2>cy.height())encuadrar()
  }
 }
 const ayuda=$('.fayuda'),archivo=$('.farchivo'),aviso=$('.faviso')
 let volverA=null,lectura=0
 function claveFicha(){
  if(guia())return s[s.modo]
  if(s.modo==='cypher')return 'cypher'
  return visiblesFedro(g,s).size===nodes.size?'completo':'inicio'
 }
 function explicar(){
  const clave=claveFicha(),f=fichasFedro[clave],r=guia()
  const rotulo=r?(s.modo==='ruta'?'Recorrido '+(clave+1)+' de 5':'Circuito '+(clave-4)+' de 4'):
   clave==='completo'?'Grafo completo':clave==='inicio'?'Exploración libre · El punto de partida':'Cypher local'
  const tramo=r?r.pasos.map((k,i)=>'<span'+(i===s.paso?' aria-current="step"':'')+'>'+esc(texto(k))+'</span>').join(' → '):''
  const [pregunta,correcta,...opciones]=f.quiz||[]
  ayuda.innerHTML=`<div class="fbar ftop"><b class="fmeta">${rotulo}</b><button type="button" data-volver autofocus>Volver al grafo ×</button></div>
    <div class="ftexto"><h2 id="ftitulo">${esc(r?.nombre||f.titulo)}</h2>
    ${r?'<div class="fsecuencia">'+tramo+'</div>':''}
    <p class="fcaso">${esc(f.escena)}</p><h3>Cómo leer las flechas</h3>
    <p>${esc(f.lectura)}</p>
    ${clave==='inicio'&&s.centro!=='deseo'?'<p>Estás explorando la vecindad de '+esc(texto(s.centro))+'. Para volver al deseo sin mover tus nodos, elegilo en la lista de conceptos y centrá la selección.</p>':''}
    ${pregunta?`<div class="freto" role="group" aria-labelledby="fquiz"><span class="fmeta">Mini-enigma · Una respuesta correcta</span>
     <h3 id="fquiz">${esc(pregunta)}</h3>
     ${opciones.map(([t],i)=>'<button type="button" aria-pressed="false" data-opcion="'+i+'">'+esc(t)+'</button>').join('')}
     <div class="fretorno" role="status"></div>
     </div>`:''}
    <h3>Queda abierto</h3><p class="fask">${esc(f.abierta)}</p>
    <h3>Volver a los pasajes</h3>${f.refs.map(fuente).join('')}</div>`
  function responder(i){
   const bien=i===correcta
   s.intentos[clave]=i
   ayuda.querySelectorAll('[data-opcion]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   const respuesta=ayuda.querySelector('.fretorno')
   respuesta.classList.toggle('frevisar',!bien)
   respuesta.innerHTML='<b>'+(bien?'Correcto. ':'Incorrecto. ')+'</b>'+esc(opciones[i][1])+(bien?'':' Podés volver a intentar.')
  }
  ayuda.onclick=e=>{
   if(e.target.closest('[data-volver]')){ayuda.close();return}
   const b=e.target.closest('[data-opcion]')
   if(b)responder(+b.dataset.opcion)
  }
  if(pregunta&&Object.hasOwn(s.intentos,clave))responder(s.intentos[clave])
  ayuda.showModal();ayuda.scrollTop=0
 }
 function descargar(){
  const doc=guardarFedro(g,s,cy)
  const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  const nombre=$('.fnombre').value.trim().replace(/\.json$/i,'').replace(/[\\/:*?"<>|]/g,'-')
  link.download=(nombre||'fedro-'+s.modo)+'.json'
  dlg.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  aviso.textContent='Descarga solicitada · '+link.download
 }
 function aplicarVista(doc){
  const estado=leerFedro(g,doc)
  const vista=visiblesFedro(g,estado),edge=edges.get(estado.id)
  if(estado.modo==='libre'&&!(edge?vista.has(edge.from)&&vista.has(edge.to):vista.has(estado.id)))throw Error('La selección está fuera de la vista.')
  if(estado.ejecutada!==null)runGraphQuery(estado.ejecutada,g)
  Object.assign(s,estado)
  anteriorTap='';resultado=null
  editor.value=s.consulta
  $('.fresults').replaceChildren()
  $('.fstatus').textContent=''
  $('.fstatus').className='fstatus'
  cy.batch(()=>cy.nodes().forEach(n=>n.position({...s.pos[n.id()]})))
  controles()
  if(s.modo==='cypher'&&s.ejecutada!==null){
   resultados(s.ejecutada)
   s.id=estado.id
  }
  pintar()
  const {zoom,x,y}=doc.camara
  cy.viewport({zoom,pan:{x:cy.width()/2-x*zoom,y:cy.height()/2-y*zoom}})
  dlg.scrollTop=0
 }
 function cargarVista(doc){
  const previa=guardarFedro(g,s,cy)
  aplicarVista(doc)
  volverA=previa
  $('[data-fed=deshacer]').hidden=false
 }
 archivo.onchange=async()=>{
  const file=archivo.files[0];archivo.value=''
  if(!file)return
  const turno=++lectura
  try{
   if(file.size>131072)throw Error('El archivo supera los 128 KB.')
   const contenido=await file.text()
   if(cancelado||turno!==lectura)return
   cargarVista(JSON.parse(contenido))
   aviso.textContent='Vista abierta · '+file.name
  }catch(e){
   if(!cancelado&&turno===lectura)aviso.textContent=e instanceof SyntaxError?'No se pudo leer el JSON. Revisá el archivo.':e.message
  }
 }
 cy.on('dragfree','node',e=>{s.pos[e.target.id()]={...e.target.position()}})
 cy.on('tap','node,edge',e=>{
  const k=e.target.id(),ahora=performance.now()
  if(e.target.isNode()&&anteriorTap===k&&ahora-ultima<360){anteriorTap='';expandir(k)}
  else{ver(k);anteriorTap=k;ultima=ahora}
 })
 dlg.onchange=e=>{
  const t=e.target
  if(t.value==='')return
  if(t.matches('.fruta')){s[s.modo]=+t.value;paso(0);encuadrar()}
  if(t.matches('.findice'))ver(t.value)
  if(t.matches('.fejemplo')){
   editor.value=s.consulta=consultasFedro[+t.value][1]
   t.value='';resultados(s.consulta)
  }
 }
 editor.oninput=()=>{s.consulta=editor.value;s.ejecutada=null;resultado=null;$('.fstatus').textContent='Consulta sin ejecutar';$('.fresults').replaceChildren();pintar()}
 editor.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();resultados(editor.value)}}
 dlg.onclick=e=>{
  const b=e.target.closest('[data-fed]')
  if(!b)return
  const [k,arg]=b.dataset.fed.split(':')
  if(k==='salir')return salir()
  if(k==='ayuda')return explicar()
  if(k==='guardar')return descargar()
  if(k==='cargar')return archivo.click()
  if(k==='deshacer'&&volverA){
   lectura++;aplicarVista(volverA);volverA=null;b.hidden=true;aviso.textContent='Vista anterior recuperada';return
  }
  if(Object.hasOwn(modos,k)){modo(k);dlg.scrollTop=0;return}
  if(k==='paso')paso(+arg)
  if(k==='ant'||k==='sig')paso(s.paso+(k==='ant'?-1:1))
  if(k==='ver')ver(arg)
  if(k==='run')resultados(editor.value)
  if(k==='leer'){
   const d=$('.fread details')
   d.open=true;d.scrollIntoView({block:'start'});dlg.scrollTop-=$('.fhead').offsetHeight
  }
  if(k==='arriba')dlg.scrollTop=0
  if(k==='expandir')expandir(s.id)
  if(k==='todo'){s.abiertos=new Set(nodes.keys());pintar(true)}
  if(k==='centro')centro(edges.get(s.id)?.from||s.id)
  if(k==='restaurar'){
   s.pos={};cy.nodes().forEach(n=>n.position({...nodes.get(n.id()).position}));centro('deseo')
  }
  if(k==='fit')encuadrar()
  if(k==='mas'||k==='menos')cy.zoom({level:cy.zoom()*(k==='mas'?1.23:1/1.23),renderedPosition:{x:cy.width()/2,y:cy.height()/2}})
 }
 controles()
 const elegido=s.id
 if(s.modo==='cypher'&&s.ejecutada!==null){resultados(s.ejecutada);s.id=elegido}
 pintar(!s.vista)
 if(s.vista)cy.viewport(s.vista)
 let ancho=lienzo.clientWidth,alto=lienzo.clientHeight
 observer=new ResizeObserver(()=>{
  if(cancelado||ancho===lienzo.clientWidth&&alto===lienzo.clientHeight)return
  ancho=lienzo.clientWidth;alto=lienzo.clientHeight;cy.resize();encuadrar()
 })
 observer.observe(lienzo)
 }catch(err){
  if(cancelado)return
  cy?.destroy();cy=null
  lienzo.textContent='No se pudo abrir el minigrafo. '+err.message+' Podés cerrar y usar los enlaces de «Explorar las conexiones».'
 }
}
