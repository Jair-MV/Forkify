export default class View {
    constructor(parentElement) {
        this._parentElement = parentElement;
    }

    render(...content) {
        this._parentElement.replaceChildren(...content);
    }

    renderLoading(message = "Cargando…") {
        this._renderStatus("loading", message);
    }

    renderEmpty(message) {
        this._renderStatus("empty", message);
    }

    renderError(message) {
        this._renderStatus("error", message);
    }

    _renderStatus(type, message) {
        const status = document.createElement("p");
        status.classList.add("view-status", `view-status--${type}`);
        status.textContent = message;
        this.render(status);
    }
}
