import { safeHttpUrl } from "../helpers.js";

const preview = document.createElement("template");
preview.innerHTML = `
    <li class="recipe-preview">
        <a class="recipe-preview__link">
            <img class="recipe-preview__image" alt="" width="52" height="52" loading="lazy" />
            <span class="recipe-preview__body">
                <span class="recipe-preview__title"></span>
                <span class="recipe-preview__publisher"></span>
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
        if (src) image.src = src;
        item.querySelector(".recipe-preview__title").textContent = recipe.title;
        item.querySelector(".recipe-preview__publisher").textContent = recipe.publisher;

        return item;
    }
}

export default new PreviewView();
