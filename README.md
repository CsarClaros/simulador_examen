# COM-99 | Simulador de Admisión
**Docente: Cesar Claros** · Plataforma independiente de preparación universitaria.

## Arranque rápido
Requiere Node.js 20.19+ (rama 20), 22.12+ (rama 22) o 24.x, npm y conexión a npm para la instalación inicial. No requiere instalar Angular CLI globalmente, crear una base de datos, configurar variables de entorno ni levantar un servidor API.

```bash
npm install
npm run test
npm start
```

Abrir http://localhost:4200. Para compilar producción: `npm run build`. La salida del frontend es `dist/com99-simulador/browser`.

## Publicar en GitHub y Vercel
1. Descomprimir el ZIP y abrir la terminal dentro de `com99-simulador`.
2. Crear un repositorio vacío en GitHub (sin README ni archivos iniciales).
3. Ejecutar `git init`, `git add .`, `git commit -m "feat: simulador COM-99"`, `git branch -M main`, `git remote add origin URL_DEL_REPOSITORIO`, `git push -u origin main`.
4. En Vercel, Add New → Project → importar el repositorio. La configuración `vercel.json` define el framework Angular, el comando de compilación y el directorio de salida. Instalar mediante `npm install`; no hay secretos. Si se solicita Node, elegir 22.x.
5. Deploy. Abrir el enlace desde dos navegadores/dispositivos y realizar el ensayo de aceptación de abajo.

Se recomienda ejecutar `npm install` localmente y añadir el `package-lock.json` que se genere para obtener instalaciones reproducibles. No está incluido en este ZIP porque el registro npm no fue accesible desde el entorno donde se generó.

## Modalidades
- Simulacro: 50 preguntas, 75 minutos, 100 puntos.
- Práctica: 15 preguntas del capítulo elegido, sin temporizador; retroalimentación al seleccionar.
- Desafío: 20 preguntas avanzadas, 40 minutos, 40 puntos.

Cada acierto vale 2 puntos. Las respuestas erróneas y omitidas valen cero. Se permite ir hacia atrás, omitir, cambiar respuestas, marcar y revisar. El tiempo de una evaluación cronometrada sigue corriendo mientras se abandona temporalmente o recarga la página. Se conserva el último intento localmente, no un historial completo. El botón Imprimir resultado abre el diálogo de impresión del navegador (puede guardarse como PDF).

## Banco académico
`src/app/data/questions.json`: 150 ítems originales y variantes de ejercicios, seis alternativas únicas en cada ítem, respuesta correcta por índice cero-based y explicación. `scripts/generate-bank.py` es el generador reproducible (Python 3; no es necesario para ejecutar el frontend). El orden del archivo importa: dentro de cada combinación capítulo/nivel, cada tres ítems consecutivos forman una familia de selección; el motor toma uno de cada trío para el simulacro y desafío. No reordenar sin conservar las familias. En práctica se realiza selección aleatoria de 15 ítems sin duplicados.

| Capítulo | Banco | Examen: fundamental / intermedio / avanzado | Total |
|---|---:|---:|---:|
| MS-DOS | 24 | 2 / 3 / 3 | 8 |
| Linux | 27 | 2 / 3 / 4 | 9 |
| Excel | 27 | 1 / 4 / 4 | 9 |
| LaTeX | 24 | 2 / 3 / 3 | 8 |
| HTML | 30 | 1 / 4 / 5 | 10 |
| Internet | 18 | 2 / 3 / 1 | 6 |
| Total | 150 | 10 / 20 / 20 | 50 |

Los ejercicios de consola Windows asumen CMD moderno cuando se indica CMD; Linux asume herramientas GNU y bash; Excel usa nombres de funciones en español y separador `;`; HTML usa HTML5; LaTeX presupone los paquetes indicados. El material de referencia aportado por el docente incluye PSA 2021, 2023 y 2024; admisión 2026 y parciales CPF 2025–2026. El banco se inspira en temas y tipos de ejercicios de esos documentos, no constituye una reproducción exhaustiva ni un examen oficial. La dificultad es una clasificación pedagógica inicial; conviene una revisión docente y pilotaje antes de una evaluación formal.

## Verificación
`npm run test` compila el motor TypeScript sin Angular y ejecuta pruebas con Node: estructura del banco, cuotas, imágenes existentes, 1000 intentos con selecciones distintas y sin duplicados, permutaciones de opciones, calificación, restauración, vencimiento, prácticas y desafío. Estas pruebas pasaron en el entorno de generación, con Node 22.16 y un compilador TypeScript disponible. La instalación npm y la compilación Angular completa no se pudieron ejecutar debido a un error DNS EAI_AGAIN al contactar registry.npmjs.org. No se ha comprobado todavía el renderizado real en el navegador ni realizado un despliegue en Vercel. El proyecto se entrega como código fuente configurado, no como build de producción comprobado.

### Ensayo de aceptación antes de compartir
- `npm install && npm run check`: sin errores.
- Abrir el simulacro: verificar 50 preguntas y 75 minutos. Contestar, avanzar, volver, marcar, limpiar y omitir.
- Recargar, recuperar intento y comprobar que conserva orden, respuestas y hora de expiración.
- Probar en dos navegadores independientes: deben tener órdenes distintos con alta probabilidad.
- Entregar y contrastar el puntaje con respuestas correctas, incorrectas y sin responder. Revisar las explicaciones, las tablas, SVG y ecuaciones KaTeX.
- Probar las seis prácticas y el desafío; comprobar móvil, tema oscuro e impresión.
- Verificar que un tiempo agotado causa entrega automática y evita nuevos cambios.

## Alcance de seguridad
Sin backend: cada navegador realiza la evaluación y guarda su propio intento en `localStorage`. El orden aleatorio dificulta copiar por número e inciso, no impide consultar respuestas en el código, manipular el tiempo local o compartir soluciones. No hay notas centralizadas ni identificación verificable. No abrir dos pestañas simultáneas para dos intentos en el mismo perfil: compartirían almacenamiento. Cada estudiante puede usar su propio dispositivo o perfil; no es necesaria una cuenta. Los nombres no se envían al servidor por la aplicación. Para examen oficial con control de integridad, se requeriría calificación del lado del servidor.

## Estructura
- `src/app/core/models.ts`: tipos y configuración académica.
- `src/app/core/engine.ts`: selección por familias, Fisher–Yates, puntaje, reloj y restauración.
- `src/app/app.ts` / `app.html`: pantallas, estado y navegación.
- `src/app/shared/math.ts`: renderizado de ecuaciones con KaTeX.
- `src/styles.css`: Tailwind, estilos, temas y diseño adaptable.
- `public/assets/questions/`: SVG originales.
- `scripts/test.mjs`: pruebas del motor.
- `vercel.json`: despliegue estático.
