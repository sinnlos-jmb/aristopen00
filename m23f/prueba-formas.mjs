import assert from 'node:assert/strict';
import {contextoVerbal} from './plan.mjs';
import {normalizeWithOffsets as norm} from '../public/js/reader/text.js';
const a='Ταύτην γὰρ αἱρούμεθα ἀεὶ δι᾽ αὐτὴν καὶ οὐδέποτε δι᾽ ἄλλο';
const b='καὶ πᾶσαν ἀρετὴν αἱρούμεθα μὲν καὶ δι᾽ αὐτά';
const c='αἱρούμεθα δὲ καὶ τῆς εὐδαιμονίας χάριν';
const gr=[a,b,c].join(', ');
const buscar=(texto,ancla,i=0)=>contextoVerbal(texto,ancla,i,'αἱρούμεθα',norm);
for(const [i,ancla] of [a,b,c].entries())assert.equal(buscar(gr,ancla,i),ancla);
for(const ancla of [a.toLowerCase(),a.normalize('NFD'),a.replace('γὰρ','γὰρ  [1]'),a.replaceAll('᾽','’'),'ἀεὶ δι᾽ αὐτὴν',a+', '+b])
 assert.equal(buscar(gr,ancla),a);
assert.equal(buscar(gr.normalize('NFD'),a),a);
assert.throws(()=>buscar(gr,b),/superponen/);
assert.throws(()=>buscar(gr,'ἄγνωστον'),/No se localiza/);
assert.throws(()=>buscar(gr,'αἱρούμεθα'),/ambigua/);
assert.throws(()=>buscar(gr.replace('αἱρούμεθα','αἱρουμεθα'),a),/Se esperaba/);
console.log('I.7 §23 · Tres ocurrencias diferenciadas y controles de anclas correctos');
