import { TIMEOUT_MS } from "./config.js";

export function safeHttpUrl(value) {
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

export async function requestJSON(url, {
    body,
    timeoutMs = TIMEOUT_MS,
    signal: callerSignal,
} = {}) {
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const signal = callerSignal
        ? AbortSignal.any([callerSignal, timeoutSignal])
        : timeoutSignal;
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
