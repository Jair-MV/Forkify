import { RES_PER_PAGE } from "./config.js";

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
