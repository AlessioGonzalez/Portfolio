# Portfolio de Alessio González

[Portfolio](https://alessiogonzalez.github.io/Portfolio/) · [CV en español](CV-Alessio-Gonzalez.pdf) · [CV in English](CV-Alessio-Gonzalez-EN.pdf)

Estudio Sistemas Microinformáticos y Redes en Las Palmas de Gran Canaria. Aquí reúno mi homelab y mis proyectos de sistemas, desarrollo y automatización.

## Proyectos

- [PouchByte](https://pouchbyte.com/) para aprender a programar con un reto al día.
- [PouchVoice](https://alessiogonzalez.github.io/pouchvoice/) para transcribir, leer en voz alta y doblar vídeos en local.
- [Cerebro](https://alessiogonzalez.github.io/obsidian-portable-cerebro/) para llevar Obsidian en un USB.
- [PouchBrisa](https://alessiogonzalez.github.io/PouchBrisa/) para revisar cachés y registros antes de enviarlos a la Papelera.
- [PouchKit](https://alessiogonzalez.github.io/PouchKit/) para gestionar el cierre de aplicaciones en macOS.
- [Guía del homelab](https://alessiogonzalez.github.io/guia-homelab/guia-homelab.html) con Debian, Docker, DNS y acceso remoto.

## Cómo está hecha

La portada cuenta cómo un portátil con 6 GB de RAM pasó a alojar diez servicios. Ahora funcionan en otro portátil de 8 GB. El relato conserva los 6 GB del primer equipo. Pulsa «Cómo empezó» para escuchar el relato. El terminal ilustrado cambia de escena al ritmo de la voz. «Ver la red» abre las tres rutas interactivas del homelab. La web respeta la preferencia de movimiento reducido.

- `index.html` contiene la página en español y la ilustración del portátil.
- `i18n.js` incluye los textos en inglés, francés e italiano.
- `site.js` controla las interacciones, la cronología y los reproductores.
- `pouchframes.js` aporta las curvas de animación. Su licencia MIT se incluye en `PouchFrames-LICENSE.txt`.
- `site.css` contiene los estilos y los temas claro y oscuro.
- `cv/` contiene las dos versiones del CV en HTML. Los PDF se generan con `node cv/pdf.cjs`, que usa Playwright.
- `404.html` lleva a la portada cuando un enlace no existe.
- `fonts/` incluye Geist Sans y Geist Mono con su licencia OFL.

## Pruebas y demostraciones

En PouchByte hay 20 retos de salida de código. Los generé con NibblePractice y ejecuté los fragmentos con Python, Java, Node.js y C++ antes de guardar sus resultados en `retos.js`. Los botones corrigen las respuestas en el navegador. El control general del generador con `node scripts/check-practice.mjs 40` cubrió 4800 ejercicios en los cuatro cursos.

El vídeo de PouchVoice y el relato del primer servidor conservan la voz sintética de un perfil de PouchVoice. El modo cine tiene cuatro capítulos. Se puede cerrar con Escape. El comparador permite escuchar la voz, la base con efectos y la mezcla en el mismo tramo de 7,35 segundos. Se usaron las pistas de PouchMix y las curvas de PouchFrames. Los subtítulos del vídeo están en `voz.vtt`.

Cerebro incluye una grabación de cuatro segundos sin sonido del panel Universo. La ficha de Brisa muestra la captura original de la app y tres análisis de BrisaCore sobre los mismos doce archivos de prueba. A los 7, 30 y 90 días hubo 7, 5 y 2 candidatos. La cifra de 300.000 archivos corresponde a otra prueba publicada en la página del proyecto.

La ventana de PouchKit reproduce las decisiones de Click.swift para un clic normal, Mayús y soltar fuera. El archivo [pruebas-pouchkit.csv](pruebas-pouchkit.csv) contiene los resultados de 132.858 secuencias de eventos simulados en Swift. Las demos web no leen archivos del visitante ni cierran aplicaciones del sistema.

## Las apps en acción

El botón «Ver las 8 demos» abre la galería en `#grabaciones`. Cada clip se carga al seleccionarlo. Los ocho son mudos y tienen una descripción en español, inglés, francés e italiano.

- Cerebro conserva la grabación de pantalla de Universo.
- PouchBrisa y PouchIsland muestran secuencias de capturas de las interfaces de prueba de macOS. El fragmento de PouchByte se recortó con PouchClip a partir del recorrido de una lección de Python.
- PouchVoice, PouchKit, PouchStudio y Orla muestran sesiones de terminal. Los gráficos de PouchFrames representan los resultados de ejecutar los motores locales. El análisis de voz se reproduce a triple velocidad. Orla utiliza datos de prueba.

El monograma vectorial se encuentra en [ag.svg](ag.svg). La cabecera adapta el contraste al tema. El icono del navegador y la imagen para compartir se guardan en `favicon.svg` y `share.jpg`.

## Uso

El sitio es estático y no necesita compilación, cuentas ni claves. Conserva todos los archivos y las carpetas `fonts/` y `tomas/` junto a `index.html`. GitHub Pages puede servirlos directamente desde la raíz del repositorio. Para probar los saltos de reproducción en local usa un servidor con soporte de peticiones HTTP por rangos. El navegador recuerda el idioma y el tema. El audio se activa al pulsar sus controles.
