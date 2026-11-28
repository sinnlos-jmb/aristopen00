// Comparación de solo lectura del texto histórico y la instantánea activa.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
const expected='2835eb0936dc6228fda7696610bdb9f09e3f20317ea30844a710f4041728186d';
const sha=s=>createHash('sha256').update(s).digest('hex');
const historicalBytes=await readFile(new URL('./EN_libro1_v8-historico.txt',import.meta.url));
if(sha(historicalBytes)!==expected)throw Error('El archivo histórico no coincide con el SHA-256 esperado.');
const historical=historicalBytes.toString('utf8');
const base=(process.argv[2]||'http://localhost:3000').replace(/\/$/,'');
const response=await fetch(base+'/api/labo/lectura');
if(!response.ok)throw Error('API HTTP '+response.status);
const data=await response.json();
if(typeof data.txt!=='string')throw Error('La API no devolvió texto.');
const active=data.txt, actual=sha(active);
if(data.sha256_texto&&data.sha256_texto!==actual)throw Error('Hash de API inconsistente.');
const lf=s=>s.replace(/^\uFEFF/,'').replace(/\r\n|\r/g,'\n');
const transformations={exacto:s=>s,LF_sin_BOM:lf,NFC:s=>lf(s).normalize('NFC'),NFD:s=>lf(s).normalize('NFD'),espacios_horizontales:s=>lf(s).normalize('NFC').replace(/[^\S\n]+/gu,' ').split('\n').map(l=>l.trim()).join('\n'),sin_espacios:s=>lf(s).normalize('NFC').replace(/\s/gu,'')};
const equality=Object.fromEntries(Object.entries(transformations).map(([k,f])=>[k,f(historical)===f(active)]));
const a=lf(historical).split('\n'), b=lf(active).split('\n');
// LCS de líneas: no supone que los números de línea coincidan.
if(a.length*b.length>4_000_000)throw Error('Demasiadas líneas para esta comparación acotada.');
const dp=Array.from({length:a.length+1},()=>new Uint32Array(b.length+1));
for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=a[i]===b[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
const hunks=[];let i=0,j=0,h=null;
const flush=()=>{if(h){hunks.push(h);h=null;}};
while(i<a.length||j<b.length){
 if(i<a.length&&j<b.length&&a[i]===b[j]){flush();i++;j++;continue;}
 h??={historico_desde:i+1,activo_desde:j+1,historico:[],activo:[]};
 if(j===b.length||(i<a.length&&dp[i+1][j]>=dp[i][j+1]))h.historico.push(a[i++]);else h.activo.push(b[j++]);
}flush();
const report={revision:data.revision,sha256_historico:expected,sha256_activo:actual,sha256_api:data.sha256_texto??null,bytes_historico:historicalBytes.length,bytes_activo:Buffer.byteLength(active),lineas_historico:a.length,lineas_activo:b.length,equivalencias:equality,bloques_diferentes:hunks.length,lineas_historicas_afectadas:hunks.reduce((n,h)=>n+h.historico.length,0),lineas_activas_afectadas:hunks.reduce((n,h)=>n+h.activo.length,0),diferencias:hunks};
await writeFile('comparacion-texto-agora.json',JSON.stringify(report,null,2)+'\n','utf8');
console.log(JSON.stringify({...report,diferencias:undefined},null,2));
console.log('Informe: comparacion-texto-agora.json');
console.log('No se modificó el corpus ni se llamó a OpenRouter.');
