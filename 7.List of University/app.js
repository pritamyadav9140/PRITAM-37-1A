"use strict";

const API_URL = "https://universities.hipolabs.com/search";
const PAGE_SIZE = 24;
const searchForm = document.querySelector("#search-form");
const countryInput = document.querySelector("#country-input");
const searchButton = document.querySelector("#search-button");
const searchStatus = document.querySelector("#search-status");
const resultsSection = document.querySelector("#results-section");
const resultsHeading = document.querySelector("#results-heading");
const resultCount = document.querySelector("#result-count");
const resultsGrid = document.querySelector("#results-grid");
const emptyState = document.querySelector("#empty-state");
const loadMoreButton = document.querySelector("#load-more-button");

let activeRequest;
let universities = [];
let visibleCount = 0;

function getSafeWebsiteUrl(value) {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const rawUrl = value.trim();
  const candidate = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function createWebsiteList(university) {
  const websiteList = document.createElement("ul");
  websiteList.className = "website-list";
  const websites = Array.isArray(university.web_pages) ? university.web_pages : [];
  const safeUrls = websites.map(getSafeWebsiteUrl).filter((url) => url !== null);

  if (safeUrls.length === 0) {
    const missing = document.createElement("li");
    missing.className = "website-missing";
    missing.textContent = "Website not listed";
    websiteList.append(missing);
    return websiteList;
  }

  safeUrls.forEach((url) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = url.hostname;
    link.title = url.href;
    link.setAttribute("aria-label", `Visit ${university.name} website: ${url.hostname}`);
    item.append(link);
    websiteList.append(item);
  });

  return websiteList;
}

function createUniversityCard(university) {
  const card = document.createElement("article");
  card.className = "university-card";

  const name = document.createElement("h3");
  name.textContent = university.name;

  const location = document.createElement("p");
  location.className = "location";

  const locationIcon = document.createElement("span");
  locationIcon.className = "location-icon";
  locationIcon.setAttribute("aria-hidden", "true");
  locationIcon.textContent = "●";

  const locationText = document.createElement("span");
  locationText.textContent =
    typeof university["state-province"] === "string" && university["state-province"].trim()
      ? university["state-province"].trim()
      : "State / province not listed";

  location.append(locationIcon, locationText);
  card.append(name, location, createWebsiteList(university));

  return card;
}

function renderUniversities() {
  const nextCount = Math.min(visibleCount + PAGE_SIZE, universities.length);
  const fragment = document.createDocumentFragment();

  for (let index = visibleCount; index < nextCount; index += 1) {
    fragment.append(createUniversityCard(universities[index]));
  }

  resultsGrid.append(fragment);
  visibleCount = nextCount;
  loadMoreButton.hidden = visibleCount >= universities.length;
  loadMoreButton.textContent = `Load more (${universities.length - visibleCount} remaining)`;
}

function showSearchError(message) {
  resultsSection.hidden = true;
  searchStatus.classList.add("is-error");
  searchStatus.textContent = message;
}

async function searchUniversities(country) {
  if (activeRequest) {
    activeRequest.abort();
  }

  const controller = new AbortController();
  activeRequest = controller;
  searchButton.disabled = true;
  resultsSection.hidden = true;
  resultsGrid.replaceChildren();
  searchStatus.classList.remove("is-error");
  searchStatus.textContent = `Searching universities in ${country}…`;
  searchForm.setAttribute("aria-busy", "true");

  const url = new URL(API_URL);
  url.searchParams.set("country", country);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`The university service returned HTTP ${response.status}.`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("The university service returned an unexpected response.");
    }

    if (activeRequest !== controller) {
      return;
    }

    universities = data.filter(
      (university) => university && typeof university.name === "string" && university.name.trim(),
    );
    visibleCount = 0;
    resultsHeading.textContent = `Universities in ${country}`;
    resultCount.textContent = `${universities.length} ${universities.length === 1 ? "university" : "universities"}`;
    resultsSection.hidden = false;
    resultsGrid.replaceChildren();
    emptyState.hidden = universities.length > 0;
    loadMoreButton.hidden = universities.length === 0;
    searchStatus.classList.remove("is-error");

    if (universities.length === 0) {
      searchStatus.textContent = `No universities were found for ${country}.`;
      return;
    }

    renderUniversities();
    searchStatus.textContent = `Found ${universities.length} ${universities.length === 1 ? "university" : "universities"} in ${country}.`;
  } catch (error) {
    if (error.name === "AbortError" || activeRequest !== controller) {
      return;
    }

    showSearchError("Unable to load universities. Check your internet connection and try again.");
    console.error("Unable to search universities:", error);
  } finally {
    if (activeRequest === controller) {
      activeRequest = undefined;
      searchButton.disabled = false;
      searchForm.setAttribute("aria-busy", "false");
    }
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const country = countryInput.value.trim().replace(/\s+/g, " ");

  if (country.length < 2) {
    countryInput.focus();
    return;
  }

  searchUniversities(country);
});

loadMoreButton.addEventListener("click", renderUniversities);
