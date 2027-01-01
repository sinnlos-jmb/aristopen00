import {cod,borrador,estructura} from './lectura.mjs'
const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const nombre={arbol:'Catálogos estático y funcional',sentidos:'Sentidos registrados y propuestas',relaciones:'Aristas funcionales y sus destinos calculados',usos:'Manifestaciones y respaldo textual de M1',contexto:'Relaciones contextuales de M1',lemas:'Lexemas',frases:'Sintagmas del grafo',ocurrencias:'Ocurrencias y alineaciones',homografos:'Lemas con grafías coincidentes al normalizar',formacion:'I · Disposición, habituación y ejercicio',candidatos:'Cotejo provisional I ↔ II.1'}
function tabla(titulo,datos,open=false){
 if(!datos.length)return '<p>'+e(titulo)+' · 0 filas</p>'
 const claves=Object.keys(datos[0])
 return '<details '+(open?'open':'')+'><summary>'+e(titulo)+' <small>'+datos.length+'</small></summary><div class="scroll"><table><thead><tr>'+claves.map(k=>'<th>'+e(k)+'</th>').join('')+'</tr></thead><tbody>'+
 datos.map(d=>'<tr class="dato'+(d.estado==='parcial'?' alerta':'')+'">'+claves.map(k=>'<td>'+e(d[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
}
const ruta=[
 ['3.1a–b','Verificado','Texto y arquitectura','Cuatro párrafos, dos notas en el documento, seis momentos y 25 recortes. Conservar las revisiones independientes.'],
 ['3.1c','Diagnóstico','Conceptos y lenguaje','Separar lo atestiguado, lo propuesto y lo inferido. Resolver qué reutilizar del I. Revisar la segunda forma de S14.'],
 ['3.1d','Próximo','Reconstrucción argumentativa','Examinar los seis núcleos propuestos. Hacer visibles las premisas, nexos, límites y evidencias compartidas. Distinguir hábito, aptitud y disposición.'],
 ['3.1e','Pendiente','Conceptos y léxico','Reutilizar identificadores y sentidos justificados. Registrar las formas griegas completas, sus lemas y sintagmas. Distinguir la locución de S22 de la pregunta por la razón.'],
 ['3.1f','Pendiente','Fichas e interrogantes','Enlazar la ficha principal y Formación del deseo. La función de subficha se asigna al vínculo. Integrar las notas sobre βούλημα y ἕξις en el lector.'],
 ['3.1g','Pendiente','Ejes y evaluación','Revisar los 16 contrastes. Conservar separados los apoyos de prop.deseo.09. Probar qué puede responder Ágora sobre el completamiento por hábito.'],
 ['3.2','Siguiente capítulo','Traducción de II.2','Retomar la traducción después de evaluar II.1. Mantener abiertas la actividad previa hasta II.4, la disposición hasta II.5 y la hipótesis del triángulo para II.6 y los casos particulares.']
]
export function informe(c,live=null){
 const fs=c.busquedas.map(f=>({lema:f.lema,glosa:f.glosa,veces:f.usos.length,formas:f.usos.map(t=>t.ref+' '+t.forma).join(' · '),lectura:f.nota}))
 const detalles=borrador.recortes.map((r,i)=>({corte:cod(r),párrafo:r.ref,momento:estructura.momentos.find(m=>m.subs.includes(r.id)).orden,título:estructura.recortes[i].titulo,griego:r.gr,castellano:r.es}))
 const total=c.marcas.length,fallos=c.marcas.filter(m=>m.estado==='parcial')
 return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ágora · Cuaderno de II.1 · M3.1c</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#1f322f;background:#f6f3ea;font:16px/1.55 system-ui,sans-serif}main,header>div{width:min(1160px,92%);margin:auto}header{color:#fffaf0;background:#103d3b;padding:42px 0 34px;border-bottom:5px solid #be8747}header b,small{font:bold .78rem system-ui;letter-spacing:.095em;color:#f1c98f}h1,h2,h3{font:normal 2.1rem/1.16 Georgia,serif;margin:1.25em 0 .55em}h1{font-size:clamp(2.1rem,5vw,3.7rem);margin:.4em 0 .35em}header p{max-width:790px;color:#d3e3dc}a{color:inherit;text-underline-offset:4px}nav{display:flex;gap:1.3em;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:14px;margin:24px 0}.card,details{background:#fffef9;border:1px solid #dcded4;border-radius:8px}.card{padding:18px;border-top:3px solid #487873}.card b{font:normal 1.47rem Georgia,serif;color:#10524d;display:block;margin-bottom:10px}details{margin:.7rem 0}summary{font-weight:600;padding:1rem;cursor:pointer;color:#155552}summary small{float:right;color:#815728}.scroll{overflow:auto;max-height:65vh}table{font:15px/1.5 Georgia,serif;border-collapse:collapse;width:100%;text-align:left}th,td{padding:.75rem;vertical-align:top;border-top:1px solid #dfdfd4;min-width:6rem;max-width:38rem;overflow-wrap:anywhere}th{position:sticky;top:0;background:#e6eee9;font:600 .81rem system-ui;color:#254e47}tr:nth-child(even){background:#f7f8f3}td:nth-child(1){font-weight:bold;color:#174942}.alerta,aside{background:#fff0d8!important}aside{padding:1rem;border-left:4px solid #b76d34}section{scroll-margin:5.8rem}.barra{display:flex;gap:10px;align-items:center;position:sticky;top:0;z-index:3;background:#f6f3ea;padding:13px 0}input,button{padding:.75rem;background:white;border:1px solid #acbdb6;border-radius:5px;font:inherit}input{min-width:0;width:min(500px,65%)}button{cursor:pointer;color:white;background:#154b47}li{margin-bottom:.5rem}code{overflow-wrap:anywhere}footer{padding:2rem 0 4rem}#estado{font-size:.86rem}p{max-width:90ch}@media print{.barra,nav{display:none}.scroll{max-height:none;overflow:visible}table{font-size:10px}header{color:black}th{position:static}}@media(max-width:600px){.barra{flex-wrap:wrap}td{min-width:7rem}h2{font-size:1.65rem}}
</style>
<header id="inicio"><div><b>ÁGORA　 /　 ÉTICA NICOMÁQUEA　 /　 M3.1c</b><h1>La adquisición de la virtud ética</h1>
<p>${live?'Inventario de la instalación consultada. Los cotejos entre libros son pistas para la revisión editorial.':'Cuaderno previo sobre la edición de II.1 y el borrador de M3.1a. Para ver el inventario de tu base, generá la versión local con el modo --html.'}</p>
<nav><a href="#lectura">Lectura</a><a href="#formas">Formas y pasajes</a>${live?'<a href="#base">Base activa</a>':''}<a href="#ruta">Hoja de ruta</a></nav></div></header>
<main><div class="barra"><input id="q" type="search" aria-label="Buscar en las tablas" placeholder="Buscá ἕξις, S14 o hábito"><button id="reset">Restablecer</button><span id="estado" role="status"></span></div>
<section id="lectura"><h2>01　Del pasaje al concepto</h2>
<p>La revisión parte de 25 recortes y ${c.entradas} marcas propuestas. Se comprobaron ${total} posiciones griegas. Una marca puede abarcar más de una palabra o aparecer varias veces.</p>
<aside><strong>S14 · Una forma incompleta en el borrador</strong><br>En πολιτεία πολιτείας, la segunda posición marca solo πολιτεία. Conviene registrar πολιτείας como forma completa y conservar el vínculo con el lema πολιτεία. La traducción y el griego publicado se mantienen intactos.</aside>
<div class="cards"><div class="card"><b>S07 · πεφυκόσι</b>¿Qué distingue ser por naturaleza aptos para recibir las virtudes de tenerlas ya por naturaleza?</div><div class="card"><b>S10 · ἐνεργήσαντες</b>La actividad previa aparece en un participio. ¿Qué puede hacer el aprendiz antes de llegar a ser justo?</div><div class="card"><b>S22 · ἑνὶ δὴ λόγῳ</b>«En una palabra» introduce una generalización. La presencia de λόγῳ por sí sola deja sin resolver la relación entre habituación y razón.</div><div class="card"><b>S22 y S24 · ἕξεις</b>Leé juntas la generación de las disposiciones y su correspondencia con las diferencias entre actividades.</div></div></section>
<section id="formas"><h2>02　Formas y pasajes de II.1</h2><p>Se buscan palabras completas en griego mediante una lista explícita de formas de este capítulo. El cotejo tolera variantes de acento y sigma final. Un cero indica que falta una forma de la lista. La pertenencia conceptual queda abierta. Las posiciones empiezan en cero y se cuentan en unidades UTF-16.</p>
${tabla('Marcas que conviene revisar',fallos,true)}${tabla('29 búsquedas orientadas',fs,true)}${tabla('Expresiones para discutir',c.sintagmas)}${tabla('Los 25 recortes bilingües',detalles)}${tabla('Posiciones del borrador',c.marcas)}${tabla('Palabras griegas por recorte',c.tokens)}</section>
${live?'<section id="base"><h2>03　La base activa</h2><p>El cotejo utiliza nombres, identificadores y alias. Las coincidencias son candidatos, especialmente cuando la transliteración es ambigua. Las anclas funcionales se calculan por conceptos compartidos. En un empate el motor conserva la primera subunidad en el orden del índice. Los códigos de los núcleos indican remisiones explícitas.</p><ul>'+[...live.resumen,...live.avisos].map(t=>'<li>'+e(t)+'</li>').join('')+'</ul>'+Object.entries(live.datos).reverse().map(([k,v])=>tabla(nombre[k]||k,v,k==='candidatos')).join('')+'<p>Huella del inventario · <code>'+e(live.firma)+'</code></p></section>':''}
<section id="ruta"><h2>${live?'04':'03'}　Hoja de ruta</h2>
<p>Las seis superunidades organizan la obra. Los ejes permiten seguir problemas entre libros. En II.1 la investigación se centra en la praxis y usa las artes para aclarar el argumento.</p>
${tabla('Del texto a la investigación',ruta.map(([etapa,estado,tarea,criterio])=>({etapa,estado,tarea,criterio})),true)}</section>
<footer><a href="#inicio">Volver al inicio ↑</a>　·　Ágora　/　II.1　/　Lectura local sin conexión</footer></main>
<script>
const q=document.getElementById('q'),estado=document.getElementById('estado'),norm=s=>s.toLowerCase().normalize('NFD').replace(/\\p{M}/gu,'').replaceAll('ς','σ')
const blocks=Array.from(document.querySelectorAll('details'),b=>({b,open:b.open,items:Array.from(b.querySelectorAll('tbody tr'),r=>[r,norm(r.innerText||r.textContent)])}))
function filter(){
 const words=norm(q.value).trim().split(/\\s+/).filter(Boolean);let total=0
 for(const {b,items,open} of blocks){
  let n=0
  for(const [r,t] of items){r.hidden=!words.every(w=>t.includes(w));if(!r.hidden)n++}
  total+=n;b.hidden=!n;b.open=words.length?!!n:open;b.querySelector('small').textContent=words.length?n+' / '+items.length:items.length
 }
 estado.textContent=words.length?total+' filas':''
}
q.oninput=filter;document.getElementById('reset').onclick=()=>{q.value='';filter();q.focus()}
</script></html>`
}
