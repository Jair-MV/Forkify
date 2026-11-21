import { safeHttpUrl } from "../helpers.js";
import View from "./View.js";
import { createIcon, iconMarkup, setIcon } from "./icons.js";

const detail = document.createElement("template");
detail.innerHTML = `
    <img class="recipe__image" alt="" hidden />
    <h1 class="recipe__title"></h1>
    <p class="recipe__publisher"></p>
    <p class="recipe__badge" hidden>${iconMarkup("user")} Receta propia</p>
    <p class="recipe__meta">${iconMarkup("clock")} <span class="recipe__time"></span></p>
    <div class="recipe__servings" role="group" aria-label="Ajustar porciones">
        ${iconMarkup("users")}
        <button class="recipe__servings-button" type="button" data-change="-1" aria-label="Reducir porciones">${iconMarkup("minus-circle")}</button>
        <span class="recipe__servings-count" role="status"></span>
        <button class="recipe__servings-button" type="button" data-change="1" aria-label="Aumentar porciones">${iconMarkup("plus-circle")}</button>
    </div>
    <button class="recipe__bookmark-button" type="button" aria-pressed="false">
        ${iconMarkup("bookmark")} Guardar en favoritos
    </button>
    <h2 class="recipe__heading">Ingredientes</h2>
    <ul class="recipe__ingredients"></ul>
    <a class="recipe__directions" target="_blank" rel="noopener noreferrer" hidden>
        Ver instrucciones (abre en otra pestaña) ${iconMarkup("arrow-right")}
    </a>
`;

const quantityFormat = new Intl.NumberFormat("es", { maximumFractionDigits: 3 });
const commonDenominators = [2, 3, 4, 5, 6, 8, 10, 12, 16];

function formatQuantity(quantity) {
    if (!Number.isFinite(quantity)) return "";
    if (quantity < 0) return quantityFormat.format(quantity);

    const whole = Math.floor(quantity);
    const fraction = quantity - whole;
    for (const denominator of commonDenominators) {
        const numerator = Math.round(fraction * denominator);
        if (numerator > 0 && numerator < denominator &&
            Math.abs(fraction - numerator / denominator) <= 0.001) {
            return `${whole ? `${quantityFormat.format(whole)} ` : ""}${numerator}/${denominator}`;
        }
    }

    return quantityFormat.format(quantity);
}

class RecipeView extends View {
    constructor(panel) {
        const content = panel.querySelector(".recipe__content");
        super(content);
        this._panel = panel;
        this._initialContent = [...content.children].map((element) => element.cloneNode(true));
        this.status = new View(panel.querySelector(".recipe__status"));
    }

    addHandlerRender(handler) {
        window.addEventListener("hashchange", () => handler(true));
        handler(false);
    }

    addHandlerUpdateServings(handler) {
        this._parentElement.addEventListener("click", (event) => {
            const button = event.target.closest(".recipe__servings-button");
            if (button) handler(Number(button.dataset.change));
        });
    }

    addHandlerBookmark(handler) {
        this._parentElement.addEventListener("click", (event) => {
            if (event.target.closest(".recipe__bookmark-button")) handler();
        });
    }

    renderInitial() {
        this.status.render();
        this.render(...this._initialContent.map((element) => element.cloneNode(true)));
    }

    renderRecipe(recipe) {
        const content = detail.content.cloneNode(true);
        const image = content.querySelector(".recipe__image");
        const source = content.querySelector(".recipe__directions");
        const imageUrl = safeHttpUrl(recipe.image);
        const sourceUrl = safeHttpUrl(recipe.sourceUrl);

        if (imageUrl) {
            image.addEventListener("error", () => { image.hidden = true; }, { once: true });
            image.src = imageUrl;
            image.hidden = false;
        }
        if (sourceUrl) {
            source.href = sourceUrl;
            source.hidden = false;
        }

        content.querySelector(".recipe__title").textContent = recipe.title;
        content.querySelector(".recipe__publisher").textContent = `Por ${recipe.publisher}`;
        content.querySelector(".recipe__badge").hidden = !recipe.isUserRecipe;
        content.querySelector(".recipe__time").textContent = `${recipe.cookingTime} min`;
        this._renderServings(content, recipe);

        this.status.render();
        this.render(content);
        this.updateBookmark(recipe.bookmarked);
    }

    updateBookmark(bookmarked) {
        const button = this._parentElement.querySelector(".recipe__bookmark-button");
        button.setAttribute("aria-pressed", String(bookmarked));
        setIcon(button.querySelector(".icon"), bookmarked ? "bookmark-fill" : "bookmark");
    }

    updateServings(recipe) {
        this._renderServings(this._parentElement, recipe);
    }

    _renderServings(container, { servings, ingredients }) {
        container.querySelector(".recipe__servings-count").textContent =
            `${servings} ${servings === 1 ? "porción" : "porciones"}`;
        container.querySelector('[data-change="-1"]').disabled = servings <= 1;

        const items = ingredients.map(({ quantity, unit, description }) => {
            const item = document.createElement("li");
            item.className = "recipe__ingredient";
            const text = [formatQuantity(quantity), unit, description].filter(Boolean).join(" ");
            item.append(createIcon("check"), document.createTextNode(text));
            return item;
        });
        container.querySelector(".recipe__ingredients").replaceChildren(...items);
    }

    revealOnMobile() {
        if (window.matchMedia("(width < 45rem)").matches) this._panel.scrollIntoView();
    }
}

export default new RecipeView(document.querySelector(".recipe"));
