import { TIMEOUT_MS } from "./config.js";

export async function requestJSON(url, { body, timeoutMs = TIMEOUT_MS } = {}) {
    const signal = AbortSignal.timeout(timeoutMs);
    const options = { signal };

    if (body !== undefined) {
        options.method = "POST";
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        const data = await response.json().catch(() => {
            signal.throwIfAborted();
            return null;
        });
        const message = data?.message || response.statusText || "HTTP error";
        throw new Error(`${message} (${response.status})`);
    }

    return response.json();
}
