import {loadInitial,loadConfig,saveConfig} from '../../labo/js/store.js';
import {emptyBuilder} from '../../labo/js/constructor.js';
import {createRetrievalLifetime,retrievalRoute} from '../../labo/js/searchLifecycle.js';

// Una vista nativa, con DOM y estado independientes por navegación. El Shadow DOM
// aísla las hojas históricas de estilo; no contiene otro documento ni otro router.
export function createLabRetrievalView(id) {
  const route=retrievalRoute(location.hash);
  if(!route||route.id!==id)throw Error('Ruta de recuperación incompatible.');
  const lifetime=createRetrievalLifetime(id);
  const el=document.createElement('div');el.className='view-lab scrollable has-scroll';
  const host=document.createElement('div');host.style.minWidth='0';el.append(host);
  const shadow=host.attachShadow({mode:'open'});
  const syncTheme=()=>{host.dataset.theme=document.documentElement.dataset.theme==='dark'?'dark':'light';};
  syncTheme();
  const themeObserver=new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  for(const href of ['/css/labo-retrieval-native.css','/labo/css/vectorial.css']){
    const link=document.createElement('link');link.rel='stylesheet';link.href=href;shadow.append(link);
  }
  const root=document.createElement('main');root.id='app';root.tabIndex=-1;
  const notice=document.createElement('div');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.className='native-notice';
  shadow.append(root,notice);
  root.textContent='Cargando corpus activo…';
  const app={...lifetime, config:loadConfig(), corpus:null,queryModel:null,revision:null,builderUndo:[],
    builderUI:{open:false,slot:0,tab:'temas',query:'',refineId:null,limit:32},
    search:{mode:'builder',builder:emptyBuilder(),hasRun:false,plan:null,query:'',criteria:[],sources:['paragraphs'],results:[],selected:new Set(),interactionId:null,evaluation:null},
    selector:{open:false,tab:'functional',query:''},sourcesPanelOpen:false,
    saveConfig(){if(this.active())this.config=saveConfig(this.config);return this.config;},
    notify(message){if(lifetime.active())notice.textContent=message;}
  };
  const ready=Promise.resolve().then(async()=>{
    if(!lifetime.active())return;
    const initial=await loadInitial(lifetime.signal);
    if(!lifetime.active())return;
    Object.assign(app,initial);
    const view=id==='labo-buscar'?await import('../../labo/js/views/busqueda.js'):await import('../../labo/js/views/vectorial.js');
    if(!lifetime.active())return;
    await view.render(root,app,route);
  }).catch(error=>{if(lifetime.active()){root.replaceChildren();const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='No se pudo preparar el instrumento: '+error.message;root.append(p);}});
  return {el,ready,destroy(){lifetime.destroy();themeObserver.disconnect();app.search.requestSeq=(app.search.requestSeq||0)+1;for(const d of root.querySelectorAll('dialog[open]'))d.close();root.replaceChildren();notice.textContent='';}};
}
