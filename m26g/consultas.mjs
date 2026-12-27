import {repasoFedro,vueltaFedro,contextoFedro,consultaFedro,perfilesFedro} from './contenido.mjs'
export function estadoConsultaFedro(data){
 return {paso:0,eleccion:null,turnos:[],preguntas:repasoFedro.map(g=>g.fichas[Math.floor(Math.random()*g.fichas.length)]),contexto:contextoFedro(data.check.paragraphs),perfiles:[],perfil:'',borrador:'',error:'',fin:'',cupo:null,pendiente:null,ocupado:false}
}
export function abrirConsultaFedro(el,data,fuente,esc,s,signal,actualizarCupo){
 if(signal?.aborted||el.querySelector('.fedroIA'))return
 const d=document.createElement('dialog')
 d.className='fedroIA'
 d.setAttribute('aria-labelledby','ia-titulo')
 const $=k=>d.querySelector(k)
 const boton=(k,t,principal=false)=>'<button type="button" data-ia="'+k+'"'+(principal?' class="ia-principal"':'')+'>'+esc(t)+'</button>'
 if((getComputedStyle(el).color.match(/\d+/g)||[]).slice(0,3).reduce((a,b)=>a+Number(b),0)>425)d.classList.add('ia-noche')
 d.innerHTML=`<style>
 .ci26 dialog.fedroIA{--pap:#fcfaf6;--tin:#203031;--mut:#556862;--ver:#10685d;--b:#cdd8d3;--agua:#e7f1eb;--err:#943815;max-width:96vw;width:790px;max-height:92dvh;padding:0;margin:auto;overflow:auto;overscroll-behavior:contain;background:var(--pap);color:var(--tin);border-radius:16px;border:1px solid var(--b);font:16px/1.53 system-ui,sans-serif;box-shadow:0 14px 60px #0004}
 .ci26 dialog.fedroIA.ia-noche{--pap:#172329;--tin:#f5f3eb;--mut:#c2cfc9;--ver:#8cdecd;--b:#405358;--agua:#243c3b;--err:#ffb788}
 .ci26 .fedroIA::backdrop{background:#14222caa}
 .fedroIA *{box-sizing:border-box}
 .fedroIA .ia-bar{display:flex;flex-wrap:wrap;align-items:center;gap:9px}
 .fedroIA .ia-top{position:sticky;top:0;padding:14px 20px;background:var(--pap);border-bottom:1px solid var(--b);z-index:2}
 .fedroIA .ia-top div{margin-right:auto}
 .fedroIA .ia-top h2{font:bold 24px Georgia,serif;color:inherit;margin:0}
 .fedroIA .ia-body{padding:18px clamp(14px,3vw,30px) 24px}
 .fedroIA .ia-body h3{font:bold 23px/1.26 Georgia,serif;color:inherit;margin:10px 0 16px}
 .fedroIA .ia-body p{margin:9px 0}
 .fedroIA .ia-note,.fedroIA small{font:14px/1.48 system-ui,sans-serif;color:var(--mut)}
 .fedroIA .ia-progress{display:flex;gap:6px;margin-bottom:13px}
 .fedroIA .ia-progress i{height:5px;border-radius:4px;flex:1;background:var(--b)}
 .fedroIA .ia-progress i.ok{background:var(--ver)}
 .ci26 .fedroIA :is(button,select,textarea){border:1px solid var(--b);border-radius:9px;padding:9px 13px;min-height:40px;height:auto;white-space:normal;max-width:100%;background:var(--pap);color:inherit;font:inherit;line-height:1.4;margin:0;box-shadow:none}
 .ci26 .fedroIA button{font-size:15px;width:auto}
 .ci26 .fedroIA button.ia-principal{background:var(--ver);color:var(--pap);font-weight:600}
 .ci26 .fedroIA button:disabled{opacity:.65;cursor:default}
 .ci26 .fedroIA button:enabled:hover{border-color:var(--ver);text-decoration:underline}
 .ci26 .fedroIA button[data-op]{display:block;text-align:left;width:100%;padding:13px;margin-bottom:9px}
 .ci26 .fedroIA button[aria-pressed=true]{color:var(--ver);background:var(--agua);border-color:currentColor;opacity:1}
 .ci26 .fedroIA .ia-mal,.ci26 .fedroIA [role=alert]{color:var(--err)}
 .fedroIA .ia-bien{color:var(--ver)}
 .fedroIA .ia-mensaje{padding:13px 16px;margin:12px 0;background:var(--agua);border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere}
 .fedroIA .ia-respuesta{margin:10px 0 20px;overflow-wrap:anywhere;white-space:pre-wrap}
 .fedroIA .ia-respuesta p{white-space:normal}.fedroIA .ia-respuesta pre{white-space:pre-wrap}
 .ci26 .fedroIA textarea{white-space:pre-wrap;display:block;width:100%;min-height:90px;margin:8px 0;resize:vertical}
 .ci26 .fedroIA details{margin:14px 0;padding:12px}
 .fedroIA [data-ia=enviar]{margin-left:auto}
 </style><div class="ia-bar ia-top"><div><small>De obedecer a decidir</small><h2 id="ia-titulo">Consultas IA</h2></div>${boton('cerrar','Cerrar ×')}</div><div class="ia-body"></div>`
 el.querySelector('.ci26').append(d)
 const cuerpo=$('.ia-body')
 function cerrar(){
  signal?.removeEventListener('abort',cerrar)
  d.close();d.remove()
 }
 signal?.addEventListener('abort',cerrar,{once:true})
 d.oncancel=e=>{e.preventDefault();cerrar()}
 function repaso(){
  const f=fichasFedro[s.preguntas[s.paso]], [q,bien,...ops]=f.quiz
  const elegido=s.eleccion,acierto=elegido===bien
  cuerpo.innerHTML=`<div class="ia-progress" aria-hidden="true">${repasoFedro.map((_,i)=>'<i class="'+(i<s.paso+Number(acierto)?'ok':'')+'"></i>').join('')}</div>
   <small>Repaso · ${s.paso+1} de 3 · ${esc(repasoFedro[s.paso].tema)}</small>
   <h3 tabindex="-1">${esc(q)}</h3>
   ${ops.map(([t],i)=>'<button type="button" data-op="'+i+'" aria-pressed="'+(i===elegido)+'" '+(acierto?'disabled':'')+'>'+esc(t)+'</button>').join('')}
   <div role="status">${elegido===null?'<p class="ia-note">Acertá las tres preguntas para abrir un diálogo de tres turnos. Podés volver a intentar. El repaso no consume cupo.</p>':'<p class="'+(acierto?'ia-bien':'ia-mal')+'"><strong>'+(acierto?'Correcto. ':'Revisá tu respuesta. ')+'</strong>'+esc(ops[elegido][1])+'</p>'}</div>
   ${acierto?boton('seguir',s.paso===2?'Elegir modelo →':'Siguiente pregunta →',true):''}
   <details><summary>Volver al caso y a los pasajes</summary><p>${esc(f.escena)}</p>${f.refs.map(fuente).join('')}</details>`
  if(acierto)$('[data-ia=seguir]').focus({preventScroll:true})
  else if(elegido!==null)$('[data-op="'+elegido+'"]').focus({preventScroll:true})
  else{d.scrollTop=0;$('h3').focus({preventScroll:true})}
 }
 function chat(){
  const n=s.turnos.length,listo=n===3||!!s.fin
  const perfil=s.perfiles.find(p=>p.id===s.perfil)
  const bloqueado=s.ocupado||!perfil||s.cupo===0
  const nota=s.cupo===null?'':' · Cupo general disponible '+s.cupo
  cuerpo.innerHTML=`<small>Repaso completo · 3 de 3</small>
  <h3>${listo?'Cierre del diálogo':'Tu consulta · Turno '+(n+1)+' de 3'}</h3>
  ${!n?'<div class="ia-bar"><label for="ia-modelo">Modelo</label><select id="ia-modelo" '+(s.ocupado||!s.perfiles.length?'disabled':'')+'>'+s.perfiles.map(p=>'<option value="'+p.id+'" '+(s.perfil===p.id?'selected':'')+'>'+esc(p.nombre)+'</option>').join('')+'</select></div>':''}
  <p class="ia-note">${esc(perfil?(n?perfil.nombre+' · ':'')+perfil.modelo:'')}${nota}</p>
  ${!n?'<p class="ia-note">Elegí el modelo antes de enviar. Se mantiene durante las dos repreguntas. Cada envío usa el cupo de Ágora y puede generar cargos del proveedor.</p>':''}
  <details><summary>Qué recibe el modelo</summary><p>Tu pregunta, el historial de este diálogo, el caso de Fedro, nuestra hipótesis y la traducción de los §§ '+s.contexto.incluidos.join(', ')+'. Las respuestas del repaso quedan en el navegador. El diálogo usa la memoria temporal del banco de bots.</p></details>
  <div class="ia-hilo">${s.turnos.map((t,i)=>'<div class="ia-mensaje"><b>Vos · '+(i+1)+'</b>\n'+esc(t.pregunta)+'</div><small>'+esc(t.nombre)+' · Respuesta de IA sin validación editorial</small><div class="ia-respuesta">'+renderLLMMarkdown(t.texto)+'</div>').join('')}</div>
  ${s.error?'<p role="alert">'+esc(s.error)+'</p>':''}
  ${s.cupo===0&&!listo?'<p role="alert">Se agotó el cupo general de esta sesión.</p>':''}
  ${s.ocupado?'<p role="status">'+(s.enviando?'Esperando la respuesta. Podés cerrar la ventana y volver dentro del paseo.':'Consultando los modelos disponibles…')+'</p>':''}
  ${listo?'<p class="ia-bien" role="status">'+esc(s.fin||'Completaste los tres turnos. ¿Qué revisarías ahora de tu primera respuesta?')+'</p>'+boton('terminar','Volver al paseo',true)+' '+boton('reiniciar','Nuevo repaso'):
    '<form><label for="ia-consulta">'+(n?'Repregunta':'¿Qué te gustaría discutir?')+'</label><textarea id="ia-consulta" maxlength="12000" '+(s.ocupado?'readonly':'')+'></textarea><div class="ia-bar"><small>Ctrl + Enter para enviar</small><button type="submit" class="ia-principal" data-ia="enviar" '+(bloqueado?'disabled':'')+'>Enviar →</button></div></form>'}
  ${!listo&&!s.ocupado&&(!perfil||s.cupo===0||s.error)?boton('actualizar','Actualizar disponibilidad')+(n?' '+boton('reiniciar','Nuevo repaso'):''):''}`
  const campo=$('textarea')
  if(campo){campo.value=s.borrador;$('[data-ia=enviar]').disabled=bloqueado||!s.borrador.trim()}
  if(n||s.enviando)d.scrollTop=d.scrollHeight
 }
 function pintar(){
  if(!d.open)return
  if(s.paso<3)repaso();else chat()
 }
 function refrescar(){
  if(!signal?.aborted)el.querySelector('.fedroIA')?.dispatchEvent(new Event('fedro-estado'))
 }
 d.addEventListener('fedro-estado',pintar)
 function cupo(r){
  if(Number.isInteger(r.remaining)){s.cupo=r.remaining;actualizarCupo?.(r.remaining)}
 }
 async function cargar(){
  if(s.ocupado||s.paso!==3)return
  s.ocupado=true;s.error='';pintar()
  try{
   const r=await fetch('/api/llm/bots',{credentials:'same-origin',cache:'no-store',signal})
   const info=await r.json()
   if(!r.ok)throw Error(info.error||'No se pudo consultar el banco de bots.')
   cupo(info)
   const perfiles=perfilesFedro(info)
   if(!perfiles.length)throw Error('No hay perfiles Luna, Terra o Sol disponibles en el banco de bots.')
   if(!perfiles.some(p=>p.id===s.perfil)){
    if(s.turnos.length)throw Error('El modelo de este hilo ya no está disponible. Actualizá la disponibilidad o iniciá un nuevo repaso.')
    s.perfil=perfiles.find(p=>p.id===info.defaultProfile)?.id||perfiles[0].id
   }
   s.perfiles=perfiles
  }catch(e){s.perfiles=[];s.error=e.message}
  finally{s.ocupado=false;refrescar()}
 }
 async function enviar(){
  const prompt=s.borrador.trim(),perfil=s.perfiles.find(p=>p.id===s.perfil)
  if(s.ocupado||!prompt||!perfil||s.cupo===0||s.paso!==3||s.turnos.length>=3||s.fin)return
  s.ocupado=s.enviando=true;s.error='';pintar()
  try{
   const coincide=s.pendiente?.prompt===prompt&&s.pendiente.profile===s.perfil
   if(!coincide)s.pendiente=consultaFedro(s,prompt,'fedro-'+Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'))
   const r=await fetch('/api/llm/bots',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify(s.pendiente)})
   const info=await r.json()
   cupo(info)
   if(!r.ok)throw Error(info.error||'El proveedor no completó la consulta.')
   if(info.requestId!==s.pendiente.requestId||info.historyTurns!==s.turnos.length||!['valid','incomplete'].includes(info.status)||typeof info.raw!=='string')throw Error('No se pudo verificar la respuesta del banco de bots.')
   s.turnos.push({id:info.requestId,pregunta:prompt,texto:info.raw,nombre:perfil.nombre})
   s.pendiente=null;s.borrador=''
   if(info.status==='incomplete')s.fin='Respuesta incompleta. El banco de bots no permite continuar este hilo.'
  }catch(e){s.error=e.message+' Se conserva tu pregunta.'}
  finally{s.ocupado=s.enviando=false;refrescar()}
 }
 d.onchange=e=>{if(e.target.id==='ia-modelo'&&!s.turnos.length&&!s.ocupado){s.perfil=e.target.value;chat()}}
 d.oninput=e=>{
  if(e.target.id!=='ia-consulta'||s.ocupado)return
  s.borrador=e.target.value
  $('[data-ia=enviar]').disabled=!s.borrador.trim()||!s.perfiles.length||s.cupo===0
 }
 d.onsubmit=e=>{e.preventDefault();enviar()}
 d.onkeydown=e=>{if(e.target.id==='ia-consulta'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();enviar()}}
 d.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const k=b.dataset.ia
  if(k==='cerrar'||k==='terminar')return cerrar()
  if(b.hasAttribute('data-op')&&s.paso<3){s.eleccion=+b.dataset.op;pintar()}
  if(k==='seguir'&&s.paso<3&&s.eleccion===fichasFedro[s.preguntas[s.paso]].quiz[1]){
   s.eleccion=null;s.paso++
   if(s.paso===3)cargar();else pintar()
  }
  if(k==='actualizar')cargar()
  if(k==='reiniciar'&&!s.ocupado){
   if(!confirm('¿Empezar otro repaso? Se cerrará el diálogo actual. El cupo general se mantiene.'))return
   Object.assign(s,estadoConsultaFedro(data));pintar()
  }
 }
 d.showModal();pintar()
}
