# Ágora · N1-U.21.3a — Configuración efectiva de proveedores

## Motivo

Los valores OPENROUTER_MAX_TOKENS=9000 y AGORA_PASEO_MAX_TOKENS=16000 se reemplazaban por 1800 al superar los 4096 del código anterior. El correctivo elimina ese máximo artificial en las generaciones y separa la planificación automática del presupuesto de respuesta. El límite del proveedor remoto sigue vigente. Los números presentes pero inválidos provocan un error con el nombre de la variable, sin imprimir su valor. El timeout admite el máximo técnico de setTimeout en Node (2147483647 ms); la temperatura debe estar entre 0 y 2. Un modelo puede admitir un rango más estrecho.

## Instalación

Extraer el ZIP en la raíz de aristopen (rama updating, con 21.3 ya instalado). Ejecutar:

```bat
git apply --check agora-n1u21.3a-config-proveedores.patch
git apply agora-n1u21.3a-config-proveedores.patch
node --test public/scripts/check-n1u21.3a.mjs public/scripts/check-n1u21.3.mjs public/scripts/check-n1u21.2a.mjs public/scripts/check-n1u21.2b.mjs public/scripts/check-n1u21.1.mjs
```

Node 22 recomendado (util.parseEnv se usa para leer .env). No hay migración de MariaDB ni cambios de interfaz. Reiniciar completamente Express tras editar .env. Si el servidor no inicia, revisar la variable señalada en la terminal. El navegador no tiene autoridad sobre valores, URLs ni claves, solo elige un perfil cerrado.

## Configuración sugerida

Conservar las claves reales, OPENROUTER_MODEL, auditoría, EDITOR_TOKEN y cualquier configuración de MariaDB/puerto existente. Reemplazar o agregar las siguientes líneas, sin duplicar variables. No copiar un '?' encima de una clave. El archivo parametros-proveedores.env.example incluido es solo un fragmento de ajustes, no un .env completo.

```ini
OPENROUTER_MAX_TOKENS=9000
OPENROUTER_TIMEOUT_MS=180000
OPENROUTER_TEMPERATURE=0.2
OPENROUTER_PLANNING_MAX_TOKENS=1200
AGORA_PASEO_PROFILE=nvidia-mistral
AGORA_PASEO_MAX_TOKENS=16000
AGORA_PASEO_TEMPERATURE=0.2
OPENROUTER_PASEO_MAX_TOKENS=9000
DIT_LUNA_MODEL=gpt-6-luna
DIT_SOL_MODEL=gpt-6.2-sol
DIT_MAX_TOKENS=9000
DIT_TIMEOUT_MS=120000
DIT_TEMPERATURE=0.2
NVIDIA_MODEL=mistralai/mistral-large-4-1t-a52b
NVIDIA_MAX_TOKENS=16000
NVIDIA_TIMEOUT_MS=180000
NVIDIA_REASONING_EFFORT=high
NVIDIA_TEMPERATURE=0.5
```

Se propone NVIDIA como perfil predeterminado mientras DIT devuelve el bloqueo comercial. La modalidad de Paseos sigue siendo reutilización si la memoria está habilitada. El usuario conserva la posibilidad de elegir otro perfil. OPENROUTER_PASEO_MAX_TOKENS es opcional: lo sugerimos para no aumentar inadvertidamente el presupuesto de los modelos pagos. Sin esa línea, el perfil de OpenRouter en Paseos hereda 16000. No se cambia de proveedor automáticamente.

## Fuente y precedencia

La pasarela obtiene una instantánea de la configuración al crearse. Para parámetros de proveedores, el archivo .env del proyecto (la raíz donde está src/) prevalece incluso sobre valores heredados del shell. Para despliegues sin archivo o variables no escritas en él, se conservan las variables de entorno del proceso. Si una variable no existe en ninguna de las dos fuentes, se usa el valor predeterminado documentado; si existe y es inválida no se reemplaza por un default. Para deshabilitar un proveedor explícitamente puede dejarse su API key vacía en .env. No se cambia la carga de configuración no relacionada con proveedores (base de datos, auditoría, etc.).

| Parámetro | Prioridad |
| --- | --- |
| OpenRouter general | OPENROUTER_MAX_TOKENS (1800 si ausente) |
| Planificación/exploración OpenRouter | OPENROUTER_PLANNING_MAX_TOKENS (si ausente, mínimo entre 1200 y el límite general) |
| Paseos común | AGORA_PASEO_MAX_TOKENS > OpenRouter general |
| OpenRouter en Paseos | OPENROUTER_PASEO_MAX_TOKENS > Paseos común |
| DIT en Paseos | DIT_MAX_TOKENS > Paseos común |
| NVIDIA en Paseos | NVIDIA_MAX_TOKENS > Paseos común |
| Temperatura general | OPENROUTER_TEMPERATURE (0.2 si ausente) |
| Temperatura de Paseos | OPENROUTER_PASEO_TEMPERATURE / DIT_TEMPERATURE / NVIDIA_TEMPERATURE > AGORA_PASEO_TEMPERATURE > general |
| Tiempo OpenRouter | OPENROUTER_TIMEOUT_MS (60000 si ausente) |
| Tiempos DIT/NVIDIA | DIT_TIMEOUT_MS / NVIDIA_TIMEOUT_MS (120000 si ausente) |
| Razonamiento NVIDIA | NVIDIA_REASONING_EFFORT (high si ausente; none también puede solicitarse explícitamente, pero produjo 400 en la instalación) |
| Identificadores | OPENROUTER_MODEL, DIT_LUNA_MODEL, DIT_SOL_MODEL, NVIDIA_MODEL, DIT_TERRA_MODEL (Terra solo si se configura) |

Las credenciales y los endpoints no se reciben del navegador. Los endpoints permanecen fijados en el código como medida de seguridad. Los presupuestos de salida incluyen razonamiento si el proveedor lo cuenta. Se conservan los límites internos de longitud de texto visible, auditoría, historial y almacenamiento, que no son max_tokens de la API. Los cupos locales y los controles de integridad y rate limit no cambian. Un proveedor puede rechazar una configuración válida localmente, y aumentar max_tokens puede aumentar el costo/latencia de una generación.

## Prueba A — configuración efectiva sin IA

Con Express reiniciado:

```bat
node public/scripts/diagnosticar-config-proveedores.mjs
```

Si el puerto es otro, añadir el origen, por ejemplo http://localhost:3001. Se consulta exclusivamente GET /api/llm/session. El script no lee .env ni consume generaciones. El resultado esperado para los parámetros sugeridos: OpenRouter general max_tokens=9000, planificación 1200; OpenRouter Paseos 9000; DIT Luna/Sol 9000; NVIDIA 16000, timeout_ms=180000, temperature=0.5, reasoning_effort=high. Los perfiles anunciados son los que tienen clave configurada, no certifican autorización, saldo o disponibilidad. No muestra claves, cookie ni mensajes de proveedor. La configuración pública contiene únicamente modelos y parámetros no secretos.

## Prueba B — generación real

Laboratorio > Experiencias filosóficas > Paseos · recorridos guiados. Elegir Generar con IA, NVIDIA · Mistral Large 4, La felicidad. Si llega una explicación, comprobar citas y cupo. Si se agota la salida sin texto, el error indicará max_tokens_solicitado=16000 junto con los tokens informados por el proveedor. Si aparece otro error, enviar el texto del error y la salida del diagnóstico, nunca las credenciales. Si existe un 403 comercial de DIT no se resuelve aumentando tokens. Un fallo no consume un crédito local de Ágora, aunque el proveedor puede contabilizar solicitudes/tokens.

## Pruebas y límites de esta entrega

52 pruebas Node superadas y 1 omitida, incluyendo 9 pruebas nuevas unitarias, una nueva comprobación del flujo de pasarela, la regresión de configuración anterior corregida y las de Paseos/memoria. Se utilizó el código real de perfiles y configuración, módulos semánticos y una pasarela reducida de pruebas con fragmentos reales del flujo de chat y dependencias simuladas. El CLI se ejecutó con un GET simulado, comprobando que no imprime claves. No se ejecutaron solicitudes autenticadas ni una instancia real de Express/MariaDB. El archivo de perfiles y el test anterior se verificaron mediante sus hashes de GitHub; los hunks de gateway.js se construyeron y comprobaron con fragmentos exactos del blob 2ac0784b82917a2cc230e77c8d9274f98d587327 (no una copia completa). La comprobación de aplicación/reversión del parche sobre tu clon real es indispensable antes de aplicar. El gateway completo no se probó localmente.

Para revertir código: git apply -R --check ... y git apply -R ... (si aún coincide la versión). Retirar las variables nuevas que no se quieran conservar y reiniciar. No toca datos existentes de MariaDB ni GitHub remoto.
