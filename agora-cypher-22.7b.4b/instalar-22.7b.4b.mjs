import {readFileSync,lstatSync,writeFileSync,unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const manifest=[
 [
  "public/js/lab/educationCypher.js",
  null,
  "5320c3b240118ef32be003040aafb51b3c0aad9d6ff3c7e990549bd2f701ab7b"
 ],
 [
  "public/js/lab/educationIntegratedView.js",
  "e0f5ccac731b4ebbc80b3a9a4058571fb710276e8827c14ac1336b1e8f54ccd6",
  "9cb136eefe18f797a0ce2baf00572e55497e87f570264dd5d9159f261eba3af1"
 ],
 [
  "public/js/lab/ergonCypher.js",
  "ea25d9dd96ad4389173d5ee6b63e5b36fd4a53dca8449127c39b552c033a81f7",
  "da72ead55118633b0b6c87d27cdaf15a5835d1444ba0f894751002b9db16fa16"
 ],
 [
  "public/js/lab/ergonCypherView.js",
  "e7583d44875f89f970a698a5ffd140a5fb3894f5cfb86dc28a1a893512addf35",
  "2200b641513bd4f6f95b3c7cc081654496f7d3ef41cbac556b57a05dc70d8b1e"
 ],
 [
  "public/js/lab/graphPlayground.js",
  null,
  "37fe5f5f54951716994f21a124dac2794d1a62bd3725967d4fadd408b3468fc1"
 ],
 [
  "public/js/lab/graphQuery.js",
  null,
  "7a7d17f90821b766b7b19d0917dfd4ab57b078438ef26d653972f3a415261168"
 ],
 [
  "public/js/lab/paseoGraphView.js",
  "bdc8537b5259291bbbb9781ae14ad113a5cade5b0ee069d3c93bcb7c9d85d882",
  "2c6c3625abfbac5f39b8e61214db8e29616850e2f78e9cb92c6bb8705264c214"
 ],
 [
  "public/js/lab/visibleGraphCypher.js",
  null,
  "a123cbb8ae5eedceb0d00fb69bf4966e0a888aeba48516bc74daf3d42cc8211b"
 ],
 [
  "public/js/views/labErgonSheetView.js",
  "903a6402bc28e3ed054600a69946f9455996d321eb93119fd75dc3a020ed20f0",
  "9e461fbe4f7666ddeb52a867064f0b072d7abe2dc130be7047be15be0d267d75"
 ],
 [
  "public/js/views/labResearchWorkspaceView.js",
  "b685c63ae86b2ee1b60ed10b89b63b12470f332131b10c4406947cda8902c587",
  "87916a0c9d92ab051564ce4bb61e3f119394b8d38b9af21faccbbca178205534"
 ],
 [
  "public/labo/ficha-educacion.css",
  "dd7f81cd5b053267deab27260c2e1ae480de491c704951c3458cf17a60e9f29e",
  "719ad639c6fec4237e01f4dc98905f59079b0e007ccdc58d644f7b187b2ad1e2"
 ],
 [
  "public/scripts/check-graph-playground.mjs",
  null,
  "1c8551ef4c0ed2dd479f22ea02fb76ed43706fef69f632f7b52a4d7e54450331"
 ]
];
const dir=dirname(fileURLToPath(import.meta.url));
const hash=data=>data===null?null:createHash('sha256').update(data.replaceAll('\r\n','\n')).digest('hex');
function read(file){
 const st=lstatSync(file,{throwIfNoEntry:false});
 if(!st)return null;
 if(!st.isFile())throw Error('Se esperaba un archivo regular en '+file);
 return readFileSync(file,'utf8');
}
function install(){
 const [, ,mode='--check',root='.']=process.argv;
 if(!['--check','--apply','--revert'].includes(mode)||process.argv.length>4)
  throw Error('Uso: node instalar-22.7b.4b.mjs [--check|--apply|--revert] [raíz del proyecto]');
 const reverse=mode==='--revert';
 const tasks=[],conflicts=[];
 for(const [name,base,next] of manifest){
  let parent=root;
  for(const part of name.split('/').slice(0,-1)){
   parent=join(parent,part);
   if(!lstatSync(parent,{throwIfNoEntry:false})?.isDirectory())throw Error('Falta un directorio del proyecto. Revisá la ruta '+parent);
  }
  const file=join(root,name),old=read(file),before=hash(old);
  if(before===(reverse?base:next))continue;
  if(before!==(reverse?next:base)){conflicts.push(name);continue;}
  let content=read(join(dir,reverse?'anterior':'actual',name));
  if(hash(content)!==(reverse?base:next))throw Error('Paquete incompleto o dañado en '+name);
  if(content!==null&&old?.includes('\r\n'))content=content.replace(/\r?\n/g,'\r\n');
  tasks.push({file,old,content});
 }
 if(conflicts.length)throw Error('Hay archivos locales diferentes. No se hizo ningún cambio.\n'+conflicts.join('\n'));
 if(!tasks.length){console.log(reverse?'La base ya está restaurada.':'22.7b.4b ya está instalado.');return;}
 if(mode==='--check'){console.log('Compatible. '+tasks.length+' archivos pendientes. Usá --apply para instalar.');return;}
 const done=[];
 try{
  for(const task of tasks){
   const {file,old,content}=task;
   if(read(file)!==old)throw Error('Se modificó durante la comprobación '+file);
   if(content===null)unlinkSync(file);
   else writeFileSync(file,content,{flag:old===null?'wx':'w'});
   done.push(task);
   if(read(file)!==content)throw Error('No se pudo verificar '+file);
  }
 }catch(err){
  for(const {file,old,content} of done.reverse()){
   if(read(file)!==content)continue;
   if(old===null)unlinkSync(file);else writeFileSync(file,old);
  }
  throw err;
 }
 console.log((reverse?'Restauración completada. ':'Instalación completada. ')+tasks.length+' archivos.');
}
try{install();}catch(e){console.error(e.message);process.exitCode=1;}
