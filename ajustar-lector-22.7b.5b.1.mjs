// Ágora · Ajuste de lectura bilingüe para Árboles y argumentos 22.7b.5b.
import { readFileSync, writeFileSync, lstatSync } from 'node:fs';
import { resolve } from 'node:path';

function ajustar() {
  const [modo='--check', raiz='.'] = process.argv.slice(2);
  if (!['--check','--apply','--revert'].includes(modo) || process.argv.length>4)
    throw Error('Uso · node ajustar-lector-22.7b.5b.1.mjs [--check|--apply|--revert] [raíz de aristopen]');
  const css=resolve(raiz,'public/css/arboles-lectura.css');
  if(!lstatSync(css,{throwIfNoEntry:false})?.isFile())
    throw Error('Falta '+css+'. Ejecutá el ajuste en la raíz de aristopen con Árboles y argumentos 22.7b.5b instalado.');
  const base='minmax(0,6fr) minmax(0,5fr)', nuevo='minmax(0,3fr) minmax(0,2fr)';
  const [antes,despues]=modo==='--revert'?[nuevo,base]:[base,nuevo];
  const texto=readFileSync(css,'utf8');
  const reglas=[...texto.matchAll(/(?:^|\n)[ \t]*\.cols\s*\{[^{}]*?grid-template-columns:\s*([^;{}]+);/g)];
  if(reglas.length!==1||![antes,despues].includes(reglas[0][1]))
    throw Error('La regla de columnas es diferente. El archivo queda intacto.');
  const actual=reglas[0][1], inicio=reglas[0].index+reglas[0][0].lastIndexOf(actual);
  if(actual===despues){ console.log('El lector ya tiene la proporción solicitada.');return; }
  if(modo==='--check'){ console.log('Compatible. Usá --apply para asignar 60 % al castellano y 40 % al griego.');return; }
  const resultado=texto.slice(0,inicio)+despues+texto.slice(inicio+antes.length);
  if(readFileSync(css,'utf8')!==texto)throw Error('El archivo cambió durante la comprobación.');
  writeFileSync(css,resultado);
  if(readFileSync(css,'utf8')!==resultado)throw Error('No se pudo verificar el ajuste.');
  console.log(modo==='--revert'?'Proporción anterior restaurada.':'Lector actualizado. Recargá la app con Ctrl+F5.');
}
try{ ajustar(); }catch(e){console.error(e.message);process.exitCode=1;}
