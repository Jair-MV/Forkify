# Forkify

Buscador de recetas que reproduce la interfaz de Forkify, con JavaScript modular, CSS con BEM y Parcel. La aplicación está en inglés y se adapta a móvil y escritorio.

![Forkify en escritorio: resultados de búsqueda a la izquierda y detalle de una receta a la derecha](./forkify-screenshot.png)

## Funcionalidades

- Buscar recetas por plato o ingrediente y paginar los resultados sin volver a consultar la API.
- Abrir recetas mediante su `#id` en la URL, también al recargar o compartir un enlace.
- Ajustar las porciones y recalcular las cantidades de los ingredientes.
- Guardar favoritos en `localStorage` para recuperarlos en el mismo navegador.
- Crear recetas con el formulario **Add recipe** y añadirlas automáticamente a **Bookmarks**.

## Ejecutar en local

Con Node.js 22 o superior:

```sh
npm ci
npm start
```

Abre la URL que imprime Parcel (normalmente `http://localhost:1234`).

### Clave de la API

Las recetas públicas no requieren clave. Para crear recetas y volver a consultar las asociadas a tu clave, solicita una en la [API de Forkify](https://forkify-api.jonas.io/) y añade un archivo `.env.local` en la raíz:

```dotenv
FORKIFY_API_KEY=tu_clave
```

Reinicia Parcel después de cambiar el archivo. Git ignora `.env.local`, pero Parcel incluye la clave en el JavaScript del navegador. Si necesitas mantenerla privada en un despliegue, guárdala en un backend que haga las peticiones a Forkify.

## Arquitectura MVC

| Módulo | Responsabilidad |
| --- | --- |
| [`model.js`](./src/js/model.js) | Mantiene el estado de la receta activa, la búsqueda y los favoritos. Consulta la API, normaliza sus respuestas y guarda los favoritos. |
| [`controller.js`](./src/js/controller.js) | Registra los eventos de las vistas y coordina la navegación, las operaciones del modelo y el renderizado. |
| [`views/`](./src/js/views/) | Actualiza el DOM y comunica las acciones del usuario al controlador. `View.js` comparte los estados de carga, vacío y error. |
| [`config.js`](./src/js/config.js) y [`helpers.js`](./src/js/helpers.js) | Definen la configuración de la API y centralizan las peticiones JSON y sus tiempos de espera. |

Al seleccionar un resultado, el `#id` cambia. `recipeView.js` escucha `hashchange` y llama al controlador. El controlador le pide al modelo que cargue la receta y, cuando recibe los datos, se los pasa a la vista para mostrarla.

![Diagrama MVC de referencia del curso: la carga de una receta pasa por el controlador, el modelo y la vista](./forkify-architecture-recipe-loading.png)

### Flujo de la aplicación

![Diagrama de flujo del curso: búsqueda, paginación, selección, porciones, favoritos y creación de recetas](./forkify-flowchart-part.png)

## Pruebas y compilación

```sh
npm test
npm run build
```

Las pruebas de [`test/`](./test/) usan `node:test` y cubren el estado inicial, la normalización de recetas, las peticiones GET y POST, los errores HTTP y la cancelación por tiempo de espera. No necesitan una clave ni hacen peticiones a la API real.

Para revisar la compilación en el navegador, sirve `dist/` con `python3 -m http.server 8000 --directory dist` y abre `http://localhost:8000`. Busca `pizza`, cambia de página, abre una receta, ajusta sus porciones y guárdala. Al recargar, deben recuperarse tanto el detalle como el favorito. **Upload** sí publica en la API real si tienes una clave configurada.

## Créditos

Forkify, el diseño original y los diagramas de referencia son del curso *The Complete JavaScript Course* de [Jonas Schmedtmann](https://jonas.io/).
