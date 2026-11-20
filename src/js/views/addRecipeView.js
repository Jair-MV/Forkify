class AddRecipeView {
    constructor(dialog, opener) {
        this._dialog = dialog;
        this._opener = opener;
        this._form = dialog.querySelector(".add-recipe__form");
        this._closeButton = dialog.querySelector(".add-recipe__button--close");
        this._submit = null;

        opener.addEventListener("click", () => dialog.showModal());
        this._closeButton.addEventListener("click", () => dialog.close());
        dialog.addEventListener("close", () => this._opener.focus());

        this._form.addEventListener("submit", (event) => {
            event.preventDefault();
            this._submit?.(Object.fromEntries(new FormData(this._form)));
        });
    }

    addHandlerUpload(handler) {
        this._submit = handler;
    }
}

export default new AddRecipeView(
    document.querySelector(".add-recipe"),
    document.querySelector(".site-header__add-recipe"),
);
