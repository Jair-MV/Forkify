import View from "./View.js";
import previewView from "./previewView.js";

class ResultsView extends View {
    renderResults(recipes) {
        super.render(...recipes.map((recipe) => previewView.create(recipe)));
    }

    markSelected(id) {
        previewView.markSelected(this._parentElement, id);
    }
}

export default new ResultsView(document.querySelector(".search-results__list"));
