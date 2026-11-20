import * as model from "./model.js";
import addRecipeView from "./views/addRecipeView.js";
import View from "./views/View.js";
import bookmarksView from "./views/bookmarksView.js";
import paginationView from "./views/paginationView.js";
import recipeView from "./views/recipeView.js";
import resultsView from "./views/resultsView.js";
import searchView from "./views/searchView.js";

const searchStatusView = new View(document.querySelector(".search-results__status"));
let activeSearch;
let activeRecipe;

function getRecipeId() {
    const hash = window.location.hash.slice(1);
    if (!hash || hash === "contenido") return null;

    try {
        return decodeURIComponent(hash);
    } catch {
        return hash;
    }
}

async function controlSearch(value) {
    const query = value?.trim();
    activeSearch?.abort();

    if (!query) {
        searchStatusView.renderEmpty("Escribe un plato o ingrediente para buscar.");
        return;
    }

    const { signal } = (activeSearch = new AbortController());
    resultsView.renderResults([]);
    paginationView.hide();
    searchStatusView.renderLoading("Buscando recetas…");

    try {
        const results = await model.loadSearchResults(query, signal);
        if (signal.aborted) return;

        if (!results.length) {
            searchStatusView.renderEmpty("No encontramos recetas para esta búsqueda.");
            return;
        }

        searchStatusView.render();
        renderSearchPage();
    } catch {
        if (!signal.aborted) searchStatusView.renderError("No pudimos buscar recetas. Inténtalo de nuevo.");
    }
}

function renderSearchPage() {
    resultsView.renderResults(model.getSearchResultsPage());
    resultsView.markSelected(getRecipeId());
    paginationView.render(model.getSearchPagination());
}

function controlPagination(change) {
    if (model.setSearchPage(model.state.search.page + change)) renderSearchPage();
}

async function controlRecipe(fromNavigation) {
    activeRecipe?.abort();
    model.clearRecipe();

    const id = getRecipeId();
    resultsView.markSelected(id);
    bookmarksView.markSelected(id);

    if (!id) {
        recipeView.renderInitial();
        return;
    }

    const { signal } = (activeRecipe = new AbortController());
    recipeView.render();
    recipeView.status.renderLoading("Cargando receta…");
    if (fromNavigation) recipeView.revealOnMobile();

    try {
        const recipe = await model.loadRecipe(id, signal);
        if (!signal.aborted) recipeView.renderRecipe(recipe);
    } catch {
        if (!signal.aborted) {
            recipeView.status.renderError("No pudimos abrir esta receta. Elige otra o recarga la página.");
        }
    }
}

function controlServings(change) {
    if (!model.state.recipe) return;

    const recipe = model.updateServings(model.state.recipe.servings + change);
    if (recipe) recipeView.updateServings(recipe);
}

function renderBookmarks() {
    bookmarksView.renderBookmarks(model.state.bookmarks);
    bookmarksView.markSelected(getRecipeId());
}

function controlBookmark() {
    const recipe = model.state.recipe;
    if (!recipe) return;

    const persisted = recipe.bookmarked
        ? model.removeBookmark(recipe.id)
        : model.addBookmark(recipe);

    recipeView.updateBookmark(recipe.bookmarked);
    renderBookmarks();

    if (persisted) recipeView.status.render();
    else recipeView.status.renderError("El cambio se aplicó, pero no se pudo guardar en el navegador.");
}

function controlAddRecipe(input) {
    try {
        model.parseRecipeInput(input);
    } catch (error) {
        addRecipeView.renderError(error.message);
    }
}

function init() {
    model.loadBookmarks();
    renderBookmarks();
    searchView.addHandlerSearch(controlSearch);
    paginationView.addHandlerClick(controlPagination);
    recipeView.addHandlerUpdateServings(controlServings);
    recipeView.addHandlerBookmark(controlBookmark);
    addRecipeView.addHandlerUpload(controlAddRecipe);
    recipeView.addHandlerRender(controlRecipe);
    document.querySelector(".skip-link").addEventListener("click", (event) => {
        event.preventDefault();
        document.getElementById("contenido").focus();
    });
}

init();
