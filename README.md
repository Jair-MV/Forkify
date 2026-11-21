# Forkify

Reescritura de la aplicación de recetas del curso con JavaScript modular, MVC y Parcel.

## Desarrollo

1. Instala las dependencias con `npm ci`.
2. Ejecuta `npm start` y abre la dirección que indique Parcel.

### Clave de la API

Para crear recetas, solicita una clave en la [API de Forkify](https://forkify-api.jonas.io/) y crea un archivo `.env.local` en la raíz:

```dotenv
FORKIFY_API_KEY=tu_clave
```

Reinicia Parcel después de cambiarla. Git ignora `.env.local`, pero Parcel incorpora la clave al JavaScript que usa el navegador cuando la aplicación la consume. No uses una clave que deba mantenerse secreta en una compilación pública.

## Comprobar la compilación

Ejecuta `npm run build` y sirve el resultado con `python3 -m http.server 8000 --directory dist`. Abre `http://localhost:8000`.

En la pantalla inicial deben verse el logo, el buscador y el mensaje que invita a buscar una receta. El diseño sigue el de Forkify original: resultados a la izquierda y detalle a la derecha en escritorio. En móvil se apilan.

Para comprobar el flujo de recetas:

1. Busca `pizza` y abre dos resultados distintos. Comprueba el título, los ingredientes, el enlace a las instrucciones y el cambio del `#id` en la URL.
2. Usa Atrás y Adelante para volver a cada receta. Recarga la página o pega la URL en otra pestaña: el detalle debe abrirse sin repetir la búsqueda.
3. Prueba una consulta vacía, una sin coincidencias y un ID inexistente. Debe aparecer un mensaje en cada caso, sin dejar la interfaz cargando.
4. Busca `pizza` y recorre los resultados desde la primera hasta la última página. Solo aparecen botones para las páginas disponibles y una búsqueda nueva vuelve a la página 1.
5. Abre una receta y aumenta las porciones al doble: las cantidades deben duplicarse, salvo los ingredientes sin cantidad. Vuelve al valor inicial y baja hasta 1 para comprobar que no se puede reducir más.
6. Guarda dos recetas en **Bookmarks** y recarga. Abre una desde el menú, vuelve a pulsar **Bookmark recipe** para quitarla y recarga otra vez: solo debe quedar la otra. Los favoritos se guardan en el navegador, no en una cuenta.
7. Con una clave configurada, abre **Add recipe**. Introduce `1, cup` como ingrediente y comprueba que el formulario indica el error sin borrar los datos. Corrígelo a `1, cup, rice` y pulsa **Upload**. Este paso publica la receta en la API: confirma que aparece en **Bookmarks** y que su URL vuelve a abrir el detalle con la misma clave configurada.
