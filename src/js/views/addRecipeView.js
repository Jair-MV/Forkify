import View from "./View.js";

class AddRecipeView {
    constructor(dialog, opener) {
        this._dialog = dialog;
        this._opener = opener;
        this._form = dialog.querySelector(".add-recipe__form");
        this._fields = dialog.querySelector(".add-recipe__fields");
        this._closeButton = dialog.querySelector(".add-recipe__button--close");
        this._statusElement = dialog.querySelector(".add-recipe__status");
        this._status = new View(this._statusElement);
        this._submit = null;
        this._pending = false;

        opener.addEventListener("click", () => {
            this._form.hidden = false;
            dialog.classList.remove("add-recipe--complete");
            this._closeButton.textContent = "×";
            this._closeButton.setAttribute("aria-label", "Cerrar");
            this._status.render();
            dialog.showModal();
        });
        this._closeButton.addEventListener("click", () => dialog.close());
        dialog.addEventListener("close", () => this._opener.focus());
        dialog.addEventListener("cancel", (event) => {
            if (this._pending) event.preventDefault();
        });

        this._form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (this._pending || this._form.hidden) return;
            const input = Object.fromEntries(new FormData(this._form));
            const ingredients = Object.keys(input)
                .filter((name) => name.startsWith("ingredient-"))
                .map((name) => input[name])
                .join("\n");
            this._submit?.({ ...input, ingredients });
        });
    }

    addHandlerUpload(handler) {
        this._submit = handler;
    }

    setPending(pending) {
        this._pending = pending;
        this._fields.disabled = pending;
        this._closeButton.disabled = pending;
        if (!pending) return;

        this._status.renderLoading("Guardando receta…");
        this._statusElement.focus();
    }

    renderError(message) {
        this._status.renderError(message);
        this._statusElement.focus();
    }

    renderSuccess(message) {
        this._form.reset();
        this._form.hidden = true;
        this._status.renderMessage(message);
        this._dialog.classList.add("add-recipe--complete");
        this._closeButton.textContent = "Listo";
        this._closeButton.removeAttribute("aria-label");
        this._closeButton.focus();
    }
}

export default new AddRecipeView(
    document.querySelector(".add-recipe"),
    document.querySelector(".site-header__add-recipe"),
);
