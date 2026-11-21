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
        const focus = document.activeElement;
        this._previous.hidden = page === 1;
        this._next.hidden = page === totalPages;
        this._previous.disabled = page === 1;
        this._next.disabled = page === totalPages;
        this._previous.querySelector(".pagination__destination").textContent = `Página ${page - 1}`;
        this._next.querySelector(".pagination__destination").textContent = `Página ${page + 1}`;
        this._label.textContent = `Página ${page} de ${totalPages}`;

        if (this._previous.hidden && focus === this._previous) this._next.focus();
        if (this._next.hidden && focus === this._next) this._previous.focus();
    }
}

export default new PaginationView(document.querySelector(".pagination"));
