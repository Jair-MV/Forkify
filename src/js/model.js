import { API_KEY, API_URL, RES_PER_PAGE } from "./config.js";
import { requestJSON } from "./helpers.js";

export const state = {
    recipe: null,
    search: {
        query: "",
        results: [],
        page: 1,
        resultsPerPage: RES_PER_PAGE,
    },
    bookmarks: [],
};
let servingBaseline = null;

export function normalizeRecipePreview(recipe) {
    return {
        id: recipe.id,
        title: recipe.title,
        publisher: recipe.publisher,
        image: recipe.image_url,
        isUserRecipe: Boolean(recipe.key),
    };
}

export function normalizeRecipe(recipe) {
    return {
        ...normalizeRecipePreview(recipe),
        sourceUrl: recipe.source_url,
        cookingTime: recipe.cooking_time,
        servings: recipe.servings,
        ingredients: recipe.ingredients.map(({ quantity, unit, description }) => ({
            quantity,
            unit,
            description,
        })),
        bookmarked: state.bookmarks.some((bookmark) => bookmark.id === recipe.id),
    };
}

function createRecipeUrl(id = "") {
    const url = new URL(API_URL + encodeURIComponent(id));
    if (API_KEY) url.searchParams.set("key", API_KEY);
    return url;
}

export async function loadSearchResults(query, signal) {
    const url = createRecipeUrl();
    url.searchParams.set("search", query);
    const { data } = await requestJSON(url, { signal });
    signal?.throwIfAborted();

    const results = data.recipes.map(normalizeRecipePreview);
    Object.assign(state.search, { query, page: 1, results });
    return results;
}

export function getSearchResultsPage() {
    const { page, results, resultsPerPage } = state.search;
    const start = (page - 1) * resultsPerPage;
    return results.slice(start, start + resultsPerPage);
}

export function getSearchPagination() {
    const { page, results, resultsPerPage } = state.search;
    return { page, totalPages: Math.ceil(results.length / resultsPerPage) };
}

export function setSearchPage(page) {
    const { totalPages } = getSearchPagination();
    if (!Number.isInteger(page) || page < 1 || page > totalPages) return false;

    state.search.page = page;
    return true;
}

export function clearRecipe() {
    state.recipe = null;
    servingBaseline = null;
}

export async function loadRecipe(id, signal) {
    const { data } = await requestJSON(createRecipeUrl(id), { signal });
    signal?.throwIfAborted();

    state.recipe = normalizeRecipe(data.recipe);
    const { servings, ingredients } = state.recipe;
    servingBaseline = { servings, ingredients };
    return state.recipe;
}

export function updateServings(servings) {
    if (!Number.isSafeInteger(servingBaseline?.servings) || servingBaseline.servings < 1) return null;
    if (!Number.isSafeInteger(servings) || servings < 1) return null;

    const scale = servings / servingBaseline.servings;
    const ingredients = servingBaseline.ingredients.map((ingredient) => ({
        ...ingredient,
        quantity: Number.isFinite(ingredient.quantity)
            ? ingredient.quantity * scale
            : ingredient.quantity,
    }));

    state.recipe = { ...state.recipe, servings, ingredients };
    return state.recipe;
}
