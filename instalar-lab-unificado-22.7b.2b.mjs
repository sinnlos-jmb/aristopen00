// Ejecutar desde la raíz (o cualquier subdirectorio) del repo local.
// Sin --apply solo verifica; no cambia la copia de trabajo.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const patch=fileURLToPath(new URL('./agora-lab-unificado-22.7b.2b.patch',import.meta.url));
const hashes={
 'public/index.html':'5d44b5b283d6fd25ac207a3fd76a2949dbe2c15c',
 'public/js/views/lab.js':'869eef24fb4e632e9e25ee83b2257f1cded2ff32',
 'public/js/lab/labCatalogGroups.js':'b60796c0cf702faf9e4406a1a67dfe9d9c6a98cd',
 'public/js/lab/labNavigation.js':'1dac16e141dba1a15c092a2ff240b1602f782501',
 'public/js/lab/educationIntegratedView.js':'5d5a4b8576225142cf0fac6e2d23979edcad382a',
 'public/labo/ficha-educacion.css':'5e67216ba6e0a0a7b1bd0c1a999a26240e0f8901',
 'public/labo/ficha-educacion.html':'67f4ebbe0be39500ae0d7bb57132dac84a72d1bf',
 'public/labo/index.html':'ad77b6e72d63fc491e6dea0e6f21c95d502f2750',
 // Dependencias del cableado y la cámara: no se modifican.
 'public/js/main.js':'258a418fbc9198efa81dbe4f3baa8b1ef0ecdad0',
 'public/js/router.js':'d8c1277099c140084990d3a0fdedb51a7d918d8d',
 'public/js/lab/educationSheetNetworkView.js':'fd75edc19c591529b5fd0dfe4c16d813b2b5f029',
 'public/js/lab/educationSheetViewport.js':'b0908eb5269d0d83a60fef8631191b4261342472',
 'public/js/lab/educationSheetNetwork.js':'06c20e149cc850c715b45bdadea36f73d16c8971'
};
try{
 const args=process.argv.slice(2);
 if(args.some(x=>x!=='--apply')||args.length>1)throw Error('Uso: node instalar-lab-unificado-22.7b.2b.mjs [--apply]');
 const cwd=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
 const git=(a)=>execFileSync('git',a,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const mismatches=[];
 for(const [path,expected] of Object.entries(hashes)){
  let actual;try{actual=git(['hash-object','--',path])}catch{actual='ausente o ilegible'}
  if(actual!==expected)mismatches.push(`${path}: ${actual} (esperado ${expected})`);
 }
 if(mismatches.length)throw Error('La base local difiere de la comprobada; no se aplicó nada.\n'+mismatches.join('\n'));
 git(['apply','--check',patch]);
 console.log('Hashes y git apply --check: correctos.');
 if(args.includes('--apply')){git(['apply',patch]);console.log('Parche aplicado localmente; no se realizó commit ni push.');}
 else console.log('Sin modificaciones. Agregá --apply para instalar.');
}catch(e){console.error(e.message);process.exitCode=1;}
