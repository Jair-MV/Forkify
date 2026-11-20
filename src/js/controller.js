import * as model from "./model.js";
import View from "./views/View.js";
import searchView from "./views/searchView.js";

const searchStatusView = new View(document.querySelector(".search-results__status"));
let activeSearch;

async function controlSearch(value) {
    const query = value?.trim();
    activeSearch?.abort();

    if (!query) {
        searchStatusView.renderEmpty("Escribe un plato o ingrediente para buscar.");
        return;
    }

    const { signal } = (activeSearch = new AbortController());
    searchStatusView.renderLoading("Buscando recetas…");

    try {
        const results = await model.loadSearchResults(query, signal);
        if (signal.aborted) return;

        searchStatusView.renderEmpty(results.length
            ? `Recetas encontradas: ${results.length}.`
            : "No encontramos recetas para esta búsqueda.");
    } catch {
        if (!signal.aborted) searchStatusView.renderError("No pudimos buscar recetas. Inténtalo de nuevo.");
    }
}

function init() {
    searchView.addHandlerSearch(controlSearch);
}

init();
