import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, api, errorLabel } from "../src/lib/commerce/ui.ts";

test("checkout ignores a malformed replacement quote and keeps its error code", async (context) => {
  context.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: "quote_changed", quote: { methods: null } }, { status: 409 }));

  await assert.rejects(api("orders", {}), (error: unknown) =>
    error instanceof ApiError && error.message === "quote_changed" && error.quote === undefined);
});

test("checkout preserves a valid replacement quote", async (context) => {
  const quote = {
    subtotal: 20000,
    weight: 120,
    methods: ["transfer"],
    options: [{ id: "jne:REG", courier: "jne", service: "REG", cost: 9000, etd: "2-3" }],
    origin: 1,
  };
  context.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: "quote_changed", quote }, { status: 409 }));

  await assert.rejects(api("orders", {}), (error: unknown) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.message, "quote_changed");
    assert.deepEqual(error.quote, quote);
    return true;
  });
});

test("unexpected API error codes use the localized fallback", async (context) => {
  context.mock.method(globalThis, "fetch", async () =>
    Response.json({ error: ["quote_changed"] }, { status: 502 }));

  await assert.rejects(api("orders", {}), (error: unknown) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.message, "service_unavailable");
    return true;
  });
  assert.equal(errorLabel(new Error("constructor"), "en"), "The service is currently unavailable. Try again.");
});
