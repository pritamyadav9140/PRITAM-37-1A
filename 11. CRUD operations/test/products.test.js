"use strict";

const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const { createApp } = require("../app");

function makeFakeProductModel() {
  const records = [];
  let nextId = 1;

  class FakeProduct {
    constructor(values) {
      Object.assign(this, values);
      this._id = values._id || nextId.toString(16).padStart(24, "0");
      this.createdAt = values.createdAt || new Date();
    }

    toObject() {
      return {
        _id: this._id,
        name: this.name,
        price: this.price,
        description: this.description,
        createdAt: this.createdAt,
      };
    }

    set(values) {
      Object.assign(this, values);
      return this;
    }

    async save() {
      const index = records.findIndex((record) => record._id === this._id);
      if (index === -1) {
        records.push(this);
        nextId += 1;
      } else {
        records[index] = this;
      }
      return this;
    }

    static find() {
      const query = {
        sort: async () => [...records],
      };
      return query;
    }

    static async findById(id) {
      const record = records.find((item) => item._id === id);
      return record ? new FakeProduct(record) : null;
    }

    static async create(values) {
      const product = new FakeProduct(values);
      await product.save();
      return product;
    }

    static async findByIdAndDelete(id) {
      const index = records.findIndex((record) => record._id === id);
      if (index === -1) {
        return null;
      }
      return records.splice(index, 1)[0];
    }
  }

  return FakeProduct;
}

async function startTestServer(t) {
  const app = createApp({ Product: makeFakeProductModel() });
  const server = app.listen(0, "127.0.0.1");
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

test("product REST routes create, read, update, and delete records", async (t) => {
  const baseUrl = await startTestServer(t);
  const productData = {
    name: "Oak Desk",
    price: 180.5,
    description: "A compact desk made from solid oak.",
  };

  const listBeforeCreate = await fetch(`${baseUrl}/api/products`);
  assert.deepEqual(await listBeforeCreate.json(), []);

  const createResponse = await fetch(
    `${baseUrl}/api/products`,
    jsonOptions("POST", productData),
  );
  assert.equal(createResponse.status, 201);
  const created = await createResponse.json();
  assert.equal(created.name, productData.name);
  assert.equal(created.price, productData.price);
  assert.equal(created.description, productData.description);
  assert.match(created.id, /^[a-f\d]{24}$/);
  assert.equal(createResponse.headers.get("location"), `/api/products/${created.id}`);

  const readResponse = await fetch(`${baseUrl}/api/products/${created.id}`);
  assert.equal(readResponse.status, 200);
  assert.equal((await readResponse.json()).name, "Oak Desk");

  const updateResponse = await fetch(
    `${baseUrl}/api/products/${created.id}`,
    jsonOptions("PUT", {
      name: "Oak Writing Desk",
      price: 199,
      description: "Updated desk details.",
    }),
  );
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).name, "Oak Writing Desk");

  const deleteResponse = await fetch(
    `${baseUrl}/api/products/${created.id}`,
    jsonOptions("DELETE"),
  );
  assert.equal(deleteResponse.status, 204);

  const readDeleted = await fetch(`${baseUrl}/api/products/${created.id}`);
  assert.equal(readDeleted.status, 404);
});

test("product routes validate request data and IDs", async (t) => {
  const baseUrl = await startTestServer(t);

  const invalidProduct = await fetch(
    `${baseUrl}/api/products`,
    jsonOptions("POST", { name: "", price: -1, description: "" }),
  );
  assert.equal(invalidProduct.status, 400);
  const validation = await invalidProduct.json();
  assert.ok(validation.details.name);
  assert.ok(validation.details.price);
  assert.ok(validation.details.description);

  const invalidId = await fetch(`${baseUrl}/api/products/not-an-object-id`);
  assert.equal(invalidId.status, 400);

  const invalidUpdate = await fetch(
    `${baseUrl}/api/products/000000000000000000000001`,
    jsonOptions("PUT", { name: "Missing", price: 1, description: "Not found" }),
  );
  assert.equal(invalidUpdate.status, 404);
});
