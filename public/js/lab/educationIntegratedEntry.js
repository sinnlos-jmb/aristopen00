// Compatibilidad de la URL anterior. Usa exactamente la misma vista que la SPA.
import {createEducationIntegratedView} from './educationIntegratedView.js';
const view=createEducationIntegratedView();
document.getElementById('education-host').append(view.el);
window.addEventListener('pagehide',event=>{if(!event.persisted)view.destroy();});
