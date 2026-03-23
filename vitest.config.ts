import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    include: ["packages/*/src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@tetris/shared": path.resolve(__dirname, "packages/shared/src"),
    },
  },
});
