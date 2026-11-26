"use strict";

const { createApp } = require("./app");

const port = Number(process.env.PORT) || 3000;
const server = createApp().listen(port, () => {
  console.log(`Product CRUD app is running at http://localhost:${port}`);
});

server.on("error", (error) => {
  console.error("Unable to start the server:", error);
  process.exitCode = 1;
});
