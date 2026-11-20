class PaginationView {
    constructor(container) {
        this._container = container;
        this._previous = container.querySelector(".pagination__button--previous");
        this._next = container.querySelector(".pagination__button--next");
        this._label = container.querySelector(".pagination__label");
    }

    addHandlerClick(handler) {
        this._previous.addEventListener("click", () => handler(-1));
        this._next.addEventListener("click", () => handler(1));
    }

    hide() {
        this._container.hidden = true;
    }

    render({ page, totalPages }) {
        if (totalPages <= 1) {
            this.hide();
            return;
        }

        this._container.hidden = false;
        this._previous.disabled = page === 1;
        this._next.disabled = page === totalPages;
        this._label.textContent = `Página ${page} de ${totalPages}`;
    }
}

export default new PaginationView(document.querySelector(".pagination"));
