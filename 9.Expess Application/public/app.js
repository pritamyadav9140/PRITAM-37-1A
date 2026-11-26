"use strict";

const productForm = document.querySelector("#product-form");
const nameInput = document.querySelector("#product-name");
const priceInput = document.querySelector("#product-price");
const descriptionInput = document.querySelector("#product-description");
const productList = document.querySelector("#product-list");
const productCount = document.querySelector("#product-count");
const notice = document.querySelector("#notice");
const emptyState = document.querySelector("#empty-state");
const formTitle = document.querySelector("#form-title");
const formEyebrow = document.querySelector("#form-eyebrow");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");

let editingProductId = null;
let products = [];

async function requestApi(path, options = {}) {
  const response = await fetch(path, {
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
    throw new Error(data.error || "The request could not be completed.");
  }

  return data;
}

function setNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle("is-error", isError);
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const details = document.createElement("div");
  const name = document.createElement("h3");
  name.textContent = product.name;

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = Number(product.price).toFixed(2);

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
  setNotice("Loading products…");
  try {
    products = await requestApi("/api/products");
    renderProducts();
    setNotice("");
  } catch (error) {
    setNotice(error.message, true);
    productCount.textContent = "Unavailable";
  }
}

async function deleteProduct(product) {
  if (!window.confirm(`Delete "${product.name}" from the catalog?`)) {
    return;
  }

  try {
    await requestApi(`/api/products/${product.id}`, { method: "DELETE" });
    if (editingProductId === product.id) {
      resetForm();
    }
    await loadProducts();
    setNotice(`${product.name} was deleted.`);
  } catch (error) {
    setNotice(error.message, true);
  }
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const product = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    description: descriptionInput.value.trim(),
  };

  submitButton.disabled = true;
  setNotice(editingProductId === null ? "Adding product…" : "Saving changes…");

  try {
    const isEditing = editingProductId !== null;
    const path = isEditing ? `/api/products/${editingProductId}` : "/api/products";
    await requestApi(path, {
      method: isEditing ? "PUT" : "POST",
      body: JSON.stringify(product),
    });

    resetForm();
    await loadProducts();
    setNotice(isEditing ? "Product updated." : "Product added.");
  } catch (error) {
    setNotice(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

cancelButton.addEventListener("click", resetForm);

loadProducts();
