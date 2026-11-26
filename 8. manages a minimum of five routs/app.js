"use strict";

const express = require("express");
const path = require("node:path");

const programs = [
  {
    name: "Computer Science",
    category: "Technology",
    description: "Explore software, systems, and the ideas shaping our digital world.",
    icon: "01",
  },
  {
    name: "Environmental Studies",
    category: "Science",
    description: "Build a deeper understanding of the planet and how we care for it.",
    icon: "02",
  },
  {
    name: "Business & Design",
    category: "Creative practice",
    description: "Bring thoughtful design and practical business thinking together.",
    icon: "03",
  },
];

function readText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function createApp() {
  const app = express();

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));
  app.use(express.urlencoded({ extended: false, limit: "10kb" }));
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/", (request, response) => {
    response.render("home", {
      title: "Home",
      activePage: "home",
      programs,
    });
  });

  app.get("/about", (request, response) => {
    response.render("about", {
      title: "About",
      activePage: "about",
    });
  });

  app.get("/programs", (request, response) => {
    response.render("programs", {
      title: "Programs",
      activePage: "programs",
      programs,
    });
  });

  app.get("/contact", (request, response) => {
    response.render("contact", {
      title: "Contact",
      activePage: "contact",
      formData: {},
      errors: [],
    });
  });

  app.post("/contact", (request, response) => {
    const formData = {
      name: readText(request.body.name),
      email: readText(request.body.email),
      message: readText(request.body.message),
    };
    const errors = [];

    if (!formData.name || formData.name.length > 100) {
      errors.push("Enter your name (up to 100 characters).");
    }
    if (!isValidEmail(formData.email)) {
      errors.push("Enter a valid email address.");
    }
    if (!formData.message || formData.message.length > 2000) {
      errors.push("Enter a message (up to 2,000 characters).");
    }

    if (errors.length > 0) {
      return response.status(400).render("contact", {
        title: "Contact",
        activePage: "contact",
        formData,
        errors,
      });
    }

    return response.render("contact-success", {
      title: "Message received",
      activePage: "contact",
      name: formData.name,
    });
  });

  app.get("/feedback", (request, response) => {
    response.render("feedback", {
      title: "Feedback",
      activePage: "feedback",
      formData: {},
      errors: [],
    });
  });

  app.post("/feedback", (request, response) => {
    const formData = {
      name: readText(request.body.name),
      rating: readText(request.body.rating),
      comments: readText(request.body.comments),
    };
    const errors = [];

    if (!formData.name || formData.name.length > 100) {
      errors.push("Enter your name (up to 100 characters).");
    }
    if (!["1", "2", "3", "4", "5"].includes(formData.rating)) {
      errors.push("Choose a rating from 1 to 5.");
    }
    if (formData.comments.length > 1000) {
      errors.push("Keep your comments under 1,000 characters.");
    }

    if (errors.length > 0) {
      return response.status(400).render("feedback", {
        title: "Feedback",
        activePage: "feedback",
        formData,
        errors,
      });
    }

    return response.render("feedback-success", {
      title: "Feedback received",
      activePage: "feedback",
      name: formData.name,
      rating: formData.rating,
    });
  });

  app.post("/newsletter", (request, response) => {
    const email = readText(request.body.email);

    if (!isValidEmail(email)) {
      return response.status(400).render("newsletter-error", {
        title: "Newsletter signup",
        activePage: "home",
      });
    }

    return response.render("newsletter-success", {
      title: "Newsletter signup",
      activePage: "home",
      email,
    });
  });

  app.get("/api/health", (request, response) => {
    response.json({ status: "ok", service: "campus-routes" });
  });

  app.use((request, response) => {
    response.status(404).render("not-found", {
      title: "Page not found",
      activePage: "",
      requestedPath: request.path,
    });
  });

  app.use((error, request, response, next) => {
    console.error("Request failed:", error);

    if (response.headersSent) {
      return next(error);
    }

    const statusCode = Number.isInteger(error.status) ? error.status : 500;
    const message =
      statusCode === 413
        ? "That form submission is too large. Please shorten it and try again."
        : "The server could not complete your request. Please try again.";

    return response.status(statusCode).render("error", {
      title: "Something went wrong",
      activePage: "",
      message,
    });
  });

  return app;
}

module.exports = { createApp };
