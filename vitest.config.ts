import { defineConfig } from "vitest/config";

/**
 * Unit and integration tests. Pure logic lives next to its module as
 * `*.test.ts`; tests that need Postgres (tenant isolation, billing) go under
 * `src/**\/*.db.test.ts` and run only when `TEST_DATABASE_URL` is set, which
 * CI provides through a service container. Nothing here may touch a real
 * environment: never point TEST_DATABASE_URL at production or a client database.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    exclude: process.env.TEST_DATABASE_URL
      ? ["node_modules/**"]
      : ["node_modules/**", "src/**/*.db.test.ts"],
  },
});
