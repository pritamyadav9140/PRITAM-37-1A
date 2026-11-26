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

function jsonOptions(method, body) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  };
}

test("product REST routes perform create, read, update, and delete", async (t) => {
  const baseUrl = await startTestServer(t);

  const listResponse = await fetch(`${baseUrl}/api/products`);
  assert.equal(listResponse.status, 200);
  assert.equal((await listResponse.json()).length, 3);

  const createResponse = await fetch(
    `${baseUrl}/api/products`,
    jsonOptions("POST", {
      name: "Desk Lamp",
      price: 35.5,
      description: "A compact lamp for a reading desk.",
    }),
  );
  assert.equal(createResponse.status, 201);
  assert.equal(createResponse.headers.get("location"), "/api/products/4");
  const createdProduct = await createResponse.json();
  assert.equal(createdProduct.id, 4);

  const readResponse = await fetch(`${baseUrl}/api/products/${createdProduct.id}`);
  assert.equal(readResponse.status, 200);
  assert.deepEqual(await readResponse.json(), createdProduct);

  const updateResponse = await fetch(
    `${baseUrl}/api/products/${createdProduct.id}`,
    jsonOptions("PUT", {
      name: "Reading Lamp",
      price: 39.99,
      description: "An updated description.",
    }),
  );
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).name, "Reading Lamp");

  const deleteResponse = await fetch(
    `${baseUrl}/api/products/${createdProduct.id}`,
    jsonOptions("DELETE"),
  );
  assert.equal(deleteResponse.status, 204);

  const missingResponse = await fetch(`${baseUrl}/api/products/${createdProduct.id}`);
  assert.equal(missingResponse.status, 404);
});

test("product routes validate data and reject unknown IDs", async (t) => {
  const baseUrl = await startTestServer(t);

  const invalidCreate = await fetch(
    `${baseUrl}/api/products`,
    jsonOptions("POST", { name: "", price: -1, description: "" }),
  );
  assert.equal(invalidCreate.status, 400);
  const validation = await invalidCreate.json();
  assert.equal(validation.error, "Product validation failed.");
  assert.ok(validation.details.name);
  assert.ok(validation.details.price);
  assert.ok(validation.details.description);

  const invalidId = await fetch(`${baseUrl}/api/products/not-a-number`);
  assert.equal(invalidId.status, 400);

  const missingProduct = await fetch(`${baseUrl}/api/products/999`);
  assert.equal(missingProduct.status, 404);

  const healthResponse = await fetch(`${baseUrl}/api/health`);
  assert.deepEqual(await healthResponse.json(), {
    status: "ok",
    service: "product-crud",
  });
});
