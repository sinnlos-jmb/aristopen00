// El cuaderno y el visor integrado usan la misma edición y el mismo componente.
export function montarII(host,d,cortes,cerrar,lexico,g,inicioFicha){
 const doc=host.ownerDocument,root=host.attachShadow({mode:'open'})
 const add=(a,tag,t='',cl='')=>{const e=doc.createElement(tag);e.textContent=t;if(cl)e.className=cl;a.append(e);return e}
 function btn(a,t,fn,cl){const b=add(a,'button',t,cl);b.type='button';b.onclick=fn;return b}
 add(root,'style',`
 :host{display:block;height:100%;background:#f7f5ee;color:#253632;font:16px/1.48 system-ui,sans-serif;letter-spacing:normal;text-align:left;color-scheme:light}
 *{box-sizing:border-box}header,nav,.links,.line{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 header{background:#133d38;color:#fffcf2;padding:15px 24px;justify-content:space-between}
 header b{color:#eed1a4;font-size:12px;letter-spacing:1.5px}header span{display:block;font:24px Georgia,serif;margin-top:5px}
 .app{height:100%;display:flex;flex-direction:column}nav{padding:10px 24px;background:#e6ece6;border-bottom:1px solid #cbd9d1}
 button{cursor:pointer;font:600 14px/1.25 system-ui,sans-serif;background:#fffdf8;padding:8px 12px;color:#185149;border:1px solid #aabeb3;border-radius:6px}
 button:hover{background:#d8eee3}button[aria-pressed=true]{background:#185149;color:white}button:focus-visible,summary:focus-visible{outline:3px solid #ba722d}
 @media(min-width:1100px) and (max-width:1410px){nav{gap:5px;padding:9px 15px}nav button{padding:8px 9px;font-size:13px}}
 main{display:grid;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr);min-height:0;flex:1;max-width:1530px;width:100%;margin:auto}
 article,aside{min-height:0;overflow:auto;padding:21px 26px 38px;overscroll-behavior:contain}
 aside{background:#fffefa;border-left:1px solid #dee3d8}
 h2,h3{font:normal 29px/1.15 Georgia,serif;margin:10px 0}h3{font-size:22px}
 small{color:#52685d;font-size:14px}p{margin:.5em 0 1em}strong{color:#165047}summary{cursor:pointer;color:#154d43;font-weight:650}
 details,.card,.prop{background:#fffefa;border:1px solid #d6ded4;border-radius:8px;padding:13px 16px;margin:10px 0}
 .prop{display:flex;gap:12px;align-items:baseline;margin:6px 0;font-family:Georgia,serif;font-size:18px}
 .prop span{flex:1}.prop button,.links button{font-size:13px;padding:6px 8px}
 .ours{background:#fcf0dc;border-color:#dbc7a7}.ours strong{color:#884b20}.links{margin:10px 0}
 .quote{font:20px/1.5 Georgia,serif}.greek{font:19px/1.58 Georgia,serif;color:#26534a}
 .route{margin:10px 0;color:#235447;font-weight:600}.note{padding:10px 14px;border-left:3px solid #b77831;background:#fcf3e5}
 input{width:100%;padding:11px;font:inherit;border:1px solid #819d91;border-radius:7px}
 .fila{display:block;width:100%;text-align:left;font:17px/1.4 Georgia,serif;margin:5px 0}
 mark{background:#ffe0a0;color:#413011;padding:2px 0}article,aside{overflow-wrap:anywhere}
 .destino,select{padding:9px 12px;text-align:left;width:100%;margin:5px 0;color:#154b44;font-size:14px;background:#f2f6ee;border:1px solid #9fb8a9;border-radius:6px}
 .fila small{display:block;font-size:13px;color:inherit;opacity:.9}
 @media(max-width:790px){nav{max-height:25vh;overflow:auto;flex-shrink:0}header,nav{padding:10px 12px}header span{font-size:20px}main{display:block;overflow:auto}article,aside{overflow:visible;padding:14px}aside{border-top:2px solid #326c5e}nav{gap:5px}nav button{font-size:13px;padding:7px} .prop{gap:7px;padding:10px}}
 `)
 const app=add(root,'div','','app'),h=add(app,'header'),h1=add(h,'div')
 add(h1,'b','ÁGORA   /   ÉTICA NICOMÁQUEA   /   II.1')
 add(h1,'span','La adquisición de la virtud ética')
 if(cerrar)btn(h,'Cerrar',cerrar)
 const nav=add(app,'nav'),main=add(app,'main'),left=add(main,'article'),right=add(main,'aside')
 right.setAttribute('aria-live','polite')
 const cierre=g?.cierreII
 if(cierre)d={...d,preguntas:d.preguntas.map((q,i)=>({...q,retomar:cierre.rutas[i].retomar}))}
 const index=new Map(Object.values(d).filter(Array.isArray).flat().map(x=>[x.codigo,x]))
 const buttons=new Map(),refs=Object.fromEntries(cortes.map((v,i)=>['S'+String(i+1).padStart(2,'0'),v]))
 const link=(el,r)=>{const a=add(el,'div','','links');for(const c of r)btn(a,c,()=>leer(c,true))}
 const details=(el,t,open=false)=>{const a=add(el,'details');add(a,'summary',t);a.open=open;return a}
 let elegido,abrirMarca
 function leer(id,mover=false,marca){
  const r=refs[id]
  right.replaceChildren()
  add(right,'small','Texto bilingüe   /   '+r.ref+'   /   '+id)
  add(right,'h3',r.titulo)
  for(const l of ['es','gr']){
   const p=add(right,'p','',l==='gr'?'greek':'quote')
   p.lang=l==='gr'?'grc':'es'
   if(!marca)p.textContent=r[l]
   else{
    const [a,b]=marca[l].map(n=>n-r[l+'_inicio'])
    p.append(r[l].slice(0,a));add(p,'mark',r[l].slice(a,b));p.append(r[l].slice(b))
   }
  }
  if(cierre)for(const t of cierre.notas)if(t.recorte===id)botonNota(right,t)
  if(marca){
   add(right,'strong',marca.lema?'Lema · '+marca.lema:'Expresión griega')
   add(right,'p',marca.forma+' → '+marca.glosa)
   if(marca.lema==='γίγνομαι'||marca.lema==='πράττω')add(right,'small','Variante · '+(marca.lema==='γίγνομαι'?'γίνομαι':'πράσσω'))
   add(right,'small',marca.id+' · gr. '+marca.gr.join('–')+' · cast. '+marca.es.join('–'))
   if(marca.nota)add(right,'p',marca.nota,'note')
   if(g?.lecturasII)panel(right,marca)
  }
  if(lexico){
   const filas=[...lexico.ocurrencias,...lexico.sintagmas].filter(v=>v.subunidad===r.id)
   const caja=details(right,'Léxico del recorte · '+filas.length,!!marca)
   const grupo=add(caja,'div','','links')
   for(const x of filas)btn(grupo,x.forma,()=>leer(id,false,x)).setAttribute('aria-pressed',x===marca)
   btn(caja,'Ver en el léxico',()=>abrirMarca(marca?.lema||id,marca))
  }
  const ns=d.nucleos.filter(x=>x.recortes.includes(id))
  add(right,'strong','Núcleos que leen este recorte')
  const bar=add(right,'div','','links')
  for(const n of ns)btn(bar,n.codigo,()=>abrir(n,id)).setAttribute('aria-pressed',n===elegido)
  const ps=d.proposiciones.filter(p=>p.recorte===id)
  for(const p of ps)add(right,'p',p.codigo+' · '+p.formulacion)
  if(!ps.length)add(right,'p','Este recorte ilustra P07.')
  if(g?.conexionesII){
   const cruces=g.conexionesII.conexiones.filter(c=>c.recorte===id)
   if(cruces.length){
    add(right,'strong','Conexiones con I')
    for(const c of cruces)btn(right,c.codigo+' · I §'+c.desde.slice(8)+' · '+c.titulo,()=>entreLibros(c.codigo),'destino')
   }
  }
  add(right,'small','Una misma fuente puede cumplir varias funciones. Cada P es una paráfrasis editorial.')
  const paso=add(right,'div','','links')
  const i=Object.keys(refs).indexOf(id)
  if(i)btn(paso,'← Anterior',()=>leer(Object.keys(refs)[i-1],true))
  if(i<24)btn(paso,'Siguiente →',()=>leer(Object.keys(refs)[i+1],true))
  if(main.clientWidth<790)btn(paso,'Volver al análisis',()=>main.scrollTop=0)
  right.scrollTop=0
  if(mover&&main.clientWidth<790)right.scrollIntoView({block:'start'})
 }
 function ejes(a,x){
  const ns='http://www.w3.org/2000/svg'
  function svg(p,tag,attrs,t=''){
   const q=doc.createElementNS(ns,tag)
   for(const [k,v] of Object.entries(attrs))q.setAttribute(k,v)
   q.textContent=t;p.append(q);return q
  }
  const g=svg(a,'svg',{viewBox:'0 0 450 192',role:'img','aria-label':x.vertical+'. '+x.horizontal+'. Esquema sin escala.',style:'display:block;width:100%;max-width:485px;margin:auto'})
  const label=(x,y,t,c='#185149',size=17)=>svg(g,'text',{x,y,fill:c,'text-anchor':'middle','font-size':size},t)
  const line=(d,c,w,dash='none')=>svg(g,'path',{d,stroke:c,'stroke-width':w,'stroke-dasharray':dash,fill:'none'})
  label(225,22,'Felicidad · εὐδαιμονία','#884b20',20)
  line('M49 143 L225 40 L401 143','#b27a45',1.5,'4 4')
  line('M225 127 V40 M219 51 L225 40 L231 51','#9d5424',2.5)
  line('M49 143 H401','#245e54',2)
  line('M122 143 H328','#80ac9c',9)
  for(const cx of [49,401])svg(g,'circle',{cx,cy:143,r:4,fill:'#185149'})
  label(49,170,'Defecto');label(401,170,'Exceso');label(225,170,'Virtud')
  label(225,189,'Posición por determinar','#61503d',14)
 }
 function ficha(el,x){
  const a=add(el,'div','','card ours')
  add(a,'strong',x.codigo+' · '+(x.titulo||x.termino||x.clase))
  add(a,'div','Ágora · '+(x.estado||'reconstrucción'))
  if(x.formulacion||x.pregunta)add(a,'p',x.formulacion||x.pregunta)
  if(x.codigo==='H06'){
   ejes(a,x)
   add(a,'p',x.contexto);add(a,'p',x.funciones.join(' · '));add(a,'p',x.terminos)
  }
  if(cierre&&x.codigo.startsWith('Q'))btn(a,'Ver pregunta en su eje',()=>investigar(x.codigo),'destino')
  if(x.retomar)add(a,'small','Retomar · '+x.retomar)
  link(a,x.recortes||[index.get(x.proposicion).recorte])
 }
 function abrir(n,s){
  elegido=n
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k===n)
  left.replaceChildren()
  const xs=d.nexos.filter(x=>x.nucleo===n.codigo)
  add(left,'small','Núcleo '+n.codigo+'   /   '+xs.length+' nexos   /   '+n.recortes.length+' recortes')
  add(left,'h2',n.titulo);add(left,'p',n.pregunta,'quote')
  link(left,n.recortes)
  for(const t of cierre?.notas||[])if(t.nucleo===n.codigo)botonNota(left,t)
  for(const f of fs||[])if(f.nucleos.some(y=>y.codigo===n.codigo))btn(left,'Ficha · '+nombreF(f),()=>verF(f.codigo),'destino')
  if(g?.conexionesII)btn(left,'Conexiones de '+n.codigo+' con I',()=>entreLibros('',n.codigo),'destino')
  if(g?.manifestacionesII)btn(left,'Manifestaciones de '+n.codigo,()=>mostrarG(n.codigo),'destino')
  const ps=details(left,'Proposiciones · paráfrasis del texto',true)
  for(const c of n.miembros){
   const x=index.get(c),a=add(ps,'div','','prop')
   add(a,'strong',c);add(a,'span',x.formulacion)
   btn(a,x.recorte,()=>leer(x.recorte,true))
  }
  add(left,'h3','Reconstrucción de Ágora')
  for(const x of xs){
   const a=details(left,x.codigo+' · '+x.tipo,true)
   add(a,'div',x.desde.join(' + ')+(['articulación','contraste','convergencia'].includes(x.modo)?' ↔ ':' → ')+(x.paso?x.paso+' → ':'')+x.hacia,'route')
   add(a,'p',x.justificacion)
   for(const c of x.desde)if(c.startsWith('PR'))ficha(a,index.get(c))
   add(a,'div',x.limite,'note')
   link(a,[...new Set([...x.desde,x.paso,x.hacia].filter(Boolean).flatMap(c=>refs[c]?[c]:index.get(c).recortes||[index.get(c).recorte]))])
  }
  for(const [k,t] of [['lecturas','Lecturas de Ágora'],['hipotesis','Hipótesis abiertas'],['tratamientos','Desarrollo a lo largo de la obra'],['preguntas','Interrogantes']]){
   const ar=d[k].filter(x=>x.nucleo===n.codigo||x.nucleos?.includes(n.codigo))
   if(ar.length){const a=details(left,t+' · '+ar.length,k==='lecturas');for(const x of ar)ficha(a,x)}
  }
  leer(s||['S07','S10','S13','S15','S22','S23'][d.nucleos.indexOf(n)]);left.scrollTop=main.scrollTop=0
 }
 for(const n of d.nucleos){
  const b=btn(nav,n.codigo,()=>abrir(n));b.title=n.titulo;buttons.set(n,b)
 }
 function especial(key,t,list,id){
  const b=btn(nav,t,()=>{
   elegido=null
   for(const [k,b] of buttons)b.setAttribute('aria-pressed',k===key)
   left.replaceChildren();add(left,'small','Ágora · recorrido transversal');add(left,'h2',t)
   for(const x of list)ficha(left,x)
   leer(id);left.scrollTop=main.scrollTop=0
  });buttons.set(key,b)
 }
 especial('H','H06 · Felicidad',[d.hipotesis[5]],'S23')
 especial('T','Antecedentes',d.tratamientos,'S19')
 if(lexico){
  const todo=[...lexico.ocurrencias,...lexico.sintagmas]
  const variantes={'γίγνομαι':'γίνομαι','πράττω':'πράσσω'}
  const normal=t=>t.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replaceAll('ς','σ')
  function abrirLexico(inicio,seleccion){
   elegido=null
   for(const [k,b] of buttons)b.setAttribute('aria-pressed',k==='L')
   left.replaceChildren()
   add(left,'small','II.1 · 74 lemas · 138 ocurrencias · 10 expresiones')
   add(left,'h2','Léxico bilingüe')
   const filtro=add(left,'input')
   filtro.type='search';filtro.placeholder='Forma, lema, traducción o recorte…';filtro.setAttribute('aria-label','Buscar en el léxico')
   filtro.value=inicio||''
   const bar=add(left,'div','','links')
   for(const t of ['ἔθος','ἐθίζω','ἐνέργεια','ἕξις','πολιτεία','Expresiones','Todo']){
    btn(bar,t,()=>{filtro.value=t==='Todo'?'':t;listar()})
   }
   const aviso=add(left,'small'),lista=add(left,'div')
   aviso.setAttribute('role','status')
   function listar(){
    const txt=normal(filtro.value.trim())
    const encontrados=todo.filter(x=>txt==='expresiones'?!x.lema:normal([x.lema,variantes[x.lema],x.forma,x.glosa,'S'+x.subunidad.slice(-2)].join(' ')).includes(txt))
     .sort((a,b)=>a.subunidad.localeCompare(b.subunidad)||a.gr[0]-b.gr[0]||b.gr[1]-a.gr[1])
    lista.replaceChildren();aviso.textContent=encontrados.length+' resultados · selección editorial'
    right.replaceChildren()
    if(!encontrados.length){add(right,'p','Probá otra forma o seleccioná Todo.');return}
    const mostrar=(x,b,mover)=>{
     for(const el of lista.children)el.setAttribute('aria-pressed',el===b)
     leer('S'+x.subunidad.slice(-2),false,x)
     if(mover&&main.clientWidth<790)right.scrollIntoView({block:'start'})
    }
    for(const x of encontrados){
     const b=btn(lista,'S'+x.subunidad.slice(-2)+'  ·  '+x.forma+'   /   '+x.glosa,()=>mostrar(x,b,true),'fila')
     b.title=x.id+' · posición griega '+x.gr[0]
     if(x===(seleccion&&encontrados.includes(seleccion)?seleccion:encontrados[0]))mostrar(x,b,false)
    }
    seleccion=null
   }
   filtro.oninput=listar;listar();left.scrollTop=main.scrollTop=0
  }
  buttons.set('L',btn(nav,'Léxico',()=>abrirLexico('')))
  abrirMarca=(id,x)=>abrirLexico(id,x)
 }
 const sem=g?.lecturasII
 const lecturas=new Map(sem?.lecturas.map(x=>[x.id,x]))
 const nombre=k=>g?.nodes.get(k)?.props.titulo||k
 const indices=sem?[...g.nodes.values()].filter(n=>n.key.startsWith('sentido:estatico:')):[]
 let explorar
 function panel(p,x){
  const v=lecturas.get(x.id)
  if(!v)return
  const caja=add(p,'div','','card')
  add(caja,'small','Ágora · lectura '+v.estado)
  add(caja,'p',v.motivo)
  const dato=(et,k)=>{
   if(!k)return
   const b=btn(caja,et+' · '+nombre(k),()=>explorar(k,x),'destino')
   b.title=k
  }
  dato(v.estado==='abierta'?'Concepto en estudio':v.estado==='contextual'?'Contexto conceptual':'Concepto estático',v.concepto)
  dato(v.estado==='contextual'?'Sentido contextual':'Sentido del uso',v.sentido)
  dato('Comparar sin asignar',v.comparar)
  dato('Árbol funcional',v.funcion)
  for(const uso of g.manifestacionesII?.manifestaciones||[])if(uso.marca===x.id)
   btn(caja,uso.nucleo+' · '+uso.papel_local,()=>mostrarG(uso.nucleo,uso.id),'destino')
  if(v.concepto){
   const otros=indices.filter(n=>n.key.startsWith(v.concepto.replace('concepto:','sentido:')+':')&&n.key!==v.sentido)
   if(otros.length){
    const a=details(caja,'Otros sentidos registrados · '+otros.length)
    for(const n of otros)add(a,'p',nombre(n.key))
   }
  }
  if(v.funcion){
   const rutas=[...g.edges.values()].filter(e=>e.from===v.funcion&&e.to.startsWith('concepto:funcional:')||e.to===v.funcion&&e.from.startsWith('concepto:funcional:'))
   if(rutas.length){
    const a=details(caja,'Relaciones del árbol · '+rutas.length)
    for(const e of rutas)add(a,'p',nombre(e.from)+' → '+(e.props.rel||e.props.tipo||e.type)+' → '+nombre(e.to))
   }
  }
  if(x.subunidad==='EN.2.1.r22'&&['ἕξις','ἐνέργεια'].includes(x.lema)){
   add(caja,'p','II.1 S22 · Las actividades semejantes dan origen a disposiciones. En I §32 la dirección de la pregunta cambia. ¿Qué diferencia hay entre poseer una disposición y ejercerla?','note')
   btn(caja,'Comparar actividades y disposiciones',()=>explorar('par',x))
  }
 }
 function instalar(){
  const todo=[...lexico.ocurrencias,...lexico.sintagmas]
  explorar=(destino='',marca)=>{
   elegido=null
   for(const [k,b] of buttons)b.setAttribute('aria-pressed',k==='C')
   left.replaceChildren();left.scrollTop=main.scrollTop=0
   add(left,'small','II.1 · Ágora · 148 marcas revisadas')
   add(left,'h2','Conceptos y sentidos')
   add(left,'p','Una misma palabra puede cumplir funciones distintas. Elegí un uso para comparar las dos lenguas y consultar su lectura.')
   const atajos=add(left,'div','','links')
   const filtro=add(left,'input');filtro.type='search';filtro.placeholder='Forma, recorte, concepto o sentido…'
   filtro.setAttribute('aria-label','Buscar lecturas')
   const grupo=add(left,'select')
   grupo.setAttribute('aria-label','Filtrar por tipo de enlace')
   for(const [k,v] of [['','Todos los usos'],['directa','Lectura directa'],['contextual','Lectura contextual'],['abierta','Lectura abierta'],['léxica','Solo léxico'],['funcion','Con ruta funcional'],['comparar','Con un sentido para comparar']]){
    add(grupo,'option',v).value=k
   }
   const actual=add(left,'div','','links'),aviso=add(left,'small'),lista=add(left,'div')
   aviso.setAttribute('role','status')
   const limpio=t=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ς','σ')
   function listar(){
    lista.replaceChildren();actual.replaceChildren()
    const q=limpio(filtro.value.trim())
    const items=todo.filter(x=>{
     const v=lecturas.get(x.id),ks=[v.concepto,v.sentido,v.comparar,v.funcion].filter(Boolean)
     if(destino==='par'?!['ἕξις','ἐνέργεια','ἐνεργέω'].includes(x.lema):destino&&!ks.includes(destino))return false
     if(grupo.value&&!(v.estado===grupo.value||v[grupo.value]))return false
     return limpio([x.lema,x.forma,x.glosa,'S'+x.subunidad.slice(-2),...ks,...ks.map(nombre)].join(' ')).includes(q)
    }).sort((a,b)=>a.subunidad.localeCompare(b.subunidad)||a.gr[0]-b.gr[0])
    if(destino)btn(actual,(destino==='par'?'Actividad y disposición':nombre(destino))+' ×',()=>{destino='';listar()})
    aviso.textContent=items.length+' resultados · '+(g.referencia?'catálogo de referencia':'catálogo instalado')
    right.replaceChildren()
    if(!items.length)add(right,'p','Probá otra búsqueda o elegí Todas.')
    function abrirUso(x,b,mover){
     for(const el of lista.children)el.setAttribute('aria-pressed',b===el)
     leer('S'+x.subunidad.slice(-2),mover,x)
    }
    const primera=items.includes(marca)?marca:items[0]
    for(const x of items){
     const v=lecturas.get(x.id),b=btn(lista,'S'+x.subunidad.slice(-2)+' · '+x.forma+'  /  '+x.glosa,()=>abrirUso(x,b,true),'fila')
     add(b,'small',(destino&&v.comparar===destino?'Solo comparación · ':'')+v.estado+' · '+(v.concepto?nombre(v.concepto):v.funcion?nombre(v.funcion):'sin asignación'))
     if(x===primera)abrirUso(x,b,false)
    }
    marca=null
   }
   for(const [t,k] of [['Actividad y disposición','par'],['Hábito','concepto:estatico:ethos'],['Naturaleza','concepto:estatico:phusis'],['Todas','']])
    btn(atajos,t,()=>{destino=k;filtro.value=grupo.value='';listar()})
   grupo.onchange=filtro.oninput=listar;listar()
  }
  buttons.set('C',btn(nav,'Conceptos',()=>explorar('par')))
 }
 if(sem)instalar()
 const semG=g?.manifestacionesII
 function mostrarG(nuc='N05',sel,mover=false){
  const ms=semG.manifestaciones,rs=semG.relaciones
  const en=ms.filter(m=>m.nucleo===nuc),rel=rs.filter(x=>x.nucleo===nuc)
  const marcas=new Map([...lexico.ocurrencias,...lexico.sintagmas].map(x=>[x.id,x]))
  const actual=en.find(m=>m.id===sel)||en.find(m=>m.recorte==='S22')||en[0]
  const m=id=>en.find(y=>y.id===id),n=index.get(nuc)
  elegido=n
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k==='G')
  left.replaceChildren()
  add(left,'small','II.1   /   47 manifestaciones   /   33 relaciones propuestas por Ágora')
  add(left,'h2','Manifestaciones y relaciones')
  const bar=add(left,'div','','links')
  for(const c of d.nucleos)btn(bar,c.codigo,()=>mostrarG(c.codigo),'grupoG').setAttribute('aria-pressed',c.codigo===nuc)
  add(left,'h3',nuc+' · '+n.titulo)
  add(left,'small',en.length+' manifestaciones · '+rel.length+' relaciones')
  btn(left,'Ver argumento',()=>abrir(n,actual.recorte),'destino')
  const select=add(left,'select');select.setAttribute('aria-label','Manifestación del núcleo')
  for(const x of en)add(select,'option',x.recorte+' · '+x.ancla+' — '+x.papel_local).value=x.id
  select.value=actual.id
  select.onchange=()=>mostrarG(nuc,select.value,true)
  const ficha=add(left,'div','','card')
  add(ficha,'small',actual.recorte+'   /   '+actual.proposicion+'   /   lectura '+actual.lectura)
  add(ficha,'h3',actual.papel_local)
  add(ficha,'strong',actual.ancla+' · '+marcas.get(actual.marca).glosa)
  add(ficha,'p',actual.determinacion)
  if(actual.recorte==='S22'&&actual.marca.startsWith('sint.')){
   const dos=details(ficha,'Las dos lecturas de ὁμοίων')
   for(const l of d.lecturas.filter(x=>x.proposicion==='P32')){
    add(dos,'strong',l.codigo+' · '+l.estado)
    add(dos,'p',l.formulacion)
   }
  }
  const aux={'EN.2.1.n03.proposito':['13.08','14.03','14.05'],'EN.2.1.n06.cualidad':['23.02'],'EN.2.1.n05.actividad':['22.02'],'EN.2.1.n06.actividad':['22.02']}[actual.id]
  if(aux){
   const bar=add(ficha,'div','','links')
   for(const id of aux){
    const x=marcas.get('oc.EN.2.1.'+id)
    btn(bar,'Leer '+x.forma,()=>leer('S'+id.slice(0,2),true,x))
   }
  }
  if(actual.justificacion_implicito)add(ficha,'p','Lectura contextual · '+actual.justificacion_implicito,'note')
  if(actual.lectura==='abierta')add(ficha,'p','El sentido permanece abierto.','note')
  const otros=ms.filter(x=>x.marca===actual.marca&&x.id!==actual.id)
  if(otros.length){
   add(ficha,'small','Misma ancla, otro papel. La evidencia se cuenta una sola vez.')
   for(const x of otros)btn(ficha,x.nucleo+' · '+x.papel_local,()=>mostrarG(x.nucleo,x.id),'destino compartida')
  }
  const coincidencias=ms.filter(x=>x.concepto===actual.concepto&&x.marca!==actual.marca)
  if(coincidencias.length){
   const grupo=details(ficha,'Otros usos de este concepto · '+coincidencias.length)
   for(const x of coincidencias)btn(grupo,x.nucleo+' · '+x.recorte+' · '+x.papel_local,()=>mostrarG(x.nucleo,x.id),'destino')
  }
  add(left,'h3','Relaciones de '+nuc)
  const toca=x=>[x.de,x.a].includes(actual.id)
  for(const x of [...rel.filter(toca),...rel.filter(x=>!toca(x))]){
   const a=m(x.de),b=m(x.a)
   const bloque=details(left,a.papel_local+' → '+x.rel.replaceAll('_',' ')+' → '+b.papel_local,toca(x))
   bloque.classList.add('relG')
   add(bloque,'small',x.familia+' · propuesta de Ágora')
   add(bloque,'p',x.justificacion)
   const par=add(bloque,'div','','links')
   for(const v of [a,b])btn(par,v.recorte+' · '+v.papel_local,()=>mostrarG(nuc,v.id,true),'extremoG').setAttribute('aria-pressed',v===actual)
   const pags=add(bloque,'div','','links')
   for(const p of x.proposiciones){
    const q=index.get(p)
    btn(pags,p+' / '+q.recorte,()=>leer(q.recorte,true)).title=q.formulacion
   }
  }
  leer(actual.recorte,false,marcas.get(actual.marca))
  left.scrollTop=main.scrollTop=0
  if(mover&&main.clientWidth<790)right.scrollIntoView({block:'start'})
 }
 if(semG)buttons.set('G',btn(nav,'Manifestaciones',()=>mostrarG(elegido?.codigo||'N05')))

 const cs=g?.conexionesII?.conexiones
 function entreLibros(inicial='C12',filtro=''){
  elegido=null
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k==='H2')
  left.replaceChildren()
  add(left,'small','ÁGORA   /   15 PÁRRAFOS DE I   /   10 RECORTES DE II.1')
  add(left,'h2','Conexiones entre libros')
  const atajos=add(left,'div','','links')
  const sel=add(left,'select')
  sel.setAttribute('aria-label','Recorrido de lectura')
  const temas={'Deseo y razón':['C04','C05','C11','C12'],'Política y educación':['C07','C08','C09','C16'],'Actividad y disposición':['C06','C10','C13'],'Naturaleza y felicidad':['C02','C03','C14']}
  for(const [k,t] of [['','Todas las conexiones'],...Object.keys(temas).map(k=>[k,k]),...d.nucleos.map(n=>[n.codigo,n.codigo+' · '+n.titulo]),...Array.from(new Set(cs.map(c=>c.tipo)),k=>[k,k])])add(sel,'option',t).value=k
  sel.value=filtro
  const opciones=add(left,'select')
  opciones.setAttribute('aria-label','Conexión entre I y II.1')
  const bar=add(left,'div','','links'),panel=add(left,'div')
  let items=[]
  function ver(id){
   panel.replaceChildren();bar.replaceChildren()
   const c=items.find(y=>y.codigo===id)||items[0]
   opciones.value=c.codigo
   const i=items.indexOf(c)
   btn(bar,'← Anterior',()=>ver(items[(i+items.length-1)%items.length].codigo)).disabled=items.length===1
   add(bar,'small',(i+1)+' de '+items.length)
   btn(bar,'Siguiente →',()=>ver(items[(i+1)%items.length].codigo)).disabled=items.length===1
   add(panel,'small',c.codigo+' · '+c.tipo+' · propuesta de Ágora')
   add(panel,'h2',c.titulo)
   const box=add(panel,'div','','card'),one=g.nodes.get(c.desde)?.props,an=g.nodes.get('conexion:'+c.id)?.props
   add(box,'strong','I.'+c.origen.capitulo+' · §'+c.desde.slice(8))
   add(box,'p',c.origen.gr,'greek').lang='grc'
   add(box,'p',c.lecturaI)
   if(one&&an){
    const par=details(box,'Leer el párrafo completo de I')
    add(par,'p',one.es,'quote')
    const p=add(par,'p','','greek')
    p.lang='grc';p.append(one.gr.slice(0,an.inicio));add(p,'mark',one.gr.slice(an.inicio,an.fin));p.append(one.gr.slice(an.fin))
   }
   add(panel,'strong','II.1 · '+c.recorte+' · '+c.nucleo+' · '+c.proposicion)
   add(panel,'p',c.lecturaII)
   add(panel,'p',c.limite,'note')
   const ap=add(panel,'div','','links')
   btn(ap,'Leer '+c.recorte,()=>leer(c.recorte,true))
   btn(ap,'Abrir '+c.nucleo,()=>abrir(index.get(c.nucleo),c.recorte))
   if(c.codigo==='C14')btn(ap,'H06 · Felicidad',()=>buttons.get('H').click())
   crucesF(panel,c.codigo)
   const compartidos=cs.filter(v=>v!==c&&(v.desde===c.desde||v.recorte===c.recorte))
   if(compartidos.length){
    add(panel,'small','Comparar con la misma fuente')
    for(const o of compartidos)btn(panel,o.codigo+' · '+o.titulo,()=>entreLibros(o.codigo),'destino')
   }
   const previo=details(panel,'Pregunta o formulación de M3.1a')
   add(previo,'p',c.justificacion)
   leer(c.recorte)
   left.scrollTop=main.scrollTop=0
  }
  function filtrar(id){
   items=cs.filter(x=>!sel.value||x.nucleo===sel.value||x.tipo===sel.value||temas[sel.value]?.includes(x.codigo))
   opciones.replaceChildren()
   for(const c of items)add(opciones,'option',c.codigo+' · I §'+c.desde.slice(8)+' → '+c.recorte+' · '+c.titulo).value=c.codigo
   ver(id)
  }
  for(const [id,t] of [['C12','Deseo'],['C09','Legislación'],['C13','Disposición'],['C14','Felicidad']])
   btn(atajos,t,()=>{sel.value='';filtrar(id)})
  sel.onchange=()=>filtrar()
  opciones.onchange=()=>ver(opciones.value)
  filtrar(inicial)
 }
 if(cs)buttons.set('H2',btn(nav,'I ↔ II.1',()=>entreLibros()))

 const fs=g?.fichasII?.fichas
 const nombreF=f=>g.nodes.get(f.key)?.props.titulo||f.titulo
 const crucesF=(host,c)=>{for(const f of fs||[])if(f.conexiones.includes(c))btn(host,'Ficha · '+nombreF(f),()=>verF(f.codigo),'destino')}
 function verF(id='F08',art){
  const f=fs.find(z=>z.codigo===id),p=g.nodes.get(f.key).props
  elegido=null
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k==='F')
  left.replaceChildren();right.replaceChildren()
  add(left,'small','Fichas entre libros   /   EN I y II.1')
  const selector=add(left,'select');selector.setAttribute('aria-label','Ficha de estudio')
  for(const uso of ['nueva','ampliación','referencia']){
   const grupo=add(selector,'optgroup');grupo.label=({nueva:'Nuevas',ampliación:'Ampliadas',referencia:'De referencia'})[uso]
   for(const v of fs.filter(z=>z.uso===uso))add(grupo,'option',v.codigo+' · '+nombreF(v)).value=v.codigo
  }
  selector.value=id;selector.onchange=()=>verF(selector.value)
  add(left,'h2',nombreF(f));add(left,'small',f.key+' · '+f.uso)
  for(const t of cierre?.notas||[])if(t.ficha===id)botonNota(left,t)
  if(f.pregunta)add(left,'p',f.pregunta,'quote')
  add(left,'p',f.respuesta||f.papel)
  if(p.interpretacion&&!f.respuesta)add(details(left,'Lectura del Libro I'),'p',p.interpretacion)
  if(f.articulaciones.length){
   add(left,'strong','Articulaciones de II.1')
   for(const t of f.articulaciones){
    const b=btn(left,t.letra+' · '+t.titulo,()=>verF(id,t.id),'fila')
    b.setAttribute('aria-pressed',t===(f.articulaciones.find(z=>z.id===art)||f.articulaciones[0]))
   }
  }
  const rutas=[...g.edges.values()].filter(e=>(e.from===f.key||e.to===f.key)&&['SUBFICHA','RELACION_EDITORIAL','ADAPTA'].includes(e.type))
  const origenes=rutas.filter(e=>e.to===f.key&&e.type==='SUBFICHA')
  if(origenes.length)add(left,'small','Se utiliza como subficha en '+origenes.length+' recorrido'+(origenes.length===1?'':'s'))
  if(rutas.length){
   const box=details(left,'Relaciones y funciones · '+rutas.length,true)
   for(const e of rutas){
    const sale=e.from===f.key,k=sale?e.to:e.from,v=fs.find(z=>z.key===k),n=g.nodes.get(k)?.props
    const papel=e.type==='SUBFICHA'?(sale?'Incluye':'Es subficha de'):e.type==='ADAPTA'?(sale?'Adapta':'Adaptada por'):(sale?'Remite a':'Remisión desde')
    const t=papel+' · '+(n?.titulo||k)
    if(v)btn(box,t,()=>verF(v.codigo),'destino');else add(box,'p',t)
    add(box,'small',[e.props.rol||e.props.nombre,e.props.justificacion||e.props.explicacion].filter(Boolean).join(' · '))
   }
  }
  if(f.nucleos.length){
   const box=details(left,'Núcleos y funciones · '+f.nucleos.length,true)
   for(const n of f.nucleos)btn(box,n.codigo+' · '+n.rol,()=>abrir(index.get(n.codigo)),'destino')
  }
  const conexiones=f.conexiones.map(k=>cs.find(c=>c.codigo===k))
  const rem=host=>{for(const c of conexiones)btn(host,c.codigo+' · '+c.titulo+(c.codigo==='C10'?' · Retomar en II.3':''),()=>entreLibros(c.codigo),'destino')}
  if(conexiones.length&&f.articulaciones.length)rem(details(left,'Conexiones con I · '+conexiones.length,true))
  if(f.preguntasI.length){
   const b=details(left,'Preguntas recuperadas de I · '+f.preguntasI.length)
   for(const q of f.preguntasI){
    const v=g.nodes.get('horizonte:'+q).props
    add(b,'strong',v.titulo_breve||q);add(b,'p',v.pregunta||v.titulo)
    if(v.limite)add(b,'small',v.limite)
   }
  }
  const t=f.articulaciones.find(x=>x.id===art)||f.articulaciones[0]
  if(t){
   add(right,'small','Ágora   /   '+f.codigo+' · '+t.letra)
   add(right,'h2',t.titulo);add(right,'p',t.limite,'note')
   const q=details(right,'Proposiciones y función en esta lectura · '+t.miembros.length,true)
   for(const m of t.miembros){
    const b=add(q,'div','','card'),z=index.get(m.codigo)
    add(b,'strong',m.codigo+' · '+m.rol);add(b,'p',z.formulacion)
    const pas=details(b,'Leer '+z.recorte+' en ambas lenguas')
    const v=refs[z.recorte];add(pas,'small',v.ref);add(pas,'p',v.gr,'greek').lang='grc';add(pas,'p',v.es,'quote')
    for(const o of fs)for(const y of o.articulaciones)if(y!==t&&y.miembros.some(w=>w.codigo===m.codigo))
     btn(pas,'También en '+o.codigo+' · '+y.titulo,()=>verF(o.codigo,y.id),'destino')
   }
   for(const z of t.contexto)ficha(right,index.get(z))
  }else{
   add(right,'small','Referencia del Libro I')
   add(right,'h2','Volver al pasaje')
   for(const c of conexiones){add(right,'p',c.lecturaI);add(right,'p',c.limite,'note')}
   rem(right)
  }
  left.scrollTop=right.scrollTop=main.scrollTop=0
 }
 if(fs)buttons.set('F',btn(nav,'Fichas',()=>verF()))
 function botonNota(p,t){
  const n=g.notasII.find(x=>x.id===t.id)
  btn(p,'Nota lateral · '+n.titulo,()=>investigar(t.id),'destino')
 }
 function investigar(id='inicio',filtro='',mover=false){
  elegido=null
  const rutas=cierre.rutas,eje=k=>cierre.ejes.find(e=>e.id===k)
  const foco=eje(id),nota=cierre.notas.find(t=>t.id===id)
  const ruta=foco?rutas.find(t=>t.ejes[0]===id):rutas.find(t=>t.codigo===id)
  if(foco)filtro=id
  if(ruta&&!filtro)filtro=ruta.ejes[0]
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k==='J')
  left.replaceChildren();right.replaceChildren()
  add(left,'small','II.1   /   Cuaderno de investigación')
  add(left,'h2','Notas y preguntas abiertas')
  const bar=add(left,'div','','links')
  for(const [k,t] of [['inicio','Balance'],['todas','Las 12 preguntas'],['paso','Hacia II.2']])
   btn(bar,t,()=>investigar(k)).setAttribute('aria-pressed',k===id||k===filtro)
  const sel=add(left,'select');sel.setAttribute('aria-label','Eje de investigación')
  add(sel,'option','Todos los ejes').value='todas'
  for(const e of cierre.ejes)add(sel,'option',e.titulo).value=e.id
  sel.value=eje(filtro)?filtro:'todas'
  sel.onchange=()=>investigar(sel.value)
  if(eje(filtro))add(left,'p',eje(filtro).pregunta,'quote')
  if(id==='inicio'||nota){
   for(const t of cierre.notas)botonNota(left,t)
  }
  if(!filtro)filtro=id==='inicio'||id==='paso'?'paso':'todas'
  const lista=rutas.filter(t=>filtro==='todas'||(filtro==='paso'?t.siguiente:t.ejes.includes(filtro)))
  add(left,'h3',filtro==='paso'?'Para retomar en II.2':'Interrogantes · '+lista.length)
  for(const t of lista){
   const q=index.get(t.codigo)
   const b=btn(left,q.codigo+' · '+q.titulo,()=>investigar(q.codigo,filtro,true),'fila')
   b.setAttribute('aria-pressed',t===ruta)
   add(b,'small',filtro==='paso'?q.pregunta:eje(t.ejes[0]).titulo+(eje(filtro)&&t.ejes[0]!==filtro?' · cruce':''))
  }
  if(id==='inicio'){
   add(right,'small','Ágora   /   Balance editorial')
   add(right,'h2','De la actividad a la disposición')
   add(right,'p','¿Qué hacemos al actuar de cierta manera y qué llegamos a ser al hacerlo?','quote')
   add(right,'p','En S22, las disposiciones se generan a partir de actividades semejantes. S24 vuelve la atención hacia las diferencias entre las actividades. ¿Qué semejanza importa?')
   btn(right,'Leer S22 y S24 en N05',()=>abrir(index.get('N05'),'S22'),'destino')
   btn(right,'F09 · Comparar las dos lecturas de ὁμοίων',()=>verF('F09',fs.find(f=>f.codigo==='F09').articulaciones[1].id),'destino')
   add(right,'h3','Qué queda abierto')
   add(right,'p','Las 12 preguntas siguen abiertas. Los tres ejes permiten recorrerlas desde problemas distintos. Cinco preguntas admiten un segundo recorrido.')
   btn(right,'Q11 · La unidad del capítulo y la felicidad',()=>investigar('Q11'),'destino')
   const inv=details(right,'Cobertura de esta edición',true)
   for(const linea of [
    '4 párrafos · 6 momentos · 25 recortes bilingües',
    '6 núcleos · 35 paráfrasis · 4 premisas reconstruidas · 19 nexos',
    '138 ocurrencias · 10 sintagmas · 13 lecturas abiertas',
    '47 manifestaciones, 4 abiertas · 33 relaciones contextuales',
    '22 evidencias · 27 usos · 16 conexiones con el Libro I',
    '9 fichas en este recorrido · 2 notas aprobadas'
   ])add(inv,'p',linea)
   add(inv,'p','S06, S11 y S18 intervienen en el argumento sin constituir evidencias independientes. Los tres tratamientos incipientes se retomarán al avanzar en la obra.','note')
   if(g.referencia)add(inv,'small','Vista autónoma de la edición. Para verificar la instalación usá --app.')
  }else if(nota){
   const n=g.notasII.find(n=>n.id===nota.id)
   add(right,'small','Ágora · '+n.tipo+' · '+n.bekker)
   add(right,'h2',n.titulo)
   add(right,'p',n.ancla,'greek').lang='grc'
   for(const z of n.texto.split(/\n\n+/))add(right,'p',z)
   btn(right,'Leer '+nota.recorte+' · '+n.ref,()=>abrir(index.get(nota.nucleo),nota.recorte),'destino')
   btn(right,'Ficha · '+nombreF(fs.find(f=>f.codigo===nota.ficha)),()=>verF(nota.ficha),'destino')
   for(const k of nota.preguntas)btn(right,k+' · '+index.get(k).titulo,()=>investigar(k),'fila')
  }else{
   const t=ruta||lista[0],q=index.get(t.codigo)
   add(right,'small','Ágora · '+q.codigo+' · pregunta abierta')
   add(right,'h2',q.titulo);add(right,'p',q.pregunta,'quote')
   add(right,'p',t.criterio,'note');add(right,'strong','Retomar en '+t.retomar)
   const f=fs.find(x=>x.codigo===t.ficha),art=f.articulaciones.find(x=>x.letra===t.letra)
   btn(right,f.codigo+' · '+art.letra+' · '+art.titulo,()=>verF(f.codigo,art.id),'destino')
   if(t.hipotesis)btn(right,'H06 · Hipótesis de Ágora',()=>buttons.get('H').click(),'destino')
   for(const x of cierre.notas)if(x.preguntas.includes(q.codigo))botonNota(right,x)
   add(right,'h3','Volver al argumento')
   for(const k of q.nucleos)btn(right,k+' · '+index.get(k).titulo,()=>abrir(index.get(k)),'fila')
   for(const k of q.recortes){
    const r=refs[k],pas=details(right,k+' · '+r.titulo)
    add(pas,'small',r.ref);add(pas,'p',r.gr,'greek').lang='grc';add(pas,'p',r.es,'quote')
    const n=d.nucleos.find(n=>n.recortes.includes(k)&&q.nucleos.includes(n.codigo))||d.nucleos.find(n=>n.recortes.includes(k))
    btn(pas,'Explorar '+k,()=>abrir(n,k))
   }
   t.ejes.forEach((k,i)=>btn(right,(i?'Cruce · ':'Eje principal · ')+eje(k).titulo,()=>investigar(q.codigo,k),'destino'))
  }
  left.scrollTop=right.scrollTop=main.scrollTop=0
  if(main.clientWidth<790&&(mover||nota||ruta))right.scrollIntoView({block:'start'})
 }
 if(cierre)buttons.set('J',btn(nav,'Notas y ejes',()=>investigar()))
 if(cierre&&inicioFicha&&!inicioFicha.startsWith('F'))investigar(inicioFicha)
 else if(inicioFicha&&fs)verF(inicioFicha)

 else abrir(d.nucleos[0])
}
export function botonArgumentos(host,lectura,signal){
 const doc=host.ownerDocument,b=doc.createElement('button'),nota=doc.createElement('span')
 b.textContent='II.1 · Explorar los seis núcleos';b.type='button';b.className='btn';b.style.margin='6px 16px'
 nota.setAttribute('role','status');host.append(b,nota)
 let modal
 const iniciar=async codigo=>{
  if(b.disabled||signal.aborted)return
  b.disabled=true;nota.textContent='Verificando edición…'
  try{
   await lectura.verificar()
   if(signal.aborted)return
   const {graph:g}=lectura
   const cortes=g.estructuraII.recortes.map(r=>g.nodes.get('subunidad:'+r.id).props)
   modal=doc.createElement('dialog')
   modal.setAttribute('aria-label','Argumentos de II.1')
   modal.style.cssText='width:96vw;height:93vh;max-width:1440px;max-height:96vh;padding:0;border:0;border-radius:12px;overflow:hidden;margin:auto;box-shadow:0 10px 60px #132a2880'
   const el=doc.createElement('div');modal.append(el);doc.body.append(modal)
   modal.onclose=()=>{modal.remove();b.focus()}
   montarII(el,g.argumentosII,cortes,()=>modal.close(),g.lexicoII,g,codigo)
   modal.showModal();nota.textContent=''
  }catch(e){modal?.remove();nota.textContent=e.message}
  finally{b.disabled=false}
 }
 b.onclick=()=>iniciar()
 signal.addEventListener('abort',()=>modal?.remove(),{once:true})
 return iniciar
}
