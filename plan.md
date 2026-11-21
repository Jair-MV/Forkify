# Forkify: plan de reescritura

**Objetivo:** reconstruir Forkify con JavaScript modular, Parcel y el MVC del curso. El primer hito usable será buscar una receta, abrir su detalle y volver a abrirla desde su URL. Las casillas se marcarán al verificar cada paso.

**Referencias:** el [diagrama de arquitectura](./docs/images/forkify-architecture-recipe-loading.png) describe la comunicación entre módulos, el [diagrama de flujo](./docs/images/forkify-flowchart-part.png) reúne los recorridos de usuario y la [captura](./docs/images/forkify-screenshot.png) sirve como referencia visual.

## 1. Preparar la base

- [x] Partir de `@landing-base`. La skill copia `templates/` si el destino está vacío; si `plan.md` ya está en el repo, copiar los archivos de la plantilla sin sobrescribir el plan.
- [x] Configurar Parcel como dependencia de desarrollo. Usar `index.html` como entrada, `npm start` para desarrollo y `npm run build` para generar `dist/`. Excluir `node_modules/`, `.parcel-cache/`, `dist/` y la configuración local del control de versiones.
- [x] Conservar `base.css` y `style.css` de la plantilla en `src/css/`. Sustituir `js/script.js` por `<script type="module" src="./src/js/controller.js"></script>`. Mantener logo, favicon y sprite SVG en `src/img/` y comprobar que Parcel resuelve sus rutas.
- [x] Preparar la cabecera con el buscador, la lista de resultados y el panel de detalle con su mensaje inicial. Usar la captura como referencia para escritorio y definir un orden de lectura usable en móvil.
- [x] **Comprobar:** la página abre con `npm start` y la compilación de producción carga los estilos, el módulo y las imágenes.

## 2. Establecer el contrato MVC

Incorporar los módulos a medida que se implementa su funcionalidad. Mantener estas rutas y usar `.js` en los imports locales:

```text
src/js/
├── config.js
├── helpers.js
├── model.js
├── controller.js
└── views/
    ├── View.js
    ├── searchView.js
    ├── resultsView.js
    ├── previewView.js
    ├── recipeView.js
    ├── paginationView.js
    ├── bookmarksView.js
    └── addRecipeView.js
```

- [x] En `config.js`, definir URL de la API, tiempo de espera y tamaño de página. Documentar cómo configurar una clave propia para crear recetas.
- [x] En `helpers.js`, centralizar peticiones JSON, comprobar el estado HTTP y cancelar la petición si supera el tiempo de espera.
- [x] En `model.js`, mantener `state.recipe`, `state.search` y `state.bookmarks`; normalizar los campos de la API antes de entregarlos a las vistas.
- [x] En `View.js`, compartir el renderizado y los mensajes de carga, vacío y error. En `controller.js`, registrar en `init()` los callbacks que publican las vistas. Seguir el diagrama: la vista escucha el evento, el controlador solicita la operación al modelo y pasa el estado resultante a la vista.

## 3. Primer hito: buscar y abrir una receta

- [x] Capturar el envío en `searchView.js`. Recortar y validar la consulta **antes** de mostrar la carga. En el modelo, codificar la consulta, pedir los resultados y restablecer la página a 1.
- [x] Mostrar los resultados con `resultsView.js`; usar `previewView.js` para representar cada receta como enlace `#id`. Distinguir una búsqueda sin coincidencias de un fallo de red.
- [x] Desde `recipeView.js`, registrar el mismo controlador para la carga inicial y `hashchange`. Sin ID, mostrar el estado inicial; con ID, cargar la receta, marcar la selección y mostrar imagen, autor, tiempo, porciones, ingredientes y enlace a las instrucciones.
- [x] **Comprobar:** buscar, abrir dos recetas, usar atrás/adelante y recargar una URL con `#id`. Probar también una consulta vacía, cero resultados y un ID inexistente. Ningún caso debe dejar un indicador de carga permanente.

## 4. Paginar y ajustar porciones

- [x] Recuperar la lógica de paginación del proyecto original: calcular el segmento de resultados en el modelo y representar los botones en `paginationView.js`. Al cambiar de página, actualizar lista y botones sin repetir la petición.
- [x] Conectar los controles de porciones al modelo. Recalcular proporcionalmente las cantidades numéricas, respetar ingredientes sin cantidad y formatear las fracciones al mostrarlas.
- [x] **Comprobar:** primera, intermedia y última página; una nueva búsqueda vuelve a la primera. Pasar de 2 a 4 porciones duplica las cantidades, volver a 2 las restaura y el control nunca permite bajar de 1.

## 5. Guardar y recuperar favoritos

- [x] Añadir y quitar por ID en el modelo; persistir los cambios en `localStorage` y recuperar la lista al inicio, antes de mostrar la receta seleccionada.
- [x] En `bookmarksView.js`, reutilizar `previewView.js`. Sincronizar el botón de la receta, la lista de favoritos y el resaltado del elemento activo. Abrir un favorito debe seguir la misma ruta `#id` que abrir un resultado.
- [x] **Comprobar:** guardar dos recetas, recargar, abrir una desde favoritos y eliminarla. Verificar que la otra permanece y que el botón refleja el estado tras otra recarga.

## 6. Crear una receta

- [x] En `addRecipeView.js`, preparar el formulario con título, autor, enlaces, tiempo, porciones e ingredientes. Permitir abrir y cerrar el editor con teclado y devolver el foco al botón de apertura.
- [x] Validar campos, convertir valores numéricos y transformar los ingredientes al formato que espera la API. Ante un error, conservar el formulario y los datos para corregirlos y reintentar.
- [x] Enviar la receta, normalizar la respuesta y guardarla en favoritos. En el controlador, mostrar el detalle, actualizar el `#id` y la lista de favoritos, y confirmar el éxito antes de cerrar el editor.
- [x] **Comprobar:** ingrediente inválido, error de envío y alta correcta. Tras el éxito, comprobar que el enlace abre la nueva receta y que se puede volver a abrir el editor para crear otra.

## 7. Verificar y documentar la entrega

- [ ] Comparar con el diagrama completo los recorridos de búsqueda, selección, paginación, porciones, favoritos y alta. Revisar en móvil y escritorio el orden de foco, los controles con iconos y los mensajes de estado.
- [ ] Ejecutar `npm run build`, servir `dist/` y repetir el recorrido buscar → abrir → guardar → recargar. Verificar en esa compilación las rutas de imágenes y del sprite.
- [ ] Actualizar `README.md` con instalación, comandos, configuración de la API, estructura MVC y un ejemplo del recorrido de un evento desde la vista hasta el modelo y de vuelta a la interfaz.
