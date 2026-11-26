"use strict";

require("dotenv").config();

const mongoose = require("mongoose");
const { createApp } = require("./app");

const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/product_crud";

async function startServer() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  const server = createApp().listen(port, () => {
    console.log(`Product CRUD app is running at http://localhost:${port}`);
  });

  server.on("error", (error) => {
    console.error("Unable to start the server:", error);
    process.exitCode = 1;
    mongoose.disconnect();
  });

  async function closeServer() {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  }

  process.once("SIGINT", closeServer);
  process.once("SIGTERM", closeServer);
}

startServer().catch((error) => {
  console.error("Unable to connect to MongoDB. Check MONGODB_URI and make sure the database is available.");
  console.error(error.message);
  process.exitCode = 1;
});
