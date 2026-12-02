// Preferencia local de presentación. No forma parte del prompt ni de la generación.
export const BOT_FONT_FAMILY='ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", "DejaVu Sans Mono", monospace';
export const BOT_FONT_MIN=12,BOT_FONT_MAX=24,BOT_FONT_DEFAULT=16;
const KEY='agora.botLab.fontSize';
export function normalizeBotFontSize(value){
 if(value===null||value===undefined||String(value).trim()==='')return BOT_FONT_DEFAULT;
 const n=Number(value);return Number.isFinite(n)?Math.min(BOT_FONT_MAX,Math.max(BOT_FONT_MIN,Math.round(n))):BOT_FONT_DEFAULT;
}
export function readBotFontSize(){try{return normalizeBotFontSize(globalThis.localStorage.getItem(KEY));}catch{return BOT_FONT_DEFAULT;}}
export function writeBotFontSize(value){const n=normalizeBotFontSize(value);try{globalThis.localStorage.setItem(KEY,String(n));}catch{/* Sigue funcionando sin almacenamiento. */}return n;}
export function botGraphTypography(value){const scale=normalizeBotFontSize(value)/BOT_FONT_DEFAULT;return {node:{'font-family':BOT_FONT_FAMILY,'font-size':Math.round(13*scale),'text-max-width':Math.round(130*scale)+'px'},edge:{'font-family':BOT_FONT_FAMILY,'font-size':Math.round(11*scale),'text-max-width':Math.round(140*scale)+'px'}};}
