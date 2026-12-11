"use strict";

try {
  const { app } = require("./dist/server.bundle.cjs");
  module.exports = app;
  module.exports.default = app;
} catch (error) {
  console.error("Failed to start API server from dist/server.bundle.cjs", error);
  process.exitCode = 1;
}
