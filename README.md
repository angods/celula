<div align="center">

# 🧬 Célula 3D · Eucariota y Procariota

**Modelo 3D interactivo y animado de la célula animal y la bacteria, con cada estructura señalada y explicada.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![three.js](https://img.shields.io/badge/three.js-r187-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![WebGL2](https://img.shields.io/badge/WebGL2-990000?style=for-the-badge&logo=webgl&logoColor=white)
![Sin internet](https://img.shields.io/badge/funciona-sin%20internet-7ee0a8?style=for-the-badge)

</div>

---

## ✨ ¿Qué es?

Una página web que muestra en 3D una **célula eucariota (animal)** y una **célula procariota (bacteria)**. Podés rotarlas, acercarte, cortarlas para ver el interior y hacer clic en cada parte para leer qué es y para qué sirve.

## 🔬 Qué incluye

| | |
|---|---|
| 🦠 **Dos células** | Eucariota animal y procariota bacteriana, con sus orgánulos y estructuras |
| 🏷️ **Etiquetas** | Cada estructura señalada con su nombre; clic para ver la ficha |
| ✂️ **Modo corte** | Abre la célula para mirar adentro |
| 🧭 **Recorrido guiado** | Pasa por todas las estructuras una por una |
| ⚖️ **Comparar** | Tabla de diferencias entre eucariota y procariota |
| 🎞️ **Animado** | Iluminación de estudio, movimiento y encuadre adaptado al espacio disponible |
| 🔍 **Buscar** | Buscá un nombre o una función, también sin tildes; incluye las vistas internas |
| 💡 **83 fichas** | 7 vistas y 76 estructuras con mecanismos, conexiones, preguntas y fuentes enlazadas |
| 📏 **Escala y guía visual** | Ejemplos comparados a una misma escala lineal y explicación del código de color |
| 🔎 **Estructura interna** | Modelos en corte de la mitocondria, el núcleo, la membrana plasmática, el aparato de Golgi y el motor del flagelo bacteriano, con cada componente explicado |
| 📚 **Con fuentes** | Textos revisados con bibliografía de referencia (ver *Fuentes* más abajo) |
| 🖼️ **Vista 2D** | Ilustración plana estilo libro de texto, con zoom y las mismas fichas (botón **2D** arriba a la derecha) |

## 🚀 Cómo abrirlo

1. Descargá el repositorio (**Code → Download ZIP**) y descomprimilo.
2. Hacé doble clic en **`index.html`**: se abre la vista **2D** (`celula2d.html`) y desde el botón **3D** se pasa al modelo 3D (`celula.html`).

La aplicación, los modelos y las fichas funcionan sin servidor ni conexión. Sólo los enlaces de la bibliografía abren páginas externas. Usá un navegador actualizado. **WebGL2** se necesita para 3D, no para 2D. Si no está disponible, la pantalla de inicio de 3D ofrece volver al dibujo.

> 💡 Si movés el proyecto, llevá la carpeta completa: no separes los HTML de sus archivos JS, CSS, `lib/` ni `fonts/`.

### 🖼️ Vista 2D

La página arranca en 2D (`celula2d.html`); con el botón **3D** de la barra superior (o la tecla `V`) se pasa al modelo 3D, y con **2D** se vuelve. La vista 2D es la misma célula dibujada en plano, como en un libro de texto. Se mueve arrastrando, se acerca con la rueda, el pellizco o los botones **Acercar / Alejar**, y cada estructura tiene la misma ficha que en 3D. Al cambiar de vista se conserva la estructura seleccionada; si salís de un detalle 3D, se recupera la estructura principal. En el celular tocá la ficha de arriba a la izquierda para abrir la introducción. La lista inferior se desplaza horizontalmente.

**Para probar:** buscá «crestas» con `/` y abrí el resultado de la mitocondria. Usá **Aislar** para separar los pliegues del resto del modelo. En la ficha, desplegá **Cómo funciona** y **Ponete a prueba** antes de revelar la respuesta. Podés enlazar vistas concretas con `celula2d.html?celula=pro&parte=pared` o `celula.html?detalle=mito&parte=crestas`.

Estos modelos son esquemáticos. El ejemplo animal no representa todas las células eucariotas y el bacilo gramnegativo no representa todas las bacterias ni las arqueas. Colores, cantidades, formas y velocidades son didácticos. La barra de escala aproxima el plano de enfoque; los tamaños de las fichas tienen su propio contexto científico. Las láminas rosadas del RE rugoso aparecen agrupadas en zonas y se continúan con la membrana nuclear externa. Las separaciones entre ellas no son orificios del núcleo. Ver [la microscopía de Shibata y col. (2010), figura 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3008339/).

## 🎮 Controles

| Acción | Mouse / táctil | Tecla |
|---|---|---|
| Buscar | Lupa, texto, flechas e Intro | `/` |
| Navegar por la lista | Clic o toque; Tab, flechas e Intro | `Inicio` / `Fin` |
| Rotar en 3D | Arrastrar; **Rotar** para giro automático | `A` |
| Aislar una parte | **Aislar** en su ficha | `I` |
| Pantalla completa, si está disponible | **Pantalla** | `F` |
| Acercar | Rueda o pellizco | — |
| Desplazar | Clic derecho | — |
| Ver información | Clic en la estructura | — |
| Abrir la estructura interna | Botón **Estructura interna** de la ficha | `E` |
| Volver de la estructura interna | Botón **Volver** | `Esc` |
| Cambiar de célula | — | `1` / `2` |
| Cambiar entre 3D y 2D | Botones **3D / 2D** | `V` |
| Corte, en modelos con sección | **Corte** | `C` |
| Etiquetas | — | `L` |
| Recorrido | — | `T` |
| Reiniciar vista | — | `R` |
| Pausa | — | `Espacio` |
| Estructura anterior / siguiente | — | `←` / `→` |
| Cerrar | — | `Esc` |

## 📁 Estructura

```
📄 celula.html        Modelos 3D, cortes y cámara
📄 celula2d.html      Versión 2D: ilustración SVG interactiva
📄 datos.js           Estructuras, escalas, comparación y bibliografía
📄 ciencia.js         Mecanismos, conexiones, preguntas y referencias de cada ficha
📄 fichas.js + .css   Render compartido de fichas y comparación
📄 leyenda.js + .css  Guía de escalas y colores
📄 atlas.js + .css    Navegación, búsqueda y adaptación móvil
📄 motor.js           Animación y recorrido de ambas vistas
📄 index.html         Entrada (abre la vista 2D)
📁 lib/               three.js r187 con órbita, entorno y geometría
📁 fonts/             Tipografías Inter y Space Grotesk incrustadas
📁 tools/             Entrada y dependencias para regenerar el motor local
📁 tests/             Pruebas opcionales con Chromium y Playwright
📄 LEEME.txt          Instrucciones para abrir la carpeta
```

## Rendimiento y pruebas

El SVG de inicio no carga el motor 3D. En cada vista se construye el modelo solicitado y se reutiliza en visitas posteriores. Los ribosomas se simplifican a distancia y recuperan una silueta más redonda al acercarse. En pausa, la imagen se redibuja con más resolución dentro de un tope y deja de consumir cuadros. Se agrupan geometrías, se evita el posprocesado de pantalla completa y se ajusta la resolución del lienzo sin degradar el texto. La pestaña oculta no sostiene un bucle de dibujo. Con movimiento reducido se inicia en pausa.

### Comprobar sin modificar los archivos distribuidos

Con Python 3 y Playwright, desde la raíz. La instalación de las herramientas necesita internet, las pruebas de la aplicación no.

```sh
python -m pip install playwright
python -m playwright install chromium --only-shell
python tests/smoke.py
python tests/visual_checks.py
python tests/webgl_cost.py
```

Podés definir `CHROMIUM_BIN` si ya tenés un ejecutable. La primera prueba entra por `index.html`, comprueba controles y fichas, cambia entre vistas, vuelve del motor flagelar y prueba el enlace de regreso sin WebGL2. La segunda comprueba la continuidad geométrica del flagelo en distintas fases del giro y que las cisternas del RE no cierren un anillo alrededor del núcleo. La última cuenta llamadas de dibujo y primitivas de un cuadro con el corte abierto y la cámara inicial de cada versión. Acepta otra carpeta para comparar: `python tests/webgl_cost.py ../version-anterior`. Mide trabajo enviado, no velocidad, consumo de batería ni FPS.

### Regenerar el motor, sólo si cambia three.js

Los visitantes no necesitan instalar nada. Con Node.js 22 o posterior:

```sh
cd tools
npm ci --ignore-scripts
npm run build
```

La entrada `three-entry.js` importa sólo lo que usa el atlas. El empaquetado con esbuild actualiza `lib/three-bundle.js` y la licencia de three.js. Conservá los archivos de bloqueo y no edites el paquete generado a mano.

## 📚 Fuentes

Cada ficha incluye dos enlaces específicos en **Fuentes de esta ficha**. La ventana **Comparar** ofrece bibliografía general. Entre las referencias están el [Atlas de Histología Vegetal y Animal de la Universidade de Vigo](https://mmegias.webs.uvigo.es/) y las siguientes obras:

- Alberts B. y col. *Molecular Biology of the Cell*, 4.ª ed. (2002) — [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK21054/)
- Cooper G. M. *The Cell: A Molecular Approach*, 2.ª ed. (2000) — [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK9839/)
- OpenStax. *Biology 2e*, cap. 4: Cell Structure — [openstax.org](https://openstax.org/books/biology-2e/pages/4-introduction)
- Singer y Nicolson (1972), modelo de mosaico fluido — [Science](https://doi.org/10.1126/science.175.4023.720)
- Ou y col. (2017), ChromEMT: estructura de la cromatina en células — [Science](https://doi.org/10.1126/science.aag0025)
- Kühlbrandt (2015), complejos de la membrana mitocondrial — [BMC Biology](https://doi.org/10.1186/s12915-015-0201-x)
- Revisión sobre la arquitectura de las crestas mitocondriales (2021) — [PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8306996/)
- Anderson y col. (1981), genoma mitocondrial humano — [Nature](https://doi.org/10.1038/290457a0)
- Ballabio (2016), *The awesome lysosome* — [EMBO Mol. Med.](https://doi.org/10.15252/emmm.201505966)
- Berg (2003), el motor rotatorio del flagelo bacteriano — [Annu. Rev. Biochem.](https://doi.org/10.1146/annurev.biochem.72.121801.161737)
- Magariyama y col. (1994), rotación flagelar muy rápida — [Nature](https://doi.org/10.1038/371752b0)

## 📜 Licencias

- [three.js](https://threejs.org/) — MIT (`lib/LICENSE-three.txt`)
- Inter y Space Grotesk — SIL Open Font License 1.1 (`fonts/OFL-*.txt`)
