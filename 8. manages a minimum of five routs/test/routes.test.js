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

test("GET routes render pages and health status", async (t) => {
  const baseUrl = await startTestServer(t);
  const pages = [
    ["/", "Make your next move"],
    ["/about", "Curiosity has a place here"],
    ["/programs", "Programs for curious minds"],
    ["/contact", "Get in touch"],
    ["/feedback", "Share your feedback"],
  ];

  for (const [route, expectedText] of pages) {
    const response = await fetch(`${baseUrl}${route}`);
    assert.equal(response.status, 200, `${route} should return HTTP 200`);
    assert.match(await response.text(), new RegExp(expectedText));
  }

  const healthResponse = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthResponse.status, 200);
  assert.deepEqual(await healthResponse.json(), {
    status: "ok",
    service: "campus-routes",
  });
});

test("POST contact validates and renders an escaped confirmation", async (t) => {
  const baseUrl = await startTestServer(t);
  const invalidResponse = await fetch(`${baseUrl}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ name: "Rae", email: "not-an-email", message: "Hello" }),
  });
  assert.equal(invalidResponse.status, 400);
  assert.match(await invalidResponse.text(), /Enter a valid email address/);

  const validResponse = await fetch(`${baseUrl}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      name: "<script>alert(1)</script>",
      email: "rae@example.com",
      message: "Hello there",
    }),
  });
  assert.equal(validResponse.status, 200);
  const html = await validResponse.text();
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
});

test("POST feedback and newsletter accept valid form values", async (t) => {
  const baseUrl = await startTestServer(t);
  const feedbackResponse = await fetch(`${baseUrl}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ name: "Sam", rating: "5", comments: "Very helpful." }),
  });
  assert.equal(feedbackResponse.status, 200);
  assert.match(await feedbackResponse.text(), /5 out of 5/);

  const newsletterResponse = await fetch(`${baseUrl}/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ email: "sam@example.com" }),
  });
  assert.equal(newsletterResponse.status, 200);
  assert.match(await newsletterResponse.text(), /sam@example\.com/);
});
