// GET de solo lectura contra Express. Nunca lee .env, solicita IA ni muestra claves.
// node public/scripts/diagnosticar-config-proveedores.mjs [http://localhost:3000]
try{
 const base=new URL(process.argv[2]||'http://localhost:3000');
 if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Indicá solo el origen del servidor, sin credenciales.');
 const r=await fetch(new URL('/api/llm/session',base),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error(`Express respondió HTTP ${r.status}.`);
 const s=await r.json();
 if(s.providerConfigVersion!=='21.3a'||!s.openrouterConfig||!Array.isArray(s.paseoProfiles))throw Error('Express todavía no informa la configuración 21.3a. Aplicá el parche y reiniciá el proceso.');
 const number=(v)=>typeof v==='number'&&Number.isFinite(v)?String(v):'no informado';
 const model=(v)=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$/.test(v)?v:'no informado';
 const generation=p=>`max_tokens=${number(p.maxTokens)} · timeout_ms=${number(p.timeoutMs)} · ${p.provider==='openai'?'temperature=no enviada (Responses)':`temperature=${number(p.temperature)}`}`;
 console.log('Ágora · Configuración efectiva de Express · 21.3a');
 console.log(`Perfil predeterminado: ${['openrouter','dit-luna','dit-sol','dit-terra','nvidia-mistral','openai-luna','openai-terra','openai-sol','openai-gpt54','openai-gpt54-mini'].includes(s.paseoDefaultProfile)?s.paseoDefaultProfile:'no habilitado'}`);
 console.log(`OpenRouter general: ${s.configured?'configurado':'sin clave'} · ${model(s.model)}\n  ${generation(s.openrouterConfig)} · planning_max_tokens=${number(s.openrouterConfig.planningMaxTokens)}`);
 console.log('Perfiles Paseos (solo habilitados; clave presente no implica acceso autorizado):');
 for(const p of s.paseoProfiles){
  if(!['openrouter','dit-luna','dit-sol','dit-terra','nvidia-mistral','openai-luna','openai-terra','openai-sol','openai-gpt54','openai-gpt54-mini'].includes(p.id))continue;
  console.log(`  ${p.id} · ${model(p.model)}\n    ${generation(p)}${['none','low','medium','high','xhigh','max'].includes(p.reasoningEffort)?` · reasoning_effort=${p.reasoningEffort}`:''}`);
 }
 console.log('OK: consulta de configuración; 0 generaciones solicitadas.');
}catch(e){console.error(e.message);process.exitCode=1;}
