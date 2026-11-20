import { API_KEY, API_URL, RES_PER_PAGE } from "./config.js";
import { requestJSON, safeHttpUrl } from "./helpers.js";

const BOOKMARKS_STORAGE_KEY = "forkify.bookmarks";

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
    return setActiveRecipe(normalizeRecipe(data.recipe));
}

export function setActiveRecipe(recipe) {
    state.recipe = recipe;
    servingBaseline = { servings: recipe.servings, ingredients: recipe.ingredients };
    return recipe;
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

export function loadBookmarks() {
    try {
        const stored = JSON.parse(localStorage.getItem(BOOKMARKS_STORAGE_KEY));
        if (!Array.isArray(stored)) return state.bookmarks;

        const bookmarks = new Map();
        for (const recipe of stored) {
            if (typeof recipe?.id !== "string" || !recipe.id ||
                typeof recipe.title !== "string" || typeof recipe.publisher !== "string") continue;

            bookmarks.set(recipe.id, createBookmarkPreview(recipe));
        }
        state.bookmarks = [...bookmarks.values()];
    } catch {
        // Storage may be unavailable or contain invalid JSON.
    }

    return state.bookmarks;
}

function createBookmarkPreview({ id, title, publisher, image, isUserRecipe }) {
    return { id, title, publisher, image, isUserRecipe: Boolean(isUserRecipe) };
}

function persistBookmarks() {
    try {
        localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(state.bookmarks));
        return true;
    } catch {
        return false;
    }
}

export function addBookmark(recipe) {
    if (!state.bookmarks.some((bookmark) => bookmark.id === recipe.id)) {
        state.bookmarks.push(createBookmarkPreview(recipe));
    }
    if (state.recipe?.id === recipe.id) state.recipe.bookmarked = true;
    return persistBookmarks();
}

export function removeBookmark(id) {
    state.bookmarks = state.bookmarks.filter((bookmark) => bookmark.id !== id);
    if (state.recipe?.id === id) state.recipe.bookmarked = false;
    return persistBookmarks();
}

export class RecipeFormError extends Error {}

export function parseRecipeInput(input) {
    const title = input.title?.trim();
    const publisher = input.publisher?.trim();
    if (!title || !publisher) throw new RecipeFormError("Escribe el título y el autor.");

    const sourceUrl = safeHttpUrl(input.sourceUrl?.trim());
    const imageUrl = safeHttpUrl(input.image?.trim());
    if (!sourceUrl || !imageUrl) {
        throw new RecipeFormError("Los enlaces a las instrucciones y a la imagen deben usar HTTP o HTTPS.");
    }

    const cookingTime = Number(input.cookingTime);
    const servings = Number(input.servings);
    if ([cookingTime, servings].some((value) => !Number.isSafeInteger(value) || value < 1)) {
        throw new RecipeFormError("El tiempo y las porciones deben ser números enteros mayores que cero.");
    }

    const ingredients = [];
    for (const [index, line] of (input.ingredients ?? "").split(/\r?\n/).entries()) {
        if (!line.trim()) continue;

        const parts = line.split(",").map((part) => part.trim());
        const [amount, unit, description] = parts;
        if (parts.length !== 3 || !description) {
            throw new RecipeFormError(`En la línea ${index + 1}, usa el formato: cantidad, unidad, descripción.`);
        }

        const quantity = amount === "" ? null : Number(amount);
        if (amount !== "" && (!/^(?:\d+\.?\d*|\.\d+)$/.test(amount) || !Number.isFinite(quantity))) {
            throw new RecipeFormError(`La cantidad de la línea ${index + 1} debe ser un número o quedar vacía.`);
        }
        ingredients.push({ quantity, unit, description });
    }
    if (!ingredients.length) throw new RecipeFormError("Añade al menos un ingrediente.");

    return {
        title,
        publisher,
        source_url: sourceUrl,
        image_url: imageUrl,
        cooking_time: cookingTime,
        servings,
        ingredients,
    };
}

export async function uploadRecipe(payload) {
    if (!API_KEY) {
        throw new RecipeFormError("Configura FORKIFY_API_KEY en .env.local y reinicia Parcel antes de publicar.");
    }

    const { data } = await requestJSON(createRecipeUrl(), { body: payload });
    return normalizeRecipe(data.recipe);
}
