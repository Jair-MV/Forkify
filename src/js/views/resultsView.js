import View from "./View.js";
import previewView from "./previewView.js";

class ResultsView extends View {
    renderResults(recipes) {
        super.render(...recipes.map((recipe) => previewView.create(recipe)));
    }

    markSelected(id) {
        const hash = id ? `#${encodeURIComponent(id)}` : null;

        for (const link of this._parentElement.querySelectorAll(".recipe-preview__link")) {
            if (link.hash === hash) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        }
    }
}

export default new ResultsView(document.querySelector(".search-results__list"));
