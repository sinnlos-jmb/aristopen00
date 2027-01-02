# Ágora · M3.1h · Conexiones argumentativas entre I y II.1

Entrega opcional sobre M3.1g verificada. Para revisar el contenido sin tocar la instalación, abrí Agora-M31h.html. El visor autónomo incluye las anclas griegas del Libro I conservadas en M3.1a, una síntesis editorial y los recortes bilingües de II.1. El visor instalado también abre el párrafo completo de la edición local del Libro I y resalta la frase de origen.

## Recorrido sugerido

En «Árboles y argumentos», entrá en «II.1 · Explorar los seis núcleos» y seleccioná «I ↔ II.1». Se abre C12. Los dos selectores permiten elegir recorrido y conexión. Desde cada núcleo y desde cada recorte vinculado también se accede a los contrastes correspondientes. Los textos de comparación son propuestas de Ágora. Al final de cada entrada se conserva la formulación de M3.1a.

| Conexiones | Qué conviene contrastar |
| --- | --- |
| C01 a C03 | División de las virtudes, vías de adquisición y naturaleza |
| C04 y C05 | Capacidad de obedecer, concordancia y aptitud para recibir la virtud |
| C06 | La vida entera y la prioridad de la actividad en la adquisición |
| C07 a C09 | Bien de la ciudad, acción de los legisladores y diferencia entre propósito y acierto |
| C10 | Placer de actuar justamente y formación del aprendiz |
| C11 y C12 | Resistencia, concordancia y formación del sentir ante el peligro |
| C13 | Formación de la disposición y ejercicio de lo adquirido |
| C14 | La felicidad como orientación, en relación con H06 |
| C15 y C16 | Reconocimiento de principios, formación de disposiciones y educación del oyente |

C05 y C12 comparten la misma expresión de I §51. La primera pregunta por una condición de recepción en S07. La segunda lleva a la habituación del temor y la confianza en S20. La comparación deja abierta la relación entre obediencia y concordancia. La hipótesis prop.deseo.09 conserva los dos apoyos del Libro I.

En C14, la imagen del navegante que se orienta por la estrella es una elaboración de Ágora. El punto de partida de I §45 y la exigencia práctica de S23 se pueden leer juntos sin atribuir al segundo pasaje una mención expresa de la felicidad.

## Instalación

Extraé el ZIP en la raíz de aristopen, con m31h junto a m31g. Conservá los incrementos anteriores y tu respaldo habitual. Usá Node y las dependencias de M3.1g. Ejecutá cada paso por separado con MariaDB activa. Si algún control se detiene, conservá la salida y revisá la discrepancia antes de continuar.

```sh
node m31h/migracion.mjs --pruebas
node m31h/migracion.mjs --check
```

Las pruebas trabajan con el II.1 del proyecto y fuentes de ensayo para el Libro I, el servidor y la base. El control de solo lectura coteja la edición local de ambos libros, comprueba las anclas y simula la proyección. La primera vez debe mostrar 0 de 6 archivos y «M3.1h lista para instalar».

Detené el servidor de Ágora y cualquier recarga automática. Mantené MariaDB en ejecución.

```sh
node m31h/migracion.mjs --aplicar
node m31h/migracion.mjs --check
```

Después de «6 de 6 archivos instalados» y «M3.1h activa», reiniciá el servidor, recargá el navegador y ejecutá el control HTTP.

```sh
node m31h/migracion.mjs --app
```

El resultado esperado termina en «M3.1h VERIFICADA». Los comandos de verificación no invocan modelos de IA.

## Control de la edición

El instalador exige la revisión conjunta de M3.1g que comienza por 3c0e5dd0. El documento independiente biblioteca.EN.2.1.conexiones.v1 permite consultar las propuestas sin mezclar sus revisiones con las del mecanismo de remisiones generales de M2.8c. Por eso la huella histórica de vínculos generales sigue correspondiendo a la lista vacía. El campo de API para esta capa es conexionesII. Sus datos se incluyen en la revisión conjunta y en el control HTTP 409.

Los 16 registros conservan sus IDs y el texto de las propuestas originales. Cada nodo Conexion se vincula con un párrafo del Libro I, una evidencia ya existente de II.1, un núcleo y una proposición. C12 y C14 añaden una arista EXAMINA_HIPOTESIS cada una. Se agregan 16 nodos y 66 aristas. Los apoyos se mantienen intactos. La llegada a los párrafos de II.1 se puede consultar en el índice de referencias inversas. Hay 5, 4, 0 y 7 referencias adicionales respectivamente. Los ejemplos de los oficios de §3 se conservan sin crear comparaciones adicionales.

| Control | Resultado esperado |
| --- | --- |
| Grafo conjunto | 3622 nodos y 11085 aristas |
| Grafo histórico | 3198 nodos y 9191 aristas |
| Ejemplos conjuntos anteriores | 2 / 4 / 183 / 4 / 6 / 109 / 0 / 0 |
| Siete consultas nuevas | 16 / 2 / 2 / 1 / 3 / 1 / 5 |

La primera consulta nueva muestra las conexiones. El antiguo ejemplo «Contraste del deseo» parte de una ficha y continúa con cero resultados. Para ver C12 y sus dos apoyos, usá «I–II · Formación del deseo». La nueva consulta distingue la conexión editorial del fundamento de la proposición.

## Reversión

Antes de aplicar otro incremento, con el mismo perfil, la misma ruta y el servidor detenido, ejecutá los siguientes comandos.

```sh
node m31h/migracion.mjs --revertir
node m31g/migracion.mjs --check
```

Reiniciá el servidor y ejecutá `node m31g/migracion.mjs --app`. El instalador conserva en .agora/respaldos una copia de los archivos previos y el registro del alta. No fuerces la reversión ante cambios locales o un respaldo distinto.
