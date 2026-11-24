# Forkify

A responsive recipe finder that recreates the original Forkify interface using JavaScript modules, BEM-style CSS, and Parcel.

![Forkify on desktop, with search results on the left and recipe details on the right](./docs/images/forkify-screenshot.png)

[View live site](https://forkify-jmv-dev.netlify.app/)

## Features

- Search by dish or ingredient and page through results without making additional API requests.
- Open a recipe by its `#id` in the URL so links work after a reload or when shared.
- Adjust servings and recalculate ingredient quantities.
- Save bookmarks in `localStorage` so they persist in the same browser.
- Create recipes with the **Add recipe** form and automatically add them to **Bookmarks**.

## Run locally

With Node.js 22 or later:

```sh
npm ci
npm start
```

Open the URL printed by Parcel (usually `http://localhost:1234`).

### API key

Public recipes do not require an API key. To create recipes and retrieve the ones associated with your key, request one from the [Forkify API](https://forkify-api.jonas.io/) and create a `.env.local` file in the project root:

```dotenv
FORKIFY_API_KEY=your_api_key
```

Restart Parcel after changing this file. Git ignores `.env.local`, but Parcel bundles the key into the JavaScript served to the browser. If the key needs to stay private in a deployment, keep it on a backend that makes the requests to Forkify.

## MVC architecture

| Module | Responsibility |
| --- | --- |
| [`model.js`](./src/js/model.js) | Holds the active recipe, search state, and bookmarks. Calls the API, normalizes responses, and saves bookmarks. |
| [`controller.js`](./src/js/controller.js) | Registers view event handlers and coordinates navigation, model operations, and rendering. |
| [`views/`](./src/js/views/) | Updates the DOM and passes user actions to the controller. `View.js` provides shared loading, empty, and error states. |
| [`config.js`](./src/js/config.js) and [`helpers.js`](./src/js/helpers.js) | Define API settings and centralize JSON requests and timeouts. |

Selecting a result changes the `#id` in the URL. `recipeView.js` listens for `hashchange` and calls the controller, which asks the model to load the recipe. Once the data is available, the controller passes it back to the view for rendering.

![Course MVC diagram showing how the controller, model, and view work together to load a recipe](./docs/images/forkify-architecture-recipe-loading.png)

### Application flow

![Course flowchart covering search, pagination, recipe selection, serving adjustments, bookmarks, and recipe creation](./docs/images/forkify-flowchart-part.png)

## Testing and building

```sh
npm test
npm run build
```

The tests in [`test/`](./test/) use `node:test` and cover the initial state, recipe normalization, GET and POST requests, HTTP errors, and request cancellation on timeout. They do not require an API key or call the live API.

To check the production build in a browser, serve `dist/` with `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000`. Search for `pizza`, change pages, open a recipe, adjust its servings, and bookmark it. After reloading, both the recipe details and the bookmark should still be there. If you have an API key configured, clicking **Upload** publishes the recipe to the live API.

## Credits

Forkify, the original design, and the reference diagrams are from [Jonas Schmedtmann](https://jonas.io/)'s *The Complete JavaScript Course*.
