import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["backend1/src/**/*.test.ts"],
  },
});
