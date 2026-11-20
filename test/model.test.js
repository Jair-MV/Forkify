import assert from "node:assert/strict";
import { test } from "node:test";
import { RES_PER_PAGE } from "../src/js/config.js";
import {
    normalizeRecipe,
    normalizeRecipePreview,
    state,
} from "../src/js/model.js";

const apiRecipe = {
    id: "recipe-1",
    title: "Tortilla",
    publisher: "Forkify",
    image_url: "https://example.test/tortilla.png",
};

test("starts with no active recipe, an empty search and no bookmarks", () => {
    assert.deepEqual(state, {
        recipe: null,
        search: { query: "", results: [], page: 1, resultsPerPage: RES_PER_PAGE },
        bookmarks: [],
    });
});

test("normalizes recipe previews without exposing the API key", () => {
    assert.deepEqual(normalizeRecipePreview({ ...apiRecipe, key: "test-key" }), {
        id: "recipe-1",
        title: "Tortilla",
        publisher: "Forkify",
        image: "https://example.test/tortilla.png",
        isUserRecipe: true,
    });
});

test("normalizes recipe details and copies ingredients", () => {
    const data = {
        ...apiRecipe,
        source_url: "https://example.test/tortilla",
        cooking_time: 25,
        servings: 4,
        ingredients: [{ quantity: null, unit: "", description: "Sal" }],
    };
    const recipe = normalizeRecipe(data);

    assert.deepEqual(recipe, {
        ...normalizeRecipePreview(apiRecipe),
        sourceUrl: data.source_url,
        cookingTime: 25,
        servings: 4,
        ingredients: data.ingredients,
        bookmarked: false,
    });
    assert.notEqual(recipe.ingredients[0], data.ingredients[0]);
});
