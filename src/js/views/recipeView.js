import { safeHttpUrl } from "../helpers.js";
import View from "./View.js";

const detail = document.createElement("template");
detail.innerHTML = `
    <img class="recipe__image" alt="" hidden />
    <h1 class="recipe__title"></h1>
    <p class="recipe__publisher"></p>
    <p class="recipe__meta"></p>
    <h2 class="recipe__heading">Ingredientes</h2>
    <ul class="recipe__ingredients"></ul>
    <a class="recipe__directions" target="_blank" rel="noopener noreferrer" hidden>
        Ver instrucciones (abre en otra pestaña)
    </a>
`;

const quantityFormat = new Intl.NumberFormat("es", { maximumFractionDigits: 3 });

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
        content.querySelector(".recipe__meta").textContent =
            `${recipe.cookingTime} min · ${recipe.servings} ${recipe.servings === 1 ? "porción" : "porciones"}`;

        const ingredients = content.querySelector(".recipe__ingredients");
        for (const { quantity, unit, description } of recipe.ingredients) {
            const item = document.createElement("li");
            item.className = "recipe__ingredient";
            const amount = Number.isFinite(quantity) ? quantityFormat.format(quantity) : "";
            item.textContent = [amount, unit, description].filter(Boolean).join(" ");
            ingredients.append(item);
        }

        this.status.render();
        this.render(content);
    }

    revealOnMobile() {
        if (window.matchMedia("(width < 45rem)").matches) this._panel.scrollIntoView();
    }
}

export default new RecipeView(document.querySelector(".recipe"));
