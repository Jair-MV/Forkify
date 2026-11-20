class SearchView {
    addHandlerSearch(handler) {
        const form = document.querySelector(".search");

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const query = new FormData(form).get("query");
            handler(query);
        });
    }
}

export default new SearchView();
