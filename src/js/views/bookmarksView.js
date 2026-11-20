import View from "./View.js";
import previewView from "./previewView.js";

class BookmarksView extends View {
    constructor(disclosure) {
        super(disclosure.querySelector(".bookmarks__list"));
        this._disclosure = disclosure;
        this._toggle = disclosure.querySelector(".bookmarks__toggle");
        this._empty = disclosure.querySelector(".bookmarks__empty");

        disclosure.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || !disclosure.open) return;
            event.preventDefault();
            this._close();
        });

        this._parentElement.addEventListener("click", (event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (event.target.closest(".recipe-preview__link")) this._close();
        });
    }

    renderBookmarks(bookmarks) {
        this._empty.hidden = bookmarks.length > 0;
        this.render(...bookmarks.map((bookmark) => previewView.create(bookmark)));
    }

    markSelected(id) {
        previewView.markSelected(this._parentElement, id);
    }

    _close() {
        this._disclosure.open = false;
        this._toggle.focus();
    }
}

export default new BookmarksView(document.querySelector(".bookmarks"));
