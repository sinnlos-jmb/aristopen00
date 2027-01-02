// Ágora · Vista de solo lectura. El documento aislado conserva su propio tamaño Aa.
export function mountArgumentTree(document,pack){
 const window=document.defaultView;
 const getComputedStyle=window?.getComputedStyle?.bind(window);
 const ResizeObserver=window?.ResizeObserver;

'use strict';
const $=id=>document.getElementById(id);
const {D,sections,units,moments,parent,P,libros}=pack.data;
const macros=libros?libros.flatMap(k=>D[k].links):D['super:S1'].links;
const conII=!!D['unidad:EN.2.1'];
const listaLectura=k=>moments.filter(t=>(D[k].libro||'I')===(D[t].libro||'I'));
const each=(el,fn)=>Array.from(el.children).forEach(fn);
function el(p,tag,cls='',text=''){
 const x=document.createElement(tag);x.className=cls;x.textContent=text;p.append(x);return x;
}
function btn(p,caption,fn,cls=''){
 const b=el(p,'button',cls,caption);b.type='button';b.addEventListener('click',fn);return b;
}
function svg(parent,tag,attrs){
 const x=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);
 parent.append(x);return x;
}
const icons={
 branch:'M3 9h6v6H3zM15 2h6v6h-6zM15 16h6v6h-6zM9 12h3V5h3m-3 7v7h3',
 temple:'M2 9h20L12 3 2 9Zm3 3v7m5-7v7m4-7v7m5-7v7M2 22h20',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
 layers:'m2 7 10-5 10 5-10 5-10-5Zm0 5 10 5 10-5M2 17l10 5 10-5',
 cards:'M4 7h13v14H4zM8 3h13v14M8 12h5m-5 4h4',
 ask:'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-6 4V5a1 1 0 0 1 1-1ZM7 9h10m-10 4h6',
 axis:'M7 5h10M5 7v10m2 2h10m2-2V7M7 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM6.5 6.5l11 11',
 pointer:'M4 3l16 8-7 2 4 7-3 1-4-7-5 5L4 3ZM12 1v3m7 0-2 2M1 11h2',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v15',
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 close:'M5 5l14 14M5 19 19 5',arrow:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',info:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0ZM12 11v5m0-9v.5'
};
function icon(p,name,size=19){
 const g=svg(p,'svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.75,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true});
 svg(g,'path',{d:icons[name]});
}
function action(p,text,fn,symbol,cls='button'){
 const b=btn(p,'',fn,cls);if(symbol)icon(b,symbol);el(b,'span','',text);return b;
}
function flag(b,value){b.setAttribute('aria-pressed',String(value))}
const limit=(s,n)=>s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…';
const names=['Unidades','Fichas y núcleos','FAQ y paseos','Ejes transversales','Conceptos y lenguaje','Árboles'];
const sectionsByTab=[['Obra'],['Fichas','Núcleos'],['Paseos','FAQ'],['Formación humana','Felicidad y tiempo','Caminos del argumento'].filter(g=>sections[g]),['Conceptos'],['Árboles']];
const modeOf=g=>sectionsByTab.findIndex(arr=>arr.includes(g));
const sectionOf=Object.fromEntries(Object.entries(sections).flatMap(([g,keys])=>keys.map(k=>[k,g])));
const meta={
 'Obra':['Ética nicomáquea','6 superunidades · 10 libros','layers'],
 'Fichas':['Fichas',(sections.Fichas?.length||0)+' explicaciones y subfichas','cards'],
 'Núcleos':['Núcleos',sections['Núcleos'].length+' puntos del argumento','cards'],
 'FAQ':['Preguntas frecuentes','36 entradas','ask'],
 'Paseos':['Paseos','4 puntos de partida','ask'],
 'Caminos del argumento':['Caminos del argumento','43 preguntas abiertas · Libro I','axis'],
 'Felicidad y tiempo':['Felicidad y tiempo','En construcción · Libro I','axis'],
 'Formación humana':['Formación humana','5 pasos y 60 preguntas abiertas','axis']
};
const tabMemory=[],historyStack=[];
let state,readerKey,highlight='',lang='both';
const center=s=>s.root?D[s.root].links:sections[s.group];
const blockSize=s=>s.group==='Obra'&&!s.root?6:5;
const visible=(a,i,n)=>a.slice(i*n,(i+1)*n);
function preset(group,root='',choice='',extra=''){
 const s={group,root,extra,rp:0};
 const a=center(s);s.choice=a.includes(choice)?choice:a[0];
 if(extra)s.rp=Math.max(0,Math.floor(D[s.choice].links.indexOf(extra)/5));
 return s;
}
function entry(i){if(i===5)return treeEntry();if(i===4)return frame(seeds[0].keys[0]);return i===0?preset('Obra','unidad:ergon','momento:registrado:ergon:III'):preset(sectionsByTab[i][0])}
function go(next,save=true){
 saveScroll();
 if(state&&save&&JSON.stringify(next)!==JSON.stringify(state)){
  historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
 }
 state=next;tabMemory[modeOf(state.group)]=state;render();
}
function visit(k){
 const n=D[k];
 if(n.kind==='Subunidad'){go(preset('Obra',parent[parent[k]],parent[k],k));return;}
 if(n.kind==='Momento'){go(preset('Obra',parent[k],k));return;}
 if(n.kind==='Libro'){
  if(n.links.length)go(preset('Obra',k));
  else go(preset('Obra',parent[k],k));
  return;
 }
 if(n.kind==='Unidad'||n.kind==='Macrounidad'||(n.kind==='Superunidad'&&n.links.length)){go(preset('Obra',k));return;}
 if(sectionOf[k])go(preset(sectionOf[k],'',k));
}
function modal(title,body){
 $('infoTitle').textContent=title;$('infoBody').textContent=body;$('info').showModal();$('infoBody').scrollTop=0;
}
function detailText(key){
 const n=D[key],parts=[n.desc,n.more];
 if(n.kind==='Momento')parts.push((n.tag==='propuesto'?'Momento propuesto':'Momento registrado')+' · '+n.ref);
 if(n.kind==='Subunidad')parts.push(n.libro==='II'?n.meta:'Libro I · §'+n.p+' · '+n.meta);
 if(n.kind==='Superunidad'&&!n.links.length)parts.push('Solo índice. El texto bilingüe de esta versión corresponde al Libro I.');
 return parts.filter(Boolean).join('\n\n');
}
function resetControls(){
 const {group,root}=state,t=modeOf(group);
 each($('tabs'),b=>flag(b,t===Number(b.dataset.tab)));
 $('back').disabled=!historyStack.length;
 const path=$('path'),ctrl=$('ctrl');path.replaceChildren();ctrl.replaceChildren();
 function crumb(text,fn){
  if(path.children.length)el(path,'span','','›');
  if(fn)btn(path,text,fn);else el(path,'strong','',text);
 }
 if(t===0){
  crumb('Toda la obra',root?()=>go(preset('Obra')):null);
  const sequence=[];for(let key=root;key;key=parent[key])sequence.unshift(key);
  for(const key of sequence)crumb(key===root?D[key].title:D[key].meta,key===root?null:()=>visit(key));
  const choose=el(ctrl,'select');choose.setAttribute('aria-label','Ir a una unidad');
  const placeholder=el(choose,'option','','Ir a otra unidad…');placeholder.value='';
  for(const m of macros){
   const groupEl=el(choose,'optgroup');groupEl.label=D[m].meta+' · '+D[m].title;
   for(const k of D[m].links)el(groupEl,'option','',D[k].meta+' · '+D[k].title).value=k;
  }
  choose.value='';choose.onchange=()=>{if(choose.value)visit(choose.value)};
 }else{
  if(t===3&&pack.ejesII?.has(group))btn(ctrl,'II.1 · Preguntas del eje',()=>pack.abrirCierre(pack.ejesII.get(group)),'button');
  crumb(t===3&&pack.ejesII?.has(group)?group+' · I y II.1':t===3?(group==='Formación humana'?'Formación humana · eje piloto':group==='Caminos del argumento'?'Caminos del argumento · Libro I':'Felicidad y tiempo · en construcción'):names[t]);
  if(t!==3||sectionsByTab[t].length>1){
   const bar=el(ctrl,'div','segs');
   for(const g of sectionsByTab[t])flag(btn(bar,t===3?g:g+' ('+sections[g].length+')',()=>go(preset(g))),g===group);
  }
 }
 const guide=$('guide');
 guide.textContent=t===0?(D[root]?.kind==='Unidad'?'Un clic muestra las subunidades. Doble clic en un momento para leer la Ética.':'Elegí una rama y seguí sus conexiones. El selector permite ir directamente a una unidad.'):
  t===1?'Elegí una ficha o un núcleo. Seguí una conexión o hacé doble clic en un momento para leerlo.':
  t===2?(group==='Paseos'?'Elegí un paseo y seguí su pregunta hasta un núcleo. Recorrido local, sin IA.':'Elegí una pregunta y explorá las fichas o momentos que la fundamentan.'):
  group==='Caminos del argumento'?'Compará los pasajes de cada pregunta. Abrí Ver detalle para leer las hipótesis y las referencias.':
  group==='Felicidad y tiempo'?'Elegí una pregunta y abrí sus pasajes. La examinación tiene una respuesta. El enigma queda abierto.':
  'Seguí la formación humana desde el bien de la ciudad hasta la tarea del legislador.';
}
function columns(id,caption,page,total,onPage){
 const p=$(id);p.replaceChildren();
 const row=el(p,'div','rail');el(row,'span','eyebrow',caption);
 if(total>1){
  const bar=el(row,'div','pagin');
  const arrow=(sym,txt,by,off)=>{
   const b=btn(bar,'',()=>onPage(page+by));icon(b,sym,15);b.disabled=off;b.title=txt;b.setAttribute('aria-label',txt+' · '+caption);
  };
  arrow('prev','Página anterior',-1,page===0);
  el(bar,'span','',(page+1)+'/'+total);
  arrow('arrow','Página siguiente',1,page+1===total);
 }
 return el(p,'div','stack');
}
function centerLabel(){
 if(!state.root)return {Obra:'Superunidades',Fichas:'Fichas',Núcleos:'Núcleos',FAQ:'Preguntas',Paseos:'Temas','Formación humana':'Pasos y preguntas','Felicidad y tiempo':'Preguntas','Caminos del argumento':'Preguntas'}[state.group];
 return {Superunidad:libros?'Libros':'Macrounidades',Libro:'Macrounidades',Macrounidad:'Unidades',Unidad:'Momentos'}[D[state.root].kind];
}
function drawSource(){
 const root=D[state.root],col=columns('source',root?root.kind:'Origen');
 const n=el(col,'div','origin'),r=el(n,'div','rail');
 const [title,info,symbol]=meta[state.group];
 el(r,'span','eyebrow',root?root.meta:modeOf(state.group)===3?'Eje transversal':'Ágora');
 icon(r,root?'layers':symbol,22);
 el(n,'h1','',root?.title||title);
 let note=pack.ejesII?.has(state.group)?info+' · II.1 suma '+sections[state.group].filter(k=>D[k].preguntaII).length+' preguntas':info;
 if(root){
  note=root.links.length+' '+centerLabel().toLowerCase();
  if(root.kind==='Unidad')note+=' · '+root.links.reduce((v,k)=>v+D[k].links.length,0)+' pasajes';
 }
 el(n,'p','',note);
 if(root)action(n,'Resumen',()=>modal(root.title,detailText(state.root)),'info','small');
}
function nodeButton(stack,key,isMiddle){
 const n=D[key],moment=n.kind==='Momento', b=btn(stack,'',()=>{
  if(isMiddle){
   if(state.choice===key)return;
   historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
   state.choice=key;state.extra='';state.rp=0;$('back').disabled=false;
   refreshRight();
  }else if(n.kind==='Subunidad'&&(['Felicidad y tiempo','Caminos del argumento'].includes(state.group)||D[state.choice]?.prudencia||D[state.choice]?.decision||D[state.choice]?.funcion||D[state.choice]?.formacion||D[state.choice]?.elogio||D[state.choice]?.juicio)){
   readMoment(parent[key],key);
  }else if(moment||n.kind==='Subunidad'){
   state.extra=key;refreshFlags();renderDetail();draw();
  }else visit(key);
 },'node');
 b.dataset.kind=n.kind;b.dataset.key=key;
 if(moment)b.addEventListener('dblclick',e=>{e.preventDefault();readMoment(key)});
 if(moment)b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();readMoment(key)}});
 if(isMiddle&&moment)el(b,'span','tag',n.meta);
 const c=el(b,'span','ct');let tag='';
 if(!isMiddle){
  if(moment)tag='Momento · '+n.ref;
  else if(n.kind==='Subunidad')tag=n.meta;
  else if(n.kind==='Ficha'&&args.nuclei[state.choice])tag=args.nuclei[state.choice].fichas.find(t=>t.id===key)?.direct?'Ficha · remisión explícita':'Ficha · pasaje compartido';
  else if(n.kind==='Núcleo'&&D[state.choice].kind==='Núcleo')tag='Continúa en';
  else tag=[n.kind,n.kind==='Ficha'?'':n.meta].filter(Boolean).join(' · ');
 }else if(['Macrounidad','Unidad','Superunidad','Libro','Formación humana'].includes(n.kind))tag=n.meta;
 else if(n.preguntaII||state.group==='Felicidad y tiempo')tag=n.kind+' · '+n.meta;
 else if(n.kind==='FAQ')tag=n.meta;
 else if(n.kind==='Paseo')tag='Paseo';
 if(tag)el(c,'small','',tag);
 el(c,'span','title',limit(n.title,100));
 if(moment)icon(el(b,'span','book'),'book');
 else if(!isMiddle&&n.kind!=='Subunidad')icon(b,'arrow',16);
 b.title=moment?'Doble clic o Enter para leer · '+n.ref:n.title;
 return b;
}
function refreshFlags(){
 for(const b of $('middle').querySelectorAll('button.node'))flag(b,b.dataset.key===state.choice);
 for(const b of $('right').querySelectorAll('button.node')){
  if(['Subunidad','Momento'].includes(b.dataset.kind))flag(b,b.dataset.key===state.extra);
 }
}
function lecturaTiempo(k){
 const n=D[k],box=$('infoBody');
 modal(n.title,n.opciones?n.desc:detailText(k));
 if(n.opciones){
  const opciones=el(box,'div','actions'),resultado=el(box,'p');
  resultado.setAttribute('role','status');
  for(const o of n.opciones){
   const b=btn(opciones,o.texto,()=>{
    each(opciones,x=>{flag(x,x===b);x.style.background=x===b?'var(--mint)':''});
    resultado.textContent=(o.correcta?'Correcto. ':'Volvé al pasaje. ')+o.explicacion;
   },'fread');
   flag(b,false);
  }
 }
 el(box,'h3','','Volver al texto');
 for(const ref of n.links.filter(k=>D[k].kind==='Subunidad')){
  const s=D[ref];
  btn(box,'§'+s.p+' · '+s.title,()=>{$('info').close();readMoment(parent[ref],ref)},'fread');
 }
}
function renderDetail(){
 const extra=state.extra,k=extra||state.choice,n=D[k],p=$('detail');p.replaceChildren();
 const txt=el(p,'div'),actionBar=el(p,'div','actions');
 const isMoment=n.kind==='Momento',isSub=n.kind==='Subunidad';
 el(txt,'div','eyebrow',[n.kind,isMoment?n.ref:n.meta,isMoment?n.tag:''].filter(Boolean).join(' · '));
 el(txt,'h2','',n.title);
 const desc=!n.links.length&&n.kind==='Superunidad'?'Solo índice en esta versión. '+n.desc:n.desc;
 if(desc)el(txt,'p','lead',limit(desc,245));
 if(isMoment||isSub){
  action(actionBar,'Leer momento',()=>readMoment(isSub?parent[k]:k,isSub?k:''),'book','button primary');
  if(extra&&isMoment)action(actionBar,'Ver en la obra',()=>visit(k),'layers');
 }else if(['Superunidad','Libro','Macrounidad','Unidad'].includes(n.kind)&&n.links.length){
  action(actionBar,({Superunidad:libros?'Ver libros':'Explorar Libro I',Libro:'Ver macrounidades',Macrounidad:'Ver unidades',Unidad:'Ver momentos'})[n.kind],()=>visit(k),'next','button primary');
 }
 if(n.proposicion)action(actionBar,'Abrir proposición',()=>focusItem(n.proposicion),'branch');
 if(n.opciones||n.kind==='Enigma'){
  action(actionBar,n.opciones?'Responder':'Pensar el enigma',()=>lecturaTiempo(k),'ask','button primary');
  return;
 }
 if(n.camino)action(actionBar,X[n.camino].title,()=>focusItem(n.camino),'branch');
 if(n.muchos)action(actionBar,X[n.muchos].title,()=>focusItem(n.muchos),'branch');
 if(n.amistad)action(actionBar,X[n.amistad].title,()=>focusItem(n.amistad),'branch');
 if(n.tenerLogos)action(actionBar,'λόγον ἔχειν',()=>focusItem(n.tenerLogos),'branch');
 if(n.sintagmaFinal)action(actionBar,'κατὰ λόγον',()=>focusItem(n.sintagmaFinal),'branch');
 if(n.lemaExterior)action(actionBar,'προσδέομαι',()=>focusItem(n.lemaExterior),'branch');
 if(n.reto)action(actionBar,'Mini-enigma',()=>modal(n.reto.pregunta,n.reto.limite+'\n\n'+n.reto.respuesta),'ask');
 if(n.preguntaII)action(actionBar,'Abrir pregunta de II.1',()=>pack.abrirCierre(n.preguntaII),'ask','button primary');
 if(pack.fichasII?.has(k))action(actionBar,'Ficha entre libros',()=>pack.abrirFichaII(k),'cards','button primary');
 if(n.kind==='Ficha'&&args.cards[k])action(actionBar,'Leer ficha',()=>readCard(k),'book','button primary');
 else if(n.more||desc?.length>245||['Ficha','Núcleo','Formación humana'].includes(n.kind)||(!n.links.length&&!isSub))
  action(actionBar,n.kind==='Formación humana'?'Leer el paso':'Ver detalle',()=>modal(n.title,detailText(k)),'info');
}
function refreshRight(){
 const n=D[state.choice],items=n.links,p=state.rp;
 const caption=({Momento:'Subunidades',Macrounidad:'Unidades',Superunidad:libros?'Libros':'Libro I · tramos',Libro:'Macrounidades',Unidad:'Momentos',Paseo:'Núcleo inicial'})[n.kind]||'Conexiones';
 const col=columns('right',items.length?caption:'Alcance',p,Math.ceil(items.length/5),i=>{state.rp=i;state.extra='';refreshRight()});
 for(const k of visible(items,p,5))nodeButton(col,k,false);
 if(!items.length){
  const box=el(col,'div','empty');
  if(n.kind==='Superunidad')box.textContent='Solo índice en esta versión. '+n.desc.split('\n\n').at(-1);
  else if(n.kind==='Libro')box.textContent='Solo índice en esta versión.';
  else if(n.kind==='FAQ')box.textContent='Sin pasaje asociado. La ficha sobre las partes del alma figura en la sección Fichas y núcleos.';
  else{
   el(box,'p','','Esta lectura forma parte de la comparación del érgon.');
   btn(box,'Volver a la ficha comparativa',()=>visit('ficha.ergon.comparativa'),'button');
  }
 }
 refreshFlags();renderDetail();draw();
}
function render(){
 const concepts=state.group==='Conceptos',forest=state.group==='Árboles';
 $('forest').hidden=!forest;$('normalHead').hidden=forest;$('normalCanvas').hidden=forest;
 $('conceptBar').hidden=!concepts;$('search').hidden=concepts||forest;hideMatches();
 each($('tabs'),b=>flag(b,Number(b.dataset.tab)===modeOf(state.group)));
 if(forest){renderTree();return}
 if(concepts){renderTerms();return}
 resetControls();drawSource();
 const list=center(state),size=blockSize(state),page=Math.floor(list.indexOf(state.choice)/size);
 const col=columns('middle',centerLabel(),page,Math.ceil(list.length/size),i=>go(preset(state.group,state.root,list[i*size])));
 visible(list,page,size).forEach(id=>nodeButton(col,id,true));
 refreshRight();
}
function draw(){
 const board=$('board'),wire=$('wire');wire.replaceChildren();
 const a=wire.getBoundingClientRect();if(!a.width)return;
 function connect(x,y,on){
  const u=x.getBoundingClientRect(),v=y.getBoundingClientRect();
  const sx=u.right-a.left,sy=u.top+u.height/2-a.top,ex=v.left-a.left,ey=v.top+v.height/2-a.top;
  const col=on?'#217367':'#a4b9ae',mid=(sx+ex)/2;
  svg(wire,'path',{d:'M'+sx+' '+sy+' C'+mid+' '+sy+' '+mid+' '+ey+' '+ex+' '+ey,stroke:col,'stroke-width':on?2.4:1.6,fill:'none'});
  for(const [cx,cy] of [[sx,sy],[ex,ey]])svg(wire,'circle',{cx,cy,r:on?4:3,fill:col});
 }
 const origin=$('source').querySelector('.origin'),mid=[...$('middle').querySelectorAll('.node')],active=mid.find(x=>x.dataset.key===state.choice);
 if(!origin||!active)return;
 for(const n of mid)if(n!==active)connect(origin,n,false);
 connect(origin,active,true);
 for(const n of $('right').querySelectorAll('.node'))connect(active,n,!state.extra||state.extra===n.dataset.key);
}

let readingNote=null;
function readMoment(k,sub='',note=null){
 readingNote=note?{...note,sub}:null;
 readerKey=k;highlight=sub;
 if(!$('read').open)$('read').showModal();
 updateReader();
}
function updateReader(){
 const m=D[readerKey],u=D[parent[readerKey]],lista=listaLectura(readerKey),index=lista.indexOf(readerKey);
 $('locator').textContent='Ética nicomáquea · '+u.meta+' · '+m.ref;
 $('readTitle').textContent=m.title;
 $('position').textContent='Momento '+(index+1)+' de '+lista.length;
 $('prev').disabled=index===0;$('next').disabled=index===lista.length-1;
 const passages=$('passages');passages.replaceChildren();
 for(const k of ['',...m.links]){
  const b=btn(passages,k?D[k].meta:'Todo el momento',()=>{
   highlight=k;each(passages,e=>flag(e,e.dataset.id===highlight));paintText();
  });
  b.dataset.id=k;flag(b,k===highlight);if(k)b.title=D[k].title;
 }
 passages.scrollLeft=0;
 if(highlight)passages.querySelector('[aria-pressed="true"]').scrollIntoView({inline:'nearest',block:'nearest'});
 paintText();
}
function paintText(){
 const m=D[readerKey],area=$('text'),full=$('context').checked;
 area.replaceChildren();
 if(readingNote&&readingNote.sub===highlight){
  const card=el(area,'div','lexnotice');
  el(card,'strong','',readingNote.title);el(card,'div','',readingNote.body);
 }
 const languages={es:'Castellano',gr:'Griego'};
 el(area,'h3','',highlight?D[highlight].meta+' · '+D[highlight].title:D[parent[readerKey]].title+' · '+m.links.length+(m.links.length===1?' subunidad':' subunidades'));
 const numbers=[...new Set(m.links.map(k=>D[k].p))];
 for(const number of numbers){
  const list=m.links.map(k=>D[k]).filter(s=>s.p===number);
  const block=el(area,'section','cols'+(lang==='both'?'':' single'));
  for(const l of Object.keys(languages)){
   if(lang!=='both'&&lang!==l)continue;
   const text=P[number][l],first=list[0][l][0],last=list.at(-1)[l][1];
   const side=el(block,'div');el(side,'h4','','§'+(list[0].numero||number)+' · '+languages[l]);
   const p=el(side,'p');p.lang=l==='gr'?'grc':'es';
   if(full&&first>0)el(p,'span','context',text.slice(0,first));
   if(highlight&&D[highlight].p===number){
    const [a,b]=D[highlight][l];
    el(p,'span','',text.slice(first,a));
    el(p,'mark','',text.slice(a,b));
    el(p,'span','',text.slice(b,last));
   }else el(p,'span','',text.slice(first,last));
   if(full&&last<text.length)el(p,'span','context',text.slice(last));
  }
 }
 area.scrollTop=0;
 const mark=area.querySelector('mark');
 if(mark){
  const a=area.getBoundingClientRect(),b=mark.getBoundingClientRect();
  if(b.bottom>a.bottom)area.scrollTop=Math.max(0,b.top-a.top-70);
 }
}
function stepReader(d){
 const lista=listaLectura(readerKey),k=lista[lista.indexOf(readerKey)+d];if(k)readMoment(k);
}
function normalize(s){
 return s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[–—]/g,'-');
}
function search(){
 const q=normalize($('term').value).trim().split(/\s+/);
 const results=$('results');results.replaceChildren();
 const keys=q[0]?Object.keys(D).filter(k=>{
  const n=D[k],hay=normalize([n.title,n.meta,n.kind,n.ref,k].filter(Boolean).join(' '));
  return q.every(w=>hay.includes(w));
 }):['unidad:ergon','momento:registrado:ergon:III','paseo:felicidad','ficha:piloto.educacion-ciudad.v1','eje:p1'];
 if(!keys.length)el(results,'p','','Sin resultados. Probá con «virtud» o «1098a16».');
 for(const k of keys){
  const n=D[k],b=btn(results,'',()=>{$('find').close();visit(k)});
  el(b,'small','',[n.kind,n.ref||n.meta,n.kind==='Momento'?D[parent[k]].title:''].filter(Boolean).join(' · '));
  el(b,'span','',n.title);
 }
 results.scrollTop=0;
}
function initialize(){
 document.querySelectorAll('[data-ico]').forEach(x=>icon(x,x.dataset.ico,x.dataset.ico==='temple'?25:19));
 document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 }));
 for(const i of [0,5,4,1,2,3]){
  const b=action($('tabs'),names[i],()=>go(tabMemory[i]||entry(i)),['layers','cards','ask','axis','book','branch'][i],'');
  b.dataset.tab=String(i);
 }
 initTerms();initForest();
 for(const [id,title] of [['both','Ambos'],['es','Castellano'],['gr','Griego']]){
  const b=btn($('langs'),title,()=>{lang=id;each($('langs'),x=>flag(x,x===b));paintText()});flag(b,id===lang);
 }
 $('context').onchange=paintText;
 $('prev').onclick=()=>stepReader(-1);$('next').onclick=()=>stepReader(1);
 $('search').onclick=()=>{$('term').value='';search();$('find').showModal();$('term').focus()};
 $('term').oninput=search;
 $('term').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('results').querySelector('button')?.click()}});
 $('about').onclick=()=>modal('Ágora · Mapa de lectura',[
 'Laboratorio · 22.7b.5b. Lectura y vínculos del catálogo activo. La estructura de navegación y las propuestas editoriales corresponden a esta edición.',
 'Unidades\nEl índice reúne los diez libros en seis superunidades. El Libro I contiene cuatro macrounidades propuestas, trece unidades, 66 momentos y 175 subunidades. Los 14 momentos iniciales son propuestas. Los otros 52 están registrados.'+(conII?' II.1 incorpora una unidad, seis momentos y 25 recortes. La división II.1–4 es provisional.':''),
 'Lectura\nDoble clic o Enter en un momento abre la fuente bilingüe. También podés elegir Leer momento. Las referencias resaltan tramos de la edición sin reemplazar su texto. En 1101a6–8, 1101a19–21 y 1102a18–23 se acotó la búsqueda a los párrafos 40, 41 y 47. Los límites son ayudas de lectura sujetas a revisión.',
 'Árboles de conceptos\nEl catálogo estático reúne 221 entradas en 7 árboles y el funcional, 67 entradas en 6 árboles. Se conservan los 275 vínculos jerárquicos. El filtro Solo especies retiene las 156 relaciones con esa etiqueta en la fuente. Es una clasificación del catálogo que puede incluir distinciones editoriales, como los dos usos de ἔργον. No implica que cada rama sea un género aristotélico. El buscador consulta ambos árboles completos y sale del filtro si la entrada no tiene vínculos de especie.',
 'Proposiciones y núcleos\nLos botones del concepto se muestran cuando hay datos. Una proposición puede reutilizar una manifestación o emplear un lexema vinculado. Su conexión con un núcleo puede provenir de una manifestación o un pasaje común. Al abrir un núcleo se distinguen las remisiones explícitas de las fichas que solo coinciden en un pasaje. Doble clic en una ficha o Enter para leerla. La ficha también puede abrirse en su sección.',
 'Léxico en el árbol\nEl botón Léxico enlaza una selección editorial de conceptos con el piloto del érgon. Cada rama muestra lexemas, sintagmas y ocurrencias de las formulaciones, con su procedencia. En un sintagma u ocurrencia, Ver oración en el árbol permite explorar el sujeto y el predicado completos, incluidos los demás lexemas. El texto de la Ética se abre con doble clic o Enter sobre la ocurrencia. La selección léxica no asigna por sí misma un sentido.',
 'Fuentes de las ocurrencias\nLas cuatro proposiciones del piloto sobre EN I.7 se apoyan en pasajes documentados. Las nueve formulaciones de Gómez-Lobo y Achtenberg se muestran con referencias de comparación elegidas para esta versión. Sus palabras son de la reconstrucción editorial y el pasaje relacionado no es una cita de los comentaristas. El griego alineado se indica solo donde existe una correspondencia explícita.',
 'Lectura en el árbol\nEl botón inferior de cada concepto con datos abre sus sentidos y usos. Cada sentido con manifestaciones tiene un botón + para verlas. Las líneas discontinuas distinguen estas ramas de la jerarquía. Las manifestaciones sin sentido asignado cuelgan del concepto. En el árbol funcional se recuperan los usos de la entrada estática cuando comparten identificador. Un doble clic o Enter sobre una manifestación abre el momento y resalta el pasaje. En una pantalla táctil, elegí la manifestación y pulsá Leer en su detalle.',
 'Alma · ψυχή\nSe proponen cuatro sentidos contextuales para leer nueve manifestaciones en el Libro I. Los números junto a cada sentido indican cuántos usos están analizados. El botón de cada pasaje abre el momento con su subunidad resaltada. Los pasajes etiquetados en el catálogo original se mantienen aparte. Las interpretaciones son provisionales.',
 'Conceptos y lenguaje\nEstática muestra cómo se agrupan los conceptos y qué sentidos se registraron. Funcional permite leer los vínculos en ambas direcciones con su procedencia. Lenguaje explora las formulaciones del piloto del érgon. Las cinco palabras de inicio ofrecen atajos temáticos. No todas tienen correspondencia exacta en las tres vistas.',
 'Búsqueda\nProbá psuche, ψυχῆς, alma, logos, ordena, según razón o 1098a16. Los resultados se agrupan por tipo. Un pasaje etiquetado no equivale a una manifestación analizada. La referencia de una relación lleva al inicio del pasaje correspondiente, cuando se puede localizar en EN I.',
 'Fichas y núcleos\nLas conexiones a momentos reúnen los pasajes de apoyo. Una ficha puede relacionarse con otra. Un núcleo puede conducir a otro por una transición editorial.',
 'FAQ y paseos\nLas preguntas conservan sus apoyos disponibles. Los cuatro paseos parten de las preguntas de la aplicación. Seguí el núcleo de inicio y sus continuaciones. No se simulan respuestas de inteligencia artificial ni se accede a sesiones personales.',
 'Ejes transversales\nFormación humana es el eje piloto de Educación. Después de los cinco pasos podés explorar sesenta preguntas abiertas sobre la razón, el deseo, la amistad, la verdad, la decisión, la prudencia, la función humana, el elogio, el juicio, la formación del carácter y la vida en la ciudad. Caminos del argumento reúne cuarenta y tres preguntas sobre los fines, la decisión, la elección, el pensar, la función, el ejercicio, el acceso a los principios y la dignidad de la felicidad. La estrella identifica preguntas destacadas. Felicidad y tiempo está en construcción. Incluye preguntas sobre el peso de la fortuna, la duración y la continuidad de las actividades, una examinación y un enigma abierto.',
 'Fuentes\nTexto EN_libro1_v8 de la revisión activa, etiquetas v7.0, catálogos y pilotos del Laboratorio. Esta es una selección de la base completa.'
 ].join('\n\n'));
 $('back').onclick=()=>{if(historyStack.length)go(historyStack.pop(),false)};
 $('size').onchange=()=>{document.documentElement.style.fontSize=$('size').value+'px';if(state.group==='Árboles')drawHierarchy(state.key);else draw()};
 window.addEventListener('resize',draw);
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(draw);
  for(const id of ['board','middle','source','right'])observer.observe($(id));
 }
 go(entry(5),false);
}
// Vistas del catálogo semántico y del piloto gramatical.
const {X,seeds,H,args}=pack.terms;
const views=['Estática','Funcional','Lenguaje'];

const pagesize=5;
const seedBy=id=>seeds.find(s=>s.id===id);
const short=(s,n=85)=>limit(String(s||''),n);
const joinText=(...xs)=>xs.filter(Boolean).join('\n\n');
const counted=(n,singular,plural)=>n+' '+(n===1?singular:plural);
const stats=x=>counted(x.senses,'sentido','sentidos')+' · '+counted(x.uses,'manifestación','manifestaciones');
const seedFor=k=>{
 const x=X[k];
 return seedBy(x?.seed||X[x?.base]?.seed||X[x?.lex]?.seed)
};
function frame(k,options={}){
 const x=X[k],panel=options.panel||'links';
 const list=x[panel]||[];
 const preferred=k==='concepto:funcional:psuche'?'rel:arete--psuche':'';
 const initial=options.pick||preferred||list[0]?.k||'';
 const choice=list.find(r=>r.k===initial)?.k||list[0]?.k||'';
 const seed=seedFor(k);
 return {group:'Conceptos',key:k,panel,choice,rp:0,mode:x.mode??options.mode??0,
   focus:seed?.id||options.focus||'',note:options.note||''};
}
function focusItem(k,op={}){
 const x=X[k];
 if(x.mid){readMoment(x.mid,x.sub||'');return}
 if(x.kind==='Núcleo'){visit(k);return}
 const ctx=state.group==='Conceptos'?state:{};
 const scoped=x.base||x.kind.startsWith('Concepto')||x.kind==='Lexema'||x.lex;
 const opts={focus:scoped?'':ctx.focus,mode:ctx.mode,...op};
 if(!x.links.length&&x.base&&x.base!==k&&!x.tags?.length){
  go(frame(x.base,{pick:k}));modal(x.title,describeItem(k));return;
 }
 go(frame(k,opts));
}
function describeItem(k){
 const x=X[k],a=[];
 if(x.meta)a.push(x.meta);
 if(x.kind==='Concepto estático'){
  a.push(stats(x)+'.');
  if(!x.senses&&!x.uses)a.push('Esta entrada se explora por sus relaciones y etiquetas. Los pasajes etiquetados no asignan un sentido.');
 }
 if(x.desc)a.push(x.desc);
 if(x.kind==='Relación'&&!x.links.some(r=>X[r.k].sub))a.push('Sin localización disponible en el Libro I.');
 if(x.kind==='Ocurrencia')a.push('Expresión · '+x.context);
 if(x.kind==='Lexema'&&!x.n06&&!x.n08&&!x.modoLogos&&!x.amistad&&!x.muchos&&!x.camino)a.push('El inventario pertenece al análisis de las proposiciones del érgon. Cada ocurrencia corresponde a su formulación.');
 if(x.kind==='Sentido'&&!x.links.length&&!x.tags?.length)a.push('No hay un uso analizado ni un pasaje vinculado en esta edición.');
 if(x.draft&&x.kind!=='Evidencia')a.push('Propuesta editorial del piloto.');
 if(x.kind==='Sentido propuesto')a.push('Propuesta pendiente de revisión.');
 return a.filter(Boolean).join('\n\n')||'Sin descripción adicional en esta edición.';
}
function switchView(i){
 if(state.mode===i)return;
 const seed=seedBy(state.focus),x=X[state.key],base=X[x.base]||x;
 if(seed){
  const note=i===1&&seed.id==='energeia'?'Actividad reúne varias nociones. El vínculo con enérgeia es una remisión editorial.':
   i===1&&seed.id==='ergon'?'La vista funcional sigue la rama «Función propia» de érgon.':
   i===2?'El léxico corresponde a las proposiciones del piloto del érgon. Elegir una palabra no le asigna un sentido.':'';
  go(frame(seed.keys[i],{note}));return;
 }
 if(base.twin&&X[base.twin].mode===i){go(frame(base.twin));return}
 if(base.cross?.some(e=>X[e.k]?.mode===i)){
  go(frame(x.base||state.key,{panel:'cross',note:'Elegí una remisión editorial. No hay identidad directa entre estas entradas.'}));return;
 }
 const q=base.meta&&/[α-ωἀ-῾]/i.test(base.meta)?base.meta.split(' ')[0]:base.title.split(' / ')[0];
 $('lookup').value=q;
 $('lookup').focus();showMatches(i);
}
function secHeader(){
 const k=state.key,x=X[k];
 $('back').disabled=!historyStack.length;
 const path=$('path'),ctrl=$('ctrl');path.replaceChildren();ctrl.replaceChildren();
 btn(path,'Inicio',()=>go(entry(4)));
 el(path,'span','','›');el(path,'strong','',short(x.title,41));
 const bar=el(ctrl,'div','segs');bar.setAttribute('aria-label','Perspectiva');
 views.forEach((name,i)=>flag(btn(bar,name,()=>switchView(i)),state.mode===i));
 each($('starters'),(b,i)=>flag(b,seeds[i].id===state.focus));
 $('guide').textContent=state.note||(
 state.panel==='tags'?'Los pasajes y párrafos etiquetados pueden reunir varias acepciones.':
 state.panel==='tree'?'La jerarquía permite subir a una categoría o bajar a sus divisiones.':
 state.mode===1?'Elegí una relación para ver su dirección, procedencia y referencia.':
 state.mode===2?'Seguí una palabra hasta su expresión y la proposición en la que aparece.':
 'Elegí una rama para ver sus conexiones. Un doble clic en un momento abre la lectura.');
}
function secSource(){
 const k=state.key,x=X[k],seed=seedBy(state.focus);
 const stack=columns('source',x.kind),card=el(stack,'div','origin');
 if(x.meta)el(card,'div','eyebrow',short(x.meta,55));
 el(card,'h1','',short(x.title,100));
 if(x.kind==='Concepto estático'){
  if(x.desc)el(card,'p','',short(x.desc.split('\n')[0].split(/(?<=\.) (?=[A-ZÁÉÍÓÚ])/)[0],98));
  if(x.senses||x.uses)el(card,'p','',stats(x));
  const n=x.tags.filter(t=>X[t.k].sub).length;
  if(n)el(card,'p','',n+(n===1?' pasaje etiquetado.':' pasajes etiquetados.'));
 }else if(x.kind==='Concepto funcional'){
  const a=x.links.filter(e=>X[e.k].kind==='Relación');el(card,'p','',a.length+(a.length===1?' relación funcional':' relaciones funcionales'));
 }else if(x.kind==='Lexema'){
  const count=x.links.filter(r=>X[r.k].kind==='Ocurrencia').length;
  el(card,'p','',count+(x.meta==='Griego'?(count===1?' alineación':' alineaciones'):(count===1?' ocurrencia':' ocurrencias')));
 }else if(x.desc)el(card,'p','',short(x.desc,115));
 action(card,'Ver detalle',()=>modal(x.title,describeItem(k)),'info','small');
 const showPanel=(p,txt,sym)=>{
  if(!x[p]?.length||state.panel===p)return;
  action(card,txt,()=>go(frame(k,{panel:p,focus:state.focus,mode:state.mode})),sym,'small');
 };
 if(!x.tree?.every(t=>x.links.some(e=>e.k===t.k)))showPanel('tree','Ver jerarquía','layers');
 showPanel('tags','Ver todas las etiquetas','book');
 showPanel('cross','Otras entradas','next');
 if(state.panel!=='links')showPanel('links','Volver a la entrada','back');
 if(H[k])action(card,'Ver en Árboles',()=>jumpTree(k,false),'branch','small');
 if(x.base&&x.base!==k)action(card,'Volver al concepto',()=>focusItem(x.base),'back','small');
 if(x.kind==='Lexema'&&seed?.keys[3]){
  const other=seed.keys[3]===k?seed.keys[2]:seed.keys[3];
  action(card,'Ver '+X[other].title,()=>focusItem(other),'next','small');
 }
}
function textOnBranch(k){
 const x=X[k];
 if(x.kind==='Relación')return x.title;
 if(x.kind==='Ocurrencia')return x.context&&x.context!==x.title?x.title+' · '+x.context:x.title;
 if(x.kind==='Manifestación')return x.title+' · '+x.meta;
 if(x.kind==='Pasaje')return x.meta+' · '+x.title;
 if(x.kind==='Momento')return x.title+' · '+x.meta;
 if(x.kind==='Lexema')return x.title+' · '+x.meta;
 if(x.kind==='Proposición')return x.meta+' · '+x.title;
 if(x.kind.startsWith('Concepto')&&x.meta)return x.title+' · '+x.meta;
 return x.title;
}
function refOf(k){
 const x=X[k];if((x.n06||x.n08||x.n09||x.modoLogos||x.amistad||x.muchos||x.camino)&&x.pasaje)return x.pasaje;if(x.sub)return k;
 if(x.kind==='Evidencia'||x.kind==='Relación'||x.kind==='Sentido')return x.links.find(e=>X[e.k].sub)?.k;
 if(x.kind==='Manifestación'||x.kind==='Proposición'){
  const evidence=x.links.find(e=>X[e.k].kind==='Evidencia');
  if(evidence)return refOf(evidence.k);
 }
}
function termDetail(k){
 const x=X[k],box=$('detail');box.replaceChildren();
 const txt=el(box,'div'),bar=el(box,'div','actions');
 el(txt,'div','eyebrow',x.kind+(x.meta&&x.kind!=='Relación'?' · '+short(x.meta,55):''));
 el(txt,'h2','',short(x.title,155));
 let body=x.kind==='Relación'?x.desc:x.desc||x.context||'';
 if(x.draft&&x.kind!=='Evidencia')body='Propuesta editorial · '+body;
 if(x.kind==='Concepto estático'&&(x.senses||x.uses))body=joinText(body,stats(x));
 if(x.kind==='Sentido'&&!x.links.length)body=joinText(body,'Sin manifestaciones vinculadas en esta edición.');
 if(x.kind==='Evidencia'&&x.meta==='Bibliográfica')body=joinText(body,'Referencia bibliográfica del piloto.');
 el(txt,'p','lead',short(body,300));
 const sub=refOf(k);
 if(sub)action(bar,'Leer '+X[sub].meta,()=>readMoment(X[sub].mid,sub),'book','button primary');
 else if(x.mid)action(bar,'Leer momento',()=>readMoment(x.mid),'book','button primary');
 if((k==='prop.ergon.p04'||state.key==='prop.ergon.p04')&&D['ergon:h.ergon.vida'])
  action(bar,'Felicidad y tiempo',()=>visit('ergon:h.ergon.vida'),'ask');
 if(x.sub)action(bar,'Ver en la obra',()=>visit(k),'layers');
 if(x.kind==='Núcleo')action(bar,'Abrir núcleo',()=>visit(k),'next','button primary');
 else if(x.links.length&&!x.mid&&k!==state.key&&x.kind!=='Relación')
  action(bar,'Explorar',()=>focusItem(k),'next',sub?'button':'button primary');
 if(x.tags?.length)action(bar,'Etiquetas ('+x.tags.length+')',()=>focusItem(k,{panel:'tags'}),'layers');
 if(x.kind==='Relación'||body.length>300||x.kind==='Manifestación'||x.kind==='Ocurrencia'||x.kind==='Proposición')
  action(bar,x.kind==='Relación'?'Ver relación':'Ver detalle',()=>modal(x.title,describeItem(k)),'info');
}
function termBranch(stack,e,mid){
 const k=e.k,x=X[k],moment=x.kind==='Momento';
 const b=btn(stack,'',()=>{
  if(mid){
   if(state.choice===k)return;
   historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
   state.choice=k;state.rp=0;$('back').disabled=false;termRight();
  }else if(moment){
   termDetail(k);
  }else focusItem(k);
 },'node');
 b.dataset.key=k;b.dataset.kind=x.kind;
 const c=el(b,'span','ct');
 let info=e.v;
 if(x.kind==='Ocurrencia'||x.kind==='Sintagma')info+=' · '+x.meta;
 if(x.kind==='Ocurrencia'&&x.greek&&e.v==='Ocurrencia')info+=' · '+x.greek;
 if(x.kind==='Relación')info=e.v==='Sale'?'Desde este concepto':'Hacia este concepto';
 if(x.kind==='Manifestación'&&info.startsWith('Uso ·'))info='Manifestación';
 if(x.draft&&x.kind==='Manifestación')info='Uso en revisión · '+x.caption;
 if(x.kind==='Pasaje'&&!mid)info='Leer · '+e.v.toLowerCase();
 el(c,'small','',info);el(c,'span','title',short(textOnBranch(k,state.key),97));
 b.title=textOnBranch(k,state.key);
 if(moment){
  icon(b,'book');b.title='Doble clic o Enter para leer';
  b.addEventListener('dblclick',()=>readMoment(k));
  b.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();readMoment(k)}});
 }else if(!mid)icon(b,x.sub?'book':'arrow',16);
 return b;
}
function termRight(){
 const r=state.choice,x=X[r]||X[state.key],root=state.key;
 for(const button of $('middle').querySelectorAll('.node'))flag(button,button.dataset.key===r);
 let all=x.links.filter(a=>a.k!==root);
 if(x.kind==='Evidencia'||x.kind==='Pasaje'||x.kind==='Manifestación'||x.kind==='Proposición'||x.kind==='Sentido'){
  const sub=refOf(r);
  if(sub&&!all.some(a=>a.k===X[sub].mid))all=[...all,{k:X[sub].mid,v:'Momento'}];
 }
 const p=state.rp,stack=columns('right',x.kind==='Relación'?'Extremo y fuente':'Conexiones',p,Math.ceil(all.length/pagesize),i=>{state.rp=i;termRight()});
 for(const e of visible(all,p,pagesize))termBranch(stack,e,false);
 if(!all.length){
  const hint=x.kind==='Momento'?'Doble clic en el momento o elegí Leer momento.':x.kind==='Sentido'?'Este sentido no tiene usos analizados en el piloto.':'No hay más conexiones documentadas en esta rama.';
  const box=el(stack,'div','empty',hint);
  if(x.tags?.length)action(box,'Ver etiquetas',()=>focusItem(r,{panel:'tags'}),'layers');
  else if(x.ref)el(box,'p','',x.ref);
 }
 termDetail(r||root);draw();
}
function renderTerms(){
 secHeader();secSource();
 const x=X[state.key],list=x[state.panel]||[],i=Math.max(0,list.findIndex(e=>e.k===state.choice)),p=Math.floor(i/pagesize);
 const caption=({tree:'Jerarquía',tags:'Pasajes y párrafos',cross:'Remisiones'})[state.panel]||
  (x.kind==='Concepto funcional'?'Relaciones':x.kind==='Lexema'?'Apariciones':x.kind==='Concepto estático'?'Explorar':'Vínculos');
 const stack=columns('middle',caption,p,Math.ceil(list.length/pagesize),i=>go({...state,choice:list[i*pagesize].k,rp:0}));
 for(const e of visible(list,p,pagesize))termBranch(stack,e,true);
 if(!list.length)el(stack,'div','empty','Sin otras conexiones para esta entrada.');
 termRight();
}
function fold(s){
 return normalize(String(s||'')).replace(/ς/g,'σ').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
}
const translit=raw=>fold(raw).replace(/[α-ω]/gu,c=>({'α':'a','β':'b','γ':'g','δ':'d','ε':'e','ζ':'z','η':'e','θ':'th','ι':'i','κ':'k','λ':'l','μ':'m','ν':'n','ξ':'x','ο':'o','π':'p','ρ':'r','σ':'s','τ':'t','υ':'u','φ':'ph','χ':'ch','ψ':'ps','ω':'o'})[c]||c);
const kinds=['Concepto estático','Concepto funcional','Sentido','Sentido propuesto','Relación','Lexema','Sintagma','Ocurrencia','Manifestación','Evidencia','Proposición','Pasaje','Momento','Núcleo','Párrafo'];
const searchIndex=Object.entries(X).map(([k,x])=>{
 const main=[x.title,x.meta,x.greek,x.ref,x.sub&&x.meta,...(x.alias||'').split(' ')].filter(Boolean).map(fold);
 const allText=[...main,x.context,x.prop,x.kind,k.split(':').at(-1).replaceAll('_',' '),x.kind==='Manifestación'?x.desc:'',x.base&&X[x.base].title,x.lex&&X[x.lex].title].filter(Boolean).join(' ');
 return {k,kind:x.kind,main,hay:fold(allText+' '+translit(allText))};
});
function matches(raw,filter){
 const q=fold(raw),parts=q.split(' ');
 const found=[];
 for(const item of searchIndex){
  const {k,main,hay,kind}=item;
  if(filter!=null&&X[k].mode!==filter)continue;
  if(!parts.every(w=>hay.includes(w)))continue;
  const score=main.includes(q)?0:main.some(h=>h.startsWith(q))?1:main.some(h=>h.includes(q))?2:3;
  found.push({k,kind,score});
 }
 return found.sort((a,b)=>a.score-b.score||kinds.indexOf(a.kind)-kinds.indexOf(b.kind));
}
function hideMatches(){$('suggest').hidden=true;$('lookup').setAttribute('aria-expanded','false')}
function showMatches(filter=null){
 const input=$('lookup'),q=input.value.trim(),box=$('suggest');
 if(!q){hideMatches();return}
 const results=matches(q,filter);
 box.replaceChildren();box.hidden=false;input.setAttribute('aria-expanded','true');
 const row=el(box,'div','resultBar');
 el(row,'strong','',filter==null?(results.length===1?'1 resultado':results.length+' resultados'):'Sin equivalencia directa. Coincidencias en '+views[filter]+' · '+results.length);
 btn(row,'Cerrar',hideMatches);
 if(filter!=null)btn(row,'Buscar en todo',()=>showMatches());
 if(!results.length)el(box,'p','empty','Probá con alma, λόγος, ordena, según razón o 1098a16.');
 const grouped=new Map();
 for(const r of results){
  if(!grouped.has(r.kind))grouped.set(r.kind,[]);
  grouped.get(r.kind).push(r.k);
 }
 const shortNames=['Conceptos estáticos','Conceptos funcionales','Sentidos','Sentidos en estudio','Relaciones','Lexemas','Sintagmas','Ocurrencias','Manifestaciones','Evidencias','Proposiciones','Pasajes','Momentos','Núcleos','Párrafos'];
 for(const [kind,ids] of grouped){
  el(box,'div','resultGroup',shortNames[kinds.indexOf(kind)]+' · '+ids.length);
  let cursor=0;
  function batch(){
   for(const k of ids.slice(cursor,cursor+5)){
    const x=X[k];
    const b=btn(box,'',()=>{
     hideMatches();
     if(x.mid){readMoment(x.mid,x.sub||'');return}
     if(x.kind==='Núcleo'){visit(k);return}
     if(x.kind==='Relación'){go(frame(x.from,{pick:k}));return}
     if(x.kind==='Sentido'||x.kind==='Sentido propuesto'){go(frame(x.base,{pick:k}));return}
     focusItem(k,{focus:seedFor(k)?.id||''});
    },'hit');
    const prelim=[x.meta,x.context,x.greek,x.base&&x.base!==k&&x.kind!=='Relación'?X[x.base].title:'',x.ref].filter(Boolean);
    el(b,'span','',short(x.title,102));el(b,'small','',short([...new Set(prelim)].join(' · '),106));
   }
   cursor+=5;
  }
  batch();
  if(ids.length>cursor){
   const rest=btn(box,'Ver los '+ids.length+' resultados',()=>{
    const end=rest.nextSibling;rest.remove();
    const endAt=box.children.length;while(cursor<ids.length)batch();
    if(end)for(const extra of Array.from(box.children).slice(endAt))box.insertBefore(extra,end);
   },'moreHits');
  }
 }
 box.scrollTop=0;
}
function initTerms(){
 const lookup=$('lookup');
 for(const s of seeds){
  const b=btn($('starters'),'',()=>{
   const i=state.mode;
   go(frame(s.keys[i],{note:i===1&&s.id==='ergon'?'Se muestra la rama Función propia.':i===1&&s.id==='energeia'?'Actividad remite a enérgeia y a otras entradas.':''}));
  });
  el(b,'span','greek',s.gr);el(b,'span','',s.es.split(' / ')[0]);b.title=s.es;
 }
 lookup.addEventListener('input',()=>showMatches());
 lookup.addEventListener('focus',()=>showMatches());
 $('lookupGo').onclick=()=>{if(!lookup.value.trim()){lookup.focus();return}showMatches()};
 const arrows=e=>{
  const options=[...$('suggest').querySelectorAll('.hit')],at=options.indexOf(e.target);
  if(e.key==='Escape'){e.preventDefault();lookup.focus();hideMatches();return}
  if(e.key==='Enter'&&e.target===lookup&&!e.isComposing){
   e.preventDefault();if($('suggest').hidden)showMatches();else options[0]?.click();return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key)||!options.length||$('suggest').hidden)return;
  e.preventDefault();const next=at+(e.key==='ArrowDown'?1:-1);
  if(next<0){lookup.focus();return}options[Math.min(next,options.length-1)].focus();
 };
 $('wordSearch').addEventListener('keydown',arrows);
 document.addEventListener('pointerdown',e=>{if(!$('wordSearch').contains(e.target))hideMatches()});
}

const soul='concepto:estatico:psuche';
const relation={especie:'Especie',parte:'Parte',division:'División',agrupacion:'Grupo'};
const hKeys=Object.keys(H);
// Las ramas de lectura se distinguen de las relaciones jerárquicas del catálogo.
// La clave local conserva el contexto de cada vista sin modificar la entrada.
const readingNodes=new Map(),readings=new Map();
const ownerKey=k=>readingNodes.get(k)?.owner||k;
const itemKey=k=>readingNodes.get(k)?.id||k;
const isUse=k=>X[itemKey(k)].kind==='Manifestación';
const baseKey=k=>X[k].mode===1&&X[k].twin?X[k].twin:k;
const auxOpen=k=>state.readings.includes(k);
for(const k of hKeys){
 const base=baseKey(k);
 const entries=X[base].links.filter(e=>X[e.k].kind.startsWith('Sentido')||X[e.k].kind==='Manifestación');
 function attach(id,up){
  const key=k+'|'+id,node={owner:k,id,up,kids:[]};
  readingNodes.set(key,node);
  if(X[id].kind.startsWith('Sentido'))node.kids=X[id].links.filter(e=>X[e.k].kind==='Manifestación').map(e=>attach(e.k,key));
  return key;
 }
 const roots=entries.map(e=>attach(e.k,k));
 const count=roots.filter(v=>!isUse(v)).length,loose=roots.length-count;
 if(roots.length)readings.set(k,{roots,count,loose});
}
// Correspondencias editoriales locales. Cada filtro restringe las ocurrencias
// a las formulaciones pertinentes. Ninguna modifica el análisis gramatical.
const lexRules={
 psuche:['alma','grc.psyche'],
 logos:['razon','grc.logos'],
 ergon:['funcion','grc.ergon'],
 ergon_funcion:['funcion','grc.ergon'],
 energeia:['actividad','ejercicio','grc.energeia'],
 energeia_actividad:['actividad','ejercicio','grc.energeia'],
 actividad:['actividad','ejercicio','grc.energeia'],
 arete:['virtud','excelencia'],
 excelencia:['excelencia','excelente.adj'],
 anthropos:['humano.adj','grc.anthropos'],
 agathon:['bien'],
 eudaimonia:['felicidad'],
 dunamis:['potencia'],dunamis_potencia:['potencia'],
 kitharistike:['citarista','citara','tocar'],
 zoe:[['vida',/\.ergon\.p0[12]\./]],
 bios:[['vida',/\.ergon\.p04\./]],
 logon:[['razon',/\.ergon\.p0[12]\./],['grc.logos',/\.ergon\.p01\./]],
 logou_relacion:[['razon',/\.ergon\.p03\./],['grc.logos',/\.ergon\.p03\./]],
 meta_logou:[['razon',/\.ergon\.p03\./],['grc.logos',/\.ergon\.p03\./]],
 kata_logon:[['razon',/\.razon_seg$/],['grc.logos',/\.razon_seg$/]],
 me_aneu_logou:[['razon',/\.razon_sin$/],['grc.logos',/\.razon_sin$/]]
};
const compareEN={
 'gl89.a1':['1098a8-12','El citarista y el buen citarista sirven como ejemplo de una misma función.'],
 'gl89.b1':['1098a7-8','La formulación generaliza la comparación entre quien ejerce una función y quien la cumple de modo ejemplar.'],
 'gl89.a2':['1098a8-12','El ejemplo distingue tocar la cítara de tocarla bien.'],
 'gl89.b2':['1098a8-12','La virtud añade excelencia al desempeño de la función.'],
 'ach89.mayor':['1098a12-16','Compará la premisa con el paso de la función humana a su buen ejercicio.'],
 'ach89.menor':['1098a7-8','La autora formula como premisa lo que aquí se presenta en una hipótesis.'],
 'ach89.conclusion':['1098a16-18','Compará la conclusión con la caracterización del bien humano.'],
 'ach89.virtud':['1098b31-1099a3','La distinción entre disposición y actividad permite comparar la tesis de la primera consumación. Esa terminología es interpretativa.'],
 'ach89.felicidad':['1098b31-1099a3','La diferencia entre posesión y ejercicio ofrece un contexto para la segunda consumación. Esa terminología es interpretativa.']
};
function citationFor(id){
 const x=X[id],p=X[x.prop],compare=compareEN[x.prop.slice(5)];
 const sources=p.links.map(e=>X[e.k]).filter(z=>z.kind==='Evidencia');
 const by=compare?sources[0].title.split(' · ')[0]:'';
 // P4 incluye dos pasajes. La frase «en una vida entera» tiene evidencia propia.
 const life=phraseChain(id).includes('sint.ergon.p04.20');
 const sub=compare?'subunidad:'+compare[0]:sources.find(z=>z.ref===(life?'1098a18-20':sources[0].ref)).links.find(e=>X[e.k].sub).k;
 return {sub,p,by,note:compare?.[1],source:sources[0].title};
}
const lexicalRoots=new Map();
const isLexNode=k=>readingNodes.get(k)?.lexical;
function lexNode(owner,up,id,role='',path=up){
 const key=path+'|'+id;
 readingNodes.set(key,{id,up,owner,role,lexical:true,kids:[]});
 return key;
}
function phraseChain(occ){
 const chain=[];
 let cur=occ;
 while(cur){
  const next=X[cur].links.find(e=>X[e.k].kind==='Sintagma'&&e.v.startsWith('En '))?.k;
  if(!next||chain.includes(next))break;
  chain.push(next);cur=next
 }
 return chain
}
function lexicalPhrase(occ){
 const chain=phraseChain(occ);
 if(occ.endsWith('.razon_sin'))return chain.find(t=>X[t].title==='no sin razón')||chain[0];
 return chain.find(t=>X[t].title===X[occ].context)||chain[0];
}
for(const k of hKeys){
 const rules=lexRules[k.split(':').at(-1)];
 if(!rules)continue;
 const roots=[];
 for(const rule of rules){
  const [slug,filter]=Array.isArray(rule)?rule:[rule];
  const lex='lex.'+(slug.startsWith('grc.')?'':'es.')+slug;
  const occ=X[lex].links.map(e=>e.k).filter(id=>X[id].kind==='Ocurrencia'&&!X[id].muchos&&!X[id].camino&&(!filter||filter.test(id)));
  if(!occ.length)continue;
  const key=lexNode(k,k,lex),phrases=new Map();
  roots.push(key);
  for(const id of occ){
   const s=lexicalPhrase(id);
   if(!phrases.has(s)){
    const group=lexNode(k,key,s);phrases.set(s,group);readingNodes.get(key).kids.push(group);
   }
   const g=phrases.get(s);
   readingNodes.get(g).kids.push(lexNode(k,g,id));
  }
 }
 if(roots.length)lexicalRoots.set(k,roots)
}
// Se despliega la estructura de la formulación completa a pedido. Se siguen
// solo componentes sintácticos descendentes y se conserva su función.
function fullSyntax(owner,prop){
 const key=lexNode(owner,owner,prop,'','oracion|'+owner);
 function fill(root,id){
  const node=readingNodes.get(root);
  for(const e of X[id].links){
   const child=X[e.k];
   if(e.v.startsWith('En ')||!['Sintagma','Ocurrencia'].includes(child.kind))continue;
   const c=lexNode(owner,root,e.k,e.v);node.kids.push(c);
   if(child.kind==='Sintagma')fill(c,e.k);
   else readingNodes.get(c).kids.push(lexNode(owner,c,child.lex,'Lema'))
  }
 }
 fill(key,prop);
 return key
}
function toggleSyntax(k){
 const owner=ownerKey(k),x=X[itemKey(k)],prop=x.prop||itemKey(k);
 const root=fullSyntax(owner,prop);
 const open=[...state.open,root,...readingNodes.get(root).kids];
 go({...state,key:root,open:[...new Set(open)],sentence:root,scroll:null});
}
function closeSyntax(){
 const owner=ownerKey(state.sentence);
 go({...state,key:owner,sentence:null,scroll:null});
}
function lexicalButton(holder,k,panel=false){
 const items=lexicalRoots.get(k);
 if(!items){
  if(panel)el($('fdetail'),'p','fref','Sin vínculos léxicos registrados para esta entrada en el piloto del érgon.');
  return
 }
 const active=state.lexical.includes(k);
 const caption=panel?(active?'Ocultar léxico':'Ver léxico en el árbol'):(active?'− ':'+ ')+'Léxico · '+items.length;
 const button=btn(holder,caption,()=>toggleLex(k),panel?'button lexpanel':'lexbtn');
 button.title=(active?'Ocultar ':'Desplegar ')+counted(items.length,'lexema','lexemas')+' de '+X[k].title;
 button.setAttribute('aria-expanded',String(active));button.setAttribute('aria-label',button.title)
}
function toggleLex(k){
 const close=state.lexical.includes(k);
 saveScroll();historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
 state.lexical=close?state.lexical.filter(v=>v!==k):[...state.lexical,k];
 state.key=k;state.topBranch={...state.topBranch,[k]:'lex'};
 if(state.sentence&&ownerKey(state.sentence)===k)state.sentence=null;
 drawHierarchy(k,!close);treeTrail();treeDetail();
 Array.from($('fnodes').children).find(e=>e.dataset.key===k)?.querySelector('.lexbtn')?.focus({preventScroll:true})
}
function readOccurrence(k){
 const id=itemKey(k),x=X[id],{sub,by,p,note}=citationFor(id);
 const title=by?'Para comparar con '+by:'Formulación del piloto · '+p.meta;
 const text=by?note+' El fragmento resaltado es un paralelo editorial.':'El resaltado indica el pasaje que fundamenta la formulación. La redacción puede variar.';
 readMoment(X[sub].mid,sub,{title,body:'«'+p.title+'» '+text});
}
function lexLabel(b,k){
 const {id,role,up}=readingNodes.get(k),x=X[id],kind=x.kind;
 const usage=kind==='Ocurrencia',phrase=kind==='Sintagma';
 const parentItem=X[itemKey(up)];
 el(b,'small','',kind+(role?' · '+role:kind==='Lexema'?' · '+x.meta:''));
 const greek=kind==='Lexema'&&x.meta==='Griego';
 const aligned=usage&&x.greek?x.title+' · '+x.greek:x.title;
 el(b,'span',greek?'greek':'',phrase||kind==='Proposición'?short(x.title,69):aligned);
 if(phrase&&parentItem.kind==='Lexema')el(b,'span','lexsource',x.meta);
 if(usage){
  const {sub,by}=citationFor(id);
  const line=el(b,'span','fanchor');icon(line,'book',14);el(line,'span','',(by?'Comparar · ':'')+X[sub].meta);
  b.title='Doble clic o Enter para '+(by?'comparar con la Ética':'leer la Ética')+' · '+x.meta;
  b.setAttribute('aria-label',x.title+' · '+b.title);
  b.addEventListener('dblclick',e=>{e.preventDefault();readOccurrence(k)});
  b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat){selectInTree(k);readOccurrence(k)}}})
 }
}
function lexPanel(box,k){
 const node=readingNodes.get(k),x=X[node.id],owner=X[node.owner],kids=node.kids;
 const head=el(box,'div','fblurb');
 el(head,'small','',x.kind);el(head,'small','',owner.title);
 el(box,'h1',x.meta==='Griego'?'greek':'',x.title);
 if(x.kind==='Lexema'){
  el(box,'p','frel',x.meta+' · '+x.desc);
  if(kids.length){
   el(box,'p','',x.meta==='Griego'?'Se muestran las alineaciones griegas registradas para este concepto.':'Selección editorial de usos del lexema en las formulaciones del piloto del érgon.');
  }
 }else{
  const prop=x.prop||node.id,form=X[prop];
  el(box,'p','frel',form.meta);
  if(x.kind!=='Proposición')el(box,'p','','«'+form.title+'»');
  if(x.kind==='Ocurrencia'){
   const {sub,by,note,source}=citationFor(node.id),chain=phraseChain(node.id);
   el(box,'p','fref','Lexema · '+X[x.lex].title+' · '+X[x.lex].desc);
   if(x.greek)el(box,'p','greek','Forma griega alineada · '+x.greek);
   el(box,'p','fref','Sintagma · '+X[chain[0]].title);
   const role=x.links.find(e=>e.k===chain[0])?.v;
   if(role)el(box,'p','fref','Función · '+role.replace(/^En /,''));
   if(by){el(box,'p','fproposal','Fuente · '+source);el(box,'p','',note+' Se abre un pasaje relacionado para comparar.')}
   else el(box,'p','','El pasaje fundamenta la formulación del piloto. Las palabras pueden variar respecto de la traducción.');
   action(box,(by?'Comparar ':'Leer ')+X[sub].meta,()=>readOccurrence(k),'book','button primary')
  }else if(x.kind==='Proposición')el(box,'p','',x.desc);
  else el(box,'p','fref','Sintagma '+x.desc.split('\n')[0]);
 }
 if(kids.length){
  const noun=X[itemKey(kids[0])].kind.toLowerCase();
  const what=k.startsWith('oracion|')&&noun!=='lexema'?'componentes':noun+(kids.length===1?'':'s');
  const row=el(box,'div','frow');
  btn(row,(isOpen(k)?'Plegar ':'Desplegar ')+what,()=>branch(k),'button')
 }
 const nav=el(box,'div','frow');
 if(k.startsWith('oracion|'))btn(nav,'Cerrar oración',closeSyntax,'button');
 else if(x.prop)btn(nav,'Ver oración en el árbol',()=>toggleSyntax(k),'button');
 btn(nav,'Volver al concepto',()=>pointAt(node.owner),'button');
}

// Los nodos de una ruta son locales a esa rama. El registro editorial se comparte.
const argumentRoots=new Map();
const isArgumentNode=k=>readingNodes.get(k)?.argument;
for(const [id,f] of Object.entries(args.cards)){
 if(!D[id])continue;
 Object.assign(D[id],{title:f.title,desc:f.desc});
 X[id]={...D[id],kind:'Ficha',links:[]};
}
for(const [id,n] of Object.entries(args.nuclei)){
 if(D[id])D[id].links=[...new Set([...D[id].links,...n.fichas.map(v=>v.id).filter(k=>D[k])])];
 for(const entry of [X[id],D[id]])if(entry)Object.assign(entry,{title:n.title,desc:n.desc})
}
function argumentNode(owner,up,id,reason){
 const k=up+'|arg|'+id;
 const item={id,up,owner,reason,argument:true,kids:[]};
 readingNodes.set(k,item);
 const append=(target,why)=>{if(X[target])item.kids.push(argumentNode(owner,k,target,why))};
 if(args.nuclei[id]){
  for(const f of args.nuclei[id].fichas){
   append(f.id,f.direct?'Remisión explícita':'Pasaje compartido · '+f.shared.map(s=>D[s].meta).join(', '))
  }
 }else if(args.propositions[id]){
  const p=args.propositions[id];
  for(const n of p.links)append(n.id,n.reused.length?'Reutiliza una manifestación':'Pasaje compartido · '+n.shared.map(s=>D[s].meta).join(', '));
  for(const f of p.fichas)append(f,'La ficha usa esta proposición en su argumento.')
 }
 return k
}
for(const k of hKeys){
 const ids=[k,X[k].twin].filter(Boolean),props=[],cores=[],lemmas=new Map();
 for(const lex of lexicalRoots.get(k)||[]){
  for(const phrase of readingNodes.get(lex).kids){
   const p=X[itemKey(phrase)].prop;
   if(!lemmas.has(p))lemmas.set(p,new Set());
   lemmas.get(p).add(X[itemKey(lex)].title)
  }
 }
 for(const [id,p] of Object.entries(args.propositions)){
  const words=lemmas.get(id),uses=ids.some(a=>p.concepts.includes(a));
  if(uses||words)props.push(argumentNode(k,k,id,[uses?'Reutiliza una manifestación del concepto.':'',words?'Vínculo léxico del piloto · '+[...words].join(', '):''].filter(Boolean).join(' ')))
 }
 for(const [id,n] of Object.entries(args.nuclei)){
  const uses=ids.some(a=>n.concepts.includes(a)),func=ids.some(a=>n.functions.includes(a));
  const pilot=X[id].links.some(e=>X[e.k]?.draft&&ids.includes(X[e.k].base));
  const why=[uses?'Manifestación registrada en el núcleo.':'',func?'El núcleo remite a una relación funcional del concepto.':'',pilot?'Manifestación de ψυχή propuesta en esta edición.':''].filter(Boolean).join(' ');
  if(why)cores.push(argumentNode(k,k,id,why))
 }
 if(props.length||cores.length)argumentRoots.set(k,{props,cores});
}
function argSwitch(host,k,which){
 const count=argumentRoots.get(k)?.[which].length;
 if(!count)return;
 const active=state[which].includes(k);
 const label=which==='props'?'Proposiciones':'Núcleos';
 const t=btn(host,(active?'− ':'+ ')+label+' · '+count,()=>{
  saveScroll();historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
  state[which]=active?state[which].filter(v=>v!==k):[...state[which],k];
  state.topBranch={...state.topBranch,[k]:which};state.key=k;
  drawHierarchy(k,!active);treeTrail();treeDetail();
 },'argbtn');
 t.dataset.group=which;t.setAttribute('aria-expanded',String(active));
 t.title=(active?'Ocultar ':'Desplegar ')+label.toLowerCase()+' de '+X[k].title;
 t.setAttribute('aria-label',t.title+' · '+count)
}
function readCard(id){
 const f=args.cards[id];
 const blocks=f.steps.map((v,i)=>[String(i+1)+'. '+(v.title||'Paso')+(v.ref?' · '+v.ref:''),v.body].filter(Boolean).join('\n'));
 modal(f.title,[f.desc,...blocks,D[id].more].filter(Boolean).join('\n\n'));
 if(id==='editorial:faq.lab.felicidad'&&D['ergon:h.ergon.vida']){
  const box=$('infoBody');el(box,'h3','','Paso 6 · Pasajes');
  for(const ref of ['subunidad:1098a18-20','subunidad:1100a3-5']){
   btn(box,'§'+D[ref].p+' · '+D[ref].title,()=>{$('info').close();readMoment(parent[ref],ref)},'fread');
  }
  btn(box,'Felicidad y tiempo',()=>{$('info').close();visit('ergon:h.ergon.vida')},'button');
 }
}
function argumentLabel(b,k){
 const node=readingNodes.get(k),x=X[node.id];
 const card=x.kind==='Ficha',shared=node.reason.startsWith('Pasaje compartido');
 el(b,'small','',card?(shared?'Ficha · mismo pasaje':'Ficha'):x.kind==='Núcleo'?'Núcleo · '+x.meta:x.meta);
 el(b,'span','',short(x.title,104));
 if(card){
  b.title='Doble clic o Enter para leer · '+x.title;
  b.addEventListener('dblclick',e=>{e.preventDefault();readCard(node.id)});
  b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat){selectInTree(k);readCard(node.id)}}})
 }else if(x.kind==='Proposición')el(b,'span','lexsource','Proposición');
}
function argumentPanel(box,k){
 const node=readingNodes.get(k),id=node.id,x=X[id];
 const core=args.nuclei[id],prop=args.propositions[id],card=args.cards[id];
 el(box,'small','',x.kind+(x.meta?' · '+x.meta:''));
 el(box,'h1','',x.title);
 el(box,'p','frel',node.reason);
 if(card){
  action(box,'Leer ficha',()=>readCard(id),'book','button primary');
  btn(el(box,'div','frow'),'Ver en Fichas y núcleos',()=>visit(id),'button')
 }
 if(x.desc)el(box,'p','',x.desc);
 if((id==='nucleo:n04'||id==='prop.ergon.p04')&&D['ergon:h.ergon.vida'])
  action(box,'¿Qué añade una vida entera?',()=>visit('ergon:h.ergon.vida'),'ask');
 if(core&&D[id].more)el(box,'p','fref',D[id].more);
 if(prop&&!prop.refs.length)el(box,'p','fproposal','Reconstrucción de un comentarista. La ficha identifica su procedencia.');
 if(node.kids.length){
  const group=core?'fichas':'conexiones';
  const row=el(box,'div','frow');
  btn(row,(isOpen(k)?'Plegar ':'Desplegar ')+group+' ('+node.kids.length+')',()=>branch(k),'button');
  if(core){
   el(box,'h2','','Fichas vinculadas');
   for(const child of node.kids){
    const target=readingNodes.get(child);
    const b=btn(box,'',()=>readCard(target.id),'fread');
    el(b,'strong','',X[target.id].title);el(b,'small','',target.reason)
   }
  }
 }else if(core)el(box,'p','fref','Sin ficha con remisión o pasaje común en este catálogo.');
 const refs=(core||prop||card).refs.filter(s=>X[s]?.sub);
 if(refs.length){
  el(box,'h2','','Pasajes de la Ética');
  for(const r of refs)btn(box,X[r].meta+' · '+X[r].title,()=>readMoment(X[r].mid,r),'fread')
 }
 const row=el(box,'div','frow');
 if(core)btn(row,'Ver en Fichas y núcleos',()=>visit(id),'button');
 btn(row,'Volver al concepto',()=>pointAt(node.owner),'button')
}

function shownKids(k){
 const normal=isOpen(k)?kids(k,state.only):[];
 const extra=auxOpen(k)?readings.get(k).roots:[];
 const lexical=state.lexical.includes(k)?lexicalRoots.get(k):[];
 const sentence=state.sentence&&ownerKey(state.sentence)===k?[state.sentence]:[];
 const groups={props:state.props.includes(k)?argumentRoots.get(k).props:[],cores:state.cores.includes(k)?argumentRoots.get(k).cores:[],lex:lexical,sense:extra};
 const top=state.topBranch?.[k],first=groups[top]||[];
 return [...sentence,...first,...Object.entries(groups).filter(([key])=>key!==top).flatMap(([,v])=>v),...normal]
}
function readUse(k){
 const sub=refOf(itemKey(k));
 if(sub)readMoment(X[sub].mid,sub)
}
function setReadingButton(holder,k,full=false){
 const meta=readings.get(k);
 if(!meta)return;
 const {count,loose}=meta,open=auxOpen(k);
 const noun=count&&loose?'Sentidos y usos':count?'Sentidos':'Manifestaciones';
 const total=count+loose;
 const label=counted(count,'sentido','sentidos')+(loose?' y '+counted(loose,'uso sin clasificar','usos sin clasificar'):'');
 const caption=full?(open?'Ocultar en el árbol':'Mostrar en el árbol'):(open?'− ':'+ ')+noun+' · '+total;
 const b=btn(holder,caption,()=>changeReadings(k),full?'button fshow':'freading');
 b.title=(open?'Ocultar ':'Mostrar ')+label+' · '+X[k].title;
 b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(open))
}
function changeReadings(k){
 const open=auxOpen(k);
 saveScroll();historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
 state.readings=open?state.readings.filter(a=>a!==k):[...state.readings,k];
 state.topBranch={...state.topBranch,[k]:'sense'};state.key=k;drawHierarchy(k,!open);treeTrail();treeDetail();
 const node=Array.from($('fnodes').children).find(n=>n.dataset.key===k);
 node?.querySelector('.freading')?.focus({preventScroll:true});
}
function semanticPanel(box,k){
 const node=readingNodes.get(k),x=X[node.id],concept=X[node.owner];
 const sub=refOf(node.id);
 const headline=el(box,'div','fblurb');
 el(headline,'small','',x.kind);
 el(headline,'small','',concept.title);
 el(box,'h1',isUse(k)?'greek':'',x.caption||x.title);
 if(x.caption)el(box,'p','greek',x.title);
 if(x.draft||x.kind==='Sentido propuesto')el(box,'p','fproposal','Propuesta editorial en revisión');
 if(concept.mode===1)el(box,'p','fref','Lectura de la entrada estática correspondiente.');
 if(isUse(k)){
  if(readingNodes.has(node.up))el(box,'p','frel','Sentido · '+X[itemKey(node.up)].title);
  else el(box,'p','frel','Manifestación sin sentido asignado.');
 }
 if(x.desc)el(box,'p','',x.caption?x.desc.slice(x.caption.length+2):x.desc);
 if(isUse(k)){
  if(sub){
   el(box,'p','fref',D[X[sub].mid].title);
   action(box,'Leer '+X[sub].meta,()=>readUse(k),'book','button primary');
   el(box,'p','fref','También podés hacer doble clic en la manifestación o pulsar Enter.');
  }
 }else{
  const n=node.kids.length;
  if(n){
   btn(box,(isOpen(k)?'Plegar ':'Desplegar ')+counted(n,'manifestación','manifestaciones'),()=>branch(k),'button primary');
  }else el(box,'p','fref','Sin manifestaciones registradas para este sentido.');
  for(const r of x.links.filter(e=>X[e.k].sub)){
   btn(box,'Leer referencia · '+X[r.k].meta,()=>readMoment(X[r.k].mid,r.k),'fread')
  }
 }
 const row=el(box,'div','frow');
 btn(row,'Volver al concepto',()=>pointAt(node.owner),'button')
}
function pointAt(k){
 selectInTree(k);
 const view=$('fview'),b=treeBoxes.get(k);
 if(!b)return;
 if(b.x<view.scrollLeft||b.x+b.w>view.scrollLeft+view.clientWidth)view.scrollLeft=Math.max(0,b.x-24);
 if(b.y<view.scrollTop||b.y+b.h>view.scrollTop+view.clientHeight)view.scrollTop=Math.max(0,b.cy-view.clientHeight/2);
 saveScroll();
}
function addTreeLabel(b,k,root){
 const x=X[itemKey(k)];
 if(isArgumentNode(k)){argumentLabel(b,k);return}
 if(isLexNode(k)){lexLabel(b,k);return}
 if(!readingNodes.has(k)){
  el(b,'small','',root?'Raíz':relation[H[k].rel]);el(b,'span','',x.title);return
 }
 if(isUse(k)){
  el(b,'small','','Manifestación');
  el(b,'span',x.caption?'':'greek',x.caption||x.title);
  const line=el(b,'span','fanchor');icon(line,'book',14);el(line,'span','',X[refOf(itemKey(k))].meta);
  b.title='Doble clic o Enter para leer · '+x.title;
  b.setAttribute('aria-label',b.title+' · '+x.ref);
  b.addEventListener('dblclick',e=>{e.preventDefault();readUse(k)});
  b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat){selectInTree(k);readUse(k)}}})
 }else{
  el(b,'small','',x.draft||x.kind==='Sentido propuesto'?'Sentido en revisión':'Sentido');
  el(b,'span','',x.title)
 }
}
function revealChildren(k,chosen,pad){
 const view=$('fview');
 const rows=shownKids(k).map(key=>treeBoxes.get(key)).filter(Boolean);
 if(!rows.length)return;
 const a=rows[0],z=rows.at(-1);
 if(a.x+a.w+pad>view.scrollLeft+view.clientWidth){
  view.scrollLeft=Math.max(0,Math.min(chosen.x-pad,a.x+a.w+pad-view.clientWidth));
 }
 // Mantener la posición del padre siempre que estén a la vista las nuevas ramas.
 const low=a.y-pad,high=z.y+z.h+pad;
 if(low<view.scrollTop||high-low>view.clientHeight)view.scrollTop=Math.max(0,low);
 else if(high>view.scrollTop+view.clientHeight)view.scrollTop=Math.max(0,high-view.clientHeight)
}

const kids=(k,only)=>readingNodes.get(k)?.kids||H[k].children.filter(c=>!only||H[c].rel==='especie');
const upOf=(k,only)=>readingNodes.get(k)?.up||(only&&H[k].rel!=='especie'?'':H[k].up||'');
function lineage(k,only){
 const way=[];
 for(let a=k;a;a=upOf(a,only))way.unshift(a);
 return way;
}
function rootsFor(mode,only){
 return hKeys.filter(k=>X[k].mode===mode&&!upOf(k,only)&&(!only||kids(k,true).length));
}
function treeEntry(k=soul,only=false,zoom=1){
 const way=lineage(k,only),root=way[0];
 const open=[...way];
 if(k===soul&&!only)open.push(...kids(k,false));
 return {group:'Árboles',key:k,root,mode:X[k].mode,only,open,readings:[],lexical:[],props:[],cores:[],sentence:null,zoom,scroll:null};
}
function saveScroll(){
 if(state?.group==='Árboles')state.scroll=[$('fview').scrollLeft||0,$('fview').scrollTop||0];
}
function jumpTree(k,only=state.only){
 const use=!!only&&!!(upOf(k,true)||kids(k,true).length);
 go(treeEntry(k,use,state.zoom||1));
}
function swapHierarchy(m){
 if(m===state.mode)return;
 const alt=X[ownerKey(state.key)].twin;
 const eligible=alt&&H[alt]&&(!state.only||upOf(alt,true)||kids(alt,true).length);
 jumpTree(eligible?alt:rootsFor(m,state.only)[0]);
}
function changeFilter(){
 const wanted=$('fonly').checked;
 const k=ownerKey(state.key);
 if(!wanted){jumpTree(k,false);return}
 if(upOf(k,true)||kids(k,true).length){jumpTree(k,true);return}
 // Un grupo puede encabezar varias familias distintas de especies.
 const pending=[k];
 while(pending.length){
  const a=pending.shift();
  if(kids(a,true).length){jumpTree(a,true);return}
  pending.push(...H[a].children)
 }
 jumpTree(rootsFor(state.mode,true)[0],true);
}
let treeBoxes=new Map(),dragOrigin=null;
const isOpen=k=>state.open.includes(k);
function sceneNodes(){
 const list=[];
 function visitNode(k,depth){
  const children=kids(k,state.only),entry={k,depth,children,branches:[]};
  list.push(entry);
  entry.branches=shownKids(k).map(id=>visitNode(id,depth+1));
  return entry;
 }
 visitNode(state.root,0);return list;
}
function drawHierarchy(keep='',autofocus=false){
 const view=$('fview'),area=$('fnodes'),wire=$('flines'),stage=$('fstage'),world=$('fworld');
 const old=treeBoxes.get(keep),anchor=old?[old.cx-view.scrollLeft,old.cy-view.scrollTop]:null;
 const unit=typeof getComputedStyle==='function'?parseFloat(getComputedStyle(document.documentElement).fontSize):17;
 const wide=unit*11.15,spacing=unit*2.05,pad=unit*.96,gap=unit*.58;
 const path=lineage(state.key,state.only);
 const list=sceneNodes();
 area.replaceChildren();wire.replaceChildren();treeBoxes=new Map();
 for(const it of list){
  const {k,children}=it,txt=X[itemKey(k)],root=k===state.root;
  const node=el(area,'div','fnode');it.elem=node;
  node.dataset.key=k;node.dataset.rel=isArgumentNode(k)?'argument':isLexNode(k)?txt.kind:readingNodes.has(k)?(isUse(k)?'uso':'sentido'):root?'':H[k].rel;
  node.dataset.kind=txt.kind;
  node.dataset.root=root?'yes':'no';node.dataset.active=state.key===k?'yes':'no';node.dataset.path=path.includes(k)?'yes':'no';
  const b=btn(node,'',()=>selectInTree(k),'fmain');
  b.title=[txt.title,txt.meta].filter(Boolean).join(' · ');
  flag(b,state.key===k);
  addTreeLabel(b,k,root);
  if(children.length){
   if(txt.kind!=='Ocurrencia')b.addEventListener('dblclick',()=>branch(k));
   const t=btn(node,isOpen(k)?'−':'+',()=>branch(k),'ftoggle');
   t.title=(isOpen(k)?'Plegar ':'Desplegar ')+txt.title;
   t.setAttribute('aria-label',t.title+' · '+children.length);
   t.setAttribute('aria-expanded',String(isOpen(k)));
   el(t,'span','',String(children.length));
   if(isArgumentNode(k)){
    t.title=(isOpen(k)?'Plegar ':'Desplegar ')+(txt.kind==='Núcleo'?'fichas':'conexiones');
    t.setAttribute('aria-label',t.title+' · '+txt.title);
   }else if(isLexNode(k)){
    const subkind=X[itemKey(children[0])].kind.toLowerCase();
    const unit=children.every(id=>X[itemKey(id)].kind===X[itemKey(children[0])].kind)?subkind:'componente';
    t.title=(isOpen(k)?'Plegar ':'Desplegar ')+counted(children.length,unit,unit+'s');
    t.setAttribute('aria-label',t.title+' · '+txt.title);
   }else if(readingNodes.has(k)){
    t.title=(isOpen(k)?'Plegar ':'Desplegar ')+counted(children.length,'manifestación','manifestaciones');
    t.setAttribute('aria-label',t.title+' · '+txt.title)
   }
  }
  if(!readingNodes.has(k)){setReadingButton(node,k);lexicalButton(node,k);argSwitch(node,k,'props');argSwitch(node,k,'cores');}
 }
 // Distribuir las ramas según el alto real de las etiquetas, también con Aa.
 for(const it of list)it.height=it.elem.offsetHeight||unit*3.5;
 function measure(it){
  it.inner=it.branches.reduce((sum,c)=>sum+measure(c),0)+Math.max(0,it.branches.length-1)*gap;
  return it.full=Math.max(it.height,it.inner);
 }
 const height=measure(list[0])+pad*2;
 const width=2*pad+wide+Math.max(...list.map(a=>a.depth))*(wide+spacing);
 if(!keep&&!state.scroll&&state.root===soul&&state.key===soul&&list.length===10&&state.zoom===1){
  const fit=Math.min(1,view.clientWidth/width,view.clientHeight/height);
  if(fit>0)state.zoom=Math.max(.8,Math.floor(fit*100)/100);
 }
 const zoom=state.zoom;
 const w=Math.max(width,(view.clientWidth||0)/zoom),h=Math.max(height,(view.clientHeight||0)/zoom);
 const px=n=>n+'px';
 stage.style.width=px(w);stage.style.height=px(h);stage.style.transform='scale('+zoom+')';
 world.style.width=px(w*zoom);world.style.height=px(h*zoom);
 wire.setAttribute('viewBox','0 0 '+w+' '+h);
 function place(it,y){
  const x=(w-width)/2+pad+it.depth*(wide+spacing);
  let top=y+(it.full-it.inner)/2;
  for(const child of it.branches){place(child,top);top+=child.full+gap}
  const center=it.branches.length?(it.branches[0].y+it.branches.at(-1).y)/2:y+it.full/2;
  it.y=Math.max(y+it.height/2,Math.min(center,y+it.full-it.height/2));
  it.elem.style.left=px(x);it.elem.style.top=px(it.y-it.height/2);
  treeBoxes.set(it.k,{cx:(x+wide/2)*zoom,cy:it.y*zoom,x:x*zoom,y:(it.y-it.height/2)*zoom,w:wide*zoom,h:it.height*zoom});
  for(const c of it.branches){
   const active=path.includes(c.k),start=x+wide,end=start+spacing;
   const a=start+spacing*.63,b=end-spacing*.63;
   const link=svg(wire,'path',{d:'M '+start+' '+it.y+' C '+a+' '+it.y+' '+b+' '+c.y+' '+end+' '+c.y,fill:'none',stroke:active?'#146e5d':'#90afa1','stroke-width':active?2.6:1.65});
   if(readingNodes.has(c.k))link.setAttribute('stroke-dasharray',isLexNode(c.k)?'2 3':'5 3');
   svg(wire,'circle',{cx:end-1,cy:c.y,r:active?3.7:2.65,fill:active?'#146e5d':'#709989'});
  }
 }
 place(list[0],(h-height)/2+pad);
 const chosen=treeBoxes.get(state.key),spot=treeBoxes.get(keep);
 if(anchor&&spot){
  view.scrollLeft=spot.cx-anchor[0];view.scrollTop=spot.cy-anchor[1];
  if(autofocus)revealChildren(keep,spot,pad);
 }else if(!autofocus&&state.scroll){
  [view.scrollLeft,view.scrollTop]=state.scroll;
 }else if(chosen){
  const firstChild=treeBoxes.get(shownKids(state.key)[0]);
  const to=firstChild||chosen;
  view.scrollLeft=Math.max(0,Math.min(chosen.x-pad,to.x+to.w+pad-view.clientWidth));
  view.scrollTop=Math.max(0,chosen.cy-view.clientHeight/2)
 }
 $('fcount').textContent=counted(list.length,'nodo','nodos');
 $('fratio').textContent=Math.round(zoom*100)+'%';
 $('fminus').disabled=zoom<=.45;$('fplus').disabled=zoom>=1.65;
 $('fcollapse').disabled=list.length===1;
 $('fexpand').disabled=list.every(a=>readingNodes.has(a.k)||!a.children.length||isOpen(a.k));
 saveScroll();
}
function selectInTree(k){
 if(k===state.key)return;
 saveScroll();historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
 state.key=k;
 const way=lineage(k,state.only);
 for(const n of $('fnodes').children){
  n.dataset.active=n.dataset.key===k?'yes':'no';n.dataset.path=way.includes(n.dataset.key)?'yes':'no';
  flag(n.children[0],n.dataset.key===k);
 }
 // Mantener el botón original durante los dos clics.
 const paths=Array.from($('flines').children);
 let pos=0;
 function color(a){
  const visible=shownKids(a);
  for(const c of visible)color(c);
  for(const c of visible){
   const line=paths[pos++],dot=paths[pos++],on=way.includes(c);
   line.setAttribute('stroke',on?'#146e5d':'#90afa1');line.setAttribute('stroke-width',on?'2.6':'1.65');
   dot.setAttribute('fill',on?'#146e5d':'#709989');dot.setAttribute('r',on?'3.7':'2.65');
  }
 }
 color(state.root);treeTrail();treeDetail();
}
function branch(k){
 const close=isOpen(k);
 const open=close?state.open.filter(a=>a!==k):[...state.open,k];
 saveScroll();
 historyStack.push({...state});if(historyStack.length>120)historyStack.shift();
 state.open=open;state.key=k;
 drawHierarchy(k,!close);treeTrail();treeDetail();
 const node=Array.from($('fnodes').children).find(b=>b.dataset.key===k);
 node?.children[1]?.focus({preventScroll:true})
}
function treeTrail(){
 const box=$('ftrail');box.replaceChildren();
 $('fback').disabled=!historyStack.length;
 const way=lineage(state.key,state.only);
 for(const k of way){
  if(box.children.length)el(box,'span','','›');
  const label=X[itemKey(k)].caption||X[itemKey(k)].title;
  if(k===state.key)el(box,'strong','',label);
  else btn(box,label,()=>treeBoxes.has(k)?pointAt(k):jumpTree(k))
 }
 box.scrollLeft=box.scrollWidth;
}
function treeDetail(){
 const box=$('fdetail'),k=state.key,x=X[k],edge=H[k];
 box.replaceChildren();box.scrollTop=0;
 if(isArgumentNode(k)){argumentPanel(box,k);return}
 if(isLexNode(k)){lexPanel(box,k);return}
 if(readingNodes.has(k)){semanticPanel(box,k);return}
 const header=el(box,'div','fblurb');
 el(header,'small','',x.kind);if(x.meta)el(header,'span','greek',x.meta);
 el(box,'h1','',x.title);
 if(edge.up&&upOf(k,state.only)){
  const parentTitle=X[edge.up].title;
  const link=({agrupacion:'Grupo superior',especie:'Subtipo de',parte:'Parte en',division:'División de'})[edge.rel];
  el(box,'p','frel',link+' «'+parentTitle+'»');
  if(['concepto:estatico:energeia','concepto:estatico:ergon','concepto:estatico:dunamis'].includes(edge.up)){
   el(box,'p','fref','El catálogo ordena aquí usos del término. Esta clasificación no presupone un género común.');
  }
 }
 const definition=x.desc.split('\n\n').filter(t=>t!==edge.ref&&!t.startsWith('Propuesta editorial')).join(' ');
 if(definition)el(box,'p','',definition);
 if(edge.ref)el(box,'p','fref',edge.ref);
 const row=el(box,'div','frow');
 if(k!==state.root&&kids(k,state.only).length)btn(row,'Aislar rama',()=>go({...state,root:k,scroll:null,open:[...new Set([...state.open,k])]}),'button');
 if(state.root!==lineage(k,state.only)[0])btn(row,'Árbol completo',()=>jumpTree(k),'button');
 btn(row,'Ver en Conceptos',()=>go(frame(k)),'button');
 lexicalButton(row,k,true);
 const base=baseKey(k);
 const senses=X[base].links.filter(e=>['Sentido','Sentido propuesto'].includes(X[e.k].kind));
 const drawUse=(container,m)=>{
  const use=X[m],sub=refOf(m);
  const b=btn(container,'',()=>sub?readMoment(X[sub].mid,sub):focusItem(m),'fread');
  if(use.caption)el(b,'strong','',use.caption);
  el(b,'span','greek',use.title);
  if(use.caption)el(b,'span','fexplain',use.desc.slice(use.caption.length+2));
  el(b,'small','',sub?'Leer '+(use.draft?use.meta:X[sub].meta)+' ↗':'Ver manifestación ›');
 };
 if(senses.length){
  el(box,'h2','','Sentidos y manifestaciones');
  setReadingButton(box,k,true);
  if(base!==k)el(box,'p','fref','Los sentidos y usos proceden de la entrada estática correspondiente.');
  if(base===soul)el(box,'p','fproposal','Propuesta editorial · 4 sentidos contextuales y 9 manifestaciones. Abrí un sentido y elegí un pasaje para leerlo en ambas lenguas.');
  for(const [i,e] of senses.entries()){
   const sense=X[e.k],items=sense.links.filter(r=>X[r.k].kind==='Manifestación');
   const details=el(box,'details','fsense');details.open=false;
   const sum=el(details,'summary','');
   el(sum,'span','',sense.title+(sense.kind==='Sentido propuesto'?' · en estudio':''));
   el(sum,'small','',String(items.length));
   if(sense.desc)el(details,'p','',sense.desc);
   for(const m of items)drawUse(details,m.k);
   if(!items.length)el(details,'p','','Sin manifestaciones registradas.');
   for(const r of sense.links.filter(a=>X[a.k].sub)){
    btn(details,'Leer '+X[r.k].meta,()=>readMoment(X[r.k].mid,r.k),'fread')
   }
  }
 }
 const direct=X[base].links.filter(e=>X[e.k].kind==='Manifestación');
 if(direct.length){
  el(box,'h2','','Manifestaciones sin sentido asignado');
  if(!senses.length)setReadingButton(box,k,true);
  if(!senses.length&&base!==k)el(box,'p','fref','Usos de la entrada estática correspondiente.');
  for(const e of direct)drawUse(box,e.k)
 }
 const tags=(X[base].tags||[]).filter(e=>X[e.k].sub);
 if(tags.length){
  const details=el(box,'details','fsense');
  el(details,'summary','','Pasajes etiquetados ('+tags.length+')');
  if(base===soul)el(details,'p','','Estas etiquetas proceden del catálogo original. Los usos propuestos arriba tienen su propia selección de pasajes.');
  for(const {k:t} of tags)btn(details,X[t].meta+' · '+X[t].title,()=>readMoment(X[t].mid,t),'fread')
 }
}
function renderTree(){
 $('fhits').hidden=true;$('fq').value='';
 const {mode,only}=state;
 flag($('fs'),mode===0);flag($('ff'),mode===1);$('fonly').checked=only;
 const select=$('froot');select.replaceChildren();
 for(const k of rootsFor(mode,only))el(select,'option','',X[k].title).value=k;
 select.value=lineage(state.root,only)[0];
 $('fhint').textContent='Abrí Proposiciones o Núcleos en el concepto. El signo + de un núcleo muestra sus fichas. Doble clic para leer una ficha, una ocurrencia o una manifestación. '+(only?'El filtro limita la jerarquía a especies. Las líneas discontinuas muestran los sentidos y usos que abriste.':'Grupo y división ordenan el catálogo. Parte indica composición. Especie indica subordinación según el catálogo.');
 treeTrail();treeDetail();drawHierarchy();
}
function forestSearch(){
 const q=$('fq').value.trim(),box=$('fhits');
 box.replaceChildren();box.hidden=!q;
 if(!q)return;
 const hits=matches(q).filter(t=>H[t.k]).sort((a,b)=>a.score-b.score||Number(X[a.k].mode!==state.mode)-Number(X[b.k].mode!==state.mode));
 if(!hits.length)el(box,'p','','Probá con alma, virtud, psuche o λόγος.');
 for(const {k} of hits){
  const x=X[k],b=btn(box,'',()=>{box.hidden=true;jumpTree(k)});
  const main=el(b,'span','',x.title);
  if(x.meta)el(main,'small','greek',' · '+short(x.meta,36));
  el(b,'small','',x.mode?'Funcional':'Estático');
 }
 box.scrollTop=0
}
function initForest(){
 $('fs').onclick=()=>swapHierarchy(0);$('ff').onclick=()=>swapHierarchy(1);
 $('froot').onchange=()=>jumpTree($('froot').value);
 $('fonly').onchange=changeFilter;
 $('fback').onclick=()=>{if(historyStack.length)go(historyStack.pop(),false)};
 $('fcollapse').onclick=()=>go({...state,open:[],readings:[],lexical:[],props:[],cores:[],sentence:null,key:state.root,scroll:null});
 $('fexpand').onclick=()=>{
  const keys=[];
  function expand(k){const a=kids(k,state.only);if(a.length)keys.push(k);a.forEach(expand)}
  expand(state.root);state.open=[...keys,...state.open.filter(k=>readingNodes.has(k))];drawHierarchy(state.key)
 };
 const zoom=n=>{state.zoom=Math.max(.45,Math.min(1.65,Math.round(n*100)/100));drawHierarchy(state.key)};
 $('fminus').onclick=()=>zoom(state.zoom-.1);$('fplus').onclick=()=>zoom(state.zoom+.1);$('fratio').onclick=()=>zoom(1);
 const view=$('fview');
 view.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;
  view.setPointerCapture(e.pointerId);view.classList.add('drag');
  dragOrigin=[e.clientX+view.scrollLeft,e.clientY+view.scrollTop]
 });
 view.addEventListener('pointermove',e=>{if(dragOrigin){view.scrollLeft=dragOrigin[0]-e.clientX;view.scrollTop=dragOrigin[1]-e.clientY}});
 view.addEventListener('lostpointercapture',()=>{dragOrigin=null;view.classList.remove('drag')});
 view.addEventListener('scroll',saveScroll);
 $('fq').oninput=forestSearch;
 $('fsearch').addEventListener('keydown',e=>{
  const box=$('fhits'),input=$('fq'),items=[...box.querySelectorAll('button')];
  if(e.key==='Escape'){box.hidden=true;input.focus();return}
  if(e.key==='Enter'&&e.target===input){e.preventDefault();if(box.hidden)forestSearch();else items[0]?.click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key)||box.hidden)return;
  e.preventDefault();const n=items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
  if(n<0)input.focus();else items[Math.min(n,items.length-1)]?.focus()
 });
 document.addEventListener('pointerdown',e=>{if(!$('fsearch').contains(e.target))$('fhits').hidden=true});
 window.addEventListener('resize',()=>{if(state?.group==='Árboles')drawHierarchy(state.key)});
}

initialize();


}
