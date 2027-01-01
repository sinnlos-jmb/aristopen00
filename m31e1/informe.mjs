import {formacion as f,puentes,analogia as a,leer,arg,textoII,conexiones} from './lexico.mjs'
const e=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const unir=xs=>xs.join('')
const lista=xs=>'<ul>'+unir(xs.map(x=>'<li>'+e(x)+'</li>'))+'</ul>'
const titulo=(t,c)=>'<details><summary>'+e(t)+'</summary><div class="cuerpo">'+c+'</div></details>'
const h=arg.hipotesis.find(v=>v.id===a.hipotesis)
function pregunta([id,s,n,nota],i){
 const q=f.interrogantes.find(x=>x.id===id),o=f.ocurrencias.find(x=>x.id===q.entrada)
 const r=textoII.find(x=>x.id==='EN.2.1.r'+s.slice(1))
 const k=arg.nucleos.find(x=>x.codigo===n)
 const notas=f.notas.filter(v=>f.interrogantes[v[4]-1].id===id)
 return `<details id="${e(id)}"><summary><small>0${i+1} &nbsp; I §${o.p} &nbsp; / &nbsp; II.1 · ${s}</small><span>${e(q.pregunta)}</span></summary>
 <div class="cuerpo"><div class="par"><div><small>Entrada · I §${o.p} · ${e(o.s)}</small><p lang="grc">${e(o.contexto)}</p>${e(o.glosa)}<p>${e(o.analisis)}</p></div>
 <div><small>Lectura propuesta · ${n} · ${e(k.titulo)}</small><p lang="grc">${e(r.gr)}</p><p>${e(r.es)}</p></div></div>
 <aside>${e(nota)}</aside>
 ${unir(notas.map(v=>titulo('Nota · I §'+v[0]+' · '+v[1]+' · '+v[2],e(v[3]))))}
 ${titulo('Referencias originales de M2.3q',lista([q.desde+' → horizonte:'+q.id,...q.vinculos]))}</div></details>`
}
const fila=o=>`<details data-f="${e(o.fuente)}" data-p="${e(o.proposicion)}" data-a="${o.griego?'1':'0'}"><summary><b>${e(o.forma)}</b><span>${e(o.lema)}</span><span>${e(o.proposicion)}</span><em lang="grc">${e(o.griego)}</em></summary>
 <div class="cuerpo"><small>${e(o.autor)} · ${e(o.estado)}${o.corchetes?' · con corchetes':''}</small>
 <p>${e(o.formulacion)}</p><p>${e(o.funcion)} · palabra ${e(o.orden)} de la formulación · ${o.niveles} nivel(es) de sintagma · ${e(o.lexema)}</p>
 <code>${e(o.ruta)}</code>${o.soporte?'<p>Apoyo de la proposición · '+e(o.soporte)+'</p>':''}${o.observacion?'<aside>'+e(o.observacion)+'</aside>':''}</div></details>`
export function informe({r,m,modo,avisos,firma,revision}){
 const y=r.filas.filter(v=>!v.observacion).length,ps=[...new Set(r.filas.map(o=>o.proposicion).filter(Boolean))].sort()
 const al=r.alineaciones.map(o=>o.origen+' → '+o.destino+' '+o.forma)
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ágora · M3.1e.1 · Disposición y habituación</title><style>
*{box-sizing:border-box}html{scroll-padding-top:20px}body{margin:0;background:#faf7ee;color:#192f38;font:18px/1.55 Georgia,serif;overflow-wrap:anywhere}
main,nav{max-width:1110px;margin:auto;padding:0 5%}nav,small,label,select,input,output,button,footer,figcaption{font:14px/1.5 system-ui,sans-serif}header{background:#122f3a}
nav{display:flex;gap:1.4rem;align-items:center;flex-wrap:wrap;padding-block:18px}nav a{color:#fdf6dd;text-decoration:none}a{color:#865021;text-underline-offset:4px}
nav strong{margin-right:auto;color:#ebcd83;letter-spacing:.16em}section{margin:54px 0;scroll-margin-top:15px}
small{display:block;color:#894321;letter-spacing:.065em;font-size:12px;font-weight:650;text-transform:uppercase}
h1,h2,h3,p{margin:0 0 16px}h1,h2{font-weight:400;line-height:1.12;letter-spacing:-.03em;margin:10px 0 20px}h1{font-size:clamp(39px,5.4vw,68px)}h2{font-size:clamp(30px,4.3vw,49px)}h3{font-size:21px;margin-top:28px}figure{margin:1.3rem 0}img{display:block;width:100%;height:auto}figcaption,footer{color:#4a6065;padding:12px 0}
.intro{font-size:1.22em;max-width:74ch}aside{padding:16px 22px;border-left:3px solid #b87534;background:#f2e8d5;margin:14px 0}aside p:last-child{margin:0}
details{border-top:1px solid #c1c6b9}summary{display:block;cursor:pointer;padding:15px 28px 15px 0;position:relative;list-style:none}summary::-webkit-details-marker{display:none}summary:after{position:absolute;right:6px;top:14px;content:'+';color:#874515}
details[open]>summary:after{content:'−'}details[open]>summary,summary:hover{color:#82401f}.cuerpo{padding:3px 2% 22px}.par,.tres,.filtros{display:grid;gap:20px;grid-template-columns:repeat(2,minmax(0,1fr))}.tres{grid-template-columns:repeat(3,minmax(0,1fr));margin:28px 0}
.tres div{border-top:2px solid #bd833a;padding:12px 0}.tres b{font:40px Georgia;display:block}.par p[lang]{font-size:1.15em;margin:10px 0}
.filtros{grid-template-columns:2fr 1.4fr 1.5fr auto;background:#143741;color:white;padding:18px;gap:10px;align-items:end}
select,input,button{display:block;max-width:100%;width:100%;color:#16353e;background:#faf7ee;padding:9px 7px;border:0;border-radius:3px;margin-top:6px;height:40px}
button{cursor:pointer;background:#f1d696}output{display:block;padding:14px 0}code{font:13px/1.7 monospace}#filas summary{display:grid;gap:6px;grid-template-columns:1fr 1fr 1.5fr 1fr;font-size:16px;padding-block:11px}#filas em{color:#7a411e}
#filas summary:after{top:10px}footer{border-top:1px solid #b4beac;padding-bottom:40px}
@media(max-width:730px){.par,.tres{grid-template-columns:1fr;gap:6px}.filtros,#filas summary{grid-template-columns:1fr 1fr}nav{gap:12px}nav strong{width:100%}section{margin:28px 0}.tres b{font-size:26px;display:inline;margin-right:10px}body{font-size:17px}}
</style></head><body><header id="inicio"><nav><strong>ÁGORA &nbsp; / &nbsp; M3.1e.1</strong><a href="#estrella">H06</a><a href="#preguntas">Preguntas</a><a href="#archivo">M2.3q</a><a href="#lexico">Ocurrencias</a><a href="#control">Cotejo</a></nav></header>
<main><section id="estrella"><small>Ética nicomáquea · I y II.1 &nbsp; / &nbsp; ${e(modo)}</small>
${avisos.length?'<aside>Revisar '+avisos.length+' diferencias. <a href="#control">Ver cotejo</a></aside>':''}
<h1>${e(a.titulo)}</h1><p class="intro">${e(a.texto)}</p>
<figure><a download="navegante.png" id="imagen"><img width="1672" height="941" src="data:image/png;base64,${leer(a.imagen).toString('base64')}" alt="${e(a.alt)}"></a>
<figcaption>H06 · Analogía de Ágora · ${e(a.origen)}. Tocá la ilustración para guardar el PNG.</figcaption></figure>
<div class="par"><p>${e(a.lectura)}</p><p><i>${e(a.pregunta)}</i></p></div>
${titulo('H06 · '+h.titulo+' · hipótesis abierta','<p>'+e(h.formulacion)+'</p><p>'+e(h.contexto)+'</p><small>'+e(h.nucleos.join(' · '))+' / '+e(h.recortes.join(' · '))+'</small>')}
</section><section id="preguntas"><small>01 &nbsp; / &nbsp; Libro I → II.1</small><h2>Disposición y habituación</h2>
<p>En I §35 se pregunta por la adquisición de la felicidad. En II.1 §4 se explica cómo se forman las disposiciones. ¿Cómo se relacionan ambas adquisiciones?</p>
<p>Estas nueve preguntas provienen de M2.3q. Cada una se abre sobre su entrada original y un pasaje de II.1 que proponemos leer junto a ella. Los cruces quedan abiertos.</p>
${unir(puentes.map(pregunta))}</section>
<section id="archivo"><small>02 &nbsp; / &nbsp; Archivo de M2.3q</small><h2>De ἔθος a ἕξις</h2>
<p><b>ἕξις · disposición.</b> ${e(f.definicion)}</p>
<p>Conviene distinguir el hábito (ἔθος), la habituación (ἐθισμός) y el carácter (ἦθος). La pregunta por el uso de una disposición conserva su sentido incluso cuando la persona que la posee está dormida.</p>
${titulo('11 lexemas y 5 sintagmas',unir(f.terminos.map(t=>'<p><b lang="grc">'+e(t.titulo)+'</b> · '+e(t.glosa)+'<br>'+e(t.descripcion)+'<br><code>'+e(t.id)+'</code></p>')))}
${titulo('19 ocurrencias griegas del Libro I',unir(f.ocurrencias.map(o=>'<p><small>§'+o.p+' · '+e(o.s)+'</small><b lang="grc">'+e(o.contexto)+'</b> · '+e(o.glosa)+'<br>'+e(o.analisis)+'<br><code>'+e(o.id)+' → '+e(o.lexemaId)+'</code></p>')))}
${titulo('5 evidencias incorporadas',lista(f.evidencias.map(v=>v.n+' · §'+v.p+' · '+v.s+' · '+v.gr)))}
${titulo('6 notas laterales',unir(f.notas.map(([p,b,v,t,i])=>'<small>§'+p+' · '+e(b)+' · '+e(v)+' · pregunta '+i+'</small><p>'+e(t)+'</p>')))}
${titulo('96 relaciones originales entre términos, usos y pasajes',lista(conexiones.map(([x,y,t])=>[x,t,y].join(' → '))))}
</section>
<section id="lexico"><small>03 &nbsp; / &nbsp; El argumento del érgon</small><h2>Las palabras de las formulaciones</h2>
<p class="intro">${y} ocurrencias en ${ps.length} proposiciones. El recorrido pasa por ${r.sintagmas} sintagmas, a veces anidados hasta siete niveles.</p>
<p>Cada fila indica una posición en la estructura gramatical, incluso cuando dos componentes se contraen al escribirlos. El recuento se refiere a las formulaciones castellanas de Ágora. La fuente distingue el texto estudiado y las lecturas de los intérpretes. Una alineación con el griego permite comparar expresiones. Para localizar una palabra en el original hace falta una referencia textual propia.</p>
<div class="tres">${unir(r.conteo.map(c=>'<div><b>'+c.ocurrencias+'</b>'+e(c.autor)+'<small>'+c.proposiciones+' proposiciones</small></div>'))}</div>
${titulo('Ejemplo · ἔργον y «función»','<p>El ἔργον de I §27 (1098a7–8) tiene ubicación propia. «Función» pertenece a la formulación de p03. La alineación los relaciona y cada registro conserva su procedencia.</p><code>oc.ergon.libro1.10 → ALINEADO_CON → oc.ergon.p03.funcion</code>')}
<div class="filtros"><label>Buscar<input id="busca" type="search" placeholder="Forma, lema o ID"></label><label>Fuente<select id="autor"><option value="">Todas</option>${unir(r.conteo.map(c=>'<option value="'+e(c.fuente)+'">'+e(c.autor)+'</option>'))}</select></label>
<label>Proposición<select id="prop"><option value="">Todas</option>${unir(ps.map(p=>'<option>'+e(p)+'</option>'))}</select></label><button id="limpiar">Limpiar</button></div>
<output id="cuenta" aria-live="polite"></output>
<div id="filas">${unir(r.filas.map(fila))}</div></section>
<section id="control"><small>04 &nbsp; / &nbsp; ${e(modo)}</small><h2>Cotejo de fuentes</h2>
${m?`<p>${r.locales.length} registros clasificados previamente · ${y} en formulaciones · ${r.filas.length-y} por revisar.</p>
<p>El ámbito contiene ${m.ambito} nodos. Se identificaron ${m.identificados} de los 44 de M2.3q. El diagnóstico contrasta ${m.esperadas} relaciones de base más los enlaces de evidencias y notas.</p>
${titulo('Otros nodos del ámbito · '+m.otros.length,lista(m.otros.map(v=>[v.id,v.tipo,v.titulo].join(' · '))))}
${titulo('Evidencias y notas cotejadas',lista([...m.evidencias.map(x=>x.nucleo+' · '+x.ancla+' · '+x.uso),...m.notas.map(x=>x.pregunta+' · '+x.nota)]))}
${titulo('Todas las relaciones incidentes · '+m.relaciones.length,lista(m.relaciones.map(v=>[v.de,v.tipo,v.a].join(' → '))))}
${titulo('Registros previos · '+r.locales.length,lista(r.locales.map(o=>[o.id,o.forma,o.lugar].join(' · '))))}
<p><code>M3.1c · ${e(firma)}<br>M3.1d · ${e(revision)}</code></p>`: `<p>La reconstrucción usa las fuentes de Ágora. El último diagnóstico local indicó 164 ocurrencias con localización y 223 pendientes. Las 19 formas de M2.3q ya cuentan entre las localizadas.</p><p>El ámbito informado tenía 94 nodos. M2.3q permite identificar por nombre 44 de ellos. El cotejo local enumera los adicionales y comprueba las evidencias y notas por separado.</p><p>Para comparar con MariaDB y el servidor, ejecutá <code>node m31e1/migracion.mjs --html &gt; informe-m31e1.html</code>.</p>`}
${titulo('Alineaciones en esta lectura · '+al.length,lista(al))}
${avisos.length?'<aside>'+lista(avisos)+'</aside>':''}
</section><footer>Ágora · Cuaderno de lectura · M3.1e.1 &nbsp; <a href="#inicio">Volver al comienzo</a></footer></main>
<script>
const el=id=>document.getElementById(id),q=el('busca'),aut=el('autor'),prop=el('prop')
el('imagen').href=el('imagen').querySelector('img').src
const norm=s=>s.normalize('NFD').toLowerCase().replace(/\\p{M}/gu,'').replace(/\\u03c2/g,'\\u03c3').trim()
const items=Array.from(el('filas').children).map(v=>[v,norm(Array.from(v.querySelector('summary').children).map(x=>x.textContent).join(' ')+' '+v.querySelector('code').textContent+' '+v.querySelectorAll('p')[1].textContent)])
function actualizar(){
 let n=0
 const b=norm(q.value)
 for(const [v,t] of items){
  v.hidden=!!((aut.value&&v.dataset.f!==aut.value)||(prop.value&&v.dataset.p!==prop.value)||!t.includes(b))
  if(!v.hidden)n++
 }
 el('cuenta').textContent=n+' de '+items.length+' ocurrencias'
}
for(const v of [q,aut,prop])v.oninput=actualizar
el('limpiar').onclick=()=>{q.value=aut.value=prop.value='';actualizar();q.focus()}
actualizar()
</script></body></html>`
}
