# Tiger Trafficking · Test de accesibilidad AA (4 dic 2026)

**Referencia:** European Accessibility Act (Directiva (UE) 2019/882). Su norma técnica es la EN 301 549 v3.2.1, que para web exige **WCAG 2.1 nivel AA**. También he pasado las reglas de WCAG 2.2 AA.

**Alcance:** build actual de `main` (commit f7279dd), servido en local.
- Páginas analizadas:
  - `index.html` (la original);
  - `2028.html` y `2029.html`;
  - `audio.html`;
  - `dashboard.html` y `about.html`.
- Tamaños de pantalla:
  - 1440×900 y 390×844 (móvil);
  - 320 px de ancho y 1280 px con zoom al 200 %, para la prueba de reflow.

**Métodos:**
- axe-core 4.x con las etiquetas wcag2a/aa, wcag21a/aa y wcag22aa, pasado en cada parada de la historia (unas 40 por página) y con el menú abierto.
- Lighthouse.
- Contraste medido en capturas reales, con la TAPA incluida.
- Recorrido con teclado (Tab), reflow, espaciado de texto (1.4.12) y "reduced motion".

> Una herramienta automática solo detecta entre un 30 y un 40 % de los problemas. No he probado con lectores de pantalla reales (NVDA, VoiceOver). Para una declaración de conformidad, hace falta además una revisión manual experta.

## Resultado

**Ninguna de las páginas de la historia cumple hoy AA.** `dashboard.html` y `about.html` pasan la prueba automática sin errores.

| Página | axe (errores WCAG) | Lighthouse a11y |
|---|---|---|
| index.html (la original) | 3 tipos | 86 |
| 2028.html | 3 tipos, más un contraste grave por la TAPA | 86 |
| 2029.html | 2 tipos | 86 |
| audio.html | 3 tipos | – |
| dashboard.html | 0 | 100 |
| about.html | 0 | – |

## Incumplimientos

### Nivel A

1. **1.1.1 Contenido no textual / 1.3.1 Información y relaciones.** Los gráficos de la historia no tienen alternativa textual. Todos los SVG llevan `aria-hidden="true"` y no hay ninguna descripción ni tabla de datos. Afecta a caras, reloj, años, radar, condenas y hexágonos. Un lector de pantalla solo recibe los textos de los capítulos.
   - *Arreglo:* una frase por gráfico con la conclusión (oculta visualmente) y un enlace al dashboard o a una tabla.
2. **4.1.2 Nombre, función, valor + 2.4.3 Orden del foco + 2.4.7 Foco visible.** Hay elementos que se pueden enfocar dentro de gráficos ocultos (`aria-hidden`): los 25 años de las caras, las barras de los años y los hexágonos.
   - Al pulsar Tab desde el principio, el foco recorre primero los 25 años de las caras, que no se ven en ese momento.
   - El usuario de teclado no ve dónde está, y el lector de pantalla no anuncia nada.
   - *Arreglo:* `tabindex="-1"` mientras la escena no está en pantalla, o quitar `aria-hidden` a los gráficos interactivos y darles nombre.
3. **4.1.2 (axe, crítico).** La leyenda del radar usa `aria-pressed` en `<li>` sin `role="button"`.
   - *Arreglo:* `role="button"` o un `<button>` dentro.
4. **2.5.3 Etiqueta en el nombre** (solo `audio.html`). El botón muestra "Audio off", pero su nombre accesible es "Turn the audio on".
   - *Arreglo:* que el nombre empiece por el texto visible ("Audio off", con `aria-pressed`).
5. **2.4.1 Evitar bloques.** No hay landmark `<main>` ni enlace para saltar al contenido. Además, el botón de menú no aparece en la portada.

### Nivel AA

6. **1.4.3 Contraste (mínimo).**
   - **2028 con la TAPA:** en el centro de la pantalla, la TAPA convierte el azul noche en gris, y el texto naranja baja a **1,8–2,8:1**, cuando el mínimo es 4,5:1, o 3:1 en texto grande. Afecta a todos los textos de capítulo y a los títulos. Sin TAPA, el par naranja `#ec3b00` sobre `#000224` da 5,0:1 y pasa.
   - **Menú en los temas 108, 109, 110 y 2028:** los capítulos salen en el color del fondo sobre negro (1,03:1) y prácticamente no se ven. En 2029, la caja "STORY" es azul noche sobre negro y tampoco se ve. La original está bien.
   - **2028, blanco sobre naranja** (`#fff` / `#ec3b00` = 4,04:1): vale en texto grande, pero no en los botones pequeños "Play again" y "Share".
   - **2029:** las notas pequeñas de los gráficos quedan justas (3,7–4,2:1).
   - **La original:** los textos de la historia pasan con margen (negro sobre amarillo, 17,9:1, y unos 6,5:1 con la TAPA). Hay que revisar a mano algunas notas pequeñas de los gráficos (12–14 px) sobre las barras oscuras.
7. **2.2.2 Pausar, detener, ocultar** (menor). La flecha "Scroll down" se mueve en bucle sin fin. Con "reduced motion" se para, pero no hay control para pararla.
8. **2.3.1 Tres destellos** (pendiente de medir). El disparo (mancha a pantalla completa) y el estallido final son destellos grandes de alto contraste. No parecen pasar de 3 por segundo, pero conviene medirlo con PEAT o una herramienta parecida.

## Lo que cumple

- Idioma (`lang="en"`) y título en cada página.
- Encabezados jerárquicos: un H1, un H2 por bloque.
- Imágenes decorativas con `alt=""`.
- 1.4.10 Reflow: sin scroll horizontal a 320 px ni a 1280 px con zoom al 200 %.
- 1.4.4 y 1.4.12: el texto aguanta el espaciado ampliado sin cortarse.
- La historia se recorre con teclado: flechas, espacio, AvPág/RePág, Inicio y Fin.
- Se respeta `prefers-reduced-motion`: sin tigres en movimiento, solo fundidos.
- 1.4.2 Control del audio: en `audio.html`, apagado por defecto y con botón.
- El menú es un diálogo modal con Escape.
- `dashboard.html` y `about.html`: 0 errores automáticos.

## Prioridad recomendada

1. Contraste de la TAPA en 2028 (o TAPA más suave en temas oscuros) y menú de los temas.
2. Foco en elementos ocultos y `aria-pressed` del radar.
3. Alternativas textuales de los gráficos.
4. Botón de audio, `<main>` y enlace de salto.
5. Medir los destellos.

## Nota sobre el ámbito de la EAA

La EAA (en vigor desde el 28 de junio de 2025) obliga a ciertos productos y servicios: comercio electrónico, banca, transporte, libros electrónicos, comunicaciones y servicios audiovisuales. Las microempresas que prestan servicios están exentas. Una historia de datos editorial puede quedar fuera de su ámbito obligatorio, según quién la publique. Conviene confirmarlo con el cliente o con el equipo legal. En cualquier caso, WCAG 2.1 AA es la referencia que se aplicaría.
