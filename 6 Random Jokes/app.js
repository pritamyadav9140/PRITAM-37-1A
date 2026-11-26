"use strict";

const API_BASE_URL = "https://v2.jokeapi.dev/joke/";
const jokeCategory = document.querySelector("#joke-category");
const jokeContent = document.querySelector("#joke-content");
const jokePlaceholder = document.querySelector("#joke-placeholder");
const singleJoke = document.querySelector("#single-joke");
const twoPartJoke = document.querySelector("#two-part-joke");
const jokeSetup = document.querySelector("#joke-setup");
const jokeDelivery = document.querySelector("#joke-delivery");
const statusMessage = document.querySelector("#status");
const categorySelect = document.querySelector("#category-select");
const jokeButton = document.querySelector("#joke-button");

let activeRequest;

function setLoading(isLoading) {
  jokeButton.disabled = isLoading;
  jokeContent.setAttribute("aria-busy", String(isLoading));
  if (isLoading) {
    jokePlaceholder.hidden = false;
    jokePlaceholder.textContent = "Finding a fresh joke…";
    singleJoke.hidden = true;
    twoPartJoke.hidden = true;
    statusMessage.classList.remove("is-error");
    statusMessage.textContent = "One moment, the joke machine is thinking.";
  }
}

function showJoke(data) {
  jokeCategory.textContent = data.category;
  jokePlaceholder.hidden = true;
  statusMessage.classList.remove("is-error");

  if (data.type === "single") {
    singleJoke.textContent = data.joke;
    singleJoke.hidden = false;
    twoPartJoke.hidden = true;
  } else {
    jokeSetup.textContent = data.setup;
    jokeDelivery.textContent = data.delivery;
    singleJoke.hidden = true;
    twoPartJoke.hidden = false;
  }

  statusMessage.textContent = "Here’s a fresh one. Go on, share the laugh!";
}

function showError(message) {
  jokeCategory.textContent = "No joke this time";
  jokePlaceholder.textContent = message;
  jokePlaceholder.hidden = false;
  singleJoke.hidden = true;
  twoPartJoke.hidden = true;
  statusMessage.classList.add("is-error");
  statusMessage.textContent = "Could not load a joke. Check your connection and try again.";
}

async function loadJoke() {
  if (activeRequest) {
    activeRequest.abort();
  }

  const controller = new AbortController();
  activeRequest = controller;
  setLoading(true);

  const selectedCategory = categorySelect.value;
  const categoryPath = encodeURIComponent(selectedCategory);

  try {
    const response = await fetch(`${API_BASE_URL}${categoryPath}?safe-mode`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`JokeAPI returned HTTP ${response.status}.`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.message || "JokeAPI could not find a joke.");
    }

    if (
      data.type === "single" &&
      typeof data.joke === "string" &&
      data.joke.trim().length > 0
    ) {
      showJoke(data);
    } else if (
      data.type === "twopart" &&
      typeof data.setup === "string" &&
      data.setup.trim().length > 0 &&
      typeof data.delivery === "string" &&
      data.delivery.trim().length > 0
    ) {
      showJoke(data);
    } else {
      throw new Error("JokeAPI returned an unexpected joke format.");
    }
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    showError("We couldn't reach the joke machine right now.");
    console.error("Unable to load a joke:", error);
  } finally {
    if (activeRequest === controller) {
      activeRequest = undefined;
      jokeButton.disabled = false;
      jokeContent.setAttribute("aria-busy", "false");
    }
  }
}

jokeButton.addEventListener("click", loadJoke);
categorySelect.addEventListener("change", loadJoke);

loadJoke();
