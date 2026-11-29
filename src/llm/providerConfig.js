// N1-U.21.3a · Configuración de generación leída una vez al crear la pasarela.
import {readFileSync} from 'node:fs';
import {parseEnv} from 'node:util';

// El .env del proyecto tiene prioridad sobre variables heredadas del shell.
// Sin archivo, admite variables de entorno de despliegue. No modifica process.env.
export function readProviderEnv({env=process.env,file=new URL('../../.env',import.meta.url)}={}){
 let values;
 try{values=parseEnv(readFileSync(file,'utf8'));}
 catch(e){if(e.code!=='ENOENT')throw new Error('No se pudo leer la configuración .env de proveedores.');}
 return {...env,...values};
}
const missing=v=>v===undefined||v===null;
const invalid=(name,expected)=>new Error(`Configuración inválida: ${name} (${expected}). Revisá .env y reiniciá Express.`);
// Sin un máximo arbitrario de tokens: el proveedor aplica su límite real.
export function positiveInteger(env,name,fallback,max=Number.MAX_SAFE_INTEGER){
 const raw=env[name];if(missing(raw))return fallback;
 const text=String(raw).trim(),n=Number(text);
 if(!/^\d+$/.test(text)||!Number.isSafeInteger(n)||n<1||n>max)throw invalid(name,max===2147483647?'milisegundos enteros entre 1 y 2147483647':'entero positivo seguro');
 return n;
}
export const milliseconds=(env,name,fallback)=>positiveInteger(env,name,fallback,2147483647);
export function temperature(env,name,fallback){
 const raw=env[name];if(missing(raw))return fallback;
 const text=String(raw).trim(),n=Number(text);
 if(!text||!Number.isFinite(n)||n<0||n>2)throw invalid(name,'número entre 0 y 2');
 return n;
}
export function modelId(env,name,fallback){
 const raw=env[name];if(missing(raw))return fallback;
 const value=String(raw).trim();
 if(!/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$/.test(value))throw invalid(name,'identificador de modelo');
 return value;
}
export function reasoningEffort(env,name,fallback='high'){
 const raw=env[name];if(missing(raw))return fallback;
 const value=String(raw).trim();if(!['none','low','medium','high'].includes(value))throw invalid(name,'none low medium o high');
 return value;
}
export function openRouterGeneration(env){
 const maxTokens=positiveInteger(env,'OPENROUTER_MAX_TOKENS',1800);
 return Object.freeze({maxTokens,planningMaxTokens:positiveInteger(env,'OPENROUTER_PLANNING_MAX_TOKENS',Math.min(maxTokens,1200)),timeoutMs:milliseconds(env,'OPENROUTER_TIMEOUT_MS',60000),temperature:temperature(env,'OPENROUTER_TEMPERATURE',0.2)});
}
