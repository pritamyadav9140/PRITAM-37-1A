"use strict";

const API_URL = "/api/products";
const productGrid = document.querySelector("#product-grid");
const productCount = document.querySelector("#product-count");
const statusMessage = document.querySelector("#status-message");
const emptyState = document.querySelector("#empty-state");
const productForm = document.querySelector("#product-form");
const nameInput = document.querySelector("#product-name");
const priceInput = document.querySelector("#product-price");
const ratingInput = document.querySelector("#product-rating");
const addButton = document.querySelector("#add-button");

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const productId = document.createElement("span");
  productId.className = "product-id";
  productId.textContent = `PRODUCT ${product.id}`;

  const name = document.createElement("h3");
  name.textContent = product.name;

  const meta = document.createElement("div");
  meta.className = "product-meta";

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);

  const rating = document.createElement("span");
  rating.className = "product-rating";
  rating.setAttribute("aria-label", `Rated ${product.rating} out of 5`);

  const star = document.createElement("span");
  star.className = "rating-star";
  star.setAttribute("aria-hidden", "true");
  star.textContent = "★";

  const ratingValue = document.createElement("span");
  ratingValue.setAttribute("aria-hidden", "true");
  ratingValue.textContent = Number(product.rating).toFixed(1);

  rating.append(star, ratingValue);
  meta.append(price, rating);
  card.append(productId, name, meta);

  return card;
}

function renderProducts(products) {
  productGrid.replaceChildren();
  const fragment = document.createDocumentFragment();

  products.forEach((product) => {
    fragment.append(createProductCard(product));
  });

  productGrid.append(fragment);
  productCount.textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
  emptyState.hidden = products.length > 0;
}

async function requestProducts(url, options) {
  const response = await fetch(url, options);
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response.");
  }

  if (!response.ok) {
    throw new Error(data.error || "The request could not be completed.");
  }

  return data;
}

async function loadProducts() {
  productGrid.setAttribute("aria-busy", "true");
  statusMessage.classList.remove("is-error");
  statusMessage.textContent = "Loading products from the API…";

  try {
    const products = await requestProducts(API_URL, {
      headers: { Accept: "application/json" },
    });

    if (!Array.isArray(products)) {
      throw new Error("The product API returned an unexpected response.");
    }

    renderProducts(products);
    statusMessage.textContent = `${products.length} products loaded.`;
  } catch (error) {
    statusMessage.classList.add("is-error");
    statusMessage.textContent = error.message;
    productCount.textContent = "Unavailable";
  } finally {
    productGrid.setAttribute("aria-busy", "false");
  }
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const product = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    rating: Number(ratingInput.value),
  };

  addButton.disabled = true;
  statusMessage.classList.remove("is-error");
  statusMessage.textContent = "Adding product…";

  try {
    await requestProducts(API_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(product),
    });

    productForm.reset();
    await loadProducts();
    statusMessage.textContent = "Product added to the catalog.";
  } catch (error) {
    statusMessage.classList.add("is-error");
    statusMessage.textContent = error.message;
  } finally {
    addButton.disabled = false;
  }
});

loadProducts();
