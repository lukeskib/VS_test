"use strict";

(async () => {
  await import("./dist/server.js");
})().catch((error) => {
  console.error("Failed to start API server from dist/server.js", error);
  process.exitCode = 1;
});
