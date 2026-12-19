// Una línea por evento. Una lectura de red puede contener parte de una línea o varias.
export async function readDialogue(res,onText){
 if(!res.headers?.get('content-type')?.includes('application/x-ndjson'))return res.json();
 const reader=res.body.getReader(),decoder=new TextDecoder();
 let pending='',finished=false;
 try{
  for(;;){
   const {value,done}=await reader.read();
   finished=done;
   pending+=done?decoder.decode()+'\n':decoder.decode(value,{stream:true});
   let end;
   while((end=pending.indexOf('\n'))>=0){
    const line=pending.slice(0,end).trim();pending=pending.slice(end+1);
    if(!line)continue;
    const event=JSON.parse(line);
    if(event.type==='done'&&event.result)return event.result;
    if(event.type==='error'&&event.error)return event;
    if(event.type!=='delta'||typeof event.text!=='string')throw Error('Evento de diálogo inválido.');
    onText(event.text);
   }
   if(done)throw Error('La conexión se cortó antes de terminar la respuesta.');
   if(pending.length>1000000)throw Error('Evento de diálogo demasiado grande.');
  }
 }finally{
  if(!finished)await reader.cancel().catch(()=>{});
  reader.releaseLock();
 }
}
