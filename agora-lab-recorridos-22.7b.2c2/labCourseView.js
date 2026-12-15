import {loadInitial,loadConfig} from '../../labo/js/store.js';
import {COURSE_ROUTES,createCourseLifetime} from '../../labo/js/courseLifecycle.js';

// Reutiliza el estilo aislado de 22.7b.2c.1. La revisión visual queda diferida.
export function createLabCourseView(id) {
  const life=createCourseLifetime(id);
  const el=document.createElement('div');el.className='view-lab scrollable has-scroll';
  const host=document.createElement('div');host.style.minWidth='0';el.append(host);
  const shadow=host.attachShadow({mode:'open'});
  const syncTheme=()=>{host.dataset.theme=document.documentElement.dataset.theme==='dark'?'dark':'light';};
  syncTheme();const theme=new MutationObserver(syncTheme);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const css=document.createElement('link');css.rel='stylesheet';css.href='/css/labo-retrieval-native.css';shadow.append(css);
  const root=document.createElement('main');root.id='app';root.tabIndex=-1;
  const notice=document.createElement('div');notice.className='native-notice';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');shadow.append(root,notice);
  root.textContent='Cargando guion y corpus activo…';
  const app={...life,config:loadConfig(),notify(message){if(life.active())notice.textContent=String(message);}};
  let view=null,destroyed=false;
  const ready=Promise.resolve().then(async()=>{
    if(!life.active())return;
    Object.assign(app,await loadInitial(life.signal));if(!life.active())return;
    view=await (COURSE_ROUTES[id]==='recorrido'?import('../../labo/js/views/fase-cero.js'):COURSE_ROUTES[id]==='recorrido-stream'?import('../../labo/js/views/fase-cero-stream.js'):import('../../labo/js/views/recorrido.js'));
    if(life.active())await view.render(root,app);
  }).catch(error=>{if(life.active()){view?.dispose?.(root);root.replaceChildren();const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='No se pudo preparar el recorrido: '+error.message;root.append(p);}});
  return {el,ready,destroy(){if(destroyed)return;destroyed=true;life.destroy();theme.disconnect();view?.dispose?.(root);root.onclick=null;root.onsubmit=null;for(const d of root.querySelectorAll('dialog[open]'))d.close();root.replaceChildren();notice.textContent='';}};
}
