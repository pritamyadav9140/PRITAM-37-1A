"use strict";

const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const { createApp } = require("../app");

async function startTestServer(t) {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test("GET products returns client-renderable product details", async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/products`);

  assert.equal(response.status, 200);
  const products = await response.json();
  assert.equal(products.length, 3);
  assert.deepEqual(Object.keys(products[0]), ["id", "name", "price", "rating"]);
});

test("POST products creates a product with a generated ID", async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Reading Light",
      price: 31.25,
      rating: 4.7,
    }),
  });

  assert.equal(response.status, 201);
  assert.equal(response.headers.get("location"), "/api/products/4");
  assert.deepEqual(await response.json(), {
    id: 4,
    name: "Reading Light",
    price: 31.25,
    rating: 4.7,
  });
});

test("POST products rejects invalid product values", async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", price: -2, rating: 8 }),
  });

  assert.equal(response.status, 400);
  const result = await response.json();
  assert.equal(result.error, "Product validation failed.");
  assert.ok(result.details.name);
  assert.ok(result.details.price);
  assert.ok(result.details.rating);
});
