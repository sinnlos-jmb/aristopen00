// 22.7b.2c.3 · Estado por montaje; conserva el almacenamiento histórico.
export const LOCAL_ROUTES=Object.freeze({'labo-config':'config','labo-historial':'historial'});
export function createLocalToolsLifetime(id,{getHash=()=>location.hash}={}){
 if(!Object.hasOwn(LOCAL_ROUTES,id))throw Error('Instrumento local desconocido.');
 const controller=new AbortController();
 const active=()=>!controller.signal.aborted&&getHash()===`#/lab/${id}`;
 return {native:true,signal:controller.signal,active,destroy(){controller.abort();}};
}
export function localToolActive(app,section,getHash=()=>globalThis.location?.hash){
 if(app.signal?.aborted)return false;
 if(typeof app.active==='function')return app.active();
 const hash=getHash();return hash==null||hash===`#/${section}`||hash.startsWith(`#/${section}?`);
}
// Una operación a la vez por render. No empieza una escritura después de salir.
// Una transacción IndexedDB ya iniciada puede completar; no se promete revertirla.
export function createLocalOperationGate(active,{onBusy=()=>{},onError=()=>{}}={}){
 let busy=false;
 return {get busy(){return busy;},async run(work){
  if(busy||!active())return false;
  busy=true;
  try{onBusy(true);await work(active);return true;}
  catch(error){if(active())onError(error);return false;}
  finally{busy=false;if(active())onBusy(false);}
 }};
}
export function savedSearchHref(row,corpus,sourceGroups,{native=false}={}){
 const criteria=Array.isArray(row.criteria)?row.criteria:[];
 const sources=Array.isArray(row.sources)?row.sources.filter(id=>Object.hasOwn(sourceGroups,id)):[];
 const builder=row.builder&&typeof row.builder==='object'&&!Array.isArray(row.builder)?row.builder:null;
 const params={q:builder?null:row.query,qb:builder?JSON.stringify(builder):null,mode:builder?null:'libre',scope:row.config?.scope==='all'?'all':'en1',
  c:builder?null:criteria.map(x=>x?.id).filter(id=>typeof id==='string'&&corpus.criterionById.has(id)).join(','),src:(sources.length?sources:['paragraphs']).join(',')};
 const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v!=null&&v!==''));
 return `${native?'#/lab/labo-buscar':'#/buscar'}?${q}`;
}
