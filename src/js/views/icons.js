import sprite from "url:../../img/icons.svg";

export function iconMarkup(name) {
    return `<svg class="icon" aria-hidden="true" focusable="false"><use href="${sprite}#icon-${name}"></use></svg>`;
}

export function createIcon(name) {
    const template = document.createElement("template");
    template.innerHTML = iconMarkup(name);
    return template.content.firstElementChild;
}

export function setIcon(svg, name) {
    svg.querySelector("use").setAttribute("href", `${sprite}#icon-${name}`);
}
