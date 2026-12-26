import {planosFedro} from './plano.mjs'
export function abrirPlanoFedro(el,data,fuente,esc,mem,signal){
 if(signal?.aborted||el.querySelector('.mapa26'))return
 const planos=planosFedro(redFedro(),fichasFedro,data.pilot.horizontes_abiertos)
 const dlg=document.createElement('dialog')
 dlg.className='mapa26'
 dlg.setAttribute('aria-label','Diagrama del paseo De obedecer a decidir')
 const oscuro=(getComputedStyle(el).color.match(/\d+/g)||[]).slice(0,3).reduce((a,v)=>a+Number(v),0)>425
 if(oscuro)dlg.classList.add('m26noche')
 const $=sel=>dlg.querySelector(sel)
 const colores=oscuro?['#92a6ae','#7ddcc2','#ffbc80','#acb8ff','#f49fbb']:['#73868a','#0b7467','#a65118','#56569d','#9d355d']
 const accion=(k,t)=>'<button type="button" data-mapa="'+k+'">'+esc(t)+'</button>'
 dlg.innerHTML=`<style>
 .ci26 dialog.mapa26{--fondo:#fbfaf6;--tinta:#202d30;--suave:#55666a;--borde:#d4d9d6;--mar:#0e685e;--base:#f1f1e9;background:var(--fondo);color:var(--tinta);width:min(1470px,96vw);height:min(980px,95dvh);max-height:97dvh;max-width:99vw;border:1px solid var(--borde);border-radius:16px;padding:0;margin:auto;overflow:auto;overscroll-behavior:contain;font:15px/1.5 system-ui,sans-serif;box-shadow:0 18px 80px #0004;container:mapa / inline-size}
 .ci26 dialog.mapa26.m26noche{--fondo:#172329;--base:#203138;--tinta:#f1f2ec;--suave:#bdcacc;--borde:#405257;--mar:#91e2cd}
 .ci26 .mapa26::backdrop{background:#121e26aa}
 .mapa26 *{box-sizing:border-box}
 .mapa26 .mbarra{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
 .mapa26 .mcab{position:sticky;top:0;background:var(--fondo);padding:12px 18px;border-bottom:1px solid var(--borde);z-index:2}
 .mapa26 .mcab strong{font:bold 22px Georgia,serif;margin-right:auto}
 .ci26 .mapa26 button,.ci26 .mapa26 select{color:inherit;background:var(--fondo);font:inherit;font-size:14px;line-height:1.3;border:1px solid var(--borde);border-radius:7px;margin:0;padding:8px 11px;min-height:36px;min-width:0;max-width:100%;width:auto;box-shadow:none}
 .ci26 .mapa26 button:hover,.ci26 .mapa26 button[aria-pressed=true]{background:var(--mar);color:var(--fondo)}
 .ci26 .mapa26 button[data-p]{border-color:var(--tono);color:var(--tono);font-weight:600}
 .ci26 .mapa26 button[data-p]:is(:hover,[aria-pressed=true]){background:var(--tono);color:var(--fondo)}
 .mapa26 .marea{padding:14px 18px}
 .mapa26 .mmodos{margin-bottom:12px}
 .mapa26 .mcols{display:grid;grid-template-columns:minmax(0,1fr) clamp(310px,27%,390px);gap:18px}
 .mapa26 .mvisor{min-width:0}
 .mapa26 .mfig{position:relative;border-radius:12px;background-color:var(--base);background-image:radial-gradient(var(--borde) .8px,transparent .9px);background-size:17px 17px;overflow:auto;overscroll-behavior:contain}
 .mapa26 .mfig svg{width:100%;height:auto;display:block;user-select:none;min-width:730px;max-width:none}
 .mapa26 .mfig [data-n]{cursor:grab;touch-action:none}
 .mapa26 .mfig [data-n]:active{cursor:grabbing}
 .mapa26 .mfig [data-a]{cursor:pointer}
 .mapa26 .mfig [role=button]:focus{outline:none}
 .mapa26 .mfig [role=button]:is(:focus-visible,:hover) .marco26{stroke-width:3.5}
 .mapa26 .mfig [data-a]:is(:hover,:focus-visible) .linea26{stroke-width:5}
 .mapa26 .mpie{margin-top:9px;color:var(--suave);font-size:13px}
 .mapa26 .mpie span{margin-right:auto}
 .mapa26 .mficha{border-left:1px solid var(--borde);padding:0 0 0 18px;min-width:0}
 .mapa26 .mficha select{flex:1}
 .mapa26 .mficha h3{font:bold 25px/1.17 Georgia,serif;margin:8px 0;color:var(--tinta)}
 .mapa26 .mficha p{margin:12px 0}
 .mapa26 .mficha .msub{font:19px Georgia,serif;color:var(--mar)}
 .mapa26 .mficha small,.mapa26 .mpreg small{display:block;color:var(--suave);font-size:12px;font-weight:650;letter-spacing:.055em;text-transform:uppercase;margin-top:15px}
 .mapa26 .mcita{border-left:3px solid var(--mar);padding:5px 0 5px 13px;color:var(--mar);font:19px/1.34 Georgia,serif}
 .mapa26 .mpreg{margin-bottom:12px;color:var(--suave)}
 .mapa26 .mpreg small{margin:0 0 4px}
 .mapa26 .mfuentes details{margin:8px 0;padding:12px}
 .mapa26 .mfuentes summary{font-weight:600}
 .mapa26 .mfuentes .lectura26b{font-family:Georgia,serif}
 @container mapa (min-width:1091px){
 .mapa26 .mfig svg{max-width:max(730px,calc(146dvh - 360px));margin:auto}
 }
 @container mapa (max-width:1090px){
 .mapa26 .mcols{grid-template-columns:1fr;gap:12px}
 .mapa26 .mficha{border:0;padding:0}
 .mapa26 .mfig{max-height:52dvh}
 .mapa26 .mfig svg{min-width:660px;max-width:820px;margin:auto}
 }
 @container mapa (max-width:620px){
 .mapa26 .marea,.mapa26 .mcab{padding:9px}
 .mapa26 .mcab strong{font-size:18px}
 .ci26 .mapa26 button[data-p]{font-size:13px;padding:6px 8px}
 .mapa26 .mfig svg{min-width:0;max-width:425px}
 .mapa26 .mfig{max-height:43dvh}
 .mapa26 .mpie span{display:none}
 .mapa26 .mmodos{max-height:98px;overflow:auto}
 }
 </style>
 <div class="mbarra mcab"><strong>De obedecer a decidir</strong>${accion('salir','Cerrar ×')}</div>
 <div class="marea">
 <div class="mbarra mmodos" role="group" aria-label="Escenas y circuitos">${planos.map((p,i)=>'<button type="button" style="--tono:'+(i?colores[i]:'var(--mar)')+'" data-p="'+i+'">'+(i?i+' · '+esc(p.titulo):'El paseo')+'</button>').join('')}</div>
 <div class="mcols"><div class="mvisor">
 <div class="mpreg"></div>
 <div class="mfig"></div>
 <div class="mbarra mpie"><span>Elegí una escena o una flecha. Podés arrastrar los nodos.</span>${accion('reset','Restablecer')}${accion('svg','Guardar SVG')}</div>
 </div>
 <div class="mficha"><div class="mbarra">${accion('ant','←')}<select aria-label="Elegir una ficha"></select>${accion('sig','→')}</div><div class="minfo" aria-live="polite"></div></div></div>
 <div class="mfuentes"></div></div>`
 el.querySelector('.ci26').append(dlg)
 const fig=$('.mfig'),menu=$('select')
 $('[data-mapa=ant]').ariaLabel='Ficha anterior'
 $('[data-mapa=sig]').ariaLabel='Ficha siguiente'
 let idx=mem.idx||0,p,lista,puntos,clave,alto,ancho,mini,arrastre,svg
 const dos=n=>String(n).padStart(2,'0')
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 const titulo=k=>p.nodos.find(n=>n.id===k).titulo
 function inicio(j,reiniciar=false){
  idx=mem.idx=j;p=planos[j];mini=dlg.clientWidth<=620
  arrastre=null
  clave=(mini?'m':'a')+j
  const cant=p.nodos.length
  ancho=mini?380:910;alto=mini?cant*136+28:j?480:590
  const lugares=j===0?[[174,100],[458,100],[742,100],[742,260],[458,260],[174,260],[174,420],[458,420],[742,420]]:
   cant===2?[[245,240],[665,240]]:cant===4?[[229,112],[681,112],[681,365],[229,365]]:
   [[165,112],[455,112],[745,112],[745,365],[455,365],[165,365]]
  if(reiniciar||!mem[clave])mem[clave]=Object.fromEntries(p.nodos.map((n,k)=>[n.id,mini?[172,82+k*136]:lugares[k]]))
  puntos=mem[clave]
  lista=p.nodos.flatMap((n,k)=>[n,p.enlaces[k]]).filter(Boolean).concat(p.enlaces.slice(cant))
  menu.innerHTML=lista.map(o=>'<option value="'+o.id+'">'+esc((o.de?'→ ':'')+o.titulo)+'</option>').join('')
  dlg.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.p===j)))
  $('.mpreg').innerHTML='<small>'+(j?'Circuito '+j+' · '+esc(p.pregunta):'El paseo de un vistazo · Hipótesis de formación')+'</small>'+esc(p.escena)
  const defs=colores.map((color,i)=>'<marker id="mflecha'+i+'" markerWidth="11" markerHeight="11" refX="10" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path fill="'+color+'" d="M0 0L11 5L0 10L2 5Z"/></marker>').join('')
  const arcos=p.enlaces.map(e=>'<g role="button" tabindex="0" aria-label="'+esc(e.titulo)+'" data-a="'+e.id+'"><title>'+esc(e.titulo)+'</title><path class="linea26" fill="none"/><path fill="none" stroke="transparent" stroke-width="23"/><g class="meta26"></g></g>').join('')
  const nodos=p.nodos.map((n,k)=>`<g data-n="${n.id}" role="button" tabindex="0" aria-label="${esc(n.titulo)}"><rect class="marco26" x="-111" y="-46" width="222" height="92" rx="11"/><text text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" y="-23" font-weight="600">${dos(k+1)}${j?'':'   ·   §'+n.refs[0]}</text><text y="5" text-anchor="middle" font-family="Georgia,serif" font-size="19" font-weight="bold">${esc(n.titulo)}</text><text y="29" text-anchor="middle" font-family="Georgia,serif" font-size="16">${esc(n.sub)}</text></g>`).join('')
  fig.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${esc(p.titulo)}" viewBox="0 0 ${ancho} ${alto}"><defs>${defs}</defs>${arcos}${nodos}</svg>`
  svg=fig.querySelector('svg')
  fig.scrollTop=0;fig.scrollLeft=0
  elegir(reiniciar?p.nodos[0].id:mem['sel'+j]||p.nodos[0].id)
 }
 const tono=k=>getComputedStyle(dlg).getPropertyValue('--'+k).trim()
 function extremo(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(Math.abs(dx)/114,Math.abs(dy)/49,.0001)
  return [a[0]+dx/t,a[1]+dy/t]
 }
 function linea(e){
  const a=puntos[e.de],b=puntos[e.a],[x,y]=a,[u,v]=b
  if(e.retorno){
   if(mini){
    const r=!idx&&e.circuito===4?21:(!idx&&e.circuito===2?355:332)
    const y1=y,y2=v
    return 'M'+extremo(a,[r,y1])+' H'+r+' V'+y2+' L'+extremo(b,[r,y2])
   }
   if(!idx&&e.circuito===4)return 'M'+extremo(a,[x,559])+' V539 Q'+x+' 559 '+(x-20)+' 559 H49 Q29 559 29 539 V'+(v+20)+' Q29 '+v+' 49 '+v+' L'+extremo(b,[29,v])
   if(!idx||p.nodos.length===2){
    const h=idx?410:[0,23,180,503][e.circuito]
    const dx=Math.sign(u-x)*Math.min(19,Math.abs(u-x)/2)
    return 'M'+extremo(a,[x,h])+' V'+(h+Math.sign(y-h)*18)+' Q'+x+' '+h+' '+(x+dx)+' '+h+' H'+(u-dx)+' Q'+u+' '+h+' '+u+' '+(h+Math.sign(v-h)*18)+' L'+extremo(b,[u,h])
   }
  }
  if(!mini&&e.id==='a2'&&Math.abs(x-u)<115&&y<v-100)return 'M'+[x+63,y+49]+' L'+[u+63,v-49]
  return 'M'+extremo(a,b)+' L'+extremo(b,a)
 }
 function dibujar(){
  const papel=tono('fondo'),mar=idx?colores[idx]:tono('mar'),tinta=tono('tinta'),sel=menu.value
  p.nodos.forEach(n=>{
   const t=$('[data-n="'+n.id+'"]'),foco=n.id===sel,rect=t.firstElementChild
   t.setAttribute('transform','translate('+puntos[n.id]+')')
   t.setAttribute('aria-pressed',String(foco))
   t.setAttribute('fill',foco?papel:tinta)
   rect.setAttribute('stroke',foco?mar:colores[idx])
   rect.setAttribute('fill',foco?mar:papel)
   rect.setAttribute('stroke-width',foco?3:1.5)
  })
  p.enlaces.forEach((e,i)=>{
   const t=$('[data-a="'+e.id+'"]'),foco=e.id===sel,c=e.circuito||0,color=colores[c],d=linea(e)
   t.setAttribute('aria-pressed',String(foco))
   const [,trazo,hit,meta]=t.children
   trazo.setAttribute('d',d);hit.setAttribute('d',d)
   trazo.setAttribute('stroke',color);trazo.setAttribute('stroke-linejoin','round')
   trazo.setAttribute('stroke-width',foco?5:e.retorno?3.2:2.3)
   trazo.setAttribute('marker-end','url(#mflecha'+c+')')
   const m=trazo.getPointAtLength(trazo.getTotalLength()/2)
   let x=m.x,y=m.y,txt=''
   if(e.retorno&&!mini){
    txt=(idx?'↺ ':c+' · ')+e.retorno
    if(!idx&&c===4){x=410;y=559}
    if(idx&&p.nodos.length>2)txt='↺'
   }
   if(mini&&e.retorno)txt=idx?'↺':String(c)
   if(idx&&!e.retorno)txt=String(i+1)
   const w=txt.length>2?162:txt?28:16,h=txt?28:16
   meta.setAttribute('transform','translate('+clamp(x,w/2+2,ancho-w/2-2)+' '+clamp(y,h/2+2,alto-h/2-2)+')')
   meta.innerHTML=`<rect class="marco26" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}" fill="${foco||e.retorno?color:papel}" stroke="${color}" stroke-width="2"/>`+(txt?`<text y="5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="${foco||e.retorno?papel:color}">${esc(txt)}</text>`:'')
  })
 }
 function elegir(id){
  const o=lista.find(n=>n.id===id)
  menu.value=mem['sel'+idx]=id
  dibujar()
  const nombre=o.de?titulo(o.de)+' → '+titulo(o.a):o.sub
  const tipo=o.de?(idx?o.sub:o.retorno?'Vuelta '+o.circuito+' · Lectura nuestra':'Entre escenas'):idx?'Concepto':'Escena '+(p.nodos.indexOf(o)+1)+' · Ejemplo nuestro'
  const extra=!idx&&o.retorno?accion('abrir','Explorar este circuito ↗'):idx?accion('volver','← Ver la vuelta en el paseo'):''
  $('.minfo').innerHTML=`<small>${esc(tipo)}</small><h3>${esc(o.titulo)}</h3><div class="msub">${esc(nombre)}</div><p>${esc(o.texto)}</p><p class="mcita">${esc(o.pregunta)}</p><div class="mbarra">${extra}${accion('leer','Leer en paralelo ↓')}</div><small>${esc(o.referencia||'EN I · '+o.refs.map(n=>'§'+n).join(' · '))}</small>`
  $('.mfuentes').innerHTML=o.refs.map(fuente).join('')+accion('arriba','↑ Volver al diagrama')
 }
 function seleccionar(t){
  const id=t.dataset.n||t.dataset.a
  if(id)elegir(id)
 }
 function coordenadas(e){
  const m=svg.getScreenCTM().inverse()
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)
 }
 function mover(id,x,y){
  const a=clamp(x,mini?147:155,ancho-(mini?184:120)),b=clamp(y,mini?56:76,alto-(mini?56:90))
  if(Object.keys(puntos).some(k=>k!==id&&Math.abs(puntos[k][0]-a)<232&&Math.abs(puntos[k][1]-b)<103))return
  puntos[id]=[a,b];dibujar()
 }
 let desplazado=false
 fig.onpointerdown=e=>{
  desplazado=false
  const n=e.target.closest('[data-n]')
  if(!n||e.button!==0||!e.isPrimary)return
  const id=n.dataset.n,m=coordenadas(e)
  arrastre={id,x0:e.clientX,y0:e.clientY,ptr:e.pointerId,x:m.x-puntos[id][0],y:m.y-puntos[id][1]}
  n.setPointerCapture(e.pointerId)
 }
 fig.onpointermove=e=>{
  if(!arrastre||e.pointerId!==arrastre.ptr)return
  if(Math.hypot(e.clientX-arrastre.x0,e.clientY-arrastre.y0)>4)desplazado=true
  const m=coordenadas(e)
  mover(arrastre.id,m.x-arrastre.x,m.y-arrastre.y)
 }
 fig.onlostpointercapture=fig.onpointercancel=fig.onpointerup=()=>{arrastre=null}
 fig.onkeydown=e=>{
  const t=e.target.closest('[data-n],[data-a]')
  if(!t)return
  if(e.key==='Enter'||e.key===' '){e.preventDefault();seleccionar(t);return}
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(t.dataset.n&&v){
   e.preventDefault()
   const [x,y]=puntos[t.dataset.n]
   mover(t.dataset.n,x+v[0]*8,y+v[1]*8)
  }
 }
 function guardar(){
  const copia=svg.cloneNode(true)
  copia.setAttribute('width',ancho);copia.setAttribute('height',alto)
  copia.insertAdjacentHTML('afterbegin','<title>De obedecer a decidir · '+esc(p.titulo)+'</title><rect width="100%" height="100%" fill="'+tono('base')+'"/>')
  copia.querySelectorAll('[role=button]').forEach(n=>{for(const k of ['role','tabindex','aria-pressed'])n.removeAttribute(k)})
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)],{type:'image/svg+xml;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='Fedro-'+(idx?'circuito-'+idx:'paseo')+'.svg'
  dlg.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function ubicar(){
  const t=$('[data-n="'+menu.value+'"]')||$('[data-a="'+menu.value+'"] .meta26')
  const a=t.getBoundingClientRect(),b=fig.getBoundingClientRect()
  if(a.top<b.top||a.bottom>b.bottom)fig.scrollTop+=a.top-b.top+(a.height-b.height)/2
  if(a.left<b.left||a.right>b.right)fig.scrollLeft+=a.left-b.left+(a.width-b.width)/2
 }
 menu.onchange=()=>{elegir(menu.value);ubicar()}
 dlg.onclick=e=>{
  const t=e.target.closest('[data-n],[data-a],[data-mapa],[data-p]')
  if(!t)return
  if(t.dataset.p!=null){inicio(+t.dataset.p);ubicar();return}
  const k=t.dataset.mapa
  if(!k){seleccionar(t);if(mini&&(!t.dataset.n||!desplazado))dlg.scrollTop+=$('.mficha').getBoundingClientRect().top-dlg.getBoundingClientRect().top-dlg.clientHeight*.48;return}
  if(k==='salir')return cerrar()
  if(k==='reset')return inicio(idx,true)
  if(k==='svg')return guardar()
  if(k==='ant'||k==='sig'){elegir(lista[(menu.selectedIndex+lista.length+(k==='sig'?1:-1))%lista.length].id);ubicar()}
  if(k==='abrir'||k==='volver'){
   if(k==='volver'){mem.sel0='v'+(idx-1);inicio(0)}else inicio(lista[menu.selectedIndex].circuito)
   dlg.scrollTop=0;ubicar();menu.focus({preventScroll:true})
  }
  if(k==='leer'){
   const d=$('.mfuentes details');d.open=true;d.scrollIntoView({block:'start'});dlg.scrollTop-=$('.mcab').offsetHeight
  }
  if(k==='arriba')dlg.scrollTop=0
 }
 const observer=new ResizeObserver(()=>{if(dlg.open&&mini!==(dlg.clientWidth<=620)){inicio(idx);ubicar()}})
 function cerrar(){
  observer.disconnect();signal?.removeEventListener('abort',cerrar)
  dlg.close();dlg.remove()
 }
 signal?.addEventListener('abort',cerrar,{once:true})
 dlg.oncancel=e=>{e.preventDefault();cerrar()}
 dlg.showModal();inicio(idx);ubicar();observer.observe(dlg)
}
