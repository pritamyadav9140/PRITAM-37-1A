"use strict";

const API_URL = "/api/products";
const productForm = document.querySelector("#product-form");
const nameInput = document.querySelector("#product-name");
const priceInput = document.querySelector("#product-price");
const descriptionInput = document.querySelector("#product-description");
const productList = document.querySelector("#product-list");
const productCount = document.querySelector("#product-count");
const statusMessage = document.querySelector("#status-message");
const emptyState = document.querySelector("#empty-state");
const formTitle = document.querySelector("#form-title");
const formEyebrow = document.querySelector("#form-eyebrow");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");

let products = [];
let editingProductId = null;

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("is-error", isError);
}

async function requestApi(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response.");
  }

  if (!response.ok) {
    const validationMessages = data.details ? Object.values(data.details).join(" ") : "";
    throw new Error(validationMessages || data.error || "The request could not be completed.");
  }

  return data;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const details = document.createElement("div");
  const name = document.createElement("h3");
  name.textContent = product.name;

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description;
  details.append(name, price, description);

  const actions = document.createElement("div");
  actions.className = "product-actions";
  actions.setAttribute("aria-label", `Actions for ${product.name}`);

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit";
  editButton.setAttribute("aria-label", `Edit ${product.name}`);
  editButton.addEventListener("click", () => beginEdit(product));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${product.name}`);
  deleteButton.addEventListener("click", () => deleteProduct(product));

  actions.append(editButton, deleteButton);
  card.append(details, actions);
  return card;
}

function renderProducts() {
  productList.replaceChildren();
  const fragment = document.createDocumentFragment();

  products.forEach((product) => {
    fragment.append(createProductCard(product));
  });

  productList.append(fragment);
  productCount.textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
  emptyState.hidden = products.length > 0;
}

function resetForm() {
  editingProductId = null;
  productForm.reset();
  formTitle.textContent = "New product";
  formEyebrow.textContent = "ADD TO CATALOG";
  submitButton.textContent = "Add product";
  cancelButton.hidden = true;
}

function beginEdit(product) {
  editingProductId = product.id;
  nameInput.value = product.name;
  priceInput.value = Number(product.price).toFixed(2);
  descriptionInput.value = product.description;
  formTitle.textContent = "Edit product";
  formEyebrow.textContent = "UPDATE CATALOG";
  submitButton.textContent = "Save changes";
  cancelButton.hidden = false;
  nameInput.focus();
}

async function loadProducts() {
  productList.setAttribute("aria-busy", "true");
  setStatus("Loading products from MongoDB…");

  try {
    products = await requestApi(API_URL);
    if (!Array.isArray(products)) {
      throw new Error("The product API returned an unexpected response.");
    }
    renderProducts();
    setStatus(`${products.length} ${products.length === 1 ? "product" : "products"} loaded from MongoDB.`);
  } catch (error) {
    setStatus(error.message, true);
    productCount.textContent = "Unavailable";
  } finally {
    productList.setAttribute("aria-busy", "false");
  }
}

async function deleteProduct(product) {
  if (!window.confirm(`Permanently delete "${product.name}"?`)) {
    return;
  }

  try {
    await requestApi(`${API_URL}/${product.id}`, { method: "DELETE" });
    if (editingProductId === product.id) {
      resetForm();
    }
    await loadProducts();
    setStatus(`${product.name} was deleted.`);
  } catch (error) {
    setStatus(error.message, true);
  }
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const product = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    description: descriptionInput.value.trim(),
  };
  const isEditing = editingProductId !== null;
  const url = isEditing ? `${API_URL}/${editingProductId}` : API_URL;

  submitButton.disabled = true;
  setStatus(isEditing ? "Saving product changes…" : "Adding product…");

  try {
    await requestApi(url, {
      method: isEditing ? "PUT" : "POST",
      body: JSON.stringify(product),
    });

    resetForm();
    await loadProducts();
    setStatus(isEditing ? "Product updated." : "Product added.");
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

cancelButton.addEventListener("click", resetForm);

loadProducts();
