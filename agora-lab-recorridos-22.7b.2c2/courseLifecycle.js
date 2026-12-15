// Ciclo de vida de recorridos, independiente del DOM y del motor editorial.
export const COURSE_ROUTES=Object.freeze({
  'labo-recorrido':'recorrido', 'labo-stream':'recorrido-stream',
  'labo-recorrido-anterior':'recorrido-anterior'
});
export const courseActive=app=>!app.signal?.aborted&&app.active?.()!==false;
export function courseHref(app,section,params={}) {
  const id=section==='buscar'?'labo-buscar':Object.keys(COURSE_ROUTES).find(k=>COURSE_ROUTES[k]===section);
  if(app.native&&!id)throw Error('Ruta de recorrido no registrada.');
  const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v!=null&&v!==''));
  return `${app.native?'#/lab/'+id:'#/'+section}${q.size?'?'+q:''}`;
}
export function createCourseLifetime(id,{getHash=()=>location.hash}={}) {
  if(!Object.hasOwn(COURSE_ROUTES,id))throw Error('Recorrido desconocido.');
  const controller=new AbortController();
  const active=()=>!controller.signal.aborted&&getHash()===`#/lab/${id}`;
  return {native:true,signal:controller.signal,active,destroy(){controller.abort();}};
}
// Una animación y una petición pendientes por instancia. Destruir A nunca afecta B.
export function createStreamRegistry() {
  const sessions=new WeakMap();
  function dispose(root) {
    const state=sessions.get(root);if(!state)return;
    sessions.delete(root);state.destroy();
  }
  function begin(root,app,cleanup=()=>{}) {
    dispose(root);
    const controller=new AbortController();let player=null,closed=false;
    const live=()=>!closed&&courseActive(app);
    const onAbort=()=>dispose(root);
    const state={signal:controller.signal,live,
      setPlayer(next){if(!live()){next?.cancel();return;}player=next;},
      clearPlayer(){player=null;},finish(){if(live())player?.finish();},
      destroy(){if(closed)return;closed=true;app.signal?.removeEventListener('abort',onAbort);controller.abort();try{player?.cancel();}finally{player=null;cleanup();}}
    };
    sessions.set(root,state);
    if(app.signal?.aborted)dispose(root);else app.signal?.addEventListener('abort',onAbort,{once:true});
    return state;
  }
  return {begin,dispose};
}
