import {loadInitial,loadConfig,saveConfig} from '../../labo/js/store.js';
import {LOCAL_ROUTES,createLocalToolsLifetime} from '../../labo/js/localToolsLifecycle.js';

// Reutiliza los renderizadores históricos y su CSS aislado hasta el repaso visual.
export function createLabLocalToolsView(id){
 const life=createLocalToolsLifetime(id);
 const el=document.createElement('div');el.className='view-lab scrollable has-scroll';
 const host=document.createElement('div');host.style.minWidth='0';el.append(host);
 const shadow=host.attachShadow({mode:'open'});
 const syncTheme=()=>{host.dataset.theme=document.documentElement.dataset.theme==='dark'?'dark':'light';};
 syncTheme();const theme=new MutationObserver(syncTheme);
 theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 const css=document.createElement('link');css.rel='stylesheet';css.href='/css/labo-retrieval-native.css';shadow.append(css);
 const root=document.createElement('main');root.id='app';root.tabIndex=-1;
 const nav=document.createElement('nav');nav.className='toolbar';nav.setAttribute('aria-label','Instrumentos locales');
 for(const [route,label] of [['labo-buscar','Búsqueda'],['labo-config','Configuración'],['labo-historial','Historial']]){
  const a=document.createElement('a');a.className='button';a.href='#/lab/'+route;a.textContent=label;if(route===id)a.setAttribute('aria-current','page');nav.append(a);
 }
 const panel=document.createElement('div'),notice=document.createElement('div');notice.className='native-notice';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');root.append(nav,panel,notice);shadow.append(root);
 panel.textContent='Cargando corpus activo…';
 const app={...life,config:loadConfig(),setConfig(next){if(life.active())this.config=saveConfig(next);return this.config;},notify(message){if(life.active())notice.textContent=String(message);}};
 const ready=Promise.resolve().then(async()=>{
  if(!life.active())return;
  const initial=await loadInitial(life.signal);if(!life.active())return;Object.assign(app,initial);
  const view=await (LOCAL_ROUTES[id]==='config'?import('../../labo/js/views/config.js'):import('../../labo/js/views/historial.js'));
  if(life.active())await view.render(panel,app);
 }).catch(error=>{if(life.active()){panel.replaceChildren();const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='No se pudo preparar el instrumento: '+error.message;panel.append(p);}});
 let destroyed=false;
 return {el,ready,destroy(){if(destroyed)return;destroyed=true;life.destroy();theme.disconnect();panel.replaceChildren();notice.textContent='';}};
}
