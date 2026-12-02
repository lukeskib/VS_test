"use strict";

try {
  require("./dist/server.bundle.cjs");
} catch (error) {
  console.error("Failed to start API server from dist/server.bundle.cjs", error);
  process.exitCode = 1;
}
