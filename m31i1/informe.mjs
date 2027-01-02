const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cod=x=>'<code>'+esc(x)+'</code>'
const lista=a=>a.length?'<ul>'+a.map(s=>'<li>'+s+'</li>').join('')+'</ul>':''
const grupo=(titulo,cuerpo)=>cuerpo?'<h4>'+esc(titulo)+'</h4>'+cuerpo:''
const par=t=>t?'<p>'+esc(t)+'</p>':''
const txt=a=>a.filter(Boolean).map(esc).join(' · ')
export function html(d){
 const {fichas,propuestas,articulaciones,resumen:r}=d
 const ruta=k=>fichas.findIndex(f=>f.key===k)
 const ref=k=>ruta(k)<0?cod(k):'<a href="#f'+ruta(k)+'">'+esc(fichas[ruta(k)].titulo)+'</a>'
 const con=c=>'<a href="#'+esc(c)+'">'+esc(c)+'</a>'
 const detalle=(t,x)=>'<details><summary>'+t+'</summary>'+x+'</details>'
 const miembros=b=>lista(b.miembros.map(m=>cod(m.id)+' '+txt([m.rol,m.voz,m.estado])+par(m.formulacion)+(m.apoyos.length?'Apoyos · '+m.apoyos.map(t=>cod(t.key)+' '+txt(t.refs)).join(' / '):'')))
 const fila=f=>{
  const propuestasFicha=propuestas.filter(v=>v.key===f.key)
  const enlaces=d.incidencias.filter(e=>e.from===f.key||e.to===f.key)
  const funciones=f.nucleos.map(n=>cod(n.id)+' '+esc(n.titulo===n.id?'':n.titulo)+lista(n.vias.map(x=>txt([x.desde===f.key?'Ficha':x.desde,x.procedencia,x.rol,...(Array.isArray(x.roles)?x.roles.map(y=>y.paso+' '+y.rol):[])])))+(n.apoyos.length?detalle('Evidencias del núcleo',lista(n.apoyos.map(x=>cod(x.key)+' '+txt(x.refs)))):''))
  const arts=articulaciones.filter(b=>f.articulaciones.includes(b.key)).map(b=>detalle((b.titulo===b.id?'':esc(b.titulo)+' · ')+cod(b.id),
   par([b.fuente,b.voz,b.limite,b.pendiente].filter(Boolean).join(' · '))+miembros(b)+
   grupo('Nexos',lista(b.nexos.map(z=>cod(z.id)+' '+txt([z.estado,z.justificacion])+lista(z.extremos.map(e=>txt([e.from,e.type,e.to]))))))+
   (d.parcial&&f.grupo==='Érgon'?par('Selección parcial. Consultá la instalación para ver todos los miembros, roles y nexos.'):'')+
   (b.usos.length>1?'Compartida por '+b.usos.map(u=>ref(u.ficha)).join(' · '):''))).join('')
  const usos=lista(enlaces.filter(e=>['SUBFICHA','ADAPTA','RELACION_EDITORIAL','EXPLICADA_POR'].includes(e.type)).map(e=>
   (e.from===f.key?'Esta ficha':ref(e.from))+' → '+cod(e.type)+' → '+(e.to===f.key?'esta ficha':ref(e.to))+' '+txt([e.props.rol,e.props.nombre,e.props.justificacion||e.props.explicacion])))
  const lectura=par(f.problema)+par(f.lectura)+par(f.limite)
  return '<details class="ficha" id="f'+ruta(f.key)+'" data-grupo="'+esc(f.grupo)+'"><summary><span>'+esc(f.titulo)+'</span><small>'+esc(f.grupo)+'</small></summary><div class="cuerpo">'+
   cod(f.key)+par((f.id!==f.key?'ID local · '+f.id+'   ':'')+[f.fuente,f.voz,f.estado].filter(Boolean).join(' · '))+lectura+
   grupo('Relaciones en ambas direcciones',usos)+grupo('Núcleos por remisión o paso',lista(funciones))+
   (f.viaSubfichas.length?par('Al recorrer las subfichas · '+f.viaSubfichas.join(' · ')):'')+
   grupo('Articulaciones',arts)+
   grupo('Examen de una hipótesis',lista(f.examen.map(x=>con(x.codigo)+' · '+cod(x.articulacion)+' → '+cod(x.miembro)+' · '+x.apoyos.length+' apoyos en I')))+
   grupo('Propuesta de reutilización',lista(propuestasFicha.map(x=>x.codigos.map(con).join(' · ')+' '+esc(x.motivo))))+
   grupo('Coincidencias de párrafo en I',lista(f.coincidencias.map(x=>con(x.codigo)+' '+txt([x.ref,...x.vias]))))+
   (f.preguntas.length?detalle('Preguntas · '+f.preguntas.length,lista(f.preguntas.map(z=>esc(z.titulo)))):'')+
   detalle('Pasos, recortes y otras relaciones · '+enlaces.length+' enlaces',lista(enlaces.map(e=>txt([e.from,e.type,e.to,e.props.rol])))+par(f.subunidades.join(' · ')))+
   '</div></details>'
 }
 const alertas=[...d.errores,...d.avisos,...d.cambios,...d.titulos.map(t=>'Título similar · '+t.claves.join(' / '))]
 const s=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Ágora · Fichas y reutilización · M3.1i.1</title>
 <style>
 *{box-sizing:border-box}body{margin:0;background:#f7f5ef;color:#223637;font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}
 main,header>div{max-width:1070px;padding:24px 5%;margin:auto}header{background:#123e40;color:#fffaf0}h1,h2,h3{font:normal 2rem/1.13 Georgia,serif;margin:16px 0}
 h1{font-size:clamp(32px,5vw,54px)}h2{margin-top:38px}h3{font-size:1.4rem}h4{margin-bottom:6px}
 p,ul{margin:8px 0 12px}li{margin:7px 0}ul{padding-left:1.3em}
 small,label{font:600 12px/1.4 system-ui;letter-spacing:.07em;text-transform:uppercase}header small{color:#ecd29e}
 a{color:#006765;text-underline-offset:3px}nav a{color:#f6e2b9;margin-right:18px}nav{margin-top:20px}
 code{font:13px/1.55 monospace;color:#784415;background:#f3ece1;padding:2px 4px}
 .datos{display:grid;grid-template-columns:repeat(auto-fit,minmax(116px,1fr));gap:8px}.datos div,details,article{background:#fffefa;border:1px solid #d6dbd1;border-radius:6px;padding:14px}
 strong{color:#145752}b{display:block;font:32px Georgia;color:#174f50}
 section{margin:14px 0}summary{cursor:pointer;font-weight:600;color:#174f50}summary small{float:right;margin-left:8px;margin-top:4px;color:#875629}details{margin:7px 0;scroll-margin-top:14px}details[open]{border-color:#7d9a93}summary::after{content:"";display:block;clear:both}
 .cuerpo{padding:12px 0 0}.nota{background:#efe9da;border-left:4px solid #b77f3c;padding:14px;margin:14px 0}.dos{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 input,select,button{padding:10px;border:1px solid #829b95;border-radius:5px;background:white;font:inherit;color:inherit}
 .buscar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}input{min-width:0;flex:1 1 230px}button{cursor:pointer}footer{padding:20px 0;color:#526665}
 @media(max-width:660px){.dos{grid-template-columns:1fr}summary small{float:none;display:block;margin-left:0}details{padding:10px}body{font-size:15px}}
 </style><header id="inicio"><div><small>Ágora &nbsp; / &nbsp; EN I – II.1 &nbsp; / &nbsp; M3.1i.1</small>
 <h1>Una ficha, varios recorridos</h1>
 <p>${esc(d.origen)} · Solo lectura</p>
 <nav><a href="#usos">Reutilización</a><a href="#catalogo">Inventario</a><a href="#puentes">Conexiones</a><a href="#control">Control</a></nav></div></header><main>
 ${d.parcial?'<div class="nota">Vista de referencia. Reúne las identidades del repositorio y los casos documentados de Ágora. El detalle del érgon, las evidencias y las coincidencias por párrafo se completa al ejecutar el diagnóstico local.</div>':''}
 <section class="datos">${[[r.fichas,'Fichas'],[r.subfichas,'Usos como subficha'],[r.adaptaciones,'Adaptaciones'],[r.articulaciones,'Articulaciones usadas'],[r.pares,'Pares ficha y núcleo']].map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')}</section>
 <h2 id="usos">Qué podemos reutilizar</h2>
 ${fichas.filter(f=>new Set(f.padres.map(e=>e.from)).size>1).map(f=>'<article><strong>'+ref(f.key)+'</strong>'+lista(f.padres.map(e=>ref(e.from)+' · '+esc(e.props.rol||'composición')+par(e.props.justificacion)))+'</article>').join('')}
 ${grupo('Núcleos compartidos',lista(d.compartidos.map(n=>cod(n.id)+' '+esc(n.titulo)+' · '+n.fichas.map(ref).join(' · '))))}
 ${grupo('Una proposición en varias articulaciones',lista(d.proposicionesCompartidas.map(m=>cod(m.key)+' · '+m.usos.map(u=>txt([u.articulacion,u.rol])).join(' / '))))}
 <h3>Volver a las fichas desde II.1</h3>
 <p>Propuestas editoriales para discutir. Conservamos la identidad y examinamos qué aporta cada nuevo uso. Compartir un párrafo solo da una pista.</p>
 <section class="dos">${propuestas.map(x=>'<article><strong>'+ref(x.key)+'</strong>'+par(x.motivo)+x.codigos.map(con).join(' · ')+'</article>').join('')}</section>
 ${d.pendientes.length?'<p>Sin asignación editorial en esta propuesta · '+d.pendientes.map(con).join(' · ')+'</p>':''}
 <h2 id="catalogo">Inventario de fichas</h2>
 <p>La composición, la adaptación y las remisiones editoriales se leen por separado. Las rutas por paso y por ficha conservan sus roles dentro de cada par ficha y núcleo.</p>
 <div class="buscar"><input type="search" aria-label="Buscar" placeholder="Título, identidad, núcleo o conexión"><select aria-label="Grupo"><option value="">Todos los grupos</option>${[...new Set(fichas.map(f=>f.grupo))].map(t=>'<option>'+esc(t)+'</option>').join('')}</select><button>Restablecer</button></div>
 <small id="cuenta" aria-live="polite"></small>${fichas.map(fila).join('')}
 <h2 id="puentes">De I a II.1</h2>
 <p>El examen explícito de una hipótesis mantiene sus fundamentos originales. Las coincidencias se calculan sobre las referencias completas de cada libro.</p>
 ${d.conexiones.map(c=>'<details id="'+esc(c.codigo)+'"><summary>'+txt([c.codigo,c.origen,c.recorte,c.nucleo,c.titulo.replace(/^C[0-9]{2} · .*? → S[0-9]{2} · /,'')])+'</summary>'+par(c.justificacion)+par(c.limite)+par(c.examen.length?'Examina · '+c.examen.join(' · '):'')+grupo('Propuesta',propuestas.filter(x=>x.codigos.includes(c.codigo)).map(x=>ref(x.key)).join(' · '))+grupo('Coincidencia de párrafo',fichas.filter(f=>f.coincidencias.some(x=>x.codigo===c.codigo)).map(f=>ref(f.key)).join(' · '))+'</details>').join('')}
 <h2 id="control">Alcance y controles</h2>
 ${alertas.length?lista(alertas.map(esc)):par('Sin avisos en el conjunto examinado.')}
 ${par('Grafo · '+d.revision)}${par('Huella del informe de fichas · '+d.firma)}
 ${detalle('Relaciones que tocan una ficha',lista(Object.entries(d.relaciones).map(([k,n])=>cod(k)+' · '+n)))}
 <p>El inventario incluye los nodos de tipo Ficha. Las preguntas, las FAQ y las plantillas personales de M3.0 tienen una función propia. Los borradores del navegador quedan fuera del análisis.</p>
 <footer><a href="#inicio">Volver al inicio</a> · Ágora · M3.1i.1</footer></main>
 <script>
 const rows=[...document.querySelectorAll('.ficha')],box=document.querySelector('input'),group=document.querySelector('select')
 const normal=x=>x.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()
 function filtrar(){let n=0;for(const r of rows){r.hidden=!!((group.value&&r.dataset.grupo!==group.value)||!normal(r.textContent).includes(normal(box.value.trim())));if(!r.hidden)n++}
 document.querySelector('#cuenta').textContent=n+' de '+rows.length+' fichas'}
 function limpiar(){box.value=group.value='';filtrar()}
 box.oninput=group.onchange=filtrar
 document.querySelector('button').onclick=()=>{limpiar();for(const d of document.querySelectorAll('details'))d.open=false}
 function abrir(id){const t=document.getElementById(id);if(t&&t.tagName==='DETAILS'){if(t.hidden)limpiar();t.open=true;t.scrollIntoView()}}
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(a)abrir(a.hash.slice(1))})
 window.onhashchange=()=>abrir(location.hash.slice(1));filtrar();abrir(location.hash.slice(1))
 </script></html>`
 // Solo ASCII para que la redirección en consolas antiguas conserve los diacríticos.
 return s.replace(/[^\x00-\x7f]/gu,c=>'&#'+c.codePointAt(0)+';')
}
