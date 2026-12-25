# M2.6 · Cierre libro uno

Terminá M2.4 y verificá la app. M2.5 se mantiene. Desde la raíz ejecutá en orden

    node m26/instalar.mjs --check
    node m26/instalar.mjs --aplicar
    node m26/instalar.mjs --check

Recargá con Ctrl+F5. Laboratorio → Recorrer y dialogar → Paseos → Cierre libro uno. En esta etapa se abre directamente el piloto. Verificá las cuatro paradas, el texto bilingüe, los interrogantes finales, el regreso desde el grafo y el acceso a los otros cuatro temas. El instalador controla archivos, no comprueba el navegador ni MariaDB.

El piloto lee los párrafos y las preguntas del catálogo cargado. Las pistas, decisiones comentadas, conexiones interpretativas y el diagrama son material editorial local para discutir. El minigrafo muestra un foco y sus vecinos. No escribe preferencias ni consume generaciones. Para retirar el piloto usá node m26/instalar.mjs --revertir con el mismo paquete. Solo cambia public/js/views/labPaseosView.js.
