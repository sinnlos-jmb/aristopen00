// Una ventana independiente, una sola clave de manual. Cada apertura relee el estado guardado.
import {mountPersonalManual} from './personalManualView.js';
const style=`dialog.agora-manual-access{box-sizing:border-box;width:min(1000px,96vw);max-width:96vw;max-height:92vh;padding:1rem;overflow:auto;border:1px solid currentColor;border-radius:10px;color:var(--text,#28372e);background:var(--bg-card,#fff);font:inherit}dialog.agora-manual-access::backdrop{background:#0007}.agora-manual-access header{display:flex;justify-content:space-between;align-items:center;gap:1rem;position:sticky;top:-1rem;background:inherit;z-index:1;padding:.6rem 0}.agora-manual-access .rw-panel{border:1px solid #8885;border-radius:7px;padding:.7rem;margin:.5rem 0;min-width:0;overflow-wrap:anywhere}.agora-manual-access .rw-tools{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.6rem 0}.agora-manual-access label{display:block;max-width:100%;overflow-wrap:anywhere}.agora-manual-access input,.agora-manual-access select,.agora-manual-access textarea{max-width:100%;box-sizing:border-box;font:inherit}.agora-manual-access textarea{display:block;width:100%}.agora-manual-access p{white-space:pre-wrap;overflow-wrap:anywhere}.agora-manual-access button{font:inherit;cursor:pointer}.agora-manual-access h2{font-size:1.1rem;margin:.3rem 0}.agora-manual-access summary{cursor:pointer}`;
export function createManualAccess({getMaterials=()=>({materials:[],warnings:[]}),doc=document,mount=mountPersonalManual}={}){
 let current=null,disposed=false;
 function release(instance){if(current!==instance)return;current=null;instance.manual?.destroy();if(instance.dialog.open)instance.dialog.close();instance.dialog.remove();}
 function ensure(){
  if(disposed)throw Error('Acceso al manual cerrado.');if(current)return current.manual;
  const dialog=doc.createElement('dialog');dialog.className='agora-manual-access';dialog.setAttribute('aria-label','Mi manual personal');
  const css=doc.createElement('style');css.textContent=style;const header=doc.createElement('header'),heading=doc.createElement('strong'),close=doc.createElement('button'),host=doc.createElement('div');heading.textContent='Mi manual personal';close.type='button';close.textContent='Cerrar y volver';header.append(heading,close);dialog.append(css,header,host);doc.body.append(dialog);
  const instance={dialog,manual:null};current=instance;
  close.addEventListener('click',()=>release(instance));dialog.addEventListener('cancel',event=>{event.preventDefault();release(instance);});dialog.addEventListener('close',()=>release(instance));
  try{instance.manual=mount(host,{getMaterials});dialog.showModal();return instance.manual;}catch(e){release(instance);throw e;}
 }
 return {open(){ensure().open();},offer(material){ensure().offer(material);},destroy(){disposed=true;if(current)release(current);}};
}
