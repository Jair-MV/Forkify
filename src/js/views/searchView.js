class SearchView {
    constructor(form) {
        this._form = form;
    }

    addHandlerSearch(handler) {
        this._form.addEventListener("submit", (event) => {
            event.preventDefault();
            const query = new FormData(this._form).get("query");
            handler(query);
        });
    }

    clearSubmittedQuery(query) {
        const input = this._form.elements.namedItem("query");
        if (input.value.trim() === query) input.value = "";
    }
}

export default new SearchView(document.querySelector(".search"));
