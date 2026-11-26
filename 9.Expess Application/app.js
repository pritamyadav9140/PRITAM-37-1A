"use strict";

const express = require("express");
const path = require("node:path");

const seedProducts = [
  {
    id: 1,
    name: "Everyday Backpack",
    price: 54.99,
    description: "A lightweight carry-all with room for daily essentials.",
  },
  {
    id: 2,
    name: "Ceramic Travel Mug",
    price: 22.5,
    description: "A reusable mug with a comfortable grip and secure lid.",
  },
  {
    id: 3,
    name: "Desk Notebook",
    price: 12,
    description: "A simple, durable notebook for plans, sketches, and notes.",
  },
];

function validateProduct(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      errors: { product: "Send a JSON object with name, price, and description." },
    };
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";
  const price = payload.price;
  const errors = {};

  if (!name || name.length > 120) {
    errors.name = "Name is required and must be 120 characters or fewer.";
  }
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    errors.price = "Price must be a non-negative number.";
  }
  if (!description || description.length > 1000) {
    errors.description = "Description is required and must be 1,000 characters or fewer.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    value: {
      name,
      price: Number(price.toFixed(2)),
      description,
    },
  };
}

function parseProductId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function createApp({ initialProducts = seedProducts } = {}) {
  const app = express();
  let products = initialProducts.map((product) => ({ ...product }));
  let nextId = products.reduce((largestId, product) => Math.max(largestId, product.id), 0) + 1;

  app.use(express.json({ limit: "10kb" }));
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/api/health", (request, response) => {
    response.json({ status: "ok", service: "product-crud" });
  });

  app.get("/api/products", (request, response) => {
    response.json(products);
  });

  app.get("/api/products/:id", (request, response) => {
    const id = parseProductId(request.params.id);
    if (id === null) {
      return response.status(400).json({ error: "Product ID must be a positive integer." });
    }

    const product = products.find((item) => item.id === id);
    if (!product) {
      return response.status(404).json({ error: "Product not found." });
    }

    return response.json(product);
  });

  app.post("/api/products", (request, response) => {
    const result = validateProduct(request.body);
    if (result.errors) {
      return response.status(400).json({
        error: "Product validation failed.",
        details: result.errors,
      });
    }

    const product = { id: nextId, ...result.value };
    nextId += 1;
    products.push(product);
    return response
      .status(201)
      .location(`/api/products/${product.id}`)
      .json(product);
  });

  app.put("/api/products/:id", (request, response) => {
    const id = parseProductId(request.params.id);
    if (id === null) {
      return response.status(400).json({ error: "Product ID must be a positive integer." });
    }

    const productIndex = products.findIndex((item) => item.id === id);
    if (productIndex === -1) {
      return response.status(404).json({ error: "Product not found." });
    }

    const result = validateProduct(request.body);
    if (result.errors) {
      return response.status(400).json({
        error: "Product validation failed.",
        details: result.errors,
      });
    }

    products[productIndex] = { id, ...result.value };
    return response.json(products[productIndex]);
  });

  app.delete("/api/products/:id", (request, response) => {
    const id = parseProductId(request.params.id);
    if (id === null) {
      return response.status(400).json({ error: "Product ID must be a positive integer." });
    }

    const productIndex = products.findIndex((item) => item.id === id);
    if (productIndex === -1) {
      return response.status(404).json({ error: "Product not found." });
    }

    products = products.filter((item) => item.id !== id);
    return response.status(204).end();
  });

  app.use("/api", (request, response) => {
    response.status(404).json({ error: "API route not found." });
  });

  app.use((error, request, response, next) => {
    if (response.headersSent) {
      return next(error);
    }

    const statusCode = Number.isInteger(error.status) ? error.status : 500;
    if (statusCode >= 500) {
      console.error("Product API request failed:", error);
    }

    const message =
      statusCode === 400
        ? "Request body must be valid JSON."
        : statusCode === 413
          ? "Request body is too large."
          : "The server could not complete the request.";

    return response.status(statusCode).json({ error: message });
  });

  return app;
}

module.exports = { createApp, validateProduct };
