import { safeHttpUrl } from "../helpers.js";
import { iconMarkup } from "./icons.js";

const preview = document.createElement("template");
preview.innerHTML = `
    <li class="recipe-preview">
        <a class="recipe-preview__link">
            <span class="recipe-preview__figure" aria-hidden="true">
                <img class="recipe-preview__image" alt="" width="58" height="58" loading="lazy" hidden />
            </span>
            <span class="recipe-preview__body">
                <span class="recipe-preview__title"></span>
                <span class="recipe-preview__publisher"></span>
                <span class="recipe-preview__badge" hidden>${iconMarkup("user")} <span class="visually-hidden">Receta propia</span></span>
            </span>
        </a>
    </li>
`;

class PreviewView {
    create(recipe) {
        const item = preview.content.firstElementChild.cloneNode(true);
        const link = item.querySelector(".recipe-preview__link");
        const image = item.querySelector(".recipe-preview__image");
        const src = safeHttpUrl(recipe.image);

        link.href = `#${encodeURIComponent(recipe.id)}`;
        if (src) {
            image.addEventListener("error", () => { image.hidden = true; }, { once: true });
            image.src = src;
            image.hidden = false;
        }
        item.querySelector(".recipe-preview__title").textContent = recipe.title;
        item.querySelector(".recipe-preview__publisher").textContent = recipe.publisher;
        item.querySelector(".recipe-preview__badge").hidden = !recipe.isUserRecipe;

        return item;
    }

    markSelected(list, id) {
        const hash = id ? `#${encodeURIComponent(id)}` : null;

        for (const link of list.querySelectorAll(".recipe-preview__link")) {
            if (link.hash === hash) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        }
    }
}

export default new PreviewView();
