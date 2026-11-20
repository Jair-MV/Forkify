import View from "./views/View.js";
import searchView from "./views/searchView.js";

const searchStatusView = new View(document.querySelector(".search-results__status"));

function controlSearch() {
    searchStatusView.renderEmpty("La búsqueda aún no está disponible.");
}

function init() {
    searchView.addHandlerSearch(controlSearch);
}

init();
