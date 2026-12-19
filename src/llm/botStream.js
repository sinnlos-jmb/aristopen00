// Playground. Solo viajan texto público y el resultado validado por el banco.
import {streamText} from './stream.js';

export function streamOptions(options){
 return {...options,headers:{...options.headers,Accept:'text/event-stream'},
  body:JSON.stringify({...JSON.parse(options.body),stream:true})};
}

export function openDialogueStream(res){
 res.setHeader('Content-Type','application/x-ndjson; charset=utf-8');
 res.setHeader('Cache-Control','no-store, no-transform');
 res.setHeader('X-Accel-Buffering','no');
 res.flushHeaders?.();
 return event=>{
  if(res.destroyed||res.writableEnded)return;
  res.write(JSON.stringify(event)+'\n');
  res.flush?.();
  if(event.type!=='delta')res.end();
 };
}

// SSE admite varias líneas de datos y cortes entre los bytes de una letra.
async function* events(response){
 const reader=response.body.getReader(), decoder=new TextDecoder();
 let buffer='',data='',ended=false;
 try{
  while(!ended){
   const {value,done}=await reader.read();
   ended=done;
   buffer+=done?decoder.decode()+'\n\n':decoder.decode(value,{stream:true});
   let cut;
   while((cut=buffer.indexOf('\n'))!==-1){
    const line=buffer.slice(0,cut).replace(/\r$/,'');
    buffer=buffer.slice(cut+1);
    if(line.startsWith('data:'))data+=line.slice(5).replace(/^ /,'')+'\n';
    if(data.length>2_000_000)throw Error('Evento demasiado largo.');
    if(!line&&data){yield data.trim();data='';}
   }
   if(buffer.length>2_000_000)throw Error('Evento demasiado largo.');
  }
 }finally{
  if(!ended)await reader.cancel().catch(()=>{});
  reader.releaseLock();
 }
}

export async function readBotStream(response,provider,emit){
 let answer='',model,usage,finish;
 const direct=provider==='openai';
 for await(const data of events(response)){
  if(!data)continue;
  if(data==='[DONE]')break;
  const event=JSON.parse(data);
  if(event.error||['error','response.failed','response.refusal.delta'].includes(event.type))throw Error('Generación interrumpida.');
  let delta;
  if(direct){
   // El evento terminal incluye el contenido final que normaliza el adaptador.
   if(['response.completed','response.incomplete'].includes(event.type))return event.response;
   if(event.type!=='response.output_text.delta')continue;
   delta=event.delta;
  }else{
   model=event.model??model;
   usage=event.usage??usage;
   const choice=event.choices?.find(c=>(c.index??0)===0);
   if(!choice)continue;
   finish=choice.finish_reason??finish;
   delta=streamText(choice.delta?.content);
  }
  if(typeof delta==='string'&&delta){
   const text=delta.slice(0,48000-answer.length);
   if(text)emit({type:'delta',text});
   answer+=text;
   if(!direct&&text.length<delta.length){finish='length';break;}
  }
 }
 if(direct||!finish)throw Error('Falta el evento final.');
 return {model,usage,choices:[{finish_reason:finish,message:{content:answer}}]};
}
