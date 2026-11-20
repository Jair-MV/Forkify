# Forkify

Reescritura de la aplicación de recetas del curso con JavaScript modular, MVC y Parcel.

## Desarrollo

1. Instala las dependencias con `npm ci`.
2. Ejecuta `npm start` y abre la dirección que indique Parcel.

## Comprobar la compilación

Ejecuta `npm run build` y sirve el resultado con `python3 -m http.server 8000 --directory dist`. Abre `http://localhost:8000`.

En la pantalla inicial deben verse el logo, el icono de búsqueda y el mensaje «¿Qué vas a cocinar?». En escritorio los resultados y el detalle comparten una fila; en móvil, el detalle aparece debajo de los resultados.
