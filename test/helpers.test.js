import assert from "node:assert/strict";
import { test } from "node:test";
import { requestJSON } from "../src/js/helpers.js";

const url = "https://example.test/recipes";

test("returns parsed JSON for GET requests", async (t) => {
    t.mock.method(globalThis, "fetch", async (input, options) => {
        assert.equal(input, url);
        assert.equal(options.method, undefined);
        assert.ok(options.signal instanceof AbortSignal);
        return Response.json({ data: [] });
    });

    assert.deepEqual(await requestJSON(url), { data: [] });
});

test("sends objects as JSON with POST", async (t) => {
    const recipe = { title: "Tortilla" };
    t.mock.method(globalThis, "fetch", async (_input, options) => {
        assert.equal(options.method, "POST");
        assert.equal(options.headers["Content-Type"], "application/json");
        assert.deepEqual(JSON.parse(options.body), recipe);
        return Response.json(recipe);
    });

    assert.deepEqual(await requestJSON(url, { body: recipe }), recipe);
});

test("reports HTTP errors for both JSON and non-JSON responses", async (t) => {
    const fetchMock = t.mock.method(globalThis, "fetch", async () =>
        Response.json({ message: "Recipe not found" }, { status: 404 }),
    );
    await assert.rejects(requestJSON(url), /Recipe not found \(404\)/);

    fetchMock.mock.mockImplementation(async () =>
        new Response("<html></html>", { status: 503, statusText: "Unavailable" }),
    );
    await assert.rejects(requestJSON(url), /Unavailable \(503\)/);
});

test("aborts the request when the timeout expires", async (t) => {
    t.mock.method(globalThis, "fetch", (_input, { signal }) =>
        new Promise((resolve, reject) => {
            const keepAlive = setTimeout(() => resolve(Response.json({})), 1_000);
            signal.addEventListener("abort", () => {
                clearTimeout(keepAlive);
                reject(signal.reason);
            }, { once: true });
        }),
    );

    await assert.rejects(requestJSON(url, { timeoutMs: 10 }), {
        name: "TimeoutError",
    });
});
